# @nperf/blas

[API reference](https://nperf.github.io/nperf/#api/gemm) · [Benchmarks](https://nperf.github.io/nperf/)

Import the operation directly from `@nperf/blas`. The backend export reports the selected implementation. Short names select single or double precision from your typed arrays. You can also use the original C symbols. Pass all arguments explicitly, including the layout and leading dimensions. For a dense matrix, use the row stride with `RowMajor` (101) and the column stride with `ColMajor` (102). The new formats require a matching build of the API and provider from main. Native operations may overwrite inputs.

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

## Development

From the [workspace root](../../README.md), run `npm test` to build and test the workspace.
After building, use `npm test -w @nperf/blas` or `npm run bench -w @nperf/blas`.
Run `npm run bench` at the root to compare all enabled providers.

Refresh declarations with `npm run sync -- blas packages/openblas/build/blas/index.d.ts` at the root.
