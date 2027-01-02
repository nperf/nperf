# @nperf/blas

[API reference](https://nperf.github.io/nperf/#api/gemm) · [Benchmarks](https://nperf.github.io/nperf/#benchmarks)

Import the operation directly from `@nperf/blas`. The backend export reports the selected implementation. Short names select single or double precision from your typed arrays. You can also use the original C symbols. Pass all arguments explicitly, including the layout and leading dimensions. For a dense matrix, use the row stride with `RowMajor` (101) and the column stride with `ColMajor` (102). Use version 0.5.0 or later of both the API and provider. Native operations may overwrite inputs.

## Installation

```sh
npm install @nperf/blas @nperf/openblas
```

On macOS you can use `@nperf/accelerate` instead. npm selects the platform addon.

## Browser

Install `@nperf/blas` and `@nperf/openblas-wasm`. Bundlers that honor the `browser` export condition select Wasm automatically. Target ES modules with top-level await.

```js
import { gemm, RowMajor, NoTrans } from '@nperf/blas'
const a = new Float64Array([1, 2, 3, 4])
const c = new Float64Array(4)
gemm(RowMajor, NoTrans, NoTrans, 2, 2, 2, 1, a, 2, a, 2, 0, c, 2)
console.log(c) // [7, 10, 15, 22]
```

## Complex data

Use `cgemm`, `cgemv`, `cdotc` and other complex operations with interleaved real and imaginary values. Dimensions, leading dimensions and strides count complex elements. Complex multipliers use a two-component typed array. Real factors such as the multiplier for `crscal` are numbers. Use `ConjTrans` (113) for conjugate transpose where supported.

```js
import { cgemv, RowMajor, ConjTrans } from '@nperf/blas'

const z = (re, im) => Float64Array.of(re, im)
const out = new Float64Array(2)
cgemv(RowMajor, ConjTrans, 1, 1, z(1, 0), z(3, 4), 1, z(0, 1), 1, z(0, 0), out, 1)
console.log(out) // [4, 3]
```

The 144 numerical entry points from the pinned CBLAS header include `cblas_scabs1` and `cblas_dcabs1`, implemented using one-element complex ASUM for portability. The variadic error hook and provider-specific extensions are outside this set.

## Development

From the [workspace root](../../README.md), run `npm test` to build and test the workspace.
After building, use `npm test -w @nperf/blas` or `npm run bench -w @nperf/blas`.
Run `npm run bench` at the root to compare all enabled providers.

Refresh declarations with `npm run sync -- blas packages/openblas/build/blas/index.d.ts` at the root.
