typedef struct {
    Real *input, *output;
    FFTW(plan) plan;
} Local(State);

static inline int Local(setup)(NperfPlan *p) {
    Local(State) *s=calloc(1,sizeof *s);
    if (!s) return 0;
    p->state=s;
    s->input=FFTW(alloc_real)(p->inputs);
    s->output=FFTW(alloc_real)(p->outputs);
    if (!s->input || !s->output) return 0;
    FFTW(complex) *in=(FFTW(complex) *)s->input, *out=(FFTW(complex) *)s->output;
    switch(p->kind) {
        case NPERF_RFFT:
            s->plan=FFTW(plan_dft_r2c_1d)(p->n,s->input,out,FFTW_ESTIMATE);
            break;
        case NPERF_IRFFT:
            s->plan=FFTW(plan_dft_c2r_1d)(p->n,in,s->output,FFTW_ESTIMATE);
            break;
        default:
            s->plan=FFTW(plan_dft_1d)(p->n,in,out,
                p->kind==NPERF_FFT ? FFTW_FORWARD : FFTW_BACKWARD,FFTW_ESTIMATE);
    }
    return s->plan!=NULL;
}
static inline void Local(release)(NperfPlan *p) {
    Local(State) *s=p->state;
    if (!s) return;
    if (s->plan) FFTW(destroy_plan)(s->plan);
    FFTW(free)(s->input);
    FFTW(free)(s->output);
    free(s);
}
static inline void Local(run)(NperfPlan *p,const Real *input,Real *output) {
    Local(State) *s=p->state;
    // Keep SIMD alignment independent of subarray offsets and protect
    // the caller's spectrum from destructive real inverse transforms.
    memcpy(s->input,input,p->inputs*sizeof(Real));
    FFTW(execute)(s->plan);
    if (p->kind==NPERF_IFFT || p->kind==NPERF_IRFFT) {
        Real scale=(Real)1/p->n;
        for(int i=0;i<p->outputs;i++) output[i]=s->output[i]*scale;
    } else memcpy(output,s->output,p->outputs*sizeof(Real));
}
