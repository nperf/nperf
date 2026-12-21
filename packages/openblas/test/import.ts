import { dot, cblas_ddot } from '../blas.h'
import assert from 'node:assert/strict'
const x = new Float64Array([3, 4])
assert.equal(dot(x, x), 25)
assert.equal(cblas_ddot(2, x, 1, x, 1), 25)
import { solve } from '../lapack.h'
const result = solve(new Float64Array([3, 1, 1, 2]), new Float64Array([9, 8]))
assert.deepEqual([...result], [2, 3])
