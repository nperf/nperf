import { upload, download, blas, lapack, fft } from '@nperf/cuda'
import assert from 'node:assert/strict'

// All public operations synchronize before returning. Both columns include
// result allocation. The resident column excludes input upload and download.
function measure(fn, count) {
  function run() {
    const result = fn()
    result.dispose?.()
  }
  for (let i = 0; i < 3; i++) run()
  const samples = []
  for (let batch = 0; batch < 7; batch++) {
    const start = performance.now()
    for (let i = 0; i < count; i++) run()
    samples.push(((performance.now() - start) * 1000) / count)
  }
  return samples.sort((a, b) => a - b)[3].toFixed(2)
}
console.log('CUDA · median µs/call · host arrays | device buffers')
function compare(label, host, device, count) {
  using output = device()
  const actual = download(output),
    expected = host()
  assert.equal(actual.length, expected.length)
  assert.ok(
    actual.every(
      (x, i) => Math.abs(x - expected[i]) <= 1e-4 * (1 + Math.abs(x)),
    ),
  )
  console.log(label, measure(host, count), measure(device, count))
}
for (const T of [Float32Array, Float64Array]) {
  for (const n of [256, 1024, 2048]) {
    const a = new T(n * n).fill(1),
      b = new T(n * n).fill(2)
    using x = upload(a)
    using y = upload(b)
    compare(
      T.name + ' gemm ' + n,
      () => blas.matmul(a, b, n),
      () => blas.matmul(x, y, n),
      n === 256 ? 25 : 5,
    )
  }
  const a = new T(256 * 256),
    b = new T(256).fill(2)
  for (let i = 0; i < 256; i++) a[i * 257] = 2
  using x = upload(a)
  using y = upload(b)
  compare(
    T.name + ' solve 256',
    () => lapack.solve(a, b),
    () => lapack.solve(x, y),
    10,
  )
  compare(
    T.name + ' rfft 65536',
    () => fft.rfft(a),
    () => fft.rfft(x),
    25,
  )
  fft.clearCache()
}
