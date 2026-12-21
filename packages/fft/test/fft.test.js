import * as api from '@nperf/fft'
import { testFFT } from '@nperf/fft/testing'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { fftLibrary } from '@nperf/fft/bindgen'

test('the plugin emits the public typed plan API', () => {
  const [plugin] = fftLibrary.plugins
  const { js, types } = plugin.emit(plugin.symbols.map((name) => ({ name })))
  assert.match(js, /export function plan/)
  assert.match(types, /Plan<Float64Array>/)
  assert.throws(() => plugin.emit([]), /require all plan functions/)
})

const provider = await import('@nperf/' + api.backend)
test('selection preserves direct provider references', () => {
  assert.equal(
    api.backend,
    process.env.NPERF_FFT ?? process.env.NPERF_BACKEND ?? api.backend,
  )
  for (const name of ['fft', 'ifft', 'rfft', 'irfft', 'plan', 'clearCache'])
    assert.equal(api[name], provider.fft[name])
})
testFFT(api)
