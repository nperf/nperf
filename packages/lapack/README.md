# @nperf/lapack

[API reference](https://nperf.github.io/nperf/#api/LAPACKE_dgesv) · [Benchmarks](https://nperf.github.io/nperf/)

Import the operation directly from `@nperf/lapack`. The backend export reports the selected implementation. Use full C symbols and pass all arguments explicitly. Matrices use row-major layout (101), LP64 integer arguments and explicit leading dimensions. Native operations may overwrite inputs.

For browsers, install `@nperf/lapack` and `@nperf/openblas-wasm`. Keep the same imports. Bundlers that support the `browser` export condition automatically select Wasm. Target ES modules with top-level await and SIMD128.

The solver overwrites both arrays. On success the solution is in `x`.

```js
import { LAPACKE_dgesv } from '@nperf/lapack'
const a = new Float64Array([3, 1, 1, 2])
const x = new Float64Array([9, 8])
const info = LAPACKE_dgesv(101, 2, 1, a, 2, new Int32Array(2), x, 1)
if (info !== 0) throw Error('LAPACKE_dgesv failed with status ' + info)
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
