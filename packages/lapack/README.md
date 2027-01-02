# @nperf/lapack

[API reference](https://nperf.github.io/nperf/#api/gesv) · [Benchmarks](https://nperf.github.io/nperf/#benchmarks)

Import the operation directly from `@nperf/lapack`. The backend export reports the selected implementation. Short names select single or double precision from your typed arrays. You can also use the original C symbols. Pass all arguments explicitly, including the layout and leading dimensions. For a dense matrix, use the row stride with `RowMajor` (101) and the column stride with `ColMajor` (102). Use version 0.5.0 or later of both the API and provider. Native operations may overwrite inputs.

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

Prefix a short operation with `c` for interleaved complex arrays. For example, `cgesv` selects `LAPACKE_cgesv` for Float32Array and `LAPACKE_zgesv` for Float64Array. Count matrix dimensions and leading dimensions in complex elements. Pass a complex scalar such as `alpha` as a typed array holding its real and imaginary parts. Real outputs such as singular values and Hermitian eigenvalues have one component per element.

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
- For `tfsm` and `ctfsm` applied from the left, reserve k(k + 1)/2 entries for A with k = max(m, n). LAPACKE checks that many entries for NaN even though A has order m. Row-major left application requires m = n because LAPACKE converts A using order n. Some reference LAPACK releases return -12 for row-major calls unless ldb is also at least m.
- Use the pivot array from the matching factorization. Negative pairs identify two-by-two blocks in symmetric or Hermitian indefinite factors. Permutation indices are one-based. Random seeds use four integers between 0 and 4095 and an odd final integer.
- `gees`, `geesx`, `gges`, `gges3` and `ggesx` take a synchronous selector callback. It receives real numbers, so a complex eigenvalue arrives as two arguments. Pass null with sort N. Condition estimates require sort S. An exception stops further callbacks and leaves the arrays unchanged.
- Use column-major storage for `gesvdq`, `orgtsqr_row`, `ungtsqr_row` and the `_aa_2stage` routines. Row-major LAPACKE wrappers for these pass or discard buffers incorrectly. Row-major `gemlq` applied from the right requires m = n, and row-major `hsein` does not accept starting vectors.
- `gejsv`, `gesvj` and `gesvdq` require m ≥ n and reject infinite, NaN and near-overflow entries. `gejsv` supports jobt N only. For `gejsv` and `gesvj`, multiply the returned singular values by the scale factors in `stat`. Complex `gesvj` with jobv A normalizes the columns of V.
- `zuncsd2by1` rejects problems where m − p is smaller than p, q and m − q. LAPACK 3.12.1 and Accelerate return incorrect factors with status 0 in that case. Use `zuncsd`, or exchange the two blocks, which returns the complementary angles. The `orcsd2by1` and `uncsd2by1` inputs are copied and not modified.
- Accelerate requires macOS 27.3 or later for `zgejsv`, `zgesvj`, `zhetri2x` and `zhe{trf,trs,sv}_aa_2stage` until earlier versions are independently verified. These return -1010 without changing buffers on earlier macOS versions. Accelerate uses its real `dlassq` for `zlassq` to avoid the reported complex scaled-sum failure. See [issue #1](https://github.com/nperf/nperf/issues/1).
- Routines that convert between precisions, exist in one precision or take no arrays keep their LAPACK names, for example `dsgesv`, `dlag2s`, `ztrsyl3` and `dlamch`.
- `ctrsyl3` is not available because the LAPACKE header does not declare it. In `trsyl3`, only untransposed or conjugate-transposed operands are supported for complex data. Accelerate returns -1010 from `trsyl3` before macOS 15.
- Type declarations show the accepted flags per routine. All 1,265 numerical LAPACKE routines are declared. See [coverage](../../README.md#numerical-coverage).

## Provider availability

A total of 1,181 routines are available from every tested provider. The other 84 depend on the library. Calling a routine that the selected provider lacks throws an error that names both. nperf does not replace it with another algorithm.

| Routines | Count | OpenBLAS | Netlib | Accelerate | MKL | openblas-wasm |
| --- | ---: | :-: | :-: | :-: | :-: | :-: |
| `orhr_col`, `unhr_col`, `lassq` | 8 | ✓ | ✓ | ✓ | ✓ | ✓ |
| `geqpf`, `ggsvd`, `ggsvp` | 12 | ✓ | Ubuntu | ✓ | ✓ | ✓ |
| `lagge`, `lagsy`, `laghe`, `latms` | 14 | ✓ | Ubuntu | | ✓ | ✓ |
| `gerfsx`, `gbrfsx`, `porfsx`, `syrfsx`, `herfsx`, `gesvxx`, `gbsvxx`, `posvxx`, `sysvxx`, `hesvxx` | 36 | | | | ✓ | |
| `gecxx`, `gesvdmr3`, `bdsvdmr3`, `stebr`, `steds` | 14 | | | | | ✓ |

The table describes Homebrew OpenBLAS 0.3.34 and LAPACK 3.12.1, Ubuntu 24.04, the current macOS SDK and oneMKL. Builds from source detect which of these routines the installed library exports. AOCL 5.3 and Arm Performance Libraries 26.07 pass the shared test suite, but the table does not list which of these routines they export.

- `latms` rejects general band matrices with a narrow band, where kl + ku is at most 0.3(m + n) and not zero. The LAPACK kernel writes past A in that case. Use `lagge` to generate them. Column-major `latms` also clears the padding, so reserve lda × n entries.
- `lagsy` and `laghe` require k of at least 1 when n is greater than 1.
- `orhr_col` and `unhr_col` require nb ≤ n.
- Row-major `ggsvp` with jobv V requires p ≤ m and can write to m columns of V.
- `gerfsx` and the other `rfsx` routines support column-major storage only. The extra-precise routines require n_err_bnds of 2 or 3. The `svxx` routines support fact N and E.
- Error estimates of `gbsvxx` and `gbrfsx` for transposed systems with different kl and ku read unused band entries. Row-major `gbsvxx` rejects this combination. For column-major storage, set the unused entries to zero.

## Development

From the [workspace root](../../README.md), run `npm test` to build and test the workspace.
After building, use `npm test -w @nperf/lapack` or `npm run bench -w @nperf/lapack`.
Run `npm run bench` at the root to compare all enabled providers.

Refresh declarations with `npm run sync -- lapack` at the root, followed by the `build/lapack/index.d.ts` files of the openblas, openblas-wasm and mkl packages. Together these cover every routine.
