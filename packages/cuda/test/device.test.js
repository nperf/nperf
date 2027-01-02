import { test } from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { upload, download, blas, lapack, fft } from '@nperf/cuda'
import { testNativeFFT } from '@nperf/fft/testing'
import * as native from '../build/gpu/index.js'

test('Linux addon links the CUDA runtime, cuBLAS, cuFFT and cuSOLVER', () => {
  const libs = execFileSync('ldd', ['build/gpu/bindings.node'], {
    encoding: 'utf8',
  })
  for (const name of ['cudart', 'cublas', 'cufft', 'cusolver'])
    assert.ok(libs.includes('lib' + name + '.so'))
  assert.doesNotMatch(libs, /not found/)
})
testNativeFFT(native)

for (const T of [Float32Array, Float64Array]) {
  const p = T === Float32Array ? 's' : 'd'
  const dot = blas['cblas_' + p + 'dot']
  const scal = blas['cblas_' + p + 'scal']
  const axpy = blas['cblas_' + p + 'axpy']
  const gemm = blas['cblas_' + p + 'gemm']
  const gesv = lapack['LAPACKE_' + p + 'gesv']
  test(
    T.name + ' owns an independent allocation with idempotent cleanup',
    () => {
      const x = new T([99, 1, 2, 3]).subarray(1)
      const a = upload(x)
      x.fill(4)
      assert.equal(a.length, 3)
      const copy = download(a)
      assert.deepEqual(copy, new T([1, 2, 3]))
      copy.fill(0)
      assert.equal(dot(3, a, 1, a, 1), 14)
      assert.equal(scal(3, 2, a, 1), undefined)
      assert.deepEqual(download(a), new T([2, 4, 6]))
      assert.throws(() => axpy(3, 1, a, 1, a, 1), TypeError)
      assert.throws(() => dot(3, a, 1, x, 1), TypeError)
      assert.throws(() => download({ ...a }), TypeError)
      a.dispose()
      a.dispose()
      assert.throws(() => download(a), /disposed/)
      assert.throws(() => dot(3, a, 1, a, 1), /disposed/)
    },
  )
  test(T.name + ' rectangular resident GEMM and chained solve', () => {
    using a = upload(new T([1, 2, 3, 4, 5, 6]))
    using b = upload(new T([1, 2, 3, 4, 5, 6]))
    using c = upload(new T(4))
    gemm(101, 111, 111, 2, 2, 3, 1, a, 3, b, 2, 0, c, 2)
    assert.deepEqual(download(c), new T([22, 28, 49, 64]))
    using rhs = upload(new T([78, 177]))
    const ipiv = new Int32Array(2)
    assert.equal(gesv(101, 2, 1, c, 2, ipiv, rhs, 1), 0)
    assert.deepEqual([...ipiv], [2, 2])
    const [u, v] = download(rhs)
    assert.ok(Math.abs(u - 1) < 1e-4 && Math.abs(v - 2) < 1e-4)
    assert.equal(download(c)[0], 49)
    assert.throws(
      () => gemm(101, 111, 111, 2, 2, 4, 1, a, 4, b, 2, 0, c, 2),
      TypeError,
    )
    assert.throws(
      () => gemm(101, 111, 111, 2, 2, 3, 1, a, 3, b, 2, 0, c, 3),
      TypeError,
    )
    using singular = upload(new T([1, 2, 1, 2]))
    assert.equal(gesv(101, 2, 1, singular, 2, ipiv, rhs, 1), 2)
  })
  test(
    T.name + ' real and complex FFT round trips keep device inputs intact',
    () => {
      for (const n of [1, 5, 16, 31]) {
        const x = T.from({ length: n }, (_, i) => Math.sin(i))
        using input = upload(x)
        using spectrum = fft.rfft(input)
        const original = download(spectrum)
        using dest = upload(new T(n))
        assert.equal(fft.irfft(spectrum, dest), dest)
        assert.ok(download(dest).every((v, i) => Math.abs(v - x[i]) < 1e-5))
        assert.deepEqual(download(spectrum), original)
        using forward = fft.fft(spectrum)
        using inverse = fft.ifft(forward)
        assert.ok(
          download(inverse).every((v, i) => Math.abs(v - original[i]) < 1e-5),
        )
        assert.throws(() => fft.fft(spectrum, spectrum), TypeError)
        fft.clearCache()
      }
    },
  )
}
test('reject invalid uploads before native access', () => {
  for (const x of [
    new Float64Array(),
    new Int32Array(2),
    new Float32Array(new SharedArrayBuffer(8)),
    null,
  ])
    assert.throws(() => upload(x), TypeError)
})

test('resident GEMM honors transposition, padding, beta and subarray offsets', () => {
  const T = Float64Array
  using a = upload(new T([9, 1, 2, 3, 4, 5, 6]).subarray(1))
  using b = upload(new T([2, 0, 1]))
  using c = upload(new T([1, 99, 2]))
  blas.cblas_dgemm(101, 111, 112, 2, 1, 3, 1, a, 3, b, 3, 2, c, 2)
  assert.deepEqual(download(c), new T([7, 99, 18]))
  assert.throws(
    () => blas.cblas_sgemm(101, 111, 112, 2, 1, 3, 1, a, 3, b, 3, 2, c, 2),
    TypeError,
  )
  assert.throws(
    () => blas.cblas_dgemm(101, 111, 112, 2, 1, 3, 1, a, 3, b, 3, 2, a, 2),
    TypeError,
  )
})

test('resident gesv overwrites multiple right hand sides and reports pivots', () => {
  using a = upload(new Float64Array([1, 2, 3, 5]))
  using b = upload(new Float64Array([7, 10, 18, 26]))
  const pivots = new Int32Array(2)
  assert.equal(lapack.LAPACKE_dgesv(101, 2, 2, a, 2, pivots, b, 2), 0)
  assert.ok(download(b).every((v, i) => Math.abs(v - (i + 1)) < 1e-10))
  assert.equal(download(a)[0], 3)
  assert.deepEqual([...pivots], [2, 2])
})
