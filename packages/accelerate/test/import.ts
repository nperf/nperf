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
import { rfft, irfft, plan } from '../fft.h'
const samples = new Float32Array([1, 0, 0, 0])
const p = plan('rfft', 4, 'float32')
assert.ok(p.execute(samples).every((v, i) => v === (i % 2 ? 0 : 1)))
p.dispose()
assert.ok(irfft(rfft(samples)).every((v, i) => v === samples[i]))
