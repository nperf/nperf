# @nperf/openblas-wasm

Single-threaded OpenBLAS SIMD128 for browsers, workers and Node. Install `@nperf/blas` or `@nperf/lapack` alongside `@nperf/openblas-wasm`. Browser bundlers that honor the `browser` export condition select Wasm automatically. Use ES modules with top-level await.

```js
import { matmul } from '@nperf/blas'
const a = new Float64Array([1, 2, 3, 4])
console.log(matmul(a, a, 2)) // [7, 10, 15, 22]
```

For direct access, `import { blas } from '@nperf/openblas-wasm'` also works.

All 84 CBLAS operations, 22 LAPACKE operations, their aliases and the typed helpers use the same contract as native OpenBLAS. Inputs are copied into Wasm memory, and writable buffers are copied back. Calls are synchronous after import. Use a worker for large jobs. The embedded module requires SIMD128 and uses no native addon, network backend or shared memory. BLAS and LAPACK have separate browser entry points so importing only BLAS skips LAPACK initialization.

Build from the monorepo with Node 24, Docker and a Wasm-capable `@nperf/bindgen`. Emscripten compiles pinned OpenBLAS and bindgen reads the same checkout’s C headers using the standard BLAS and LAPACK plugins. The build is independent of native OpenBLAS. To test an unreleased generator, set `BINDGEN_DIST` to the absolute path of its compiled `dist` directory before running the commands below.

```sh
NPERF_PROVIDERS=openblas-wasm npm test
NPERF_BLAS=openblas-wasm node --input-type=module -e "import {backend} from '@nperf/blas'; console.log(backend)"
NPERF_PROVIDERS=openblas-wasm node scripts/run.ts package
```

The architecture-independent archive is staged in release/. The archive includes OpenBLAS-LICENSE and LAPACK-LICENSE.
