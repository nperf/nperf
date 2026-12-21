# nperf

Low-level BLAS, LAPACK and FFT for Node.js. Install an API and a provider.

```sh
npm install @nperf/blas @nperf/openblas
```

```js
import { ddot } from '@nperf/blas'
const x = new Float64Array([3, 4])
console.log(ddot(2, x, 1, x, 1)) // 25
```

| Provider | [BLAS](packages/blas) | [LAPACK](packages/lapack) | [FFT](packages/fft) |
| --- | --- | --- | --- |
| [Accelerate](packages/accelerate) · macOS | ✓ | ✓ | ✓ |
| [OpenBLAS](packages/openblas) | ✓ | ✓ | |
| [FFTW](packages/fftw) | | | ✓ |
| [Intel oneMKL](packages/mkl) · Linux x64 | ✓ | ✓ | ✓ |
| [BLIS](packages/blis) | ✓ | | |
| [Netlib](packages/netlib) | ✓ | ✓ | |

Each API selects the first installed compatible provider in table order. To choose explicitly, set `NPERF_BACKEND=mkl` or override individual APIs with `NPERF_BLAS=blis NPERF_LAPACK=netlib NPERF_FFT=fftw`. Explicit choices must support the requested operation. The API exports `backend` for inspection. You can also import from the provider directly.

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

## Adding a provider

Declare its capabilities in [shared/backend.ts](shared/backend.ts), add its native configuration, headers and package manifest in `packages/`, and add detection in [shared/native.ts](shared/native.ts) and a linkage check in [test/provider.js](test/provider.js). Run `npm run sync` to regenerate entry points, backend types and dependencies, then `npm install --package-lock-only`. The selector compiles into each API. Use `npm run sync -- blas packages/openblas/build/blas/index.d.ts` to refresh a changed public surface.

## Packaging

`npm run package` builds individual archives in `release/`, with separate native packages for the host. Run `npm run test:packages` with the same provider selection to install those archives offline, type-check a consumer and exercise every combination. Include at least one provider per API. Neither command publishes anything.
