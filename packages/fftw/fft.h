#pragma once
#include <nperf_fft.h>
#include <fftw3.h>
#include <pthread.h>

// Serialize planning and destruction across workers sharing this addon.
// Execution operates on independent plans and never takes the planner lock.
static pthread_mutex_t planner = PTHREAD_MUTEX_INITIALIZER;

#define Real float
#define FFTW(name) fftwf_##name
#define Local(name) name##_f32
#include "fft.inc"
#undef Real
#undef FFTW
#undef Local

#define Real double
#define FFTW(name) fftw_##name
#define Local(name) name##_f64
#include "fft.inc"
#undef Real
#undef FFTW
#undef Local

static inline int setup_plan(NperfPlan *p) {
    pthread_mutex_lock(&planner);
    int ok=p->bits==32 ? setup_f32(p) : setup_f64(p);
    pthread_mutex_unlock(&planner);
    return ok;
}
static inline void release_plan(NperfPlan *p) {
    pthread_mutex_lock(&planner);
    if (p->bits==32) release_f32(p); else release_f64(p);
    pthread_mutex_unlock(&planner);
}
static inline int run_plan(NperfPlan *p,const void *input,void *output) {
    if (p->bits==32) run_f32(p,input,output); else run_f64(p,input,output);
    return 0;
}
