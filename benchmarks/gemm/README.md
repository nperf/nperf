# Float64 matrix multiplication

The test starts with two row-major Float64Arrays and ends with a newly allocated product. Each size has one untimed warm-up, then five timed samples with rotating engine order. Each sample averages one or more calls, with more repetitions for small problems. The reported value is the median in milliseconds per call. Matrix generation, module initialization and checking are outside the timer. Both Wasm results include copying data into and out of linear memory. Accelerate runs in Node, so it represents native performance on the same machine. No browser-to-Node transport is involved.

Inputs are deterministic binary fractions. At these sizes the sums are exactly representable. Each sample's final output is checked against the first engine using a 32-bit hash over all product bytes. Compare the hashes in the JSON files to check agreement across hosts.

## Apple M2 Pro

[Samples](mac.json) · Chrome 159 · Node 24.22.1 · VECLIB_MAXIMUM_THREADS=1 requested. This setting does not establish how Accelerate schedules work on Apple hardware.

| Size | JavaScript | Handwritten Wasm SIMD | OpenBLAS Wasm | Accelerate |
|---:|---:|---:|---:|---:|
| 64 | 0.149 | 0.037 | 0.046 | 0.007 |
| 128 | 1.115 | 0.219 | 0.197 | 0.019 |
| 256 | 8.545 | 1.683 | 1.432 | 0.107 |
| 512 | 67.555 | 13.398 | 11.365 | 0.819 |
| 1024 | 536.980 | 109.785 | 89.310 | 6.772 |
| 2048 | 4286.935 | 866.385 | 689.105 | 56.642 |

## Native Linux on GitHub Actions

[Run 51183216049](https://github.com/nperf/nperf/actions/runs/51183216049) · [source](https://github.com/nperf/nperf/commit/5cbfb9d35415f419d1f81cc8910c8a4602c4773e) · Ubuntu 24.04, four virtual CPUs per host. OPENBLAS_NUM_THREADS, BLIS_NUM_THREADS and OMP_NUM_THREADS were all set to 1. Compare engines within the same runner. The EPYC and Neoverse hosts have different hardware and Node builds.

The [x64 samples](aocl.json) compare AMD AOCL 5.3 ST to OpenBLAS on an AMD EPYC 9V74. The [ARM64 samples](armpl.json) compare ArmPL 26.07 LP64 to OpenBLAS on Neoverse N2, identified by lscpu. All result hashes matched the Apple and browser samples at every size.

| Size | EPYC OpenBLAS | EPYC AOCL | N2 OpenBLAS | N2 ArmPL |
|---:|---:|---:|---:|---:|
| 64 | 0.014 | 0.012 | 0.043 | 0.028 |
| 128 | 0.094 | 0.118 | 0.234 | 0.191 |
| 256 | 0.666 | 0.600 | 1.628 | 1.485 |
| 512 | 5.353 | 5.166 | 11.061 | 11.166 |
| 1024 | 43.669 | 43.928 | 87.667 | 88.164 |
| 2048 | 330.384 | 351.460 | 683.423 | 695.346 |

The separate native suite uses preallocated buffers and reports median nanoseconds per call across seven batches. See the [x64](aocl.txt) and [ARM64](armpl.txt) logs for all sizes.

| Host | Provider | Dot 65,536 | GEMM 256² | GESV 128² |
|---|---|---:|---:|---:|
| EPYC | OpenBLAS | 11,377 | 649,979 | 119,596 |
| EPYC | AOCL | 11,686 | 585,417 | 106,586 |
| N2 | OpenBLAS | 19,531 | 1,478,004 | 148,745 |
| N2 | ArmPL | 18,849 | 1,353,436 | 149,812 |

## Reproduce

From the repository root on Apple Silicon with Node 24, Docker, Clang and Homebrew OpenBLAS installed, run the following.

```sh
npm ci
NPERF_PROVIDERS=accelerate,openblas-wasm npm run build
VECLIB_MAXIMUM_THREADS=1 node benchmarks/gemm/native.js accelerate > accelerate.json
python3 -m http.server 8000 --bind 127.0.0.1
```

Open [the browser benchmark](http://127.0.0.1:8000/benchmarks/gemm/) in Chrome. It runs the packed JavaScript loop, the handwritten 4×4 SIMD kernel and the actual nperf OpenBLAS Wasm provider. To export the browser samples from Chrome DevTools use `copy(JSON.stringify((await import('./browser.js')).runs))`. The checked-in kernel.wasm is built from kernel.c using the command in its header.

For Linux, run [Optional numerical providers](../../.github/workflows/providers.yml) from Actions. The two native jobs compare each vendor with OpenBLAS on the same runner, using the same inputs and timing routine. The separate `npm run bench` log measures preallocated operations in nanoseconds using the existing BLAS and LAPACK suite.
