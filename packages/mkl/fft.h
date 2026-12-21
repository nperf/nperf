#pragma once
#include <nperf_fft.h>
#include <mkl_dfti.h>

// Use interleaved complex spectra and separate buffers in both directions.
typedef struct {
    DFTI_DESCRIPTOR_HANDLE desc;
    void *input;
} MklPlan;

static inline int setup_plan(NperfPlan *p) {
    MklPlan *s = calloc(1, sizeof *s);
    if (!s) return 0;
    p->state = s;
    s->input = malloc((size_t)p->inputs * (p->bits / 8));
    if (!s->input) return 0;
    int real = p->kind == NPERF_RFFT || p->kind == NPERF_IRFFT;
    if (DftiCreateDescriptor(&s->desc, p->bits == 32 ? DFTI_SINGLE : DFTI_DOUBLE,
                             real ? DFTI_REAL : DFTI_COMPLEX, 1, (MKL_LONG)p->n)) return 0;
    if (DftiSetValue(s->desc, DFTI_PLACEMENT, DFTI_NOT_INPLACE)) return 0;
    if (real && DftiSetValue(s->desc, DFTI_CONJUGATE_EVEN_STORAGE, DFTI_COMPLEX_COMPLEX)) return 0;
    if (DftiSetValue(s->desc, DFTI_BACKWARD_SCALE, 1.0 / p->n)) return 0;
    return DftiCommitDescriptor(s->desc) == 0;
}
static inline void release_plan(NperfPlan *p) {
    MklPlan *s = p->state;
    if (!s) return;
    if (s->desc) DftiFreeDescriptor(&s->desc);
    free(s->input);
    free(s);
}
static inline int run_plan(NperfPlan *p, const void *input, void *output) {
    MklPlan *s = p->state;
    memcpy(s->input, input, (size_t)p->inputs * (p->bits / 8));
    return p->kind == NPERF_FFT || p->kind == NPERF_RFFT
        ? DftiComputeForward(s->desc, s->input, output)
        : DftiComputeBackward(s->desc, s->input, output);
}
