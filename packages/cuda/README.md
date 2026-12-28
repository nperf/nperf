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

From the workspace root after `npm ci`:

```sh
export NPERF_PROVIDERS=cuda
npm test
npm run bench -w @nperf/cuda
npm run package
npm run test:packages
```

The benchmark uses the same operations with typed arrays and resident buffers. Both paths allocate and dispose of results. The resident timings exclude transfers of input and output arrays. To run the shared host-array benchmarks use `npm run bench`.
