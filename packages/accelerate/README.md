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

Requires macOS 13.3 or later and the Accelerate SDK. The `trsyl3` routines need macOS 15 at runtime and an SDK for macOS 15 or later to build. They return -1010 on earlier versions. The LAPACK adapter passes column-major arrays directly to Accelerate. It packs logical row-major elements into column-major scratch storage and queries workspace sizes. No OpenBLAS installation is required.

For [issue #1](https://github.com/nperf/nperf/issues/1), Accelerate returned silent incorrect results on macOS 26.7.3 in six complex-double routines: `zgejsv`, `zgesvj`, `zhetri2x`, `zhetrf_aa_2stage`, `zhetrs_aa_2stage`, and `zhesv_aa_2stage`. Until earlier OS versions are verified, these routines require **macOS 27.3 or later** (the observed-good baseline). On earlier systems they return -1010 before changing any buffers. The status convention is the same as the existing `trsyl3` runtime restriction. The affected `zlassq` routine instead computes the scaled sum of squares over the real and imaginary components using Accelerate's double-precision `dlassq`. No alternate provider is selected silently. Direct diagnostic results and public adapter restrictions are tracked separately.

## FFT

Use `import { fft } from '@nperf/accelerate'` and call `fft.rfft(samples)`, or select `NPERF_FFT=accelerate` with `@nperf/fft`. The vDSP adapter uses radix-2 transforms for power-of-two sizes, corrects the packed real spectrum layout and scaling, and uses Bluestein convolution on a padded vDSP FFT for other lengths. No FFTW installation is required.

## Vector math

The provider exposes [vForce](https://nperf.github.io/nperf/#api/vvexp) and [vDSP](https://nperf.github.io/nperf/#api/vDSP_vaddD) with C argument order. vForce reads the length from an Int32Array. vDSP uses bigint lengths and strides measured in elements.

```ts
import { vforce, vdsp } from '@nperf/accelerate'
const x = Float64Array.of(0, 1, 2)
const y = new Float64Array(x.length)
const z = new Float64Array(x.length)
vforce.vvexp(y, x, Int32Array.of(x.length))
vdsp.vDSP_vaddD(x, 1n, y, 1n, z, 1n, BigInt(x.length))
```
