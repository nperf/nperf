# @nperf/netlib

Reference BLAS and LAPACK. Install the API packages and `@nperf/netlib`. Select `NPERF_BLAS=netlib` or `NPERF_LAPACK=netlib`.

Use an LP64 reference LAPACK build with CBLAS and LAPACKE. On Debian install libblas-dev, liblapack-dev and liblapacke-dev. Check that the BLAS and LAPACK alternatives resolve to reference libraries. On macOS, Homebrew's lapack package may omit CBLAS. With CMake and gfortran installed, run the following from the reference LAPACK source directory.

```sh
export NETLIB_PREFIX="$HOME/.local/opt/nperf-netlib"
cmake -S . -B build -DCMAKE_BUILD_TYPE=Release -DBUILD_TESTING=OFF \
  -DBUILD_SHARED_LIBS=ON -DCBLAS=ON -DLAPACKE=ON \
  -DBUILD_DEPRECATED=ON -DLAPACKE_WITH_TMG=ON \
  -DCMAKE_INSTALL_PREFIX="$NETLIB_PREFIX" \
  -DCMAKE_INSTALL_NAME_DIR="$NETLIB_PREFIX/lib" \
  -DCMAKE_INSTALL_RPATH="$NETLIB_PREFIX/lib"
cmake --build build --parallel
cmake --install build
```

The published addon requires both deprecated routines and the test matrix generators to match the Linux LAPACKE exports. The addon dynamically links the installed libraries. Set `NETLIB_PREFIX` to select another installation.
