// Adapter for Vectorious 4.x applyBlasOptimizations.
import { axpy, scale, dot, norm, rawIamax, rawGemm } from '@nperf/blas'
export default {
  axpy: (x, y, alpha = 1) => axpy(alpha, x, y),
  scal: (x, alpha) => scale(alpha, x),
  dot,
  nrm2: norm,
  idamax: rawIamax,
  gemm: (a, b, c, m, n, k) =>
    rawGemm(101, 111, 111, m, n, k, 1, a, k, b, n, 0, c, n),
}
