# Binding benchmarks

Run `npm run bench` with an installed provider. Set `NPERF_BASELINE=1` for the optional handwritten Node-API baseline with native development headers installed. Set `NBLAS` to a built checkout for direct comparisons. From the project root on macOS, the full comparison uses

```sh
export NPERF_BASELINE=1 OPENBLAS_NUM_THREADS=1 NBLAS=/path/to/nblas
export VECTORIOUS="$HOME/projects/javascript/vectorious"
NPERF_BACKEND=openblas npm run bench
NPERF_BACKEND=accelerate npm run bench
```

The optional comparisons use the existing nblas build, and load Vectorious 4.x's compiled JS classes. The adapter runs after measuring the original JS methods. The benchmark checks numerical outputs and reports median nanoseconds per call over seven batches after warmup. Import timings are individual subprocess runs including startup.

The separate LAPACK benchmark accepts `NLAPACK=/path/to/nlapack`.

## Apple Silicon sample before the repository split

Node 24.22.1, macOS arm64, OpenBLAS 0.3.34 and nblas 2.1.13. The local nblas addon links to Accelerate. The two runs below used identical benchmark inputs and one OpenBLAS thread. Both bindgen and nblas used Accelerate in the second run. Each nblas column records the time from the corresponding run to show run-to-run variation.

| Float64 operation | bindgen OpenBLAS | nblas, first run | bindgen Accelerate | nblas, second run |
| --- | ---: | ---: | ---: | ---: |
| dot 8 | 103 | 161 | 104 | 164 |
| dot 256 | 146 | 194 | 143 | 190 |
| dot 65,536 | 57,617 | 3,025 | 2,065 | 2,172 |
| GEMM 8×8 | 270 | 361 | 246 | 335 |
| GEMM 64×64 | 24,301 | 2,616 | 2,424 | 2,528 |
| GEMM 256×256 | 706,769 | 104,764 | 97,911 | 96,111 |

Times are ns per call. Dot uses each library's convenience method. GEMM compares preallocated row-major matrices using bindgen's precision-dispatched rawGemm and nblas's dgemm. Both pass alpha 1 and beta 0. Inputs are reused, so these numbers represent repeated calls with warm data.

The handwritten Accelerate dot baseline measured 74, 115 and 2,042 ns respectively. At 65,536 elements, switching providers closed the previous large gap. The roughly 2% difference at GEMM 256 is too small to call a consistent winner from these runs.

In the Accelerate run, the 2×2 preallocated gesv took 282 ns through bindgen and 245 ns through nlapack. Both still use OpenBLAS LAPACKE. The copying solve helper took 770 ns. The three example imports took 1,764 ms cold and 207 ms warm. These local measurements do not predict performance on other systems.
