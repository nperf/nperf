# @nperf/fft

[API reference](https://nperf.github.io/nperf/#api/rfft) · [Benchmarks](https://nperf.github.io/nperf/#benchmarks)

One-dimensional typed-array transforms. Select a provider before startup with `NPERF_FFT=accelerate` or `NPERF_FFT=fftw`. The default prefers an installed Accelerate package on macOS and falls back to FFTW. Set the FFT override when the global backend only supplies linear algebra.

For browsers, install `@nperf/fft` and `@nperf/pocketfft-wasm`. Keep the same imports. Bundlers that support the `browser` export condition automatically select Wasm. Target ES modules with top-level await and SIMD128.

```ts
import { fft, ifft, rfft, irfft, plan, backend } from '@nperf/fft'

const z = new Float32Array([1, 0, 0, 1]) // two complex numbers
const copy = ifft(fft(z))
const x = new Float64Array([1, 2, 3, 4, 5])
const spectrum = rfft(x)
irfft(spectrum, new Float64Array(x.length)) // specify odd length via output

const p = plan('rfft', 1024, 'float32')
const input = new Float32Array(1024)
const bins = new Float32Array(1026)
try {
  p.execute(input, bins)
} finally {
  p.dispose()
}
```

All transforms accept `(input, output?)` and return the output buffer. Use nonoverlapping Float32Array or Float64Array views of the same precision. Inputs are preserved. Complex arrays use interleaved real and imaginary values. Forward transforms use a negative exponent and no scaling. Inverse transforms divide by N.

| Function | Input elements | Output elements |
| --- | ---: | ---: |
| fft, ifft | 2N | 2N |
| rfft | N | 2 × (floor(N / 2) + 1) |
| irfft | 2 × (floor(N / 2) + 1) | N |

By default irfft assumes even N (one bin gives N=1). For odd lengths pass a correctly sized output or an explicit plan. DC and the even-length Nyquist bin are real. Transform lengths can be 1 through 2^26, subject to available memory.

The convenience functions cache the last plan per transform. `clearCache()` frees those four slots. For repeated work use `plan(kind, n, precision)` with explicit sample count and optional precision (default float64). Pass preallocated output to avoid JS array allocation. Plans own native scratch storage. Call `dispose()` when finished.

## Installation

```sh
npm install @nperf/fft @nperf/fftw
```

On macOS you can use `@nperf/accelerate` instead. npm selects the platform addon.

## Development

From the [workspace root](../../README.md), run `npm test` to build and test the workspace.
After building, use `npm test -w @nperf/fft` or `npm run bench -w @nperf/fft`.
Run `npm run bench` at the root to compare all enabled providers.

See [FFT benchmarks](benchmarks/README.md).
