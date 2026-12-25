// Bundle for the browser or select a provider with NPERF_BLAS in Node.
import { backend, cblas_ddot, cblas_dcopy } from '@nperf/blas'

console.log(backend, 'Float64, median ns/call over seven batches')
for (const [n, capacity] of [
  [256, 256],
  [256, 65536],
  [65536, 65536],
]) {
  const x = new Float64Array(capacity).fill(2)
  const y = new Float64Array(capacity).fill(3)
  const count = capacity === n && n === 256 ? 50000 : 400
  for (const [name, run] of [
    ['dot', () => cblas_ddot(n, x, 1, y, 1)],
    [
      'copy',
      () => {
        cblas_dcopy(n, x, 1, y, 1)
        return y[n - 1]
      },
    ],
  ]) {
    for (let i = 0; i < 100; i++) run()
    const samples = []
    let sum = 0
    for (let batch = 0; batch < 7; batch++) {
      const start = performance.now()
      for (let i = 0; i < count; i++) sum += run()
      samples.push(((performance.now() - start) * 1e6) / count)
    }
    if (
      sum !== count * 7 * (name === 'dot' ? 6 * n : 2) ||
      (capacity > n && y[n] !== 3)
    )
      throw Error('Unexpected ' + name + ' result')
    console.log(
      name,
      n,
      'of',
      capacity,
      Math.round(samples.sort((a, b) => a - b)[3]),
    )
  }
}
