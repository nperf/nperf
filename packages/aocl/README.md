# @nperf/aocl

Linux x64 BLAS and LAPACK using AMD AOCL-BLAS (BLIS) and AOCL-LAPACK (libFLAME). Point AOCL_ROOT at the directory containing lib_LP64/libblis.so and lib_LP64/libflame.so. Tested with AOCL 5.3 GCC ST. Vendor libraries are installed separately. Builds use the standard declarations in Debian's libblas-dev and liblapacke-dev.

```sh
export AOCL_ROOT=/opt/AMD/aocl/aocl-linux-gcc-5.3.0/gcc/ST
export LD_LIBRARY_PATH="$AOCL_ROOT/lib_LP64:${LD_LIBRARY_PATH:-}"
NPERF_PROVIDERS=aocl npm test
NPERF_BACKEND=aocl node app.js
```

Use the provider directly with `import { blas, lapack } from '@nperf/aocl'`. Set NPERF_BLAS or NPERF_LAPACK separately when combining providers.

## Vector math

The workspace build also requires lib_LP64/libalm.so for [AOCL-LibM](https://nperf.github.io/nperf/#api/amd_vrda_exp). Supply a separate output buffer.

```ts
import { libm } from '@nperf/aocl'
const x = Float64Array.of(0, 1, 2)
const y = new Float64Array(x.length)
libm.amd_vrda_exp(x.length, x, y)
```
