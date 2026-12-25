# Browser Wasm vs native Accelerate

See the [threading and relaxed SIMD comparison](variants/README.md) for OpenBLAS results against the current Wasm package and native Accelerate.

See the [follow-up transfer benchmarks](transfers/README.md) for before-and-after results with scratch reuse and reduced copying.

Apple M2 Pro, Node 24.22.1 arm64, headless Chrome 159. Median microseconds per call across seven batches after warmup. Lower is faster. Float64, one right-hand side for GESV, reusable plans and preallocated outputs for FFT. Wasm timings include typed-array copies. No network round trips or module startup are included.

| Operation | Accelerate in Node | Wasm in Node | Wasm in Chrome |
| --- | ---: | ---: | ---: |
| GEMM 256 × 256 | 98.14 | 1,369.54 | 1,384.33 |
| GESV 2 × 2 | 0.44 | 0.76 | 0.86 |
| GESV 32 × 32 | 6.49 | 6.86 | 6.88 |
| GESV 128 × 128 | 63.56 | 126.47 | 125.50 |
| RFFT 1,000 | 10.86 | 4.14 | 4.00 |
| RFFT 1,024 | 1.56 | 3.76 | 3.70 |
| RFFT 4,096 | 6.54 | 17.93 | 17.38 |
| RFFT 65,536 | 214.04 | 336.43 | 341.25 |
| Complex FFT 65,536 | 492.87 | 667.33 | 666.88 |

At 1,000 samples, PocketFFT in Chrome ran the real transform 2.7× faster than this Accelerate provider. At 1,024 samples Accelerate was 2.4× faster. The [Accelerate adapter](../../packages/accelerate/fft.inc) uses a padded Bluestein convolution for non-power-of-two lengths and a direct radix-2 transform for powers of two. This compares the current adapters and their algorithms on one machine.

The [Node results](node.txt) and [Chrome results](chrome.txt) include both FFT precisions, inverse transforms, allocation and planning. Node ran the workspace suites sequentially with default Accelerate settings. Chrome ran the same timed loops from the BLAS, LAPACK and FFT benchmarks against the five locally packed npm packages, bundled with esbuild for ES modules. A temporary browser harness substituted browser assertions and a test runner for the Node modules and omitted the Node-only import timing and optional baselines. All 30 shared conformance tests passed in Chrome.

To repeat the Node comparison on macOS with Docker and a Wasm-capable bindgen build, run these commands from the workspace root.

```sh
export NPERF_PROVIDERS=accelerate,openblas-wasm,pocketfft-wasm
npm test
npm run bench
```
