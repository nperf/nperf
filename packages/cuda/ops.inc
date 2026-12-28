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
    SYNC();
    *result = value;
    return 0;
}
static int Local(gemm)(cublasHandle_t h, cublasOperation_t ta, cublasOperation_t tb, int m, int n,
                       int k, double scale, Real *a, int lda, Real *b, int ldb, double add, Real *c,
                       int ldc) {
    Real alpha = scale, beta = add;
    CHECK(BLAS, BL(gemm)(h, ta, tb, m, n, k, &alpha, a, lda, b, ldb, &beta, c, ldc));
    SYNC();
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
    Real *lu = NULL, *rhs = NULL, *work = NULL;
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
    TRY(RUNTIME, cudaMalloc((void **)&lu, sizeof(Real) * n * n));
    TRY(RUNTIME, cudaMalloc((void **)&rhs, sizeof(Real) * n * nrhs));
    TRY(RUNTIME, cudaMalloc((void **)&ipiv, sizeof(int) * n));
    TRY(RUNTIME, cudaMalloc((void **)&info, sizeof(int)));
    TRANS(n, n, a, lda, lu, n);
    TRANS(n, nrhs, b, ldb, rhs, n);
    TRY(SOLVER, DN(getrf_bufferSize)(ctx->solver, n, n, lu, n, &lwork));
    if (lwork < 0) {
        status = INVALID;
        goto done;
    }
    TRY(RUNTIME, cudaMalloc((void **)&work, sizeof(Real) * (lwork ? lwork : 1)));
    TRY(SOLVER, DN(getrf)(ctx->solver, n, n, lu, n, work, ipiv, info));
    TRY(RUNTIME, cudaMemcpy(&value, info, sizeof value, cudaMemcpyDeviceToHost));
    if (pivots) {
        TRANS(n, n, lu, n, a, lda);
        TRY(RUNTIME, cudaMemcpy(pivots, ipiv, sizeof(int) * n, cudaMemcpyDeviceToHost));
    }
    if (value) {
        status = value;
        goto done;
    }
    TRY(SOLVER, DN(getrs)(ctx->solver, CUBLAS_OP_N, n, nrhs, lu, n, ipiv, rhs, n, info));
    TRY(RUNTIME, cudaMemcpy(&value, info, sizeof value, cudaMemcpyDeviceToHost));
    if (value) {
        status = value;
        goto done;
    }
    TRANS(nrhs, n, rhs, n, out, ldb);
    TRY(RUNTIME, cudaStreamSynchronize(0));
done:
    cudaFree(work);
    cudaFree(info);
    cudaFree(ipiv);
    cudaFree(rhs);
    cudaFree(lu);
    return status;
#undef TRY
#undef TRANS
}
