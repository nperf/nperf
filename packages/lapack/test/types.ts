import { LAPACKE_sgesv } from '@nperf/lapack'
const x = new Float32Array(4),
  b = new Float32Array(2)
const info: number = LAPACKE_sgesv(101, 2, 1, x, 2, new Int32Array(2), b, 1)
// @ts-expect-error pivot array must use int32
LAPACKE_sgesv(101, 2, 1, x, 2, x, b, 1)
import { ColMajor, gesv } from '@nperf/lapack'
gesv(ColMajor, 2, 1, x, 2, new Int32Array(2), b, 2)
// @ts-expect-error mixed precision
gesv(ColMajor, 2, 1, x, 2, new Int32Array(2), new Float64Array(2), 2)
