import {
  cblas_sdot,
  cblas_ddot,
  cblas_sgemv,
  cblas_cdotc_sub,
} from '@nperf/blas'
const x = new Float32Array(4),
  y = new Float64Array(4)
const z: number = cblas_sdot(4, x, 1, x, 1)
// @ts-expect-error mixed precision
cblas_sdot(4, x, 1, y, 1)
// @ts-expect-error wrong precision
cblas_ddot(4, x, 1, x, 1)
cblas_cdotc_sub(2, x, 1, x, 1, new Float32Array(2))
cblas_sgemv(102, 111, 2, 2, 1, x, 2, x, 1, 0, x, 1)
import { dot, ColMajor, NoTrans, gemv } from '@nperf/blas'
dot(4, x, 1, x, 1)
dot(4, y, 1, y, 1)
// @ts-expect-error mixed precision
dot(4, x, 1, y, 1)
gemv(ColMajor, NoTrans, 2, 2, 1, x, 2, x, 1, 0, x, 1)
import { cgemv, ConjTrans, cabs1 } from '@nperf/blas'
cgemv(ColMajor, ConjTrans, 1, 1, x, x, 1, x, 1, x, x, 1)
cabs1(y)
// @ts-expect-error complex alpha is an interleaved pair
cgemv(ColMajor, ConjTrans, 1, 1, 1, x, 1, x, 1, x, x, 1)
