# @nperf/mkl

Intel oneMKL for Linux x64. Install the APIs you use and `@nperf/mkl`. Set `NPERF_BACKEND=mkl` for all three APIs, or import `{ blas, lapack, fft }` from this package directly.

Build with the LP64 CBLAS and LAPACKE interfaces and DFTI. Set `MKLROOT` to the directory containing include and lib. Make the LP64 interface, sequential and core shared libraries available to the dynamic loader at runtime. Explicit linkage avoids conflicts with FFTW in mixed applications. ILP64 is incompatible with the argument widths and pivot buffers.

The native package does not include Intel libraries. See the [CI setup](../../.github/workflows/test.yml) for an example using the Intel Python wheels in a virtual environment.

## Vector math

The workspace build exposes [oneMKL VML](https://nperf.github.io/nperf/#api/vdExp) in LP64 mode. Supply a separate output buffer.

```ts
import { vml } from '@nperf/mkl'
const x = Float64Array.of(0, 1, 2)
const y = new Float64Array(x.length)
vml.vdExp(x.length, x, y)
```
