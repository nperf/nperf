# @nperf/openblas-wasm

Single-threaded OpenBLAS SIMD128 for browsers, workers and Node. Import the provider directly from a browser bundler with ES modules and top-level await support.

```js
import { blas } from '@nperf/openblas-wasm'
const a = new Float64Array([1, 2, 3, 4])
console.log(blas.matmul(a, a, 2)) // [7, 10, 15, 22]
```

All 84 CBLAS operations, their aliases and the typed helpers use the same contract as native OpenBLAS. Inputs are copied into Wasm memory, and writable buffers are copied back. Calls are synchronous after import. Use a worker for large jobs. The embedded module requires SIMD128 and uses no native addon, network backend or shared memory. This package provides BLAS only.

Build from the monorepo with Node 24, Docker and native OpenBLAS development headers. The build reuses the native provider's generated binding metadata and compiles pinned upstream OpenBLAS with Emscripten. End users only need the resulting package.

```sh
NPERF_PROVIDERS=openblas-wasm npm test
NPERF_BLAS=openblas-wasm node --input-type=module -e "import {backend} from '@nperf/blas'; console.log(backend)"
NPERF_PROVIDERS=openblas-wasm node scripts/run.ts package
```

The architecture-independent archive is staged in release/. Its build/OpenBLAS-LICENSE file covers the embedded OpenBLAS library.
