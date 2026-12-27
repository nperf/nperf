# @nperf/lapack

[API reference](https://nperf.github.io/nperf/#api/gesv) · [Benchmarks](https://nperf.github.io/nperf/)

Import the operation directly from `@nperf/lapack`. The backend export reports the selected implementation. Short names select single or double precision from your typed arrays. You can also use the original C symbols. Pass all arguments explicitly, including the layout and leading dimensions. For a dense matrix, use the row stride with `RowMajor` (101) and the column stride with `ColMajor` (102). The new formats require a matching build of the API and provider from main. Native operations may overwrite inputs.

For browsers, install `@nperf/lapack` and `@nperf/openblas-wasm`. Keep the same imports. Bundlers that support the `browser` export condition automatically select Wasm. Target ES modules with top-level await and SIMD128.

The solver overwrites both arrays. On success the solution is in `x`.

```js
import { gesv, ColMajor } from '@nperf/lapack'
const a = new Float64Array([3, 1, 1, 2])
const x = new Float64Array([9, 8])
const info = gesv(ColMajor, 2, 1, a, 2, new Int32Array(2), x, 2)
if (info !== 0) throw Error('gesv failed with status ' + info)
console.log(x) // [2, 3]
```

## Installation

```sh
npm install @nperf/lapack @nperf/openblas
```

On macOS you can use `@nperf/accelerate` instead. npm selects the platform addon.

## Development

From the [workspace root](../../README.md), run `npm test` to build and test the workspace.
After building, use `npm test -w @nperf/lapack` or `npm run bench -w @nperf/lapack`.
Run `npm run bench` at the root to compare all enabled providers.

Refresh declarations with `npm run sync -- lapack packages/openblas/build/lapack/index.d.ts` at the root.
