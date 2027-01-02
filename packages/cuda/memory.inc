// One manager per Node thread and CUDA device. Plans can be created through
// the shared FFT entry point before JS first asks for a context.
enum { POOL_SLOTS = 32, POOL_BYTES = 64 * 1024 * 1024 };
typedef struct {
    void *data;
    size_t capacity;
} Block;
struct GpuContext {
    int device, sync_failed;
    size_t refs, count, cached, reserved, peak;
    size_t allocations, hits, uploads, downloads, syncs, copies;
    Block pool[POOL_SLOTS];
    cublasHandle_t blas;
    cusolverDnHandle_t solver;
    GpuContext *next;
};
struct GpuBuffer {
    GpuContext *owner;
    Block block;
    int length, bits;
};
static _Thread_local GpuContext *contexts;

static int current(GpuContext *ctx) {
    int device;
    return cudaGetDevice(&device) == cudaSuccess && device == ctx->device;
}
// Finalizers may run after another addon has changed the current device.
static int enter_device(GpuContext *ctx) {
    int previous;
    if (cudaGetDevice(&previous) != cudaSuccess || previous == ctx->device)
        return -1;
    return cudaSetDevice(ctx->device) == cudaSuccess ? previous : -1;
}
static void restore_device(int previous) {
    if (previous >= 0)
        cudaSetDevice(previous);
}
GpuContext *gpu_context(void) {
    int device;
    if (cudaGetDevice(&device) != cudaSuccess)
        return NULL;
    for (GpuContext *ctx = contexts; ctx; ctx = ctx->next)
        if (ctx->device == device) {
            ctx->refs++;
            return ctx;
        }
    GpuContext *ctx = calloc(1, sizeof *ctx);
    if (!ctx || cublasCreate(&ctx->blas) != CUBLAS_STATUS_SUCCESS) {
        free(ctx);
        return NULL;
    }
    ctx->device = device;
    ctx->refs = 1;
    ctx->next = contexts;
    contexts = ctx;
    return ctx;
}
static void discard(GpuContext *ctx, Block block) {
    cudaFree(block.data);
    ctx->reserved -= block.capacity;
}
static void trim(GpuContext *ctx) {
    while (ctx->count)
        discard(ctx, ctx->pool[--ctx->count]);
    ctx->cached = 0;
}
void gpu_close(GpuContext *ctx) {
    if (--ctx->refs)
        return;
    GpuContext **link = &contexts;
    while (*link != ctx)
        link = &(*link)->next;
    *link = ctx->next;
    int previous = enter_device(ctx);
    trim(ctx);
    if (ctx->solver)
        cusolverDnDestroy(ctx->solver);
    cublasDestroy(ctx->blas);
    restore_device(previous);
    free(ctx);
}
static int acquire(GpuContext *ctx, size_t size, Block *out) {
    size_t best = ctx->count;
    for (size_t i = 0; i < ctx->count; i++) {
        size_t capacity = ctx->pool[i].capacity;
        if (capacity >= size && (best == ctx->count || capacity < ctx->pool[best].capacity))
            best = i;
    }
    if (best != ctx->count) {
        *out = ctx->pool[best];
        ctx->pool[best] = ctx->pool[--ctx->count];
        ctx->cached -= out->capacity;
        ctx->hits++;
        return 0;
    }
    void *data = NULL;
    int rc = cudaMalloc(&data, size);
    if (rc == cudaErrorMemoryAllocation && ctx->count) {
        trim(ctx);
        rc = cudaMalloc(&data, size);
    }
    if (rc)
        return rc;
    *out = (Block){data, size};
    ctx->allocations++;
    ctx->reserved += size;
    if (ctx->reserved > ctx->peak)
        ctx->peak = ctx->reserved;
    return 0;
}
static void release(GpuContext *ctx, Block block) {
    if (!block.data)
        return;
    if (ctx->sync_failed || ctx->count == POOL_SLOTS || block.capacity > POOL_BYTES - ctx->cached) {
        discard(ctx, block);
        return;
    }
    ctx->pool[ctx->count++] = block;
    ctx->cached += block.capacity;
}
// Even a failed dispatch may have enqueued earlier work on stream zero.
static int finish(GpuContext *ctx, int status) {
    ctx->syncs++;
    int rc = cudaStreamSynchronize(0);
    // A failed barrier cannot certify that a block is safe to recycle.
    ctx->sync_failed = rc != cudaSuccess;
    return rc ? RUNTIME - rc : status;
}
static int transfer(GpuContext *ctx, void *dst, const void *src, size_t width, size_t rows,
                    size_t pitch, enum cudaMemcpyKind kind) {
    if (pitch == width || rows == 1)
        CUDA(cudaMemcpy(dst, src, width * rows, kind));
    else
        CUDA(cudaMemcpy2D(dst, pitch, src, pitch, width, rows, kind));
    if (kind == cudaMemcpyHostToDevice)
        ctx->uploads += width * rows;
    else if (kind == cudaMemcpyDeviceToHost)
        ctx->downloads += width * rows;
    else
        ctx->copies += width * rows;
    return 0;
}
int gpu_stats(GpuContext *ctx, int reset, double *values) {
    if (!current(ctx))
        return INVALID;
    if (reset) {
        trim(ctx);
        ctx->peak = ctx->reserved;
        ctx->allocations = ctx->hits = ctx->uploads = ctx->downloads = ctx->syncs = ctx->copies = 0;
    }
    double stats[] = {ctx->allocations, ctx->hits,   ctx->uploads, ctx->downloads, ctx->peak,
                      ctx->reserved,    ctx->cached, ctx->syncs,   ctx->copies,    ctx->count};
    memcpy(values, stats, sizeof stats);
    return 0;
}
static size_t bytes(const GpuBuffer *buf) { return (size_t)buf->length * (buf->bits / 8); }
GpuBuffer *gpu_alloc(GpuContext *ctx, int n, int bits) {
    if (!current(ctx) || n <= 0 || (bits != 32 && bits != 64) || n > INT_MAX / (bits / 8))
        return NULL;
    GpuBuffer *buf = calloc(1, sizeof *buf);
    if (!buf)
        return NULL;
    buf->owner = ctx;
    buf->length = n;
    buf->bits = bits;
    if (acquire(ctx, bytes(buf), &buf->block)) {
        free(buf);
        return NULL;
    }
    ctx->refs++;
    return buf;
}
void gpu_free(GpuBuffer *buf) {
    int previous = enter_device(buf->owner);
    release(buf->owner, buf->block);
    gpu_close(buf->owner);
    restore_device(previous);
    free(buf);
}
static int region(GpuBuffer *buf, int size, int width, int pitch) {
    return current(buf->owner) && size > 0 && (size_t)size == bytes(buf) && width > 0 &&
           pitch >= width && size >= width && (size - width) % pitch == 0;
}
int gpu_write(GpuBuffer *buf, int size, int width, int pitch, const unsigned char *src) {
    if (!region(buf, size, width, pitch))
        return INVALID;
    int status = transfer(buf->owner, buf->block.data, src, width, 1 + (size - width) / pitch,
                          pitch, cudaMemcpyHostToDevice);
    return finish(buf->owner, status);
}
int gpu_read(GpuBuffer *buf, int size, int width, int pitch, unsigned char *dst) {
    if (!region(buf, size, width, pitch))
        return INVALID;
    int status = transfer(buf->owner, dst, buf->block.data, width, 1 + (size - width) / pitch,
                          pitch, cudaMemcpyDeviceToHost);
    return status ? finish(buf->owner, status) : 0;
}
