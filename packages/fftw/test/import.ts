import { rfft, irfft, plan } from '../fft.h'
import assert from 'node:assert/strict'
const samples = new Float32Array([1, 0, 0, 0])
const p = plan('rfft', 4, 'float32')
assert.ok(p.execute(samples).every((v, i) => v === (i % 2 ? 0 : 1)))
p.dispose()
assert.ok(irfft(rfft(samples)).every((v, i) => v === samples[i]))
