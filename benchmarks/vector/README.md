# Vector math

Compare exp, log, sin, sqrt and addition at seven lengths from 8 to 1,048,576 in both precisions. Each chart uses JavaScript on the same host and runtime. An entry above 1× means the library was faster. AOCL-LibM supplies the four unary functions in this comparison. Addition uses VML on Linux and vDSP on macOS.

- [Accelerate in Node](https://nperf.github.io/nperf/#benchmarks/mac)
- [VML and AOCL-LibM in Node](https://nperf.github.io/nperf/#benchmarks/linux) · [GitHub Actions run](https://github.com/nperf/nperf/actions/runs/52137818991)
- [Highway in Chrome](https://nperf.github.io/nperf/#benchmarks/chrome)

## Method

The harness allocates ordinary typed arrays once, checks each output against a direct JavaScript loop, doubles batch length until it takes at least 3 ms, then reports median milliseconds per call over seven batches. Each precision loads its own copy of the JavaScript loops for independent type feedback. Inputs are deterministic positive numbers between 0.05 and 2.05. This checks ordinary finite inputs with absolute tolerances of 1e-5 and 1e-12. It does not establish a worst-case error bound or cover exceptional inputs. JIT warmup, module startup and allocation are excluded from the measured batches.

After building the relevant providers, run one command from the repo root.

```sh
node benchmarks/vector/run.mjs accelerate
node benchmarks/vector/run.mjs mkl aocl
```

The Vector benchmarks workflow installs both Linux SDKs and runs the tests before recording results.

## Highway experiment

[Highway 1.3.0](https://github.com/google/highway/tree/1.3.0) provides the SIMD operations and math kernels. Run the following commands with Docker available, then open [the benchmark](http://localhost:8000/browser.html) in a browser with Wasm SIMD enabled.

```sh
sh benchmarks/vector/build.sh
python3 -m http.server 8000 --bind 127.0.0.1 --directory benchmarks/vector
```

The copy path moves one input for unary operations or two for addition, invokes the Wasm export and copies the result back. The resident path invokes the same export with inputs and output already in linear memory. It estimates the benefit of keeping intermediate results in Wasm across several calls. Both use a single thread and a fixed 32 MiB heap. These kernels are benchmark code only.
