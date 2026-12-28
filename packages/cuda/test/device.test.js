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
      assert.equal(blas.dot(a, a), 14)
      assert.equal(blas.scale(2, a), a)
      assert.deepEqual(download(a), new T([2, 4, 6]))
      assert.throws(() => blas.axpy(1, a, a), TypeError)
      assert.throws(() => blas.dot(a, x), TypeError)
      assert.throws(() => download({ ...a }), TypeError)
      a.dispose()
      a.dispose()
      assert.throws(() => download(a), /disposed/)
      assert.throws(() => blas.dot(a, a), /disposed/)
    },
  )
  test(T.name + ' rectangular resident GEMM and chained solve', () => {
    using a = upload(new T([1, 2, 3, 4, 5, 6]))
    using b = upload(new T([1, 2, 3, 4, 5, 6]))
    using c = blas.matmul(a, b, 3)
    assert.deepEqual(download(c), new T([22, 28, 49, 64]))
    using rhs = upload(new T([78, 177]))
    using x = lapack.solve(c, rhs)
    const [u, v] = download(x)
    assert.ok(Math.abs(u - 1) < 1e-4 && Math.abs(v - 2) < 1e-4)
    assert.deepEqual(download(c), new T([22, 28, 49, 64]))
    assert.deepEqual(download(rhs), new T([78, 177]))
    assert.throws(() => blas.matmul(a, b, 4), RangeError)
    assert.throws(
      () => blas.rawGemm(101, 111, 111, 2, 2, 3, 1, a, 3, b, 2, 0, c, 3),
      TypeError,
    )
    using singular = upload(new T([1, 2, 1, 2]))
    assert.throws(() => lapack.solve(singular, rhs), /singular/)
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
  blas.dgemm(101, 111, 112, 2, 1, 3, 1, a, 3, b, 3, 2, c, 2)
  assert.deepEqual(download(c), new T([7, 99, 18]))
  assert.throws(
    () => blas.sgemm(101, 111, 112, 2, 1, 3, 1, a, 3, b, 3, 2, c, 2),
    TypeError,
  )
  assert.throws(
    () => blas.rawGemm(101, 111, 112, 2, 1, 3, 1, a, 3, b, 3, 2, a, 2),
    TypeError,
  )
})

test('resident solve respects multiple right hand sides and preserves the inputs', () => {
  using a = upload(new Float64Array([1, 2, 3, 5]))
  using b = upload(new Float64Array([7, 10, 18, 26]))
  using x = lapack.solve(a, b)
  assert.ok(download(x).every((v, i) => Math.abs(v - (i + 1)) < 1e-10))
  assert.deepEqual(download(a), new Float64Array([1, 2, 3, 5]))
  assert.deepEqual(download(b), new Float64Array([7, 10, 18, 26]))
})
