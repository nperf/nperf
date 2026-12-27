# Public API benchmarks

Compare [Apple Accelerate](https://nperf.github.io/nperf/#benchmarks/api-mac/dgesv), [Chrome Wasm](https://nperf.github.io/nperf/#benchmarks/api-chrome/sin32), [Intel MKL](https://nperf.github.io/nperf/#benchmarks/api-mkl/exp32) and [AMD AOCL](https://nperf.github.io/nperf/#benchmarks/api-aocl/exp32). Both Linux providers ran on the same Intel Xeon 6975P-C in [GitHub Actions](https://github.com/nperf/nperf/actions/runs/52140759182). The Mac and Chrome runs used an Apple M2 Pro.

Each entry records the median milliseconds per call across seven batches after warmup. Batch sizes double until a batch lasts at least 3 ms. Calls include validation, dispatch, any layout conversion and Wasm transfers. Input and output arrays are preallocated. Startup and first-call compilation are excluded.

- Float64 dot, square matrix multiplication and linear solve compare the raw C functions with precision dispatch. Matrix tests use both memory layouts. Repeated solves use an identity matrix and one right-hand side so the solver can overwrite the inputs without a timed reset. This isolates layout overhead on a simple problem. Pivoting and conditioning can affect other workloads.
- Math compares the public operations against direct JavaScript loops for Float32 and Float64 in each environment. Chrome runs without cross-origin isolation, using single-thread OpenBLAS and Highway SIMD128. AOCL addition uses the JavaScript fallback. See the [input ranges and tolerances](../vector).

After building the corresponding workspaces, run these from the repository root.

```sh
NPERF_BACKEND=accelerate NPERF_MATH=accelerate node benchmarks/api/run.mjs
NPERF_BACKEND=mkl NPERF_MATH=mkl node benchmarks/api/run.mjs
NPERF_BACKEND=aocl NPERF_MATH=aocl node benchmarks/api/run.mjs
```

For Chrome, build OpenBLAS Wasm and serve the repo root with `python3 -m http.server 8000 --bind 127.0.0.1`. Open [the browser harness](http://127.0.0.1:8000/benchmarks/api/browser.html) and wait for the JSON results.
