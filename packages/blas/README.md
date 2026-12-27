# @nperf/blas

[API reference](https://nperf.github.io/nperf/#api/cblas_dgemm) · [Benchmarks](https://nperf.github.io/nperf/)

Import the operation directly from `@nperf/blas`. The backend export reports the selected implementation. Use full C symbols and pass all arguments explicitly. Matrices use row-major layout (101), LP64 integer arguments and explicit leading dimensions. Native operations may overwrite inputs.

## Installation

```sh
npm install @nperf/blas @nperf/openblas
```

On macOS you can use `@nperf/accelerate` instead. npm selects the platform addon.

## Browser

Install `@nperf/blas` and `@nperf/openblas-wasm`. Bundlers that honor the `browser` export condition select Wasm automatically. Target ES modules with top-level await.

```js
import { cblas_dgemm } from '@nperf/blas'
const a = new Float64Array([1, 2, 3, 4])
const c = new Float64Array(4)
cblas_dgemm(101, 111, 111, 2, 2, 2, 1, a, 2, a, 2, 0, c, 2)
console.log(c) // [7, 10, 15, 22]
```

## Development

From the [workspace root](../../README.md), run `npm test` to build and test the workspace.
After building, use `npm test -w @nperf/blas` or `npm run bench -w @nperf/blas`.
Run `npm run bench` at the root to compare all enabled providers.

Refresh declarations with `npm run sync -- blas packages/openblas/build/blas/index.d.ts` at the root.
