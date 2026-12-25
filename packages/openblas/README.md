# @nperf/openblas

Install with `npm install @nperf/openblas`. The provider can be used directly without installing any API packages. Shared specifications and bindgen are development dependencies.

```ts
import { blas, lapack } from '@nperf/openblas'
const x = new Float64Array([3, 4])
console.log(blas.cblas_ddot(2, x, 1, x, 1)) // 25
const a = new Float64Array([3, 1, 1, 2])
const rhs = new Float64Array([9, 8])
const info = lapack.LAPACKE_dgesv(101, 2, 1, a, 2, new Int32Array(2), rhs, 1)
if (info !== 0) throw Error('LAPACKE_dgesv failed with status ' + info)
console.log(rhs) // [2, 3]
```

Run `npm test` from the [workspace root](../../README.md). After building, use `npm test -w @nperf/openblas` for this provider.

Requires OpenBLAS with CBLAS and LAPACKE headers. On macOS install with `brew install openblas`. Set `OPENBLAS_PREFIX` for custom locations. On Linux provide liblapacke as well. The native package links dynamically and requires compatible shared libraries at runtime.
