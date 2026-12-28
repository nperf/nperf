#include "gpu.h"
#include <cublas_v2.h>
#include <cuda_runtime_api.h>
#include <cufft.h>
#include <cusolverDn.h>
#include <limits.h>

// One context per JS module instance. Device allocations never alias a JS view.
// Keep positive return values for LAPACK info and negative ones for backend errors.
struct GpuContext {
    cublasHandle_t blas;
    cusolverDnHandle_t solver;
};
struct GpuBuffer {
    void *data;
    int length, bits;
};
enum { INVALID = -1, RUNTIME = -1000, BLAS = -2000, SOLVER = -3000, FFT = -4000 };
#define CHECK(base, expr)                                                                          \
    do {                                                                                           \
        int rc = (expr);                                                                           \
        if (rc)                                                                                    \
            return (base) - rc;                                                                    \
    } while (0)
#define CUDA(expr) CHECK(RUNTIME, expr)
#define SYNC() CUDA(cudaStreamSynchronize(0))

int gpu_probe(void) {
    int count = 0;
    CUDA(cudaGetDeviceCount(&count));
    return count ? 0 : RUNTIME - cudaErrorNoDevice;
}
GpuContext *gpu_context(void) {
    GpuContext *ctx = calloc(1, sizeof *ctx);
    if (!ctx || cublasCreate(&ctx->blas) != CUBLAS_STATUS_SUCCESS) {
        free(ctx);
        return NULL;
    }
    return ctx;
}
void gpu_close(GpuContext *ctx) {
    if (ctx->solver)
        cusolverDnDestroy(ctx->solver);
    cublasDestroy(ctx->blas);
    free(ctx);
}
static size_t bytes(const GpuBuffer *buf) { return (size_t)buf->length * (buf->bits / 8); }
GpuBuffer *gpu_alloc(int n, int bits) {
    if (n <= 0 || (bits != 32 && bits != 64) || n > INT_MAX / (bits / 8))
        return NULL;
    GpuBuffer *buf = malloc(sizeof *buf);
    if (!buf)
        return NULL;
    *buf = (GpuBuffer){NULL, n, bits};
    if (cudaMalloc(&buf->data, bytes(buf)) != cudaSuccess) {
        free(buf);
        return NULL;
    }
    return buf;
}
void gpu_free(GpuBuffer *buf) {
    cudaFree(buf->data);
    free(buf);
}
int gpu_write(GpuBuffer *buf, int size, const unsigned char *src) {
    if (size != bytes(buf))
        return INVALID;
    CUDA(cudaMemcpy(buf->data, src, size, cudaMemcpyHostToDevice));
    SYNC();
    return 0;
}
int gpu_read(GpuBuffer *buf, int size, unsigned char *dst) {
    if (size != bytes(buf))
        return INVALID;
    CUDA(cudaMemcpy(dst, buf->data, size, cudaMemcpyDeviceToHost));
    return 0;
}
static int fits(GpuBuffer *buf, int rows, int cols, int stride) {
    return rows > 0 && cols > 0 && stride >= cols &&
           (size_t)(rows - 1) * stride + cols <= (size_t)buf->length;
}
#define Real float
#define BL(name) cublasS##name
#define DN(name) cusolverDnS##name
#define Local(name) name##_f32
#include "ops.inc"
#undef Real
#undef BL
#undef DN
#undef Local
#define Real double
#define BL(name) cublasD##name
#define DN(name) cusolverDnD##name
#define Local(name) name##_f64
#include "ops.inc"
#undef Real
#undef BL
#undef DN
#undef Local

#define DISPATCH(buf, fn, ...) ((buf)->bits == 32 ? fn##_f32(__VA_ARGS__) : fn##_f64(__VA_ARGS__))
int gpu_vector(GpuContext *ctx, int op, int n, double alpha, GpuBuffer *x, int incx, GpuBuffer *y,
               int incy, double *result) {
    if (x->bits != y->bits || !fits(x, n, 1, incx) || !fits(y, n, 1, incy) || (x == y && op >= 4))
        return INVALID;
    return DISPATCH(x, vector, ctx->blas, op, n, alpha, x->data, incx, y->data, incy, result);
}
int gpu_gemm(GpuContext *ctx, int ta, int tb, int m, int n, int k, double alpha, GpuBuffer *a,
             int lda, GpuBuffer *b, int ldb, double beta, GpuBuffer *c, int ldc) {
    if (c == a || c == b || a->bits != b->bits || b->bits != c->bits || (ta != 111 && ta != 112) ||
        (tb != 111 && tb != 112))
        return INVALID;
    int at = ta == 112, bt = tb == 112;
    if (!fits(a, at ? k : m, at ? m : k, lda) || !fits(b, bt ? n : k, bt ? k : n, ldb) ||
        !fits(c, m, n, ldc))
        return INVALID;
    // cuBLAS sees each row-major array as its transpose. C^T = B^T A^T.
    return DISPATCH(a, gemm, ctx->blas, bt ? CUBLAS_OP_T : CUBLAS_OP_N,
                    at ? CUBLAS_OP_T : CUBLAS_OP_N, n, m, k, alpha, b->data, ldb, a->data, lda,
                    beta, c->data, ldc);
}
static int solve(GpuContext *ctx, int n, int nrhs, GpuBuffer *a, int lda, int *pivots, GpuBuffer *b,
                 int ldb, GpuBuffer *out) {
    if (a->bits != b->bits || b->bits != out->bits || a == out || !fits(a, n, n, lda) ||
        !fits(b, n, nrhs, ldb) || !fits(out, n, nrhs, ldb))
        return INVALID;
    if (!ctx->solver)
        CHECK(SOLVER, cusolverDnCreate(&ctx->solver));
    return DISPATCH(a, solve, ctx, n, nrhs, a->data, lda, pivots, b->data, ldb, out->data);
}
int gpu_gesv(GpuContext *ctx, int n, int nrhs, GpuBuffer *a, int lda, int *pivots, GpuBuffer *b,
             int ldb) {
    return solve(ctx, n, nrhs, a, lda, pivots, b, ldb, b);
}
int gpu_solve(GpuContext *ctx, int n, int nrhs, GpuBuffer *a, GpuBuffer *b, GpuBuffer *out) {
    return solve(ctx, n, nrhs, a, n, NULL, b, nrhs, out);
}
#include "fft.inc"
