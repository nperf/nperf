// Instantiated for float and double. Scalars use cuBLAS host pointer mode.
static int Local(vector)(cublasHandle_t h, int op, int n, double scale, Real *x, int ix, Real *y,
                         int iy, double *result) {
    Real alpha = scale, value = 0;
    switch (op) {
    case 0:
        CHECK(BLAS, BL(dot)(h, n, x, ix, y, iy, &value));
        break;
    case 1:
        CHECK(BLAS, BL(nrm2)(h, n, x, ix, &value));
        break;
    case 2:
        CHECK(BLAS, BL(asum)(h, n, x, ix, &value));
        break;
    case 3:
        CHECK(BLAS, BL(scal)(h, n, &alpha, x, ix));
        break;
    case 4:
        CHECK(BLAS, BL(axpy)(h, n, &alpha, x, ix, y, iy));
        break;
    case 5:
        CHECK(BLAS, BL(copy)(h, n, x, ix, y, iy));
        break;
    case 6:
        CHECK(BLAS, BL(swap)(h, n, x, ix, y, iy));
        break;
    default:
        return INVALID;
    }
    *result = value;
    return 0;
}
static int Local(gemm)(cublasHandle_t h, cublasOperation_t ta, cublasOperation_t tb, int m, int n,
                       int k, double scale, Real *a, int lda, Real *b, int ldb, double add, Real *c,
                       int ldc) {
    Real alpha = scale, beta = add;
    CHECK(BLAS, BL(gemm)(h, ta, tb, m, n, k, &alpha, a, lda, b, ldb, &beta, c, ldc));
    return 0;
}
// Transpose only the logical elements, leaving padding and input views intact.
static int Local(transpose)(GpuContext *ctx, int m, int n, Real *src, int lds, Real *dst, int ldd) {
    Real one = 1, zero = 0;
    CHECK(BLAS, BL(geam)(ctx->blas, CUBLAS_OP_T, CUBLAS_OP_T, m, n, &one, src, lds, &zero, src, lds,
                         dst, ldd));
    return 0;
}
static int Local(solve)(GpuContext *ctx, int n, int nrhs, Real *a, int lda, int *pivots, Real *b,
                        int ldb, Real *out) {
    Block scratch[5] = {0};
    Real *lu, *rhs, *work;
    int *ipiv = NULL, *info = NULL, lwork = 0, status = 0, value = 0;
#define TRY(base, expr)                                                                            \
    do {                                                                                           \
        int rc = (expr);                                                                           \
        if (rc) {                                                                                  \
            status = (base) - rc;                                                                  \
            goto done;                                                                             \
        }                                                                                          \
    } while (0)
#define TRANS(...)                                                                                 \
    do {                                                                                           \
        status = Local(transpose)(ctx, __VA_ARGS__);                                               \
        if (status)                                                                                \
            goto done;                                                                             \
    } while (0)
    TRY(RUNTIME, acquire(ctx, sizeof(Real) * n * n, &scratch[0]));
    lu = scratch[0].data;
    TRY(RUNTIME, acquire(ctx, sizeof(Real) * n * nrhs, &scratch[1]));
    rhs = scratch[1].data;
    TRY(RUNTIME, acquire(ctx, sizeof(int) * n, &scratch[2]));
    ipiv = scratch[2].data;
    TRY(RUNTIME, acquire(ctx, sizeof(int), &scratch[3]));
    info = scratch[3].data;
    TRANS(n, n, a, lda, lu, n);
    TRANS(n, nrhs, b, ldb, rhs, n);
    TRY(SOLVER, DN(getrf_bufferSize)(ctx->solver, n, n, lu, n, &lwork));
    if (lwork < 0) {
        status = INVALID;
        goto done;
    }
    TRY(RUNTIME, acquire(ctx, sizeof(Real) * (lwork ? lwork : 1), &scratch[4]));
    work = scratch[4].data;
    TRY(SOLVER, DN(getrf)(ctx->solver, n, n, lu, n, work, ipiv, info));
    status = transfer(ctx, &value, info, sizeof value, 1, 0, cudaMemcpyDeviceToHost);
    if (status)
        goto done;
    if (pivots) {
        TRANS(n, n, lu, n, a, lda);
        status = transfer(ctx, pivots, ipiv, sizeof(int) * n, 1, 0, cudaMemcpyDeviceToHost);
        if (status)
            goto done;
    }
    if (value) {
        status = value;
        goto done;
    }
    TRY(SOLVER, DN(getrs)(ctx->solver, CUBLAS_OP_N, n, nrhs, lu, n, ipiv, rhs, n, info));
    status = transfer(ctx, &value, info, sizeof value, 1, 0, cudaMemcpyDeviceToHost);
    if (status)
        goto done;
    if (value) {
        status = value;
        goto done;
    }
    TRANS(nrhs, n, rhs, n, out, ldb);
done:
    status = finish(ctx, status);
    for (int i = 0; i < 5; i++)
        release(ctx, scratch[i]);
    return status;
#undef TRY
#undef TRANS
}
