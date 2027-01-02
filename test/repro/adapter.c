// A forced-restriction build makes the public adapter's fail-closed paths
// testable on a newer macOS. No private provider symbol or JS runtime needed.
#include "lapack.h"
#include <assert.h>
#include <limits.h>
#include <math.h>
#include <stdio.h>
#include <string.h>

typedef __LAPACK_double_complex z;

static void guards(void) {
    z a[32], b[32], u[32], v[32], tb[32];
    double s[16], stat[16];
    int ipiv[16], ipiv2[16], istat[16];
    memset(a, 0x11, sizeof a); memset(b, 0x22, sizeof b);
    memset(u, 0x33, sizeof u); memset(v, 0x44, sizeof v);
    memset(tb, 0x55, sizeof tb); memset(s, 0x66, sizeof s);
    memset(stat, 0x77, sizeof stat); memset(ipiv, 0x11, sizeof ipiv);
    memset(ipiv2, 0x22, sizeof ipiv2); memset(istat, 0x33, sizeof istat);
    // Compare every byte, including padding and all outputs, after each call.
    unsigned char before[sizeof a + sizeof b + sizeof u + sizeof v + sizeof tb +
                         sizeof s + sizeof stat + sizeof ipiv + sizeof ipiv2 + sizeof istat];
    unsigned char after[sizeof before];
#define SNAPSHOT(out) do { \
    size_t off = 0; \
    const void *ptrs[] = {a,b,u,v,tb,s,stat,ipiv,ipiv2,istat}; \
    const size_t sizes[] = {sizeof a,sizeof b,sizeof u,sizeof v,sizeof tb, \
        sizeof s,sizeof stat,sizeof ipiv,sizeof ipiv2,sizeof istat}; \
    for (size_t j=0;j<sizeof sizes/sizeof *sizes;++j) { \
        memcpy((out)+off,ptrs[j],sizes[j]); off+=sizes[j]; \
    } \
} while(0)
#define CHECK(call) do { \
    SNAPSHOT(before); \
    assert((call) == -1010); \
    SNAPSHOT(after); \
    assert(memcmp(before, after, sizeof before) == 0); \
} while(0)
    for (int layout=101; layout<=102; ++layout) {
        CHECK(LAPACKE_zgejsv(layout,'C','U','V','N','N','N',2,2,a,2,s,u,2,v,2,stat,istat));
        CHECK(LAPACKE_zgesvj(layout,'G','U','V',2,2,a,2,s,2,v,2,stat));
        CHECK(LAPACKE_zhetri2x(layout,'U',2,a,2,ipiv,1));
    }
    CHECK(LAPACKE_zhetrf_aa_2stage(102,'U',2,a,2,tb,8,ipiv,ipiv2));
    CHECK(LAPACKE_zhetrs_aa_2stage(102,'U',2,1,a,2,tb,8,ipiv,ipiv2,b,2));
    CHECK(LAPACKE_zhesv_aa_2stage(102,'U',2,1,a,2,tb,8,ipiv,ipiv2,b,2));
    puts("All six guarded adapters return -1010 without writing any buffer");
#undef CHECK
#undef SNAPSHOT
}

static void lassq(void) {
    const double values[] = {1e300, -1e-300, -3e299, 2e299, 1e-100, 4e299};
    for (int test=0; test<3; ++test) {
        int n=test==2?1:3, incx=test==2?INT_MAX:test+1;
        z x[5];
        double unwanted[2]={NAN,NAN};
        for (size_t i=0;i<sizeof x/sizeof *x;++i) memcpy(x+i,unwanted,sizeof unwanted);
        for (int i=0;i<n;++i)
            memcpy(x+(size_t)i*incx,values+2*i,2*sizeof(double));
        double scale=1e299,sumsq=3,expected=scale*sqrt(sumsq);
        for (int i=0;i<2*n;++i) expected=hypot(expected,values[i]);
        assert(LAPACKE_zlassq(n,x,incx,&scale,&sumsq)==0);
        assert(fabs((scale/expected)*sqrt(sumsq)-1)<1e-10);
    }
    puts("zlassq preserves the accumulated norm for contiguous, strided and INT_MAX-increment inputs");
}

int main(void) {
    guards();
    lassq();
    return 0;
}
