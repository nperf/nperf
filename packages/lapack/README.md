# @nperf/lapack

[API reference](https://nperf.github.io/nperf/#api/gesv) · [Benchmarks](https://nperf.github.io/nperf/)

Import the operation directly from `@nperf/lapack`. The backend export reports the selected implementation. Short names select single or double precision from your typed arrays. You can also use the original C symbols. Pass all arguments explicitly, including the layout and leading dimensions. For a dense matrix, use the row stride with `RowMajor` (101) and the column stride with `ColMajor` (102). Use version 0.4.0 or later of both the API and provider. Native operations may overwrite inputs.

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

## Complex data and output shapes

Prefix a short operation with `c` for interleaved complex arrays. For example, `cgesv` selects `LAPACKE_cgesv` for Float32Array and `LAPACKE_zgesv` for Float64Array. Count matrix dimensions and leading dimensions in complex elements. Real outputs such as singular values and Hermitian eigenvalues have one component per element.

```js
import { cgesv, RowMajor } from '@nperf/lapack'

// (1 + i)x = 2i
const a = Float64Array.of(1, 1)
const b = Float64Array.of(0, 2)
const info = cgesv(RowMajor, 1, 1, a, 1, new Int32Array(1), b, 1)
if (info !== 0) throw Error('cgesv failed with status ' + info)
console.log(b) // [1, 1]
```

- `gels`, `gelsd`, `gelss` and `gelsy` require storage for max(m, n) rows of right-hand sides.
- `gesdd` and `gesvd` accept S for thin vectors, A for full vectors and N to omit vectors. Pass one element for each omitted matrix and use a valid leading dimension. For row-major VT use at least n even when omitted for compatibility with older Netlib versions.
- Some compact outputs are conservatively padded. Use n entries for tridiagonal off-diagonals and min(m, n) for the superb buffer of `gesvd`. Selected eigensolvers require room for n eigenvectors. Pass valid one-based il and iu even for the full range.
- `sbgvd` and `chbgvd` require n ≥ 2 because older LAPACKE versions can underallocate workspace for n = 1. Use `sbgv` or `chbgv` for that case.
- Use column-major storage for `tpmqrt`, `tprfb`, `trsen` and `tgsen`. For `tprfb` use a square A. For `ormrz` and `unmrz` only left application is supported. These restrictions avoid incompatible layout conversions in older providers.
- Real `trsen` and all `tgsna` calls support jobs B and V. For `tgsen`, use jobs 1 through 5. Some LAPACKE releases omit required workspace for the other modes. The two-stage eigensolvers support eigenvalues only.
- Use the pivot array from the matching factorization. Negative pairs identify two-by-two blocks in symmetric or Hermitian indefinite factors. Permutation indices are one-based. Random seeds use four integers between 0 and 4095 and an odd final integer.
- Type declarations show the accepted flags per routine. Only a subset of LAPACKE is exposed. See [coverage](../../README.md#numerical-coverage).

## Development

From the [workspace root](../../README.md), run `npm test` to build and test the workspace.
After building, use `npm test -w @nperf/lapack` or `npm run bench -w @nperf/lapack`.
Run `npm run bench` at the root to compare all enabled providers.

Refresh declarations with `npm run sync -- lapack packages/openblas/build/lapack/index.d.ts` at the root.
