# OpenBLAS Wasm threading and relaxed SIMD

On an Apple M2 Pro the automatic selector chose four threads and relaxed SIMD. A 2048² Float64 product took 168 ms, **4.13× faster** than standard single-thread SIMD128. Accelerate took 32 ms. Threading added overhead for small inputs, and timings varied between runs even with the same binary.

Median milliseconds per call in Chrome 159 in a dedicated worker and native Accelerate in Node 24.22.1 arm64 with default threading. Auto loads the normal package entry point. The other Wasm columns pin the thread count (1 or 4) and relaxed SIMD flag (0 or 1). The standard build uses the original separate BLAS and LAPACK recipes. Optional variants use a combined OpenBLAS archive.

| Operation | N | Auto | 1-0 | 1-1 | 4-0 | 4-1 | Accelerate |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| dgemm | 64 | 0.0304 | 0.0295 | 0.0265 | 0.0422 | 0.0284 | 0.0056 |
| dgemm | 128 | 0.1151 | 0.1893 | 0.1707 | 0.1338 | 0.1144 | 0.0204 |
| dgemm | 256 | 0.4938 | 1.3936 | 1.2903 | 0.6144 | 0.5011 | 0.1009 |
| dgemm | 512 | 2.9306 | 11.0150 | 10.3733 | 3.2131 | 2.9331 | 0.4465 |
| dgemm | 1024 | 22.0050 | 88.6450 | 84.5600 | 23.7050 | 22.1500 | 3.4290 |
| dgemm | 2048 | 168.4350 | 696.3250 | 627.2600 | 181.2750 | 168.4750 | 31.8561 |
| sgemm | 256 | 0.2175 | 0.8425 | 0.6608 | 0.2892 | 0.2150 | 0.0330 |
| dgesv | 256 | 1.0046 | 0.7621 | 0.7167 | 0.7450 | 0.6075 | 0.3964 |
| sgemm | 512 | 1.5333 | 6.6033 | 5.1533 | 2.5567 | 2.3700 | 0.1361 |
| dgesv | 512 | 4.0517 | 4.7883 | 4.7200 | 3.3617 | 2.7383 | 1.9007 |
| sgemm | 1024 | 11.5300 | 52.6050 | 39.8600 | 19.9050 | 12.7000 | 1.0913 |
| dgesv | 1024 | 20.9550 | 33.9350 | 30.7650 | 19.2550 | 15.1200 | 8.8787 |

## What the numbers cover

- DGEMM and SGEMM call cblas_dgemm and cblas_sgemm on square Float64 and Float32 arrays. Timings include output allocation and Wasm copies. DGEMM uses the shared [GEMM runner](../../gemm/measure.js) with one warmup and five timed batches. All six product hashes matched Accelerate on exact binary inputs. SGEMM checks every element against a known constant.
- DGESV solves a dense Float64 system with one right-hand side. Times include restoring inputs into reusable buffers. The status must be zero and every solution entry must be within 1e-10 of one. SGEMM and DGESV use two warmups and seven timed batches.
- Each browser build passed 21 shared conformance checks. The JSON files include samples, worker counts and logs from the separate preallocated and transfer benchmarks. See [native logs](result-native.txt) for their Accelerate equivalents.
- Startup is excluded. These are sequential runs on one machine. Relaxed multiply-add can change rounding for other inputs.

## Deployment

The [Emscripten pthreads build](https://emscripten.org/docs/porting/pthreads.html) requires shared Wasm memory and cross-origin isolation. The runner serves COOP same-origin and COEP require-corp. Each imported module creates three helper workers, six when loading both. Threaded LAPACK also needs function pointer cast emulation to avoid a signature mismatch in larger solves. The Docker build adds two missing system headers to the OpenBLAS thread server. See [automatic selection](../../../packages/openblas-wasm/README.md#automatic-selection).

## Reproduce

Use Node 24, Docker, macOS with Accelerate and Chrome. Set CHROME to override the executable path. From the repository root run

```sh
npm ci
NPERF_PROVIDERS=accelerate,openblas-wasm npm run build
cd benchmarks/wasm/variants
npm install --prefix "$PWD" --no-save --package-lock=false puppeteer-core@26.3.0
node prepare.mjs
node selection.mjs
node native.mjs > result-accelerate.json
(
  cd ../../..
  NPERF_BLAS=accelerate node packages/blas/benchmarks/run.js
  NPERF_LAPACK=accelerate node packages/lapack/benchmarks/run.js
  NPERF_BLAS=accelerate node benchmarks/wasm/transfers.js
) > result-native.txt
node run.mjs current 4-1 1-0 4-0 1-1
node check.mjs
```

The selection test requires a Chrome instance with relaxed SIMD and four reported cores. It checks ordinary, isolated and worker-blocked pages with the relaxed SIMD probe enabled and disabled. Set SMOKE=1 for a quick preflight of run.mjs that skips the timed loops and large solves. Run node check.mjs alone to compare the saved results.
