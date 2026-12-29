# Backend comparisons

[Explore the interactive charts and download CSV data](https://nperf.github.io/nperf/#benchmarks).

The tables show median nanoseconds per call over seven batches after warmup. Lower is faster. All columns use Float64 inputs. GEMM multiplies square matrices. GESV solves a preallocated system with one right-hand side. RFFT reuses a plan and output buffer. A dash means the provider does not implement that API.

## Native Linux x64 · GitHub Actions

[AMD EPYC 9V74](https://github.com/nperf/nperf/actions/runs/50862394101) · [Intel Xeon 6973P-C](https://github.com/nperf/nperf/actions/runs/50862798646) · [Source commit](https://github.com/nperf/nperf/commit/0671e1093d9436e4ed27dd081e86e37a9d72d87b)

Both Ubuntu 24.04 jobs used Node 24.22.3 and passed 145 tests. Each ran the providers sequentially with one library thread, including MKL 2026.3.0 with sequential LP64 linkage. OpenBLAS 0.3.26 uses the system LAPACKE interface. FFTW 3.3.10 uses FFTW_ESTIMATE. These are end-to-end nperf calls on one hosted VM per CPU model. Compare providers within each run.

### Intel Xeon 6973P-C

| Provider | Dot 65,536 | GEMM 256² | GESV 128² | RFFT 1,024 | Complex FFT 65,536 |
|---|---:|---:|---:|---:|---:|
| MKL | 10,248 | 421,233 | 95,138 | 1,947 | 343,132 |
| OpenBLAS | 11,645 | 535,444 | 130,866 | — | — |
| BLIS | 13,078 | 692,332 | — | — | — |
| Netlib | 37,132 | 6,499,275 | 454,127 | — | — |
| FFTW | — | — | — | 1,528 | 437,639 |

### AMD EPYC 9V74

| Provider | Dot 65,536 | GEMM 256² | GESV 128² | RFFT 1,024 | Complex FFT 65,536 |
|---|---:|---:|---:|---:|---:|
| MKL | 14,929 | 889,864 | 153,484 | 2,421 | 398,723 |
| OpenBLAS | 15,171 | 853,584 | 146,081 | — | — |
| BLIS | 15,470 | 842,337 | — | — | — |
| Netlib | 69,913 | 11,914,966 | 586,485 | — | — |
| FFTW | — | — | — | 2,120 | 682,616 |

### When to reuse a plan

For 65,536-point real FFTs on Intel, MKL saved 14,737 ns per execution but took 633,151 ns more to create and dispose of the plan. On AMD it saved 26,555 ns per execution with 1,749,208 ns of extra setup and disposal. Dividing the extra cost by the per-call savings suggests roughly 43 executions on Intel and 66 on AMD to break even against FFTW. These estimates apply to the measured Float64 forward real transform with preallocated output.

[Full Intel measurements](linux-x64-xeon-6973p-c.txt) · [Full AMD measurements](linux-x64-epyc-9v74.txt)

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

We ran the same API tests and benchmarks across each available provider, with 145 tests and 24 installed-package combinations passing on each host. Each FFT pair was also tested in both load orders. The Apple Silicon and emulated Linux runs overlapped on one machine so system load may affect timings.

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
