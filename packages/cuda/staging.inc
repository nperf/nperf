// Bindgen has already checked the view extents and writable overlaps. Pack
// each operand in cuBLAS column order without touching host padding.
typedef struct {
    Block storage;
    void *host, *packed;
    size_t rows, cols, stride, width;
    int layout, write, upper, banded, row_major;
    size_t kd;
} Operand;
typedef struct {
    GpuContext *ctx;
    Operand args[12];
    int count;
    Block workspace;
    void *host_work;
    cusolverDnParams_t params;
} Call;

enum { COLUMN = 102, ROW = 101, PACK_UPPER = 121, PACK_LOWER = 122, WIDEN = 200, TRIANGLE = 201,
       NARROW = 202, DENSE_ROW = 203, DENSE_COLUMN = 204 };
static void rearrange(Operand *arg, int back) {
    size_t m = arg->rows, n = arg->cols, w = arg->width, ld = arg->stride;
    char *host = arg->host, *packed = arg->packed;
    if (arg->layout == NARROW) {
        // Xhetrf returns signed one-based pivots, including negative pairs.
        for (size_t i = 0; i < m; i++)
            ((int *)host)[i] = (int)((int64_t *)packed)[i];
        return;
    }
    if (arg->layout == DENSE_ROW || arg->layout == DENSE_COLUMN) {
        // Xhetrf may use the opposite triangle as scratch space.
        for (size_t j = 0; j < n; j++)
            for (size_t i = 0; i < m; i++) {
                if (back && (arg->upper ? i > j : i < j))
                    continue;
                size_t index = arg->layout == DENSE_ROW ? i * ld + j : j * ld + i;
                char *x = host + index * w, *y = packed + (j * m + i) * w;
                if (back)
                    memcpy(x, y, w);
                else
                    memcpy(y, x, w);
            }
        return;
    }
    if (arg->layout == TRIANGLE) {
        // LAPACKE band storage is a (kd+1) x n matrix in either layout.
        // Packed storage traverses the triangle in the specified order.
        for (size_t j = 0; j < n; j++) {
            size_t lo = arg->upper ? (j > arg->kd ? j - arg->kd : 0) : j;
            size_t hi = arg->upper ? j + 1 : (j + arg->kd + 1 < n ? j + arg->kd + 1 : n);
            for (size_t i = lo; i < hi; i++) {
                size_t index;
                if (arg->banded) {
                    size_t r = arg->upper ? arg->kd + i - j : i - j;
                    index = arg->row_major ? r * ld + j : j * ld + r;
                } else {
                    size_t r = arg->row_major ? j : i, c = arg->row_major ? i : j;
                    index = arg->upper != arg->row_major ? c * (c + 1) / 2 + r
                                                         : c * (2 * n - c + 1) / 2 + r - c;
                }
                char *x = host + index * w, *y = packed + (j * n + i) * w;
                if (back)
                    memcpy(x, y, w);
                else
                    memcpy(y, x, w);
            }
        }
        return;
    }
    if (arg->layout == WIDEN) {
        for (size_t i = 0; i < m; i++)
            ((double *)packed)[i] = ((float *)host)[i * ld];
        return;
    }
    if (arg->layout == PACK_UPPER || arg->layout == PACK_LOWER) {
        int upper = arg->layout == PACK_UPPER;
        n = ld;
        size_t pos = 0;
        for (size_t i = 0; i < n; i++)
            for (size_t j = upper ? i : 0; j < (upper ? n : i + 1); j++) {
                size_t index = upper ? j * (j + 1) / 2 + i : j * (2 * n - j + 1) / 2 + i - j;
                if (back)
                    memcpy(host + pos * w, packed + index * w, w);
                else
                    memcpy(packed + index * w, host + pos * w, w);
                pos++;
            }
        return;
    }
    for (size_t j = 0; j < n; j++)
        for (size_t i = 0; i < m; i++) {
            char *x = host + (i * ld + j) * w, *y = packed + (j * m + i) * w;
            if (back)
                memcpy(x, y, w);
            else
                memcpy(y, x, w);
        }
}

