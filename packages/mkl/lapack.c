#include "lapack.h"
// MKL has the LASSQ kernels but no LAPACKE wrappers for them.
#define LASSQ(p, type, real) \
  void p##lassq_(const int *, const type *, const int *, real *, real *); \
  int LAPACKE_##p##lassq(int n, type *x, int incx, real *scale, real *sumsq) { \
    p##lassq_(&n, x, &incx, scale, sumsq); \
    return 0; \
  }
LASSQ(s, float, float)
LASSQ(d, double, double)
LASSQ(c, float _Complex, float)
LASSQ(z, double _Complex, double)
