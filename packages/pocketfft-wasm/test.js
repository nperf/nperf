import { testNativeFFT } from '@nperf/fft/testing'
import { fft } from './index.js'

testNativeFFT(fft)

import assert from 'node:assert/strict'
import { test } from 'node:test'
test('failed FFT leaves the supplied output unchanged after scratch reuse', () => {
  const p = fft.nperf_fft_create(0, 4, 64)
  try {
    const x = new Float64Array(8).fill(1)
    const y = new Float64Array(8)
    assert.equal(fft.nperf_fft_f64(p, 8, x, 8, y), 0)
    y.fill(42)
    assert.equal(fft.nperf_fft_f64(p, 8, x, 4, y), -1)
    assert.ok(y.every((v) => v === 42))
  } finally {
    fft.nperf_fft_destroy(p)
  }
})
