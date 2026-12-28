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
import { cgesv, cheev, gels, syevr } from '@nperf/lapack'
cgesv(ColMajor, 1, 1, x, 1, new Int32Array(1), b, 1)
cheev(ColMajor, 'N', 'U', 1, x, 1, b)
gels(ColMajor, 'N', 2, 2, 1, x, 2, b, 2)
syevr(
  ColMajor,
  'V',
  'A',
  'U',
  2,
  x,
  2,
  0,
  0,
  1,
  2,
  0,
  new Int32Array(1),
  b,
  x,
  2,
  new Int32Array(4),
)
// @ts-expect-error complex eigenvalues output must match input precision
cheev(ColMajor, 'N', 'U', 1, x, 1, new Float64Array(1))
