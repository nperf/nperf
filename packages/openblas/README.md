# @nperf/openblas

Install with `npm install @nperf/openblas`. The provider can be used directly without installing any API packages. Shared specifications and bindgen are development dependencies.

```ts
import { blas, lapack } from '@nperf/openblas'
const x = new Float64Array([3, 4])
console.log(blas.ddot(2, x, 1, x, 1)) // 25
console.log(lapack.solve(new Float64Array([3, 1, 1, 2]), new Float64Array([9, 8])))
```

Run `npm test` from the [workspace root](../../README.md). After building, use `npm test -w @nperf/openblas` for this provider.

Requires OpenBLAS with CBLAS and LAPACKE headers. On macOS install with `brew install openblas`. Set `OPENBLAS_PREFIX` for custom locations. On Linux provide liblapacke as well. The native package links dynamically and requires compatible shared libraries at runtime.
