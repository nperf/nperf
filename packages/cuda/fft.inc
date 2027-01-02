typedef struct {
    cufftHandle plan;
    GpuContext *ctx;
    Block workspace;
} FFTState;

int gpu_plan_init(NperfPlan *p) {
    FFTState *s = calloc(1, sizeof *s);
    if (!s)
        return 0;
    p->state = s;
    const cufftType types[2][4] = {{CUFFT_C2C, CUFFT_C2C, CUFFT_R2C, CUFFT_C2R},
                                   {CUFFT_Z2Z, CUFFT_Z2Z, CUFFT_D2Z, CUFFT_Z2D}};
    s->ctx = gpu_context();
    size_t size = 0;
    if (!s->ctx || cufftCreate(&s->plan) || cufftSetAutoAllocation(s->plan, 0) ||
        cufftMakePlan1d(s->plan, p->n, types[p->bits == 64][p->kind], 1, &size))
        return 0;
    if (size &&
        (acquire(s->ctx, size, &s->workspace) || cufftSetWorkArea(s->plan, s->workspace.data)))
        return 0;
    return 1;
}
void gpu_plan_free(NperfPlan *p) {
    FFTState *s = p->state;
    if (!s)
        return;
    int previous = s->ctx ? enter_device(s->ctx) : -1;
    if (s->plan)
        cufftDestroy(s->plan);
    if (s->ctx) {
        release(s->ctx, s->workspace);
        gpu_close(s->ctx);
    }
    restore_device(previous);
    free(s);
}
static int execute(NperfPlan *p, void *in, void *out) {
    FFTState *s = p->state;
    int direction = p->kind == NPERF_FFT ? CUFFT_FORWARD : CUFFT_INVERSE;
    // C2R requires real DC and (for even lengths) Nyquist coefficients.
    if (p->kind == NPERF_IRFFT) {
        size_t w = p->bits / 8;
        CUDA(cudaMemset((char *)in + w, 0, w));
        if (!(p->n % 2))
            CUDA(cudaMemset((char *)in + w * (p->inputs - 1), 0, w));
    }
    if (p->bits == 32) {
        switch (p->kind) {
        case NPERF_RFFT:
            CHECK(FFT, cufftExecR2C(s->plan, in, out));
            break;
        case NPERF_IRFFT:
            CHECK(FFT, cufftExecC2R(s->plan, in, out));
            break;
        default:
            CHECK(FFT, cufftExecC2C(s->plan, in, out, direction));
        }
        float factor = 1.0f / p->n;
        if (p->kind == NPERF_IFFT || p->kind == NPERF_IRFFT)
            CHECK(BLAS, cublasSscal(s->ctx->blas, p->outputs, &factor, out, 1));
    } else {
        switch (p->kind) {
        case NPERF_RFFT:
            CHECK(FFT, cufftExecD2Z(s->plan, in, out));
            break;
        case NPERF_IRFFT:
            CHECK(FFT, cufftExecZ2D(s->plan, in, out));
            break;
        default:
            CHECK(FFT, cufftExecZ2Z(s->plan, in, out, direction));
        }
        double factor = 1.0 / p->n;
        if (p->kind == NPERF_IFFT || p->kind == NPERF_IRFFT)
            CHECK(BLAS, cublasDscal(s->ctx->blas, p->outputs, &factor, out, 1));
    }
    return 0;
}
int gpu_plan_host(NperfPlan *p, const void *input, void *output) {
    FFTState *s = p->state;
    GpuContext *ctx = s->ctx;
    if (!current(ctx))
        return INVALID;
    size_t ni = (size_t)p->inputs * (p->bits / 8), no = (size_t)p->outputs * (p->bits / 8);
    Block in = {0}, out = {0};
    CUDA(acquire(ctx, ni, &in));
    int rc = acquire(ctx, no, &out);
    int status =
        rc ? RUNTIME - rc : transfer(ctx, in.data, input, ni, 1, 0, cudaMemcpyHostToDevice);
    if (!status)
        status = execute(p, in.data, out.data);
    // A successful blocking download also completes the transform.
    if (!status)
        status = transfer(ctx, output, out.data, no, 1, 0, cudaMemcpyDeviceToHost);
    if (status)
        status = finish(ctx, status);
    release(ctx, out);
    release(ctx, in);
    return status;
}
int gpu_transform(NperfPlan *p, GpuBuffer *input, GpuBuffer *output) {
    FFTState *s = p->state;
    GpuContext *ctx = s->ctx;
    if (!current(ctx) || input->owner != ctx || output->owner != ctx || input == output ||
        input->bits != p->bits || output->bits != p->bits || input->length != p->inputs ||
        output->length != p->outputs)
        return INVALID;
    // cuFFT can overwrite complex-to-real inputs even for out-of-place execution.
    Block copy = {0};
    void *in = input->block.data;
    int status = 0;
    if (p->kind == NPERF_IRFFT) {
        CUDA(acquire(ctx, bytes(input), &copy));
        status = transfer(ctx, copy.data, in, bytes(input), 1, 0, cudaMemcpyDeviceToDevice);
        in = copy.data;
    }
    if (!status)
        status = execute(p, in, output->block.data);
    status = finish(ctx, status);
    release(ctx, copy);
    return status;
}
