import { test } from 'node:test'
import assert from 'node:assert/strict'

// Direct O(N²) reference with interleaved complex values.
function dft(input, inverse = false) {
  const n = input.length / 2,
    result = new Float64Array(2 * n)
  for (let k = 0; k < n; k++) {
    for (let j = 0; j < n; j++) {
      const angle = ((inverse ? 2 : -2) * Math.PI * j * k) / n
      const a = input[2 * j],
        b = input[2 * j + 1]
      result[2 * k] += a * Math.cos(angle) - b * Math.sin(angle)
      result[2 * k + 1] += a * Math.sin(angle) + b * Math.cos(angle)
    }
  }
  return inverse ? result.map((x) => x / n) : result
}
function close(actual, expected) {
  const eps = actual instanceof Float32Array ? 5e-5 : 2e-11
  assert.equal(actual.length, expected.length)
  for (let i = 0; i < actual.length; i++)
    assert.ok(
      Math.abs(actual[i] - expected[i]) <= eps * (1 + Math.abs(expected[i])),
      'index ' + i + ': ' + actual[i] + ' vs ' + expected[i],
    )
}

export function testFFT(api) {
  const { fft, ifft, rfft, irfft, plan, clearCache } = api
  for (const T of [Float32Array, Float64Array]) {
    const precision = T === Float32Array ? 'float32' : 'float64'
    test(precision + ' complex forward and inverse against direct DFT', () => {
      for (const n of [1, 2, 3, 4, 5, 6, 8, 16, 24, 31, 64]) {
        const x = T.from(
          { length: 2 * n },
          (_, i) => Math.cos(i * 0.7) + (i % 3),
        )
        const copy = x.slice()
        close(fft(x), dft(x))
        close(ifft(x), dft(x, true))
        close(ifft(fft(x)), x)
        assert.deepEqual(x, copy)
      }
    })
    test(
      precision +
        ' real transforms use standard half spectra, including odd lengths',
      () => {
        for (const n of [1, 2, 3, 4, 5, 6, 8, 11, 16, 25, 32, 63]) {
          const x = T.from(
            { length: n },
            (_, i) => Math.sin(i * 0.41) + (-1) ** i,
          )
          const complex = T.from({ length: n * 2 }, (_, i) =>
            i % 2 ? 0 : x[i / 2],
          )
          const y = rfft(x)
          assert.ok(y instanceof T)
          assert.equal(y.length, 2 * (Math.floor(n / 2) + 1))
          close(y, dft(complex).slice(0, y.length))
          assert.ok(y[1] === 0)
          if (n % 2 === 0) assert.ok(y.at(-1) === 0)
          const copy = y.slice()
          const out = new T(n)
          assert.equal(irfft(y, out), out)
          close(out, x)
          if (n % 2 === 0 || n === 1) close(irfft(y), x)
          assert.deepEqual(y, copy)
        }
      },
    )
    test(
      precision +
        ' reusable plans, unaligned subarrays and independent lifetime',
      () => {
        for (const n of [7, 32, 1000, 1024]) {
          const p = plan('rfft', n, precision),
            q = plan('irfft', n, precision)
          const input = new T(n + 1).subarray(1)
          const storage = new T(2 * (Math.floor(n / 2) + 1) + 2).fill(-7)
          const out = storage.subarray(1, -1)
          for (let i = 0; i < 3; i++) {
            input.set(input.map((_, j) => Math.sin((j + i) * 0.37)))
            const copy = input.slice()
            assert.equal(p.execute(input, out), out)
            assert.deepEqual(input, copy)
            clearCache()
            close(q.execute(out), input)
            assert.equal(storage[0], -7)
            assert.equal(storage.at(-1), -7)
          }
          p.dispose()
          p.dispose()
          q.dispose()
          assert.throws(() => p.execute(input), /disposed/)
        }
      },
    )
    test(
      precision +
        ' rejects invalid lengths, aliases, wrong precision and shared storage',
      () => {
        const x = new T(8)
        const other = T === Float32Array ? Float64Array : Float32Array
        assert.throws(() => fft(new T(3)), RangeError)
        assert.throws(() => fft(x, new T(6)), RangeError)
        assert.throws(() => irfft(new T(5)), RangeError)
        assert.throws(() => rfft(x, new other(10)), TypeError)
        assert.throws(() => rfft(new T(new SharedArrayBuffer(32))), TypeError)
        assert.throws(() => fft(x, x), TypeError)
        const a = new T(10)
        assert.throws(() => fft(a.subarray(0, 8), a.subarray(2)), TypeError)
        const p = plan('fft', 4, precision)
        assert.throws(() => p.execute(new other(8)), TypeError)
        assert.throws(() => p.execute(new T(10)), RangeError)
        p.dispose()
      },
    )
  }
  test('validates plan arguments', () => {
    for (const n of [-1, 0, 1.1, NaN, Infinity, 2 ** 27])
      assert.throws(() => plan('fft', n), RangeError)
    assert.throws(() => plan('invalid', 4), TypeError)
    assert.throws(() => plan('fft', 4, 'int32'), TypeError)
    clearCache()
  })
}

export function testNativeFFT(fft) {
  testFFT(fft)

  test('native plan metadata protects against mismatched buffers and stale handles', () => {
    const p = fft.nperf_fft_create(0, 4, 64)
    const x = new Float64Array(8),
      y = x.slice()
    assert.equal(fft.nperf_fft_f64(p, 4, x, 4, y), -1)
    assert.equal(
      fft.nperf_fft_f32(p, 8, new Float32Array(8), 8, new Float32Array(8)),
      -1,
    )
    assert.throws(
      () => fft.nperf_fft_f64(p, 8, x, 8, new Float64Array(2)),
      TypeError,
    )
    fft.nperf_fft_destroy(p)
    assert.throws(() => fft.nperf_fft_f64(p, 8, x, 8, y), TypeError)
  })
}
