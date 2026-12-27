#include <emscripten/emscripten.h>
#include "hwy/highway.h"
#include "hwy/contrib/math/math-inl.h"

namespace hn = hwy::HWY_NAMESPACE;

template<class T, class F>
void map(const T* x, const T* y, T* z, size_t n, F fn) {
  const hn::ScalableTag<T> d;
  const size_t lanes = hn::Lanes(d);
  size_t i = 0;
  for (; i + lanes <= n; i += lanes) {
    hn::StoreU(fn(d, hn::LoadU(d, x+i), hn::LoadU(d, y+i)), d, z+i);
  }
  if (i < n) {
    hn::StoreN(fn(d, hn::LoadN(d, x+i, n-i), hn::LoadN(d, y+i, n-i)), d, z+i, n-i);
  }
}

#define KERNEL(name, type, expr) \
  extern "C" EMSCRIPTEN_KEEPALIVE void name(const type* x, const type* y, type* z, size_t n) { \
    map(x, y, z, n, [](auto d, auto a, auto b) { return expr; }); \
  }
#define BOTH(name, expr) KERNEL(name##32, float, expr) KERNEL(name##64, double, expr)
BOTH(exp, hn::Exp(d, a))
BOTH(log, hn::Log(d, a))
BOTH(sin, hn::Sin(d, a))
BOTH(sqrt, hn::Sqrt(a))
BOTH(add, hn::Add(a, b))