static int stage(Call *call, void **device, const void *host, size_t width, size_t rows,
                 size_t cols, size_t stride, int layout, int write, int upload) {
    if (!rows || !cols || rows > INT_MAX / width / cols || call->count >= 12)
        return INVALID;
    Operand *arg = &call->args[call->count++];
    *arg = (Operand){.host = (void *)host,
                     .width = width,
                     .rows = rows,
                     .cols = cols,
                     .stride = stride,
                     .layout = layout,
                     .write = write};
    size_t size = rows * cols * width;
    CUDA(acquire(call->ctx, size, &arg->storage));
    *device = arg->storage.data;
    if (!host)
        return 0;
    if (layout != COLUMN || (cols > 1 && stride != rows)) {
        arg->packed = malloc(size);
        if (!arg->packed)
            return RUNTIME - cudaErrorMemoryAllocation;
        if (upload) {
            if (layout == COLUMN) {
                for (size_t j = 0; j < cols; j++)
                    memcpy((char *)arg->packed + j * rows * width,
                           (char *)host + j * stride * width, rows * width);
            } else
                rearrange(arg, 0);
        }
    }
    if (!upload)
        return 0;
    return transfer(call->ctx, *device, arg->packed ? arg->packed : host, size, 1, 0,
                    cudaMemcpyHostToDevice);
}

static int triangle(Call *call, void **device, const void *host, size_t width, int layout,
                    char uplo, size_t n, size_t ld, size_t kd, int write) {
    int status = stage(call, device, NULL, width, n, n, n, COLUMN, 0, 0);
    if (status)
        return status;
    Operand *arg = &call->args[call->count - 1];
    arg->packed = calloc(n * n, width);
    if (!arg->packed)
        return RUNTIME - cudaErrorMemoryAllocation;
    arg->host = (void *)host;
    arg->layout = TRIANGLE;
    arg->upper = uplo == 'U';
    arg->row_major = layout == ROW;
    arg->banded = ld != 0;
    arg->kd = kd;
    arg->stride = ld;
    arg->write = write;
    rearrange(arg, 0);
    return transfer(call->ctx, *device, arg->packed, n * n * width, 1, 0, cudaMemcpyHostToDevice);
}

// Row-major BLAS bands store the main diagonal at kl. The column-major
// representation puts it at ku. Only the valid diagonals have host data.
static int band(Call *call, void **device, const void *host, size_t width, int layout, size_t m,
                size_t n, size_t kl, size_t ku, size_t ld) {
    size_t rows = kl + ku + 1;
    if (layout == COLUMN)
        return stage(call, device, host, width, rows, n, ld, COLUMN, 0, 1);
    int status = stage(call, device, NULL, width, rows, n, rows, COLUMN, 0, 0);
    if (status)
        return status;
    Operand *arg = &call->args[call->count - 1];
    char *tmp = arg->packed = calloc(rows * n, width);
    if (!tmp)
        return RUNTIME - cudaErrorMemoryAllocation;
    for (size_t j = 0; j < n; j++)
        for (size_t i = j > ku ? j - ku : 0; i < m && i <= j + kl; i++)
            memcpy(tmp + (j * rows + ku + i - j) * width,
                   (const char *)host + (i * ld + kl + j - i) * width, width);
    return transfer(call->ctx, *device, tmp, width * rows * n, 1, 0, cudaMemcpyHostToDevice);
}
static int workspace(Call *call, size_t bytes, size_t host_bytes) {
    if (host_bytes && !(call->host_work = malloc(host_bytes)))
        return RUNTIME - cudaErrorMemoryAllocation;
    CUDA(acquire(call->ctx, bytes ? bytes : 1, &call->workspace));
    return 0;
}
static int complete(Call *call, int status) {
    GpuContext *ctx = call->ctx;
    status = finish(ctx, status);
    for (int i = 0; i < call->count; i++) {
        Operand *arg = &call->args[i];
        if (status >= 0 && arg->write) {
            size_t bytes = arg->width * arg->rows;
            int rc = transfer(ctx, arg->packed ? arg->packed : arg->host, arg->storage.data,
                              bytes * arg->cols, 1, 0, cudaMemcpyDeviceToHost);
            if (rc)
                status = finish(ctx, rc);
            else if (arg->packed) {
                if (arg->layout == COLUMN) {
                    for (size_t j = 0; j < arg->cols; j++)
                        memcpy((char *)arg->host + j * arg->stride * arg->width,
                               (char *)arg->packed + j * bytes, bytes);
                } else
                    rearrange(arg, 1);
            }
        }
        free(arg->packed);
        release(ctx, arg->storage);
    }
    if (call->params)
        cusolverDnDestroyParams(call->params);
    free(call->host_work);
    release(ctx, call->workspace);
    return status;
}
#define RUN(expr)                                                                                  \
    do {                                                                                           \
        status = (expr);                                                                           \
        if (status)                                                                                \
            goto done;                                                                             \
    } while (0)
