# @nperf/blis

BLIS provides LP64 CBLAS. Install `@nperf/blas @nperf/blis` and set `NPERF_BLAS=blis` to select it explicitly.

Install a CBLAS-enabled BLIS build with `brew install blis` or `apt install libblis-dev`. Use `BLIS_PREFIX` for a custom prefix. The native addon links libblis dynamically.
