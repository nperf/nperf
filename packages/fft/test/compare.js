import { test } from 'node:test'
import assert from 'node:assert/strict'
const { fft: first } = await import('@nperf/' + process.env.FIRST)
const { fft: second } = await import('@nperf/' + process.env.SECOND)

const lengths = [
  ...Array.from({ length: 64 }, (_, i) => i + 1),
  127,
  128,
  255,
  256,
  509,
  997,
  1000,
  1024,
  4093,
  4096,
  65536,
]
for (const T of [Float32Array, Float64Array]) {
  test(T.name + ' cross-provider relative L2 error', (t) => {
    const limit = T === Float32Array ? 1e-5 : 1e-11
    let max = 0,
      cases = 0
    for (const n of lengths) {
      const x = T.from(
        { length: 2 * n },
        (_, i) => Math.cos(1.323 * i) + 0.4 * Math.sin(i * i * 1.234),
      )
      for (const kind of ['fft', 'ifft', 'rfft', 'irfft']) {
        const input =
          kind === 'rfft'
            ? x.subarray(0, n)
            : kind === 'irfft'
            ? x.subarray(0, 2 * (Math.floor(n / 2) + 1))
            : x
        const dst = () => (kind === 'irfft' ? new T(n) : undefined)
        const a = first[kind](input, dst()),
          b = second[kind](input, dst())
        assert.equal(a.length, b.length)
        let err = 0,
          norm = 0
        for (let j = 0; j < a.length; j++) {
          err += (a[j] - b[j]) ** 2
          norm += b[j] ** 2
        }
        const relative = Math.sqrt(err / norm)
        max = Math.max(max, relative)
        cases++
        assert.ok(relative < limit, kind + ' ' + n + ' ' + relative)
      }
    }
    t.diagnostic(cases + ' comparisons, maximum relative error ' + max)
    first.clearCache()
    second.clearCache()
  })
}
