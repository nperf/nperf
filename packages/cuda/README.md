# @nperf/cuda

Synchronous Float32 and Float64 operations on an NVIDIA GPU. Use ordinary typed arrays for automatic transfers, or upload once to reuse data across operations.

```js
import { upload, download, lapack } from '@nperf/cuda'

using a = upload(new Float64Array([3, 1, 1, 2]))
using b = upload(new Float64Array([9, 8]))
const pivots = new Int32Array(2)
const info = lapack.LAPACKE_dgesv(101, 2, 1, a, 2, pivots, b, 1)
if (info !== 0) throw Error('gesv returned ' + info)
console.log(download(b)) // Float64Array [2, 3]
```

`upload(array)` copies a nonempty, unshared Float32Array or Float64Array to the current device. `download(buffer)` returns a new typed array. Each opaque buffer exposes `length`, `precision` and an idempotent `dispose()`. Use Node 24's `using` for deterministic cleanup. Unreleased buffers also have native finalizers. No streams, device selection or raw pointers are exposed. A buffer must fit in 2,147,483,647 bytes.

## Operations

The typed-array interface exposes 144 CBLAS and up to 342 LAPACKE symbols for real and interleaved complex arrays. Use row-major (101) or column-major (102) storage. See [coverage and remaining gaps](COVERAGE.md) for a comparison with CPU providers. Symbol counts include restricted routines. GPU verification is separate.

- BLAS covers vector operations, matrix-vector products, symmetric and Hermitian updates, triangular systems, packed and banded storage, and matrix products. Mixed dot products widen inputs before double-precision accumulation.
- LAPACK includes LU, Cholesky, symmetric indefinite systems, triangular solves, QR, LQ, least squares, SVD, and eigenproblems. The adapters compose vendor routines for equivalent operations. For example, `gesdd` uses cuSOLVER SVD and wide inputs use the transposed problem. Packed and banded solvers can require dense temporary storage. Row-major and strided operands may need host packing.
- Mixed-precision `dsgesv` and `zcgesv` return cuSOLVER's iteration count. A negative count signals fallback to full precision. The CUDA 12.9 build exposes 314 LAPACKE symbols. Bindgen detects `Xhetrf`, `Xhetrs` and `Xstedc` in newer headers and adds up to 28 more. Hermitian solves use the indefinite factorization, including for packed matrices. The tridiagonal routines `steqr`, `stev`, `stevd` and `sterf` use the divide-and-conquer driver, so convergence and rounding can differ from CPU routines.
- `geev` requires `jobvl='N'`. Selected eigenvalue routines use cuSOLVER's tolerance and report conservative full support intervals for returned eigenvectors. Two-stage eigenvalue names use the corresponding dense driver.
- Direct provider imports use `blas.cblas_*` and `lapack.LAPACKE_*` with CPU argument order. Use the shared `@nperf/blas` and `@nperf/lapack` packages for short names and precision dispatch on host arrays.
- Device buffers support the single and double precision real variants of `dot`, `nrm2`, `asum`, `scal`, `axpy`, `copy`, `swap`, row-major `gemm` and row-major `gesv`. Other BLAS and LAPACK routines take host arrays. GEMM writes into the supplied C buffer. GESV replaces A with its LU factors, writes one-based pivots to a host Int32Array and overwrites B with the solution on success. Check the returned status before reading B.
- cuFFT supplies fft, ifft, rfft and irfft, with interleaved complex arrays and normalized inverse transforms. Cached transforms accept device buffers. For odd real inverse lengths supply an output buffer of the original length. Explicit `fft.plan` accepts host arrays. `fft.clearCache()` frees cached plans.

Use matching precision and memory location for floating-point operands. GPU calls finish before returning. Resident solves transfer pivots and solver status to the host.

Select CUDA explicitly with `NPERF_BACKEND=cuda` or individual `NPERF_BLAS`, `NPERF_LAPACK`, `NPERF_FFT` settings. The shared APIs take typed arrays. Use direct imports for device buffers. Unsupported LAPACK routines throw, with no CPU fallback.

## Build and verify

Use Linux x64, Node 24, Clang, a compatible NVIDIA driver and CUDA 12.9 or newer development libraries including cuBLAS, cuSOLVER and cuFFT. The package links dynamically. Set `CUDA_HOME` or `CUDA_PATH` when the toolkit is outside /usr/local/cuda and put its libraries on the loader path.

Run `npm run test:pool -w @nperf/cuda` with Clang alone to exercise allocation failures, synchronization errors and device teardown. For full hardware verification, run the following from the workspace root after `npm ci`.

```sh
export NPERF_PROVIDERS=cuda
npm test
npm run bench -w @nperf/cuda
npm run package
npm run test:packages
```

## Generating and checking coverage

The workspace pins [bindgen PR #2](https://github.com/nperf/bindgen/pull/2) until the new API is released. Bindgen analyzes `host.h` with the shared BLAS and LAPACK plugins. The CUDA generator reuses the resulting parameter types, directions and validation rules. After an OpenBLAS build, run `node host.mjs` in this directory to refresh the portable header or `node host.mjs --check` to check for drift. CUDA builds only need the checked-in header.

Bindgen probes cuSOLVER declarations through Clang and reports unavailable optional adapters in `build/gpu/availability.json`. Its facade generates the JS calls, types and public ABI metadata together. BLAS returns scalar outputs directly. LAPACK preserves routine status codes and throws for backend failures.

`npm run coverage` with `NPERF_PROVIDERS=cuda` checks the actual exports on a GPU. It distinguishes numerical tests from smoke checks and records missing and restricted routines.

To update the symbol report without a GPU, build the shared plugins first with `npm run build -w @nperf/blas -w @nperf/lapack`, then run `npm run gaps -w @nperf/cuda`. CI passes `-- --check` to detect drift.

## Storage and measurement

Each Node thread shares a best-fit pool for its CUDA device. It retains up to 32 idle blocks and 64 MiB total idle storage. Live buffers and plan workspaces remain exclusive until disposal. Solver temporaries and FFT staging buffers return to the same pool after completion. Allocation pressure flushes idle blocks before one retry. The last context, buffer or plan to close releases the pool.

Host calls read fresh inputs every time. Strided vectors and padded matrices transfer only active elements. Copy destinations and GEMM outputs with zero beta skip the input transfer. Writable views must be disjoint. Resident buffers preserve all their contents, including padding.

Run `node packages/cuda/bench.js > cuda.jsonl` for JSON lines covering GEMM, solve and real FFT in both precisions. Cold means the first call after clearing cached plans and idle storage, with the CUDA context initialized. Warm time is the median of seven groups in microseconds per call. GEMM and GESV reuse preallocated outputs. GESV includes a BLAS copy to refresh the right-hand side on each call. Its diagonal coefficient matrix stays unchanged under LU factorization. FFT includes result allocation and disposal. Resident inputs are uploaded before timing and results are checked after timing.

The internal counters report allocations, reuse hits, bytes copied in each direction and explicit stream synchronizations per call. Peak bytes are the high-water mark since the cold reset, including resident inputs, cached blocks and explicit workspaces. Cached bytes are sampled at the end of each phase. CUDA library and driver private allocations and implicit barriers are outside these counters.

For original typed-array timings, build revision `967bed6` in a separate checkout on the same GPU. Run the new benchmark in a fresh process with `NPERF_CUDA_BASELINE=/absolute/path/to/checkout/packages/cuda/dist/index.js`. That revision lacks counters. Use a CUDA profiler for its allocation and transfer trace.
