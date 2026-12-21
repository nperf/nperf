import assert from 'node:assert/strict'
import * as api from '@nperf/fft'

let sink = 0
function measure(fn, count) {
  for (let i = 0; i < Math.min(50, count); i++) fn()
  const samples = []
  for (let batch = 0; batch < 7; batch++) {
    const start = performance.now()
    for (let i = 0; i < count; i++) sink += fn()
    samples.push(((performance.now() - start) * 1e6) / count)
  }
  return Math.round(samples.sort((a, b) => a - b)[3])
}
console.log(
  process.version,
  process.platform,
  process.arch,
  api.backend,
  'median ns/call',
)
console.log(
  'precision length fft ifft rfft irfft cached-rfft allocate-rfft create+dispose-rfft',
)
for (const T of [Float32Array, Float64Array]) {
  const precision = T === Float32Array ? 'float32' : 'float64'
  const eps = precision === 'float32' ? 2e-5 : 1e-10
  for (const n of [64, 1000, 1024, 4096, 65536]) {
    const count = Math.max(8, Math.floor(260000 / n))
    const x = T.from(
      { length: n },
      (_, i) => Math.sin(0.13 * i) + 0.4 * Math.cos(0.37 * i),
    )
    const z = T.from({ length: 2 * n }, (_, i) => Math.sin(0.07 * i))
    const spectrum = api.rfft(x),
      complex = api.fft(z)
    const out = new T(spectrum.length)
    const row = [precision, n]
    for (const [kind, input, expected] of [
      ['fft', z, complex],
      ['ifft', complex, z],
      ['rfft', x, spectrum],
      ['irfft', spectrum, x],
    ]) {
      const p = api.plan(kind, n, precision)
      const buffer = new T(expected.length)
      p.execute(input, buffer)
      assert.ok(
        buffer.every(
          (v, i) =>
            Math.abs(v - expected[i]) <= eps * (1 + Math.abs(expected[i])),
        ),
        kind + ' ' + n,
      )
      row.push(measure(() => p.execute(input, buffer)[0], count))
      p.dispose()
    }
    row.push(measure(() => api.rfft(x, out)[0], count))
    row.push(measure(() => api.rfft(x)[0], Math.min(count, 300)))
    row.push(
      measure(() => {
        const p = api.plan('rfft', n, precision)
        p.dispose()
        return n
      }, Math.min(count, 15)),
    )
    console.log(...row)
    api.clearCache()
  }
}
assert.ok(Number.isFinite(sink))
