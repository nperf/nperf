# OpenBLAS Wasm package size

The unpacked `@nperf/openblas-wasm` 0.5.0 package is 57% smaller after embedding each Wasm binary as gzip. All four runtime variants remain for both APIs. GEMM and GESV throughput is unchanged within noise.

| 0.5.0 package | Before | After | Change |
| --- | ---: | ---: | ---: |
| Unpacked bytes | 47,070,942 | 20,132,361 | −57% |
| npm tarball bytes | 11,288,739 | 10,953,196 | −3% |
| Eight variant modules, bytes | 39,039,279 | 14,789,280 | −62% |

The tarball barely changes because npm already compresses it. Minified ABI metadata accounts for 2.7 MB of the unpacked saving. For reference, the published 0.4.0 package unpacks to 40,437,272 bytes and has fewer LAPACK routines.

## Cold browser load

Transfer in KiB for three server encodings, and median import time in milliseconds over nine cold loads. Chrome 159 on an Apple M2 Pro, local server, uncompressed responses for the timings. Isolated pages load the four-thread variant. Both page types select relaxed SIMD.

| Page | Import | Uncompressed | gzip 6 | Brotli 5 | Startup |
| --- | --- | ---: | ---: | ---: | ---: |
| Ordinary | BLAS | 1,068 → 391 | 222 → 215 | 180 → 213 | 19.6 → 17.3 |
| Ordinary | LAPACK | 8,884 → 4,141 | 2,420 → 2,355 | 1,766 → 2,337 | 121.6 → 85.6 |
| Ordinary | Both | 9,952 → 4,532 | 2,642 → 2,571 | 1,946 → 2,550 | 115.9 → 85.2 |
| Isolated | BLAS | 1,673 → 509 | 308 → 298 | 226 → 295 | 55.0 → 35.4 |
| Isolated | LAPACK | 9,567 → 4,322 | 2,552 → 2,482 | 1,786 → 2,462 | 247.4 → 103.5 |
| Isolated | Both | 11,240 → 4,831 | 2,860 → 2,780 | 2,012 → 2,758 | 277.3 → 115.9 |

Threaded startup improves most. A likely cause is that helper worker scripts no longer contain a copy of the binary.

## Tradeoffs

- Servers that use Brotli send 18–38% more data, because Brotli cannot recompress the embedded gzip data. For LAPACK on an ordinary page this is 571 KiB.
- The loader needs `DecompressionStream`. Firefox added it in version 113, later than Wasm SIMD.

## Throughput

Median milliseconds per call in Chrome, two alternating rounds per build.

| Operation | N | 1-0 before | 1-0 after | 4-1 before | 4-1 after |
| --- | ---: | ---: | ---: | ---: | ---: |
| dgemm | 512 | 11.68, 11.68 | 11.62, 11.42 | 3.18, 3.03 | 3.13, 3.06 |
| dgemm | 2048 | 694, 708 | 698, 688 | 175, 173 | 176, 175 |
| sgemm | 1024 | 52.4, 53.9 | 52.4, 52.3 | 19.7, 20.8 | 18.3, 18.3 |
| dgesv | 512 | 4.93, 5.23 | 4.92, 4.91 | 5.00, 4.62 | 4.56, 3.58 |
| dgesv | 1024 | 34.2, 35.4 | 34.0, 34.0 | 18.7, 22.0 | 20.5, 17.4 |

Six of the eight binaries are byte-identical to the previous build. The two `1-0` binaries now use the same recipe as the other variants. The LAPACK one differs by one byte. Threaded timings vary between runs of the same binary.

## Options not used

Sizes are for the single-thread standard LAPACK binary, 7,343,648 bytes or 2,350,000 bytes with gzip.

| Option | Raw size | Reason |
| --- | ---: | --- |
| External `.wasm` files | 7,343,648 | Saves about 10% of the variant modules and depends on asset handling in each bundler. |
| `-Os` for reference LAPACK | 6,266,864 | Slows many routines, for example `csteqr` 2.3×, `cgghrd` 2.1× and `dsyev` 1.2–1.4×. |
| `-Oz` for reference LAPACK | 6,243,509 | Saves 0.4% more than `-Os`. |
| `-Oz` for reference LAPACK and linking | 6,151,009 | Saves 1.5% more than `-Oz` alone and also applies to the kernels. |
| `-fno-unroll-loops` for reference LAPACK | 6,940,824 | Saves 2% with gzip. |
| LTO | 8,489,046 | 16% larger. |
| Relaxed variants as patches | | Would reduce the embedded binaries from 14.2 MB to about 8.7 MB and the tarball by about 4 MB. Relaxed SIMD users would download about 0.5 MB more for LAPACK. |

Reference LAPACK accounts for about 5 MB of the 7.3 MB binary. The generated wrappers take 0.8 MB, LAPACKE 0.4 MB, and kernels, drivers and libc 1 MB. Sharing BLAS kernels between the two APIs would therefore save at most 1 MB per variant before compression.

## Checks

The Node suites pass. In Chrome all 318 shared conformance tests pass for the automatic selection and each pinned variant, and the selector falls back correctly without shared memory, relaxed SIMD or workers. Bundles from esbuild, Vite, webpack and Rollup run on ordinary and isolated pages with no asset configuration.

## Reproduce

Keep a copy of `packages/openblas-wasm/build` from each version. From this directory run

```sh
npm install --prefix "$PWD" --no-save --package-lock=false puppeteer-core@26.3.0
node run.mjs before=/path/to/old/build after=../../../packages/openblas-wasm/build
node lapack.mjs before=/path/to/old/build after=../../../packages/openblas-wasm/build
```

`run.mjs` measures transfer and startup. `lapack.mjs` times LAPACK drivers that depend on reference code. See [variants](../variants/README.md#reproduce) for the conformance, selection and GEMM checks.
