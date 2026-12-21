import { solve, LAPACKE_sgesv, qr, svd, eig } from '@nperf/lapack'
const x = new Float32Array(4),
  y = new Float64Array(4)
const b: Float64Array = solve(y, y)
// @ts-expect-error pivot array must use int32
LAPACKE_sgesv(101, 2, 2, x, 2, x, x, 2)
const q: Float64Array = qr(y, 2).q
const s: Float32Array = svd(x, 2).s
const real: Float64Array = eig(y).real
