import { cblas_ddot } from '../blas.h'
import assert from 'node:assert/strict'
const x = new Float64Array([3, 4])
assert.equal(cblas_ddot(2, x, 1, x, 1), 25)
import { LAPACKE_dgesv } from '../lapack.h'
const result = new Float64Array([9, 8])
assert.equal(
  LAPACKE_dgesv(
    101,
    2,
    1,
    new Float64Array([3, 1, 1, 2]),
    2,
    new Int32Array(2),
    result,
    1,
  ),
  0,
)
assert.deepEqual([...result], [2, 3])
