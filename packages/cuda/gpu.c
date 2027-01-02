#include "gpu.h"
#include <cublas_v2.h>
#include <cuda_runtime_api.h>
#include <cufft.h>
#include <cusolverDn.h>
#include <limits.h>

// Keep positive return values for LAPACK info and negative ones for backend errors.
enum { INVALID = -1, RUNTIME = -1000, BLAS = -2000, SOLVER = -3000, FFT = -4000 };
#define CHECK(base, expr)                                                                          \
    do {                                                                                           \
        int rc = (expr);                                                                           \
        if (rc)                                                                                    \
            return (base) - rc;                                                                    \
    } while (0)
#define CUDA(expr) CHECK(RUNTIME, expr)
#include "memory.inc"

int gpu_probe(void) {
    int count = 0;
    CUDA(cudaGetDeviceCount(&count));
    return count ? 0 : RUNTIME - cudaErrorNoDevice;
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
    if (!current(ctx) || x->owner != ctx || y->owner != ctx || x->bits != y->bits ||
        !fits(x, n, 1, incx) || !fits(y, n, 1, incy) || (x == y && op >= 4))
        return INVALID;
    int status = DISPATCH(x, vector, ctx->blas, op, n, alpha, x->block.data, incx, y->block.data,
                          incy, result);
    if (!status && op < 3) {
        ctx->downloads += x->bits / 8; // cuBLAS host scalar result
        return 0;
    }
    return finish(ctx, status);
}
int gpu_gemm(GpuContext *ctx, int ta, int tb, int m, int n, int k, double alpha, GpuBuffer *a,
             int lda, GpuBuffer *b, int ldb, double beta, GpuBuffer *c, int ldc) {
    if (!current(ctx) || a->owner != ctx || b->owner != ctx || c->owner != ctx || c == a ||
        c == b || a->bits != b->bits || b->bits != c->bits || (ta != 111 && ta != 112) ||
        (tb != 111 && tb != 112))
        return INVALID;
    int at = ta == 112, bt = tb == 112;
    if (!fits(a, at ? k : m, at ? m : k, lda) || !fits(b, bt ? n : k, bt ? k : n, ldb) ||
        !fits(c, m, n, ldc))
        return INVALID;
    // cuBLAS sees each row-major array as its transpose. C^T = B^T A^T.
    return finish(ctx, DISPATCH(a, gemm, ctx->blas, bt ? CUBLAS_OP_T : CUBLAS_OP_N,
                                at ? CUBLAS_OP_T : CUBLAS_OP_N, n, m, k, alpha, b->block.data, ldb,
                                a->block.data, lda, beta, c->block.data, ldc));
}
static int solve(GpuContext *ctx, int n, int nrhs, GpuBuffer *a, int lda, int *pivots, GpuBuffer *b,
                 int ldb, GpuBuffer *out) {
    if (!current(ctx) || a->owner != ctx || b->owner != ctx || out->owner != ctx ||
        a->bits != b->bits || b->bits != out->bits || a == out || !fits(a, n, n, lda) ||
        !fits(b, n, nrhs, ldb) || !fits(out, n, nrhs, ldb))
        return INVALID;
    if (!ctx->solver)
        CHECK(SOLVER, cusolverDnCreate(&ctx->solver));
    return DISPATCH(a, solve, ctx, n, nrhs, a->block.data, lda, pivots, b->block.data, ldb,
                    out->block.data);
}
int gpu_gesv(GpuContext *ctx, int n, int nrhs, GpuBuffer *a, int lda, int *pivots, GpuBuffer *b,
             int ldb) {
    return solve(ctx, n, nrhs, a, lda, pivots, b, ldb, b);
}
int gpu_solve(GpuContext *ctx, int n, int nrhs, GpuBuffer *a, GpuBuffer *b, GpuBuffer *out) {
    return solve(ctx, n, nrhs, a, n, NULL, b, nrhs, out);
}
#include "fft.inc"
#include "staging.inc"
#include "build/adapters.inc"
