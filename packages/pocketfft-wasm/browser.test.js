import { test } from 'node:test'
import assert from 'node:assert/strict'
import * as api from '@nperf/fft'
import { fft } from '@nperf/pocketfft-wasm'

test('browser entry exposes PocketFFT through the public FFT API', () => {
  assert.equal(api.backend, 'pocketfft-wasm')
  for (const name of ['fft', 'ifft', 'rfft', 'irfft', 'plan', 'clearCache'])
    assert.equal(api[name], fft[name])
})
