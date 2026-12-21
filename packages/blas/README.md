# @nperf/blas

Import the operation directly from `@nperf/blas`. The backend export reports the selected implementation. The short operation names and full C symbols are references to the same functions. Matrices use row-major layout (101), LP64 integer arguments and explicit leading dimensions. Native operations may overwrite inputs.

## Installation

```sh
npm install @nperf/blas @nperf/openblas
```

On macOS you can use `@nperf/accelerate` instead. npm selects the platform addon.

## Development

From the [workspace root](../../README.md), run `npm test` to build and test the workspace.
After building, use `npm test -w @nperf/blas` or `npm run bench -w @nperf/blas`.
Run `npm run bench` at the root to compare all enabled providers.

Refresh declarations with `npm run sync -- blas packages/openblas/build/blas/index.d.ts` at the root.
