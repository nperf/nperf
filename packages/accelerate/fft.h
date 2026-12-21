#pragma once
#include <nperf_fft.h>
#include <vecLib/vDSP.h>
#include <math.h>

#define Real float
#define Split DSPSplitComplex
#define Setup FFTSetup
#define DSP(name) vDSP_##name
#define Local(name) name##_f32
#include "fft.inc"
#undef Real
#undef Split
#undef Setup
#undef DSP
#undef Local

#define Real double
#define Split DSPDoubleSplitComplex
#define Setup FFTSetupD
#define DSP(name) vDSP_##name##D
#define Local(name) name##_f64
#include "fft.inc"
#undef Real
#undef Split
#undef Setup
#undef DSP
#undef Local

static inline int setup_plan(NperfPlan *p) {
    return p->bits==32 ? setup_f32(p) : setup_f64(p);
}
static inline void release_plan(NperfPlan *p) {
    if (p->bits==32) release_f32(p); else release_f64(p);
}
static inline int run_plan(NperfPlan *p,const void *input,void *output) {
    if (p->bits==32) run_f32(p,input,output); else run_f64(p,input,output);
    return 0;
}
