# @nperf/aocl

Linux x64 BLAS and LAPACK using AMD AOCL-BLAS (BLIS) and AOCL-LAPACK (libFLAME). Point AOCL_ROOT at the directory containing lib_LP64/libblis.so and lib_LP64/libflame.so. Tested with AOCL 5.3 GCC ST. Vendor libraries are installed separately. Builds use the standard declarations in Debian's libblas-dev and liblapacke-dev.

```sh
export AOCL_ROOT=/opt/AMD/aocl/aocl-linux-gcc-5.3.0/gcc/ST
export LD_LIBRARY_PATH="$AOCL_ROOT/lib_LP64:${LD_LIBRARY_PATH:-}"
NPERF_PROVIDERS=aocl npm test
NPERF_BACKEND=aocl node app.js
```

Use the provider directly with `import { blas, lapack } from '@nperf/aocl'`. Set NPERF_BLAS or NPERF_LAPACK separately when combining providers.
