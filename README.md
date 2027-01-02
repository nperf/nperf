<h1>
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="website/logo-dark.svg">
    <img src="website/logo.svg" alt="nperf" height="72">
  </picture>
</h1>

Low-level BLAS, LAPACK, FFT and vector math for Node.js and browsers. Version 0.5.0 covers all 144 numerical CBLAS entry points and all 1,265 numerical LAPACKE routines, including complex operations. OpenBLAS, Netlib, Accelerate, MKL and openblas-wasm each have at least 1,181 of the LAPACKE routines. See [provider availability](packages/lapack/README.md#provider-availability).

```sh
npm install @nperf/blas @nperf/openblas
```

```js
import { dot } from '@nperf/blas'
const x = new Float64Array([3, 4])
console.log(dot(2, x, 1, x, 1)) // 25
```

| Provider | [BLAS](packages/blas) | [LAPACK](packages/lapack) | [FFT](packages/fft) |
| --- | --- | --- | --- |
| [Accelerate](packages/accelerate) · macOS | ✓ | ✓ | ✓ |
| [OpenBLAS](packages/openblas) | ✓ | ✓ | |
| [FFTW](packages/fftw) | | | ✓ |
| [Intel oneMKL](packages/mkl) · Linux x64 | ✓ | ✓ | ✓ |
| [BLIS](packages/blis) | ✓ | | |
| [CUDA](packages/cuda) · Linux x64, explicit selection | 144 | [314–342](packages/cuda/COVERAGE.md) | ✓ |
| [Netlib](packages/netlib) | ✓ | ✓ | |
| [AMD AOCL](packages/aocl) · Linux x64 | ✓ | ✓ | |
| [ArmPL](packages/armpl) · Linux arm64 | ✓ | ✓ | |
| [OpenBLAS Wasm](packages/openblas-wasm) · browser and Node | ✓ | ✓ | |
| [PocketFFT Wasm](packages/pocketfft-wasm) · browser and Node | | | ✓ |

### BLAS and LAPACK interface

Use `dot`, `gemm` and `gesv` with Float32Array or Float64Array. The array precision selects the routine. Keep all floating-point arrays at the same precision. The C argument order and explicit output buffers are preserved. The original symbols such as `cblas_dgemm` and `LAPACKE_sgesv` are also available. Complex routines use explicit names such as `cgemm` for interleaved pairs. Mixed-precision dot products retain `dsdot` and `sdsdot`.

```js
import { gemm, ColMajor, NoTrans } from '@nperf/blas'
const a = Float64Array.of(1, 4, 2, 5, 3, 6) // 2 × 3, column-major
const b = Float64Array.of(1, 2, 3)
const c = new Float64Array(2)
gemm(ColMajor, NoTrans, NoTrans, 2, 1, 3, 1, a, 2, b, 3, 0, c, 2)
console.log(c) // [14, 32]
```

With `RowMajor` (101), a dense leading dimension is the stride between rows. With `ColMajor` (102), it is the stride between columns. Include any padding. LAPACK solvers overwrite their inputs, so copy arrays you need to keep and check the returned status.

[API reference](https://nperf.github.io/nperf/#api) · [Interactive benchmarks](https://nperf.github.io/nperf/#benchmarks)

Hover over a routine in VS Code to see its parameters and return value. The BLAS and LAPACK entries link to the corresponding Netlib routines. Run `npm run docs` to rebuild the offline site in `docs`. The page embeds two routines from OpenBLAS Wasm. To update them, build [packages/openblas-wasm](packages/openblas-wasm/README.md#development) first.

### Vector math

[`@nperf/math`](packages/math) supports 28 elementwise operations. Pass a separate output buffer to reuse storage or omit it to allocate a new array.

```js
import * as math from '@nperf/math'
const x = Float32Array.of(0, 1, 2)
const y = math.sin(x)
const out = new Float32Array(x.length)
math.add(x, y, out)
```

Node selects an installed native provider or falls back to Highway Wasm. Select one explicitly with `NPERF_MATH=accelerate`, `mkl`, `aocl`, `highway-wasm` or `javascript`. Browser imports use the bundled Highway SIMD module. Unsupported functions fall back to JavaScript. For vendor signatures, import [vForce and vDSP](packages/accelerate#vector-math), [VML](packages/mkl#vector-math) or [AOCL-LibM](packages/aocl#vector-math) directly.

[Vector math reference](https://nperf.github.io/nperf/#api/sin) · [API benchmarks](benchmarks/api)

### Browser

Use the same imports as Node. Install the APIs you need with their providers. OpenBLAS supplies BLAS and LAPACK. PocketFFT supplies FFT.

```sh
npm install @nperf/blas @nperf/lapack @nperf/fft @nperf/openblas-wasm @nperf/pocketfft-wasm
```

```js
import { LAPACKE_dgesv } from '@nperf/lapack'
import { rfft } from '@nperf/fft'

const a = new Float64Array([3, 1, 1, 2])
const x = new Float64Array([9, 8])
const info = LAPACKE_dgesv(101, 2, 1, a, 2, new Int32Array(2), x, 1)
if (info !== 0) throw Error('LAPACKE_dgesv failed with status ' + info)
console.log(x)       // [2, 3]
console.log(rfft(x)) // [5, 0, -1, 0]
```

Bundlers that honor the `browser` export condition select the corresponding Wasm module automatically. Target ES modules with top-level await and SIMD128. OpenBLAS detects relaxed SIMD and uses four threads on eligible isolated pages. [Browser requirements](packages/openblas-wasm/README.md#automatic-selection). Calls are synchronous after import and copy typed arrays across the Wasm boundary. Consider a worker for large jobs. Node keeps its native selection order. To force both Wasm providers in Node set `NPERF_BLAS=openblas-wasm`, `NPERF_LAPACK=openblas-wasm` and `NPERF_FFT=pocketfft-wasm`.

See the [Chrome and Accelerate comparison](benchmarks/wasm/README.md).

Each API selects the first installed compatible CPU provider in table order. CUDA is opt-in. See [GPU memory and supported operations](packages/cuda). To choose explicitly, set `NPERF_BACKEND=mkl` or override individual APIs with `NPERF_BLAS=blis NPERF_LAPACK=netlib NPERF_FFT=fftw`. Explicit choices must support the requested operation. The API exports `backend` for inspection. You can also import from the provider directly.

## Numerical coverage

The reference is the `lapack-netlib` tree at the OpenBLAS revision pinned in [the Wasm build](packages/openblas-wasm/Dockerfile). Run `node scripts/coverage.ts path/to/lapack-netlib --missing` after building the plugins to compare the exports with the headers. Omit `--missing` for totals or use `--csv coverage.csv` for one row per symbol.


### Provider conformance

Binding coverage is not numerical coverage. After building your installed providers, run:

```sh
npm run coverage
# Or choose providers and a report directory:
NPERF_PROVIDERS=accelerate,openblas NPERF_COVERAGE_DIR=coverage-out npm run coverage
# One already-built provider:
node scripts/coverage.ts --provider accelerate coverage-out/accelerate.json
```

The reports contain the actual exported CBLAS and LAPACKE symbols, OS/build, architecture,
runtime, revision, linked library identities, and per-test evidence. States are:

- **Verified** — exercised by passing numerical conformance tests with no identified restrictions in the report. This does not certify every parameter, layout or version.
- **Available** — exported, but not exercised by a passing numerical test. Minimal ABI and invalid-buffer smoke tests do not count as numerical verification.
- **Restricted** — documented limitations or involvement in a failed conformance check. A failing multi-routine test is not proof that each participating routine is defective.
- **Missing** — not exposed by the measured provider build.

CI uploads raw reports even when conformance fails, and the optional-provider workflow measures
each of the four pinned browser Wasm binaries separately. The automatically selected Node Wasm
build is a separate environment. FFT and vector math are not part of this CBLAS/LAPACKE inventory.

The API reference uses the checked-in [coverage snapshot](website/coverage.json) of measured
environments, rather than treating an exported declaration as verified. To refresh it from the
raw JSON artifacts (including nested directories), run:

```sh
node scripts/coverage-snapshot.mjs coverage-out
npm run docs
```

The release workflow produces a combined `provider-coverage-reference` artifact containing
the snapshot and generated reference. Unmeasured providers are not marked verified; mixed
results across builds or precision variants remain restricted. Local reports are identified as
such and do not imply CI success.

See [Accelerate diagnostics](test/repro/README.md) for reproducing the open numerical
correctness issue independently of nperf and bindgen.

| Interface | Implemented | Reference | Scope |
| --- | ---: | ---: | --- |
| CBLAS | 144 | 144 | Numerical entry points, excluding the variadic error handler |
| LAPACKE | 1265 | 1265 | Numerical routines, excluding explicit `_work` and administrative APIs |

The two CABS1 adapters use a one-element complex ASUM. Other CBLAS operations bind the provider directly. The LAPACKE count includes each precision separately. Some modes are restricted, and complex arrays use adjacent real and imaginary values. See [BLAS](packages/blas/README.md) and [LAPACK](packages/lapack/README.md).

Bindgen 0.1.3 checks dimensions, flags and input values before calling native or Wasm routines. For provider availability, append `--symbols provider=path-to-nm-output` for each library and optionally `--accelerate path-to-sdk-lapack.h`. Use defined text symbols from `nm`. The CSV separates declared coverage from symbol availability. An exported symbol alone cannot establish compatibility.

To extend the supported set, add a shape and its allowed flags in the API plugin and update the routine documentation in `scripts/reference.ts`. Build the plugins and OpenBLAS. Refresh BLAS declarations with `npm run sync -- blas packages/openblas/build/blas/index.d.ts`. LAPACK declarations combine several providers. See [packages/lapack](packages/lapack/README.md). On macOS, regenerate the Accelerate declarations and layout adapters with `node scripts/accelerate.ts` before rebuilding the providers. The generator reads the OpenBLAS ABI and the Apple SDK to obtain argument order and workspace queries. Review the workspace rules for each new routine. The conformance suites exercise every generated binding and reject undersized arrays.

## Development

Use Node 24, npm and Clang. On macOS install the Xcode command line tools and run `brew install openblas fftw blis`. On Debian or Ubuntu install `clang libopenblas-dev liblapacke-dev libfftw3-dev`. See the provider links above for additional libraries. The generator is a separate npm dependency, `@nperf/bindgen`.

```sh
npm ci
npm test
npm run bench
```

The root builds the three APIs first, then OpenBLAS, FFTW, Accelerate on macOS and any detected optional providers. Use `NPERF_PROVIDERS` to choose an explicit build, test or benchmark list. This development setting is independent of runtime selection.

```sh
NPERF_PROVIDERS=blis,openblas npm test
NPERF_PROVIDERS=blis,openblas npm run bench
NPERF_BLAS=blis npm test -w @nperf/blas
```

`npm run test:all` repeats the tests without rebuilding. Each provider runs in its own process. FFT comparisons also load pairs in both orders. See [measurements](benchmarks).

## GPU buffers

For a compatible NVIDIA GPU use `NPERF_PROVIDERS=cuda npm test` with the CUDA toolkit installed. Use `NPERF_BACKEND=cuda` for automatic transfers or keep working data on the GPU. Direct provider imports use the same CBLAS and LAPACKE symbols as CPU providers. Pass the output buffer explicitly.

```js
import { upload, download, blas } from '@nperf/cuda'
using a = upload(new Float32Array([1, 2, 3, 4]))
using b = upload(new Float32Array([1, 0, 0, 1]))
using c = upload(new Float32Array(4))
blas.cblas_sgemm(101, 111, 111, 2, 2, 2, 1, a, 2, b, 2, 0, c, 2)
console.log(download(c))
```

## Adding a provider

Declare its capabilities in [shared/backend.ts](shared/backend.ts), add its native configuration, headers and package manifest in `packages/`, and add detection in [shared/native.ts](shared/native.ts) and a linkage check in [test/provider.js](test/provider.js). Run `npm run sync` to regenerate entry points, backend types and dependencies, then `npm install --package-lock-only`. The selector compiles into each API. Use `npm run sync -- blas packages/openblas/build/blas/index.d.ts` to refresh a changed public surface.

## Packaging

`npm run package` builds individual archives in `release/`, with separate native packages for the host. Run `npm run test:packages` with the same provider selection to install those archives offline, type-check a consumer and exercise every combination. Include at least one provider per API. Neither command publishes anything.

### Release archives

Source workspaces stay private. Each provider wrapper lists the exact version of every supported native package as an optional dependency. npm selects by OS, CPU and, on Linux, glibc. Install optional dependencies. The bindgen plugin subpaths require the optional peer `@nperf/bindgen`.

| Provider | macOS arm64 | Linux arm64 | Linux x64 |
|---|---|---|---|
| Accelerate | yes | | |
| OpenBLAS, FFTW, BLIS, Netlib | yes | yes | yes |
| MKL, AOCL | | | yes |
| ArmPL | | yes | |
| CUDA | | | separate GPU verification |

The archives contain compiled addons. Vendor runtimes are external. Accelerate uses the system framework. For other macOS providers install the matching dylibs first. The native package's `postinstall` links the installed library filenames into its own `build/lib`. Set `OPENBLAS_PREFIX`, `BLIS_PREFIX`, `FFTW_PREFIX` or `NETLIB_PREFIX` for custom installations. For example, after moving OpenBLAS, run `OPENBLAS_PREFIX=/new/prefix npm rebuild @nperf/openblas-darwin-arm64`. If scripts are disabled, set the runtime loader path before starting Node or run the installed platform package's `link.mjs` manually. No build-machine paths are required. On Linux install compatible shared libraries on the loader path. Netlib needs the reference BLAS and LAPACK alternatives. See the individual provider READMEs for ABI requirements.

Push and PR builds test the host archives in a separate consumer and save checksums beside them. CI combines the three builds into the `verified-cpu` artifact. For a local assembly, keep each host's verified `release/` contents in its own directory and run:

```sh
npm run release:assemble -- builds/darwin-arm64 builds/linux-arm64 builds/linux-x64
```

Assembly verifies version, checksums, target coverage, platform selectors and matching wrappers. Use a fresh output directory for each assembly. Only `release/cpu/` contains the complete CPU set. Publish platform archives first, then wrappers and APIs. Do not glob the host staging directory.

CUDA requires a Linux x64 NVIDIA device with the CUDA 12.9 toolkit. The manual Verify CUDA release workflow runs on a trusted runner labeled `cuda` on main. To reproduce it with a fresh staging directory, run `NPERF_PROVIDERS=cuda npm test`, `NPERF_PROVIDERS=cuda node scripts/run.ts package`, `NPERF_PROVIDERS=cuda npm run test:packages` and `npm run release:assemble -- --cuda release`. The output in `release/cuda/` contains only the two CUDA packages. Neither workflow publishes anything.

### Additional targets

The manual [provider workflow](.github/workflows/providers.yml) tests the new targets and uploads verified npm archives. The optional vendor builds use `AOCL_ROOT` or `ARMPL_DIR`. To verify and assemble a vendor release on its matching Linux host, select `NPERF_PROVIDERS=aocl,fftw` or `NPERF_PROVIDERS=armpl,fftw`, run the package and consumer tests and use `npm run release:assemble -- --aocl release` or `--armpl release`. The default CPU release remains independent of vendor SDKs. The Wasm job builds both [OpenBLAS](packages/openblas-wasm) and [PocketFFT](packages/pocketfft-wasm).
