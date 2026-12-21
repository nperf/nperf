#if __has_include(<cblas-netlib.h>)
#include <cblas-netlib.h>
#else
#include <cblas.h>
#endif
_Static_assert(sizeof(CBLAS_INT)==4,"LP64 Netlib required");
