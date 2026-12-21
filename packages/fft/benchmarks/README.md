# FFT benchmarks on Apple Silicon

Node 24.22.1, darwin-arm64, Apple Accelerate vDSP and Homebrew FFTW 3.3.11. All timings are median nanoseconds per call across seven batches after warmup. These are local results with a single JS caller.

Run from the workspace root after [building both providers](../README.md).

```sh
npm run test:all
npm run bench
```

The same driver runs in separate processes selected by NPERF_FFT. The first four timing columns use explicit, reusable plans with preallocated, nonoverlapping views. Cached RFFT uses the convenience function with an output argument. Allocating RFFT omits the output. The last column times creating and disposing of a real forward plan without executing it. Each provider includes its own data layout conversions and normalization costs.

## float32

| N | Backend | FFT | IFFT | RFFT | IRFFT | Cached RFFT | Allocating RFFT | Create + dispose |
| ---: | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 64 | vDSP | 336 | 313 | 222 | 212 | 242 | 449 | 7,739 |
| 64 | FFTW | 325 | 297 | 218 | 233 | 244 | 436 | 2,608 |
| 1,000 | vDSP | 6,261 | 6,389 | 6,069 | 6,365 | 6,085 | 7,072 | 121,733 |
| 1,000 | FFTW | 4,020 | 4,125 | 1,865 | 1,940 | 1,866 | 2,486 | 17,478 |
| 1,024 | vDSP | 2,939 | 2,827 | 1,084 | 1,104 | 1,081 | 2,004 | 42,636 |
| 1,024 | FFTW | 3,185 | 3,284 | 1,603 | 1,482 | 1,569 | 2,371 | 10,128 |
| 4,096 | vDSP | 10,514 | 10,452 | 2,966 | 3,140 | 3,039 | 5,810 | 173,458 |
| 4,096 | FFTW | 15,487 | 15,550 | 6,566 | 7,315 | 6,240 | 9,013 | 9,958 |
| 65,536 | vDSP | 171,292 | 169,932 | 54,375 | 53,318 | 55,448 | 75,828 | 5,906,089 |
| 65,536 | FFTW | 746,776 | 752,292 | 297,953 | 394,162 | 300,969 | 310,714 | 19,672 |

## float64

| N | Backend | FFT | IFFT | RFFT | IRFFT | Cached RFFT | Allocating RFFT | Create + dispose |
| ---: | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 64 | vDSP | 396 | 382 | 298 | 296 | 330 | 640 | 2,253 |
| 64 | FFTW | 355 | 346 | 267 | 287 | 304 | 601 | 2,542 |
| 1,000 | vDSP | 10,923 | 11,334 | 10,761 | 11,142 | 10,858 | 12,106 | 41,536 |
| 1,000 | FFTW | 4,292 | 4,257 | 1,993 | 2,089 | 1,991 | 3,170 | 17,319 |
| 1,024 | vDSP | 3,588 | 3,471 | 1,629 | 1,660 | 1,618 | 3,006 | 15,817 |
| 1,024 | FFTW | 4,367 | 4,254 | 2,114 | 1,762 | 1,783 | 3,520 | 10,131 |
| 4,096 | vDSP | 14,749 | 14,656 | 6,444 | 6,532 | 6,311 | 10,815 | 62,239 |
| 4,096 | FFTW | 17,181 | 17,208 | 7,794 | 8,429 | 7,659 | 11,538 | 10,242 |
| 65,536 | vDSP | 496,891 | 488,172 | 214,838 | 212,969 | 216,646 | 255,740 | 908,141 |
| 65,536 | FFTW | 772,734 | 780,125 | 317,823 | 463,386 | 327,474 | 362,125 | 17,391 |

## Interpretation

FFTW was faster at N=1,000. The Apple adapter uses a length-2,048 convolution for this size. At N=1,024 the Apple adapter uses the native radix-2 real transform. The timing for plan creation matters for workloads that change lengths frequently.

The shared suite checks small transforms against an independent direct DFT, checks larger round trips, and covers input preservation, invalid views and plan lifetime. Run `npm run test:compare` for direct comparison of both providers across 75 lengths, four operations and two precisions. Maximum relative L2 errors against FFTW in this run were 3.94e-7 or less for Float32 and 1.23e-15 or less for Float64.
