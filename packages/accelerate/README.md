# @nperf/accelerate

Install with `npm install @nperf/accelerate`. The provider can be used directly without installing any API packages. Shared specifications and bindgen are development dependencies.

```ts
import { blas, lapack } from '@nperf/accelerate'
const x = new Float64Array([3, 4])
console.log(blas.cblas_ddot(2, x, 1, x, 1)) // 25
const a = new Float64Array([3, 1, 1, 2])
const rhs = new Float64Array([9, 8])
const info = lapack.LAPACKE_dgesv(101, 2, 1, a, 2, new Int32Array(2), rhs, 1)
if (info !== 0) throw Error('LAPACKE_dgesv failed with status ' + info)
console.log(rhs) // [2, 3]
```

Run `npm test` from the [workspace root](../../README.md). After building, use `npm test -w @nperf/accelerate` for this provider.

Requires macOS 13.3 or later and the Accelerate SDK. The LAPACK adapter packs logical row-major elements into column-major scratch storage and queries workspace sizes. No OpenBLAS installation is required.

## FFT

Use `import { fft } from '@nperf/accelerate'` and call `fft.rfft(samples)`, or select `NPERF_FFT=accelerate` with `@nperf/fft`. The vDSP adapter uses radix-2 transforms for power-of-two sizes, corrects the packed real spectrum layout and scaling, and uses Bluestein convolution on a padded vDSP FFT for other lengths. No FFTW installation is required.
