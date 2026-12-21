import assert from 'node:assert/strict'
export const cases = {
  square: {
    expression: (x) => x * x,
    args: (x) => [x],
    js(out, x) {
      for (let i = 0; i < x.length; i++) out[i] = x[i] * x[i]
      return out
    },
  },
  normalize: {
    expression: (x, mean, std) => (x - mean) / std,
    args: (x) => [x, 0.375, 1.75],
    js(out, x, mean, std) {
      for (let i = 0; i < x.length; i++) out[i] = (x[i] - mean) / std
      return out
    },
  },
  distance: {
    expression: (x, y) => Math.sqrt(x * x + y * y),
    args: (x, y) => [x, y],
    js(out, x, y) {
      for (let i = 0; i < x.length; i++)
        out[i] = Math.sqrt(x[i] * x[i] + y[i] * y[i])
      return out
    },
  },
}
let sink = 0
export function batch(fn, count) {
  let total = 0
  const start = performance.now()
  for (let i = 0; i < count; i++) total += fn()[0]
  const elapsed = performance.now() - start
  sink += total
  return elapsed
}
export function measure(fns, limit) {
  const counts = fns.map((fn) => {
    let n = 1
    while (n < limit && batch(fn, n) < 1) n = Math.min(n * 2, limit)
    return n
  })
  const times = fns.map(() => [])
  for (let round = 0; round < 9; round++)
    for (let j = 0; j < fns.length; j++) {
      const i = (round + j) % fns.length
      times[i].push((batch(fns[i], counts[i]) * 1e6) / counts[i])
    }
  return times.map((t) => Math.round(t.sort((a, b) => a - b)[4]))
}

process.on('exit', () => assert.ok(Number.isFinite(sink)))