#define LIB(base, expr)                                                                            \
    do {                                                                                           \
        int rc = (expr);                                                                           \
        if (rc) {                                                                                  \
            status = (base) - rc;                                                                  \
            goto done;                                                                             \
        }                                                                                          \
    } while (0)
#define INFO()                                                                                     \
    do {                                                                                           \
        int value;                                                                                 \
        RUN(transfer(ctx, &value, info, sizeof value, 1, 0, cudaMemcpyDeviceToHost));              \
        if (value) {                                                                               \
            status = value;                                                                        \
            goto done;                                                                             \
        }                                                                                          \
    } while (0)

static int identity(Call *call, void **device, int n, size_t width, size_t real) {
    int status = stage(call, device, NULL, width, n, n, n, COLUMN, 0, 0);
    if (status)
        return status;
    void *host = call->args[call->count - 1].packed = calloc((size_t)n * n, width);
    if (!host)
        return RUNTIME - cudaErrorMemoryAllocation;
    for (size_t i = 0; i < (size_t)n; i++) {
        char *p = (char *)host + i * (n + 1) * width;
        if (real == sizeof(float))
            *(float *)p = 1;
        else
            *(double *)p = 1;
    }
    return transfer(call->ctx, *device, host, (size_t)n * n * width, 1, 0, cudaMemcpyHostToDevice);
}
static int singular(const void *host, int n, int ld, size_t width, size_t real) {
    for (size_t i = 0; i < (size_t)n; i++) {
        const char *p = (const char *)host + i * ((size_t)ld + 1) * width;
        size_t j = 0;
        for (; j < width; j += real)
            if (real == sizeof(float) ? *(const float *)(p + j) != 0
                                      : *(const double *)(p + j) != 0)
                break;
        if (j == width)
            return i + 1;
    }
    return 0;
}
static int widen_pivots(Call *call, void **device, int n, const int *p) {
    int status = stage(call, device, NULL, sizeof(int64_t), n, 1, n, COLUMN, 0, 0);
    if (status)
        return status;
    int64_t *tmp = call->args[call->count - 1].packed = malloc((size_t)n * sizeof *tmp);
    if (!tmp)
        return RUNTIME - cudaErrorMemoryAllocation;
    for (int i = 0; i < n; i++)
        tmp[i] = p[i];
    return transfer(call->ctx, *device, tmp, sizeof *tmp * n, 1, 0, cudaMemcpyHostToDevice);
}

// GELS reports an exactly zero diagonal of R before invoking TRSM.
static int check_diagonal(GpuContext *ctx, void *qr, int ld, int n, size_t width, size_t real) {
    void *diag = malloc(n * width);
    if (!diag)
        return RUNTIME - cudaErrorMemoryAllocation;
    int rc =
        cudaMemcpy2D(diag, width, qr, ((size_t)ld + 1) * width, width, n, cudaMemcpyDeviceToHost);
    if (!rc)
        ctx->downloads += n * width;
    int status = rc ? RUNTIME - rc : singular(diag, n, 0, width, real);
    free(diag);
    return status;
}
