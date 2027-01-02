import { test } from 'node:test'
import assert from 'node:assert/strict'
import { upload, download, blas, lapack, fft } from '@nperf/cuda'
import { metrics } from '../metrics.js'

for (const T of [Float32Array, Float64Array]) {
  const p = T === Float32Array ? 's' : 'd'
  const copy = blas['cblas_' + p + 'copy']
  const axpy = blas['cblas_' + p + 'axpy']
  const dot = blas['cblas_' + p + 'dot']
  const scal = blas['cblas_' + p + 'scal']
  const gemm = blas['cblas_' + p + 'gemm']
  const gesv = lapack['LAPACKE_' + p + 'gesv']
  const w = T.BYTES_PER_ELEMENT
  test(T.name + ' strided transfers omit holes and read fresh inputs', () => {
    const x = new T([9, 2, 8, 3, 7, 6]).subarray(1)
    const y = new T([9, 0, 7, 0, 8])
    metrics(true)
    copy(2, x, 2, y.subarray(1), 2)
    assert.deepEqual([...y], [9, 2, 7, 3, 8])
    assert.equal(metrics().h2d, 2 * w)
    assert.equal(metrics().d2h, 2 * w)
    x[0] = 4
    axpy(2, 2, x, 2, y.subarray(1), 2)
    assert.deepEqual([...y], [9, 10, 7, 9, 8])
    assert.equal(dot(2, x, 1, x, 2), 40)
    assert.throws(() => copy(2, x, 1, x.subarray(1), 1), /Overlapping/)
  })

  test(T.name + ' GEMM skips old C only at zero beta', () => {
    const a = new T([1, 2, 99, 3, 4, 99])
    const b = new T([2, 3, 99])
    const c = new T([11, NaN, 12, NaN, 13])
    const run = (beta) =>
      gemm(101, 111, 112, 2, 1, 2, 1, a, 3, b, 2, beta, c.subarray(1), 2)
    metrics(true)
    run(0)
    assert.deepEqual([...c], [11, 8, 12, 18, 13])
    assert.equal(metrics().h2d, 6 * w)
    assert.equal(metrics().d2h, 2 * w)
    b[1] = 4
    run(2)
    assert.deepEqual([...c], [11, 26, 12, 58, 13])
    assert.equal(metrics().h2d, 14 * w)
    assert.equal(metrics().allocations, 3)
    assert.equal(metrics().hits, 3)
  })

  test(T.name + ' live resident storage stays exclusive until release', () => {
    metrics(true)
    const x = upload(new T([7, 8]))
    scal(2, 3, new T([2, 3]), 1)
    assert.equal(metrics().allocations, 2)
    assert.equal(metrics().cached, 2 * w)
    assert.deepEqual([...download(x)], [7, 8])
    assert.equal(metrics().h2d, 4 * w)
    assert.equal(metrics().d2h, 4 * w)
    x.dispose()
    assert.equal(metrics().cached, 4 * w)
    using a = upload(new T([1, 2]))
    using b = upload(new T([3, 4]))
    assert.equal(metrics().hits, 2)
    assert.equal(dot(2, a, 1, b, 1), 11)
  })

  test(
    T.name + ' solver recovers after singular input and reuses all scratch',
    () => {
      const a = new T([2, 0, 0, 0]),
        b = new T([4, 8])
      metrics(true)
      const solve = () => gesv(101, 2, 1, a, 2, new Int32Array(2), b, 1)
      assert.equal(solve(), 2)
      const cold = metrics()
      assert.equal(cold.allocations, 7)
      assert.equal(cold.cached, cold.reserved)
      a[3] = 4
      for (let i = 0; i < 50; i++) {
        b[0] = 2 * i
        b[1] = 8
        assert.equal(solve(), 0)
        assert.deepEqual([...b], [i, 2])
      }
      assert.equal(metrics().allocations, cold.allocations)
      assert.equal(metrics().hits, 350)
      assert.equal(metrics().peak, cold.peak)
    },
  )

  test(T.name + ' FFT scratch shares the pool with resident buffers', () => {
    fft.clearCache()
    metrics(true)
    const x = new T([1, 0, 0, 0])
    assert.ok(fft.rfft(x).every((v, i) => v === 1 - (i % 2)))
    assert.equal(metrics().h2d, 4 * w)
    assert.equal(metrics().d2h, 6 * w)
    const before = metrics()
    using y = upload(x)
    assert.equal(metrics().hits, before.hits + 1)
    x[0] = 2
    assert.ok(fft.rfft(x).every((v, i) => v === 2 * (1 - (i % 2))))
    assert.deepEqual([...download(y)], [1, 0, 0, 0])
    fft.clearCache()
  })
}

test('cache bounds apply to both block count and bytes', () => {
  for (const n of [1, 1024 * 1024]) {
    metrics(true)
    const x = new Float32Array(n)
    const buffers = Array.from({ length: 34 }, () => upload(x))
    for (const b of buffers) b.dispose()
    const { blocks, cached, reserved } = metrics()
    assert.equal(blocks, n === 1 ? 32 : 16)
    assert.equal(cached, blocks * x.byteLength)
    assert.equal(reserved, cached)
  }
  assert.equal(metrics(true).reserved, 0)
})
