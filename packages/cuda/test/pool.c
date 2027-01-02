// Exercise the manager without a CUDA SDK. Simulate backend failures that
// would otherwise require exhausting device memory or poisoning a context.
#include <assert.h>
#include <limits.h>
#include <stdlib.h>
#include <string.h>
typedef struct GpuContext GpuContext;
typedef struct GpuBuffer GpuBuffer;
typedef int cublasHandle_t, cusolverDnHandle_t;
enum { cudaSuccess, cudaErrorMemoryAllocation, CUBLAS_STATUS_SUCCESS = 0 };
enum cudaMemcpyKind { cudaMemcpyHostToDevice, cudaMemcpyDeviceToHost };
#define cublasCreate(h) (*(h) = 1, 0)
#define cublasDestroy(h) ((void)0)
#define cusolverDnDestroy(h) ((void)0)
#define cudaMemcpy(d, s, n, k) (memcpy(d, s, n), 0)
static int cudaMemcpy2D(void *dst, size_t dp, const void *src, size_t sp, size_t width, size_t rows,
                        enum cudaMemcpyKind kind) {
    for (size_t i = 0; i < rows; i++)
        memcpy((char *)dst + dp * i, (const char *)src + sp * i, width);
    return 0;
}
static int device, fail_sync, fail_alloc, live, active;
static int cudaGetDevice(int *p) {
    *p = device;
    return 0;
}
static int cudaSetDevice(int d) {
    device = d;
    return 0;
}
static int cudaStreamSynchronize(int stream) {
    active = 0;
    return fail_sync;
}
static int cudaMalloc(void **p, size_t n) {
    if (fail_alloc) {
        fail_alloc--;
        return cudaErrorMemoryAllocation;
    }
    *p = malloc(n);
    live++;
    return 0;
}
static void cudaFree(void *p) {
    assert(!active);
    free(p);
    live--;
}
enum { INVALID = -1, RUNTIME = -1000 };
#define CUDA(expr)                                                                                 \
    do {                                                                                           \
        int status = (expr);                                                                       \
        if (status)                                                                                \
            return RUNTIME - status;                                                               \
    } while (0)
#include "../memory.inc"
int main(void) {
    GpuContext *a = gpu_context();
    GpuBuffer *x = gpu_alloc(a, 8, 32);
    assert(live == 1 && a->refs == 2);
    gpu_free(x);
    fail_alloc = 1;
    x = gpu_alloc(a, 16, 32);
    assert(x && !a->cached && live == 1);
    active = 1;
    fail_sync = 7;
    assert(finish(a, 0) == -1007);
    gpu_free(x);
    assert(!live && !a->cached);
    fail_sync = 0;
    x = gpu_alloc(a, 8, 32);
    active = 1;
    assert(finish(a, -4) == -4);
    gpu_free(x);
    assert(live == 1 && a->cached == 32);
    x = gpu_alloc(a, 8, 32);
    assert(a->hits == 1);
    gpu_close(a);
    device = 1;
    GpuContext *b = gpu_context();
    assert(b != a && !current(a));
    gpu_free(x);
    assert(!live && device == 1);
    gpu_close(b);
    assert(!contexts);
}
