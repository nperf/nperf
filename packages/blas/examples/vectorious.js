// Vectorious 4.x applyBlasOptimizations adapter.
import * as blas from '@nperf/blas'
const single = (x) => x instanceof Float32Array
export default {
  axpy(x, y, alpha = 1) {
    const fn = single(x) ? blas.cblas_saxpy : blas.cblas_daxpy
    fn(x.length, alpha, x, 1, y, 1)
    return y
  },
  scal(x, alpha) {
    const fn = single(x) ? blas.cblas_sscal : blas.cblas_dscal
    fn(x.length, alpha, x, 1)
    return x
  },
  dot: (x, y) =>
    (single(x) ? blas.cblas_sdot : blas.cblas_ddot)(x.length, x, 1, y, 1),
  nrm2: (x) =>
    (single(x) ? blas.cblas_snrm2 : blas.cblas_dnrm2)(x.length, x, 1),
  idamax: (n, x, inc) =>
    (single(x) ? blas.cblas_isamax : blas.cblas_idamax)(n, x, inc),
  gemm: (a, b, c, m, n, k) =>
    (single(a) ? blas.cblas_sgemm : blas.cblas_dgemm)(
      101,
      111,
      111,
      m,
      n,
      k,
      1,
      a,
      k,
      b,
      n,
      0,
      c,
      n,
    ),
}
