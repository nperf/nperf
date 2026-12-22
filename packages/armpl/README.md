# @nperf/armpl

Linux ARM64 BLAS and LAPACK using Arm Performance Libraries LP64. Set ARMPL_DIR to the directory containing lib/libarmpl_lp64.so. Tested with the GCC distribution of ArmPL 26.07. Vendor libraries are installed separately. Builds use the standard declarations in Debian's libblas-dev and liblapacke-dev.

```sh
export ARMPL_DIR=/opt/arm/arm-performance-libraries
export LD_LIBRARY_PATH="$ARMPL_DIR/lib:${LD_LIBRARY_PATH:-}"
NPERF_PROVIDERS=armpl npm test
NPERF_BACKEND=armpl node app.js
```

Use the provider directly with `import { blas, lapack } from '@nperf/armpl'`. Set NPERF_BLAS or NPERF_LAPACK separately when combining providers.
