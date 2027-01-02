import assert from 'node:assert/strict'
import { pathToFileURL } from 'node:url'

// Point at a separately built pre-pool provider to time the original code
// in its own process. That revision has no provider counters.
const baseline = process.env.NPERF_CUDA_BASELINE
const { upload, download, blas, lapack, fft } = await import(
  baseline ? pathToFileURL(baseline) : '@nperf/cuda'
)
const metrics = baseline ? () => null : (await import('./metrics.js')).metrics

function measure(label, path, fn, count, verify) {
  fft.clearCache()
  const initial = metrics(true)
  function sample(calls) {
    const start = performance.now()
    for (let i = 0; i < calls; i++) fn().dispose?.()
    return ((performance.now() - start) * 1000) / calls
  }
  const cold = sample(1)
  const first = metrics()
  sample(3)
  const before = metrics()
  const samples = Array.from({ length: 7 }, () => sample(count))
  const after = metrics()
  function report(phase, us, a, b, calls) {
    const counters = {}
    if (b) {
      for (const key of ['allocations', 'hits', 'h2d', 'd2h', 'd2d', 'syncs'])
        counters[key] = (b[key] - a[key]) / calls
      counters.peak = b.peak
      counters.cached = b.cached
    }
    console.log(JSON.stringify({ label, path, phase, us, ...counters }))
  }
  report('cold', cold, initial, first, 1)
  report('warm', samples.sort((a, b) => a - b)[3], before, after, 7 * count)
  const result = fn()
  try {
    verify(result.dispose ? download(result) : result)
  } finally {
    result.dispose?.()
    fft.clearCache()
  }
}
function compare(label, inputs, run, count, verify) {
  measure(
    label,
    baseline ? 'baseline' : 'eager',
    () => run(...inputs),
    count,
    verify,
  )
  if (baseline) return
  const buffers = inputs.map(upload)
  try {
    measure(label, 'resident', () => run(...buffers), count, verify)
  } finally {
    for (const buffer of buffers) buffer.dispose()
  }
}
for (const T of [Float32Array, Float64Array]) {
  for (const n of [256, 1024, 2048]) {
    const a = new T(n * n).fill(1),
      b = new T(n * n).fill(2)
    compare(
      T.name + ' gemm ' + n,
      [a, b],
      (x, y) => blas.matmul(x, y, n),
      n === 256 ? 25 : 5,
      (out) => assert.ok(out.every((v) => v === 2 * n)),
    )
  }
  for (const n of [64, 256, 1024]) {
    const a = new T(n * n),
      b = new T(n).fill(2)
    for (let i = 0; i < n; i++) a[i * (n + 1)] = 2
    compare(T.name + ' solve ' + n, [a, b], lapack.solve, 10, (out) =>
      assert.ok(out.every((v) => Math.abs(v - 1) < 1e-5)),
    )
  }
  for (const n of [1024, 65536, 1048576]) {
    const a = new T(n)
    a[0] = 1
    compare(T.name + ' rfft ' + n, [a], fft.rfft, 25, (out) =>
      assert.ok(out.every((v, i) => Math.abs(v - (1 - (i % 2))) < 1e-5)),
    )
  }
}
