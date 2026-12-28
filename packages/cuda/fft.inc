typedef struct {
    cufftHandle plan;
    cublasHandle_t scale;
    void *in, *out;
} FFTState;

int gpu_plan_init(NperfPlan *p) {
    FFTState *s = calloc(1, sizeof *s);
    if (!s)
        return 0;
    p->state = s;
    const cufftType types[2][4] = {{CUFFT_C2C, CUFFT_C2C, CUFFT_R2C, CUFFT_C2R},
                                   {CUFFT_Z2Z, CUFFT_Z2Z, CUFFT_D2Z, CUFFT_Z2D}};
    if (cufftPlan1d(&s->plan, p->n, types[p->bits == 64][p->kind], 1))
        return 0;
    if ((p->kind == NPERF_IFFT || p->kind == NPERF_IRFFT) && cublasCreate(&s->scale))
        return 0;
    size_t width = p->bits / 8;
    return !cudaMalloc(&s->in, width * p->inputs) && !cudaMalloc(&s->out, width * p->outputs);
}
void gpu_plan_free(NperfPlan *p) {
    FFTState *s = p->state;
    if (!s)
        return;
    if (s->plan)
        cufftDestroy(s->plan);
    if (s->scale)
        cublasDestroy(s->scale);
    cudaFree(s->in);
    cudaFree(s->out);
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
        if (s->scale)
            CHECK(BLAS, cublasSscal(s->scale, p->outputs, &factor, out, 1));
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
        if (s->scale)
            CHECK(BLAS, cublasDscal(s->scale, p->outputs, &factor, out, 1));
    }
    SYNC();
    return 0;
}
int gpu_plan_host(NperfPlan *p, const void *input, void *output) {
    FFTState *s = p->state;
    size_t width = p->bits / 8;
    CUDA(cudaMemcpy(s->in, input, width * p->inputs, cudaMemcpyHostToDevice));
    int status = execute(p, s->in, s->out);
    if (status)
        return status;
    CUDA(cudaMemcpy(output, s->out, width * p->outputs, cudaMemcpyDeviceToHost));
    return 0;
}
int gpu_transform(NperfPlan *p, GpuBuffer *input, GpuBuffer *output) {
    FFTState *s = p->state;
    if (input == output || input->bits != p->bits || output->bits != p->bits ||
        input->length != p->inputs || output->length != p->outputs)
        return INVALID;
    // cuFFT can overwrite complex-to-real inputs even for out-of-place execution.
    void *in = input->data;
    if (p->kind == NPERF_IRFFT) {
        CUDA(cudaMemcpy(s->in, in, bytes(input), cudaMemcpyDeviceToDevice));
        in = s->in;
    }
    return execute(p, in, output->data);
}
