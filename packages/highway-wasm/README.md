# @nperf/highway-wasm

SIMD128 backend for [@nperf/math](../math). The embedded module is built from math.cc with Highway 1.3.0 and Emscripten 4.0.23. Rebuild with `npm run rebuild` in this directory using Docker and Git. The generated JavaScript is checked in so normal builds work offline. Highway is distributed under the included Apache 2.0 license.

Synchronous calls reuse linear memory at the high-water mark. Inputs and outputs are ordinary JS typed arrays. A kernel returns false for unsupported functions, unsupported SIMD, oversized requests or values outside the supported math range. The public math package handles fallback.
