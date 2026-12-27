# @nperf/math

Elementwise Float32Array and Float64Array math. Use the same imports in Node and browsers.

```ts
import * as math from '@nperf/math'

const x = Float64Array.of(0, 1, 2)
const y = math.sin(x)
const out = new Float64Array(x.length)
math.add(x, y, out)
```

Omit the last argument to allocate a result or supply a separate output array to reuse storage. All arrays must have matching precision and length. Results are floating-point approximations and can differ between providers.

Node tries the installed Accelerate provider on macOS, or MKL followed by AOCL on Linux x64. Set NPERF_MATH to accelerate, mkl, aocl, highway-wasm or javascript to select a provider. Browsers and Node without a matching native installation use the bundled Highway SIMD module when supported. Unsupported operations and inputs outside the Highway kernel range fall back to JavaScript. The backend export reports the selected provider.

[Reference](https://nperf.github.io/nperf/#api/sin)
