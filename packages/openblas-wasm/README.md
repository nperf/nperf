# @nperf/openblas-wasm

OpenBLAS SIMD128 for browsers, workers and Node. Install `@nperf/blas` or `@nperf/lapack` alongside `@nperf/openblas-wasm`. Browser bundlers that honor the `browser` export condition select Wasm automatically. Use ES modules with top-level await.

```js
import { cblas_dgemm } from '@nperf/blas'
const a = new Float64Array([1, 2, 3, 4])
const c = new Float64Array(4)
cblas_dgemm(101, 111, 111, 2, 2, 2, 1, a, 2, a, 2, 0, c, 2)
console.log(c) // [7, 10, 15, 22]
```

For direct access, `import { blas } from '@nperf/openblas-wasm'` also works.

The 144 CBLAS and 1229 LAPACKE routines use the same names and arguments as the native provider. Inputs are copied into Wasm memory and writable buffers are copied back. Calls are synchronous after import. Use a worker for large jobs. Importing only `@nperf/blas` avoids initializing LAPACK.

## Automatic selection

SIMD128 is required. Each module checks for relaxed SIMD at import time. Relaxed multiply-add can change floating-point rounding. Node and ordinary browser pages use one thread.

For four threads, serve the page in a secure context with cross-origin isolation, shared memory, at least four reported logical processors and permission to start module workers from blob URLs. Each loaded library creates three helpers. A typical server sends these headers

```http
Cross-Origin-Opener-Policy: same-origin
Cross-Origin-Embedder-Policy: require-corp
```

If workers are unavailable the loader tries single-threaded relaxed SIMD where supported, then standard SIMD128. Each variant embeds its own gzip-compressed binary, so bundlers need no asset configuration. Decoding requires `DecompressionStream`, available from Chrome 80, Safari 16.4 and Firefox 113. Enable dynamic import splitting in your bundler to avoid downloading unused variants. Servers that use Brotli send 18–38% more data than with uncompressed embedding, because Brotli cannot recompress gzip data. See [package size and startup](../../benchmarks/wasm/size/README.md).

## Development

The build corrects two inconsistent subroutine return types in the pinned C translation before compiling LAPACK. See [the ABI patch](fix-abi.sh).

Build from the monorepo with Node 24, Docker and a Wasm-capable `@nperf/bindgen`. Emscripten compiles pinned OpenBLAS and bindgen reads the same checkout’s C headers using the standard BLAS and LAPACK plugins. The build is independent of native OpenBLAS. To test an unreleased generator, set `BINDGEN_DIST` to the absolute path of its compiled `dist` directory before running the commands below.

```sh
NPERF_PROVIDERS=openblas-wasm npm test
NPERF_BLAS=openblas-wasm node --input-type=module -e "import {backend} from '@nperf/blas'; console.log(backend)"
NPERF_PROVIDERS=openblas-wasm node scripts/run.ts package
```

CI stores compiled Docker layers in `ghcr.io/nperf/nperf/wasm-build-cache`. Only runs on `main` update it. Changes to the OpenBLAS revision, the Emscripten image, `fix-abi.sh` or the compile flags recompile OpenBLAS. Changes to the bindings or `link.sh` reuse the compiled libraries. To use a cache elsewhere, set `NPERF_DOCKER_CACHE` to an image repository, and set `NPERF_DOCKER_CACHE_PUSH=1` to update it. This needs a Buildx builder with the `docker-container` driver.

The architecture-independent archive is staged in release/. The archive includes OpenBLAS-LICENSE and LAPACK-LICENSE.
