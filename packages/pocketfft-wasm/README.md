# @nperf/pocketfft-wasm

Install `@nperf/fft` and `@nperf/pocketfft-wasm`. Browser bundlers that honor the browser export condition automatically select this provider. Target ES modules with top-level await and SIMD128.

```js
import { rfft, irfft } from '@nperf/fft'
const signal = new Float64Array([1, 2, 3, 4, 5])
const bins = rfft(signal)
const restored = irfft(bins, new Float64Array(signal.length))
```

The same FFT helpers and reusable plans support real and complex signals in Float32 and Float64. Each call copies the input and output views across the Wasm boundary. Calls are synchronous after import. Use a worker for large workloads. Call `dispose()` on explicit plans and `clearCache()` to release cached plans.

Node applications can set `NPERF_FFT=pocketfft-wasm` or import `{ fft }` from this package directly. The browser entry loads only the FFT module.

Build with Node 24, Docker and a bindgen version supporting Wasm handles. Run `NPERF_PROVIDERS=pocketfft-wasm npm test` in the workspace root. The Dockerfile pins [PocketFFT](https://github.com/mreineck/pocketfft) and includes its license in the package.
