#include "lapack.h"
#include <limits.h>
#include <stdlib.h>
#include <string.h>

_Static_assert(sizeof(__LAPACK_int)==4,"LP64 required");
_Static_assert(sizeof(__LAPACK_float_complex)==2*sizeof(float),"complex float ABI");
_Static_assert(sizeof(__LAPACK_double_complex)==2*sizeof(double),"complex double ABI");

// zlassq on an affected Accelerate build loses the scale at large magnitudes.
// The scaled sum of squares invariant is additive over real and imaginary
// components. dlassq preserves it without squaring the original large values.
static int np_zlassq(int n, const __LAPACK_double_complex *x, int incx,
                     double *scale, double *sumsq) {
    if (n <= 0) return 0;
    if (incx <= 0) return -3;
    const double *parts = (const double *)x;
    if (incx == 1 && n <= INT_MAX / 2) {
        int count = 2 * n, one = 1;
        dlassq_(&count, parts, &one, scale, sumsq);
    } else if (incx <= INT_MAX / 2) {
        int stride = 2 * incx;
        dlassq_(&n, parts, &stride, scale, sumsq);
        dlassq_(&n, parts + 1, &stride, scale, sumsq);
    } else {
        // Avoid integer overflow in the real stride for valid large-stride
        // views, including a one-element view with INT_MAX increment.
        int count = 2, one = 1;
        for (int i = 0; i < n; ++i) {
            double pair[2];
            memcpy(pair, x + (size_t)i * (size_t)incx, sizeof(pair));
            dlassq_(&count, pair, &one, scale, sumsq);
        }
    }
    return 0;
}

static inline void np_free(void *slot) {
    void *p;
    memcpy(&p,slot,sizeof(p));
    free(p);
}
#define TEMP(type,x,size) \
    type *x __attribute__((cleanup(np_free))) = calloc((size),sizeof(type)); \
    if (!x) return -1010

// Only row-major inputs need a temporary. Never copy padding.
#define DENSE(type,x,ld,r,c) \
    size_t x##Rows=(r), x##Cols=(c), x##Stride=ld; \
    type *x##Original __attribute__((unused))=(type *)x; \
    type *x##Copy __attribute__((cleanup(np_free)))=NULL; \
    if(layout==101){ \
        x##Copy=calloc(x##Rows*x##Cols,sizeof(type)); \
        if(!x##Copy) return -1010; \
        for(size_t i=0;i<x##Rows;i++) for(size_t j=0;j<x##Cols;j++) \
            x##Copy[j*x##Rows+i]=x[i*x##Stride+j]; \
        x=x##Copy; ld=(int)x##Rows; \
    }
#define RESTORE(x) if(x##Copy) \
    for(size_t i=0;i<x##Rows;i++) for(size_t j=0;j<x##Cols;j++) \
        x##Original[i*x##Stride+j]=x##Copy[j*x##Rows+i]

// Reorder the stored triangle without conjugating its entries.
#define TRIANGLE(dst,src,pack,dim) do { \
    size_t k=0; \
    for(size_t i=0;i<(size_t)dim;i++) \
        for(size_t j=uplo=='U'?i:0;j<(uplo=='U'?(size_t)dim:i+1);j++,k++){ \
            size_t q=uplo=='U'?j*(j+1)/2+i:j*(2*(size_t)dim-j-1)/2+i; \
            dst[pack?q:k]=src[pack?k:q]; \
        } \
} while(0)
#define PACKED(type,x,dim) \
    type *x##Original __attribute__((unused))=(type *)x; \
    type *x##Packed __attribute__((cleanup(np_free)))=NULL; \
    if(layout==101){ \
        x##Packed=calloc((size_t)dim*(dim+1ULL)/2,sizeof(type)); \
        if(!x##Packed) return -1010; \
        TRIANGLE(x##Packed,x,1,dim); x=x##Packed; \
    }
#define UNPACK(x,dim) if(x##Packed) TRIANGLE(x##Original,x##Packed,0,dim)
#define MINIMUM(x,y) ((x)<(y)?(x):(y))
#define MAXIMUM(x,y) ((x)>(y)?(x):(y))
#include "lapack.inc"
