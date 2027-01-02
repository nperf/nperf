# @nperf/cuda

Synchronous Float32 and Float64 operations on an NVIDIA GPU. Use ordinary typed arrays for automatic transfers, or upload once to reuse data across operations.

```js
import { upload, download, blas, lapack, fft } from '@nperf/cuda'

using a = upload(new Float64Array([3, 1, 1, 2]))
using b = upload(new Float64Array([9, 8]))
using x = lapack.solve(a, b)
using y = blas.matmul(a, x, 2)
using spectrum = fft.rfft(y)
console.log(download(x)) // Float64Array [2, 3]
```

`upload(array)` copies a nonempty, unshared Float32Array or Float64Array to the current device. `download(buffer)` returns a new typed array. Each opaque buffer exposes `length`, `precision` and an idempotent `dispose()`. Use Node 24's `using` for deterministic cleanup. Unreleased buffers also have native finalizers. No streams, device selection or raw pointers are exposed. A buffer must fit in 2,147,483,647 bytes.

## Operations

- cuBLAS supplies dot, norm, scale, axpy and row-major matmul. The underlying asum, nrm2, scal, dot, axpy, copy, swap and gemm operations include single and double precision aliases. Scale and axpy mutate their destination. Dot and norm return host numbers.
- cuSOLVER supplies solve through LU factorization and triangular solves. It preserves both inputs and supports multiple right-hand sides. The low-level LAPACKE-style gesv calls use **host** arrays and overwrite the factors, one-based pivots and solution.
- cuFFT supplies fft, ifft, rfft and irfft, with interleaved complex arrays and normalized inverse transforms. Cached transforms accept device buffers. For odd real inverse lengths supply an output buffer of the original length. Explicit `fft.plan` accepts host arrays. `fft.clearCache()` frees cached plans.

Use matching precision and memory location for all operands. Operations returning arrays return the same kind of storage as their inputs. Matrix multiplication and solve allocate a new result. GPU calls finish before returning. Resident solves still copy solver status to the host.

Select CUDA explicitly with `NPERF_BACKEND=cuda` or individual `NPERF_BLAS`, `NPERF_LAPACK`, `NPERF_FFT` settings. The shared APIs take typed arrays. Use direct imports for device buffers. Unsupported BLAS and LAPACK routines throw, with no CPU fallback.

## Build and verify

Use Linux x64, Node 24, Clang, a compatible NVIDIA driver and CUDA 12 development libraries including cuBLAS, cuSOLVER and cuFFT. The package links dynamically. Set `CUDA_HOME` or `CUDA_PATH` when the toolkit is outside /usr/local/cuda and put its libraries on the loader path.

Run `npm run test:pool -w @nperf/cuda` with Clang alone to exercise allocation failures, synchronization errors and device teardown. For full hardware verification, run the following from the workspace root after `npm ci`.

```sh
export NPERF_PROVIDERS=cuda
npm test
npm run bench -w @nperf/cuda
npm run package
npm run test:packages
```

## Storage and measurement

Each Node thread shares a best-fit pool for its CUDA device. It retains up to 32 idle blocks and 64 MiB total idle storage. Live buffers and plan workspaces remain exclusive until disposal. Solver temporaries and FFT staging buffers return to the same pool after completion. Allocation pressure flushes idle blocks before one retry. The last context, buffer or plan to close releases the pool.

Host calls read fresh inputs every time. Strided vectors and padded matrices transfer only active elements. Copy destinations and GEMM outputs with zero beta skip the input transfer. Writable views must be disjoint. Resident buffers preserve all their contents, including padding.

Run `node packages/cuda/bench.js > cuda.jsonl` for JSON lines covering GEMM, solve and real FFT in both precisions. Cold means the first call after clearing cached plans and idle storage, with the CUDA context initialized. Warm time is the median of seven groups in microseconds per call. Both paths include result allocation and disposal. Resident inputs are uploaded before timing and results are checked after timing.

The internal counters report allocations, reuse hits, bytes copied in each direction and explicit stream synchronizations per call. Peak bytes are the high-water mark since the cold reset, including resident inputs, cached blocks and explicit workspaces. Cached bytes are sampled at the end of each phase. CUDA library and driver private allocations and implicit barriers are outside these counters.

For original typed-array timings, build revision `967bed6` in a separate checkout on the same GPU. Run the new benchmark in a fresh process with `NPERF_CUDA_BASELINE=/absolute/path/to/checkout/packages/cuda/dist/index.js`. That revision lacks counters. Use a CUDA profiler for its allocation and transfer trace.
