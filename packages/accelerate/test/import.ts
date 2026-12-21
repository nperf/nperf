import { dot, cblas_ddot } from '../blas.h'
import assert from 'node:assert/strict'
const x = new Float64Array([3, 4])
assert.equal(dot(x, x), 25)
assert.equal(cblas_ddot(2, x, 1, x, 1), 25)
import { solve } from '../lapack.h'
const result = solve(new Float64Array([3, 1, 1, 2]), new Float64Array([9, 8]))
assert.deepEqual([...result], [2, 3])
import { rfft, irfft, plan } from '../fft.h'
const samples = new Float32Array([1, 0, 0, 0])
const p = plan('rfft', 4, 'float32')
assert.ok(p.execute(samples).every((v, i) => v === (i % 2 ? 0 : 1)))
p.dispose()
assert.ok(irfft(rfft(samples)).every((v, i) => v === samples[i]))
