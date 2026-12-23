#pragma once
#include <nperf_fft.h>

void *pocket_create(int n, int bits, int real);
void pocket_destroy(void *state, int bits, int real);
void pocket_run(void *state, int kind, int n, int bits, const void *input, void *output);

static inline int setup_plan(NperfPlan *p) {
    p->state = pocket_create(p->n, p->bits, p->kind >= NPERF_RFFT);
    return p->state != NULL;
}
static inline void release_plan(NperfPlan *p) {
    pocket_destroy(p->state, p->bits, p->kind >= NPERF_RFFT);
}
static inline int run_plan(NperfPlan *p, const void *input, void *output) {
    pocket_run(p->state, p->kind, p->n, p->bits, input, output);
    return 0;
}
