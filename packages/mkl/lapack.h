// MKL's complex structs have the same x64 calling convention as C complex types.
#define lapack_complex_float float _Complex
#define lapack_complex_double double _Complex
#include <mkl_lapacke.h>
_Static_assert(sizeof(MKL_INT)==4,"LP64 MKL required");
int LAPACKE_slassq(int n, float *x, int incx, float *scale, float *sumsq);
int LAPACKE_dlassq(int n, double *x, int incx, double *scale, double *sumsq);
int LAPACKE_classq(int n, float _Complex *x, int incx, float *scale, float *sumsq);
int LAPACKE_zlassq(int n, double _Complex *x, int incx, double *scale, double *sumsq);
