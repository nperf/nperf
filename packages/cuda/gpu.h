#pragma once
#include <nperf_fft.h>

typedef struct GpuContext GpuContext;
typedef struct GpuBuffer GpuBuffer;
int gpu_stats(GpuContext *ctx, int reset, double *values);
int gpu_probe(void);
GpuContext *gpu_context(void);
void gpu_close(GpuContext *ctx);
GpuBuffer *gpu_alloc(GpuContext *ctx, int n, int bits);
void gpu_free(GpuBuffer *buf);
int gpu_write(GpuBuffer *buf, int size, int width, int pitch, const unsigned char *bytes);
int gpu_read(GpuBuffer *buf, int size, int width, int pitch, unsigned char *bytes);
int gpu_vector(GpuContext *ctx, int op, int n, double alpha, GpuBuffer *x, int incx, GpuBuffer *y,
               int incy, double *result);
int gpu_gemm(GpuContext *ctx, int ta, int tb, int m, int n, int k, double alpha, GpuBuffer *a,
             int lda, GpuBuffer *b, int ldb, double beta, GpuBuffer *c, int ldc);
int gpu_gesv(GpuContext *ctx, int n, int nrhs, GpuBuffer *a, int lda, int *pivots, GpuBuffer *b,
             int ldb);
int gpu_solve(GpuContext *ctx, int n, int nrhs, GpuBuffer *a, GpuBuffer *b, GpuBuffer *out);
int gpu_transform(NperfPlan *plan, GpuBuffer *input, GpuBuffer *output);

int gpu_plan_init(NperfPlan *p);
void gpu_plan_free(NperfPlan *p);
int gpu_plan_host(NperfPlan *p, const void *input, void *output);
static inline int setup_plan(NperfPlan *p) { return gpu_plan_init(p); }
static inline void release_plan(NperfPlan *p) { gpu_plan_free(p); }
static inline int run_plan(NperfPlan *p, const void *x, void *y) { return gpu_plan_host(p, x, y); }
