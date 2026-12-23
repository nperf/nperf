# Wasm transfer optimizations

Float64 on an Apple M2 Pro, headless Chrome 159 and Node 24.22.1 arm64. Times are median microseconds per call across seven batches after warmup. The percentage is the change in Chrome elapsed time. Negative means faster. The Accelerate column uses the second Node run.

| Operation | Chrome before | Chrome after | Change | Accelerate |
| --- | ---: | ---: | ---: | ---: |
| Dot, 256 of 65,536 | 17.088 | 0.350 | −98.0% | 0.141 |
| Copy, 256 of 65,536 | 27.938 | 0.375 | −98.7% | 0.163 |
| Copy, 256 of 256 | 0.439 | 0.373 | −15.0% | 0.105 |
| Copy, 65,536 of 65,536 | 40.825 | 32.700 | −19.9% | 4.044 |
| Dot, 65,536 of 65,536 | 27.650 | 28.287 | +2.3% | 1.986 |
| GEMM 64 × 64 | 27.510 | 25.580 | −7.0% | 2.350 |
| GEMM 256 × 256 | 1,372.167 | 1,382.833 | +0.8% | 98.056 |
| GESV 2 × 2 | 0.887 | 0.757 | −14.7% | 0.418 |
| GESV 32 × 32 | 6.633 | 6.850 | +3.3% | 6.548 |
| GESV 128 × 128 | 129.250 | 130.375 | +0.9% | 63.031 |
| RFFT 1,024 | 3.775 | 3.735 | −1.1% | 1.556 |
| Complex FFT 65,536 | 658.750 | 528.125 | −19.8% | 497.130 |

The partial cases use a short prefix of a much larger view. The old runtime moved the entire view. The optimized runtime copies through the last required element and keeps any interior padding intact. For a dense copy it also skips uploading the previous destination. This reduces traffic for the partial copy from 1,572,864 bytes to 4,096 bytes. The speedup depends on the ratio between view capacity and requested length.

Each Wasm instance keeps one reusable scratch allocation up to 16 MiB. Larger requests are freed after use. This is a combined comparison of pooling, transfer size, write-only hints and precomputed argument layouts. Individual effects were not isolated. Small changes of a few percent may be run-to-run variation.

The browser runs used locally packed npm packages with the [same harness and workloads](../README.md) plus [transfer cases](../transfers.js). Both passed the 30 shared conformance tests. The Node suite ran sequentially with default Accelerate settings. FFT timings above use reusable plans and output buffers. GESV uses one right-hand side and preallocated arrays. Raw timings below are in nanoseconds per call unless marked otherwise.

- Chrome [before](chrome-before.txt) and [after](chrome-after.txt)
- Node [before](node-before.txt) and [after](node-after.txt)

Run the Node comparison from the repository root after building the providers.

```sh
NPERF_PROVIDERS=accelerate,openblas-wasm,pocketfft-wasm npm run bench
NPERF_BLAS=accelerate node benchmarks/wasm/transfers.js
NPERF_BLAS=openblas-wasm node benchmarks/wasm/transfers.js
```
