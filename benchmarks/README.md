# Backend comparisons

The tables show median nanoseconds per call over seven batches after warmup. Lower is faster. All columns use Float64 inputs. GEMM multiplies square matrices. GESV solves a preallocated system with one right-hand side. RFFT reuses a plan and output buffer. A dash means the provider does not implement that API.

## Apple Silicon · macOS arm64 · Node 24.22.1

| Provider | Dot 65,536 | GEMM 256² | GESV 128² | RFFT 1,024 |
|---|---:|---:|---:|---:|
| accelerate | 2,110 | 98,103 | 65,109 | 1,578 |
| openblas | 13,696 | 767,893 | 121,160 | — |
| fftw | — | — | — | 1,750 |
| blis | 41,292 | 714,065 | — | — |
| netlib | 78,762 | 5,678,033 | 295,490 | — |

## Linux x64 · Node 24.24.0 · Docker Desktop on Apple Silicon

This run used x86-64 emulation. The numbers exercise the same workloads and are unsuitable for estimating performance on native Intel hardware. MKL uses the sequential LP64 interface. The Linux OpenBLAS LAPACK provider uses the system LAPACKE library linked alongside OpenBLAS.

| Provider | Dot 65,536 | GEMM 256² | GESV 128² | RFFT 1,024 |
|---|---:|---:|---:|---:|
| openblas | 12,761 | 1,706,582 | 162,197 | — |
| fftw | — | — | — | 3,861 |
| mkl | 21,919 | 5,468,221 | 316,180 | 3,562 |
| blis | 27,614 | 5,461,647 | — | — |
| netlib | 58,462 | 6,689,456 | 398,188 | — |

## Reproduction

We ran the same API tests and benchmarks across each available provider, with 145 tests and 24 installed-package combinations passing on each host. Each FFT pair was also tested in both load orders. The two benchmark runs overlapped on one machine so system load may affect timings.

```sh
export OPENBLAS_NUM_THREADS=1 BLIS_NUM_THREADS=1 OMP_NUM_THREADS=1
npm test
npm run bench
npm run package
npm run test:packages
```

Accelerate uses its default threading. The full measurements are in [macOS](macos-arm64.txt) and [emulated Linux](linux-x64.txt). For optional handwritten and third-party comparisons see the [BLAS driver notes](../packages/blas/benchmarks).

## Native Linux x64 on GitHub Actions

Run `gh workflow run test.yml` or select **Test and benchmark → Run workflow** in Actions. The manual run tests all five Linux providers, then benchmarks them sequentially in the same Ubuntu x64 VM. Push and pull request runs only test and package.

The run summary shows the CPU model and selected Float64 medians. Download the `linux-x64-benchmarks` artifact for raw timings, CPU details, library versions and native linkage. Compare providers within one run since GitHub can assign different CPUs across runs.

See [Float64 matrix multiplication](gemm/) for the four-way browser and Accelerate comparison and native vendor measurements.
