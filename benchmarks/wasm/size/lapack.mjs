// Time LAPACK drivers that spend their time in reference code, which the
// package compiles for size. Runs single-threaded builds in Node.
// Usage: node lapack.mjs before=/path/to/build after=/path/to/build
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

const builds = await Promise.all(
  process.argv.slice(2).map(async (arg) => {
    const [name, dir] = arg.split('=')
    const url = pathToFileURL(resolve(dir, 'lapack/index.js'))
    return [name, await import(url)]
  }),
)
const cases = {
  dgesv: (l, a, n) =>
    l.LAPACKE_dgesv(102, n, 1, a, n, new Int32Array(n), rhs(n), n),
  dgeqrf: (l, a, n) =>
    l.LAPACKE_dgeqrf(102, n, n, a, n, new Float64Array(n)),
  dsytrf: (l, a, n) =>
    l.LAPACKE_dsytrf(102, 'L', n, a, n, new Int32Array(n)),
  dsyev: (l, a, n) =>
    l.LAPACKE_dsyev(102, 'V', 'L', n, a, n, new Float64Array(n)),
  dgeev: (l, a, n) =>
    l.LAPACKE_dgeev(
      ...[102, 'N', 'V', n, a, n],
      ...[new Float64Array(n), new Float64Array(n)],
      ...[new Float64Array(n * n), n, new Float64Array(n * n), n],
    ),
  dgesdd: (l, a, n) =>
    l.LAPACKE_dgesdd(
      ...[102, 'S', n, n, a, n, new Float64Array(n)],
      ...[new Float64Array(n * n), n, new Float64Array(n * n), n],
    ),
}
const rhs = (n) => new Float64Array(n).fill(1)
function matrix(n) {
  let seed = 1
  const a = new Float64Array(n * n)
  for (let j = 0; j < n; j++)
    for (let i = 0; i <= j; i++) {
      seed = (seed * 48271) % 2147483647
      a[i * n + j] = a[j * n + i] = seed / 2147483647 - 0.5
    }
  return a
}
const median = (v) => v.sort((a, b) => a - b)[v.length >> 1]
console.log('routine n', ...builds.map(([name]) => name), 'ms')
for (const [routine, run] of Object.entries(cases))
  for (const n of [32, 128, 512]) {
    const source = matrix(n)
    const count = { 32: 200, 128: 10, 512: 1 }[n]
    const samples = builds.map(() => [])
    // Interleave builds so drift affects them equally. Discard two passes.
    for (let pass = -2; pass < 9; pass++)
      builds.forEach(([, lapack], i) => {
        const inputs = Array.from({ length: count }, () => source.slice())
        const start = performance.now()
        for (const a of inputs)
          if (run(lapack, a, n) !== 0) throw Error(routine + ' failed')
        const ms = (performance.now() - start) / count
        if (pass >= 0) samples[i].push(ms)
      })
    console.log(routine, n, ...samples.map((s) => median(s).toFixed(4)))
  }
