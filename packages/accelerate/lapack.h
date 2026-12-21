#pragma once
#include <vecLib/lapack.h>
#include <limits.h>
#include <stdlib.h>

_Static_assert(sizeof(__LAPACK_int)==4,"LP64 required");

// Instantiate the same row-major adapter for both real precisions.
#define Real float
#define API(name) LAPACKE_s##name
#define F(name) s##name##_
#include "lapack.inc"
#undef F
#undef API
#undef Real
#define Real double
#define API(name) LAPACKE_d##name
#define F(name) d##name##_
#include "lapack.inc"
#undef F
#undef API
#undef Real
