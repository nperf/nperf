#pragma once
#include <stdlib.h>
#include <string.h>

// The provider owns scratch storage. Never retain a JS buffer between calls.
enum { NPERF_FFT, NPERF_IFFT, NPERF_RFFT, NPERF_IRFFT };
typedef struct {
    int n, kind, bits, inputs, outputs;
    void *state;
} NperfPlan;

static inline int setup_plan(NperfPlan *p);
static inline void release_plan(NperfPlan *p);
static inline int run_plan(NperfPlan *p, const void *input, void *output);

static inline void nperf_fft_destroy(NperfPlan *p) {
    release_plan(p);
    free(p);
}

static inline NperfPlan *nperf_fft_create(int kind, int n, int bits) {
    if (kind < 0 || kind > 3 || n < 1 || n > (1<<26) || (bits!=32 && bits!=64)) return NULL;
    NperfPlan *p=calloc(1,sizeof *p);
    if (!p) return NULL;
    p->kind=kind;
    p->n=n;
    p->bits=bits;
    int spectrum=2*(n/2+1);
    p->inputs=kind==NPERF_RFFT ? n : kind==NPERF_IRFFT ? spectrum : 2*n;
    p->outputs=kind==NPERF_IRFFT ? n : kind==NPERF_RFFT ? spectrum : 2*n;
    if (!setup_plan(p)) { nperf_fft_destroy(p); return NULL; }
    return p;
}

// Bindgen validates actual view capacities. Check the caller-supplied counts
// against the native plan too, including calls made through the raw exports.
static inline int nperf_fft_f32(NperfPlan *p, int ni, const float *input, int no, float *output) {
    if (p->bits!=32 || p->inputs!=ni || p->outputs!=no) return -1;
    return run_plan(p,input,output);
}
static inline int nperf_fft_f64(NperfPlan *p, int ni, const double *input, int no, double *output) {
    if (p->bits!=64 || p->inputs!=ni || p->outputs!=no) return -1;
    return run_plan(p,input,output);
}
