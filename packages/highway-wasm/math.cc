#include <emscripten/emscripten.h>
#include "hwy/highway.h"
#include "hwy/contrib/math/math-inl.h"

namespace hn = hwy::HWY_NAMESPACE;

// Return false for inputs outside the accuracy range of Highway math.
// The caller retries that vector with JavaScript before publishing any output.
template<class T, class F>
bool map(const T* x, const T* y, T* z, size_t n, F fn) {
  const hn::ScalableTag<T> d;
  const size_t lanes = hn::Lanes(d);
  for (size_t i = 0; i < n; i += lanes) {
    const size_t count = n-i < lanes ? n-i : lanes;
    auto load = [&](const T* p) {
      return count == lanes ? hn::LoadU(d, p+i) :
        hn::IfThenElse(hn::FirstN(d,count),hn::LoadN(d,p+i,count),hn::Set(d,T(1)));
    };
    auto result = hn::Zero(d);
    if (!fn(d, load(x), load(y), result)) return false;
    if (count == lanes) hn::StoreU(result, d, z+i);
    else hn::StoreN(result, d, z+i, count);
  }
  return true;
}

#define KERNEL(name, type, valid, expr) \
  extern "C" EMSCRIPTEN_KEEPALIVE int name(const type* x, const type* y, type* z, size_t n) { \
    return map(x,y,z,n,[](auto d,auto a,auto b,auto& out) { \
      if (!(valid)) return false; \
      out = expr; return true; \
    }); \
  }
#define BOTH(name, valid, expr) KERNEL(name##32,float,valid,expr) KERNEL(name##64,double,valid,expr)
#define BOUNDED(limit) hn::AllTrue(d,hn::Le(hn::Abs(a),hn::Set(d,limit)))
#define POSITIVE hn::AllTrue(d,hn::And(hn::IsFinite(a),hn::Gt(a,hn::Zero(d))))
// Highway's polynomial may turn -0 into +0. Preserve the JS sign at zero.
#define KEEP_ZERO(result) hn::IfThenElse(hn::Eq(a,hn::Zero(d)),a,result)
BOTH(sin, BOUNDED(39000), KEEP_ZERO(hn::Sin(d,a)))
BOTH(cos, BOUNDED(39000), hn::Cos(d,a))
BOTH(exp, BOUNDED(sizeof(*x)==4?87:706), hn::Exp(d,a))
BOTH(expm1, BOUNDED(sizeof(*x)==4?87:706), KEEP_ZERO(hn::Expm1(d,a)))
BOTH(log, POSITIVE, hn::Log(d,a))
BOTH(log2, POSITIVE, hn::Log2(d,a))
BOTH(log10, POSITIVE, hn::Log10(d,a))
BOTH(log1p, POSITIVE, hn::Log1p(d,a))
BOTH(sqrt, true, hn::Sqrt(a))
BOTH(abs, true, hn::Abs(a))
BOTH(ceil, true, hn::Ceil(a))
BOTH(floor, true, hn::Floor(a))
BOTH(add, true, hn::Add(a,b))
BOTH(sub, true, hn::Sub(a,b))
BOTH(mul, true, hn::Mul(a,b))
BOTH(div, true, hn::Div(a,b))
