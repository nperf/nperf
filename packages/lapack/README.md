# @nperf/lapack

Import the operation directly from `@nperf/lapack`. The backend export reports the selected implementation. The short operation names and full C symbols are references to the same functions. Matrices use row-major layout (101), LP64 integer arguments and explicit leading dimensions. Native operations may overwrite inputs.

For browsers, install `@nperf/lapack` and `@nperf/openblas-wasm`. Keep the same imports. Bundlers that support the `browser` export condition automatically select Wasm. Target ES modules with top-level await and SIMD128.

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
