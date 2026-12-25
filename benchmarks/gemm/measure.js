export const sizes = [64, 128, 256, 512, 1024, 2048]

// Exact binary fractions. Accumulations stay exact in Float64 at all tested sizes.
export function inputs(n) {
  if (!sizes.includes(n)) throw RangeError('Unsupported size')
  const data = new Float64Array(2 * n * n)
  let s = 12345
  for (let i = 0; i < data.length; i++) {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0
    data[i] = ((s >>> 16) - 32768) / 32768
  }
  return data
}

export function digest(data) {
  let h = 0x811c9dc5
  const view = new Uint32Array(data.buffer, data.byteOffset, data.length * 2)
  for (const word of view) h = Math.imul(h ^ word, 16777619)
  return (h >>> 0).toString(16).padStart(8, '0')
}

// Time from typed arrays to a fresh result, including any Wasm copies.
// Repeat fast calls to keep browser timer granularity out of small matrices.
export async function measure(engines, report = () => {}) {
  const results = []
  for (const n of sizes) {
    const data = inputs(n)
    const a = data.subarray(0, n * n),
      b = data.subarray(n * n)
    const rows = Object.keys(engines).map((name) => ({
      name,
      n,
      samples: [],
      iterations: 1,
    }))
    let expected
    for (let round = 0; round <= 5; round++) {
      for (let j = 0; j < rows.length; j++) {
        const row = rows[(j + round) % rows.length]
        const run = engines[row.name]
        let c
        const start = performance.now()
        for (let i = 0; i < row.iterations; i++) c = run(a, b, n, data)
        const elapsed = (performance.now() - start) / row.iterations
        if (!(c instanceof Float64Array) || c.length !== n * n)
          throw Error('Incorrect shape')
        row.hash = digest(c)
        expected ??= row.hash
        if (row.hash !== expected)
          throw Error('Incorrect result for ' + row.name + ' at ' + n)
        if (round) row.samples.push(elapsed)
        else
          row.iterations = Math.min(
            512,
            Math.max(1, Math.ceil(25 / Math.max(elapsed, 0.05))),
          )
      }
    }
    for (const row of rows) row.ms = row.samples.toSorted((a, b) => a - b)[2]
    results.push(...rows)
    await report(rows)
  }
  return results
}

// Allocate the output inside the timed loop for every provider.
export function product(blas, a, b, n) {
  const c = new a.constructor(n * n)
  const gemm = a instanceof Float32Array ? blas.cblas_sgemm : blas.cblas_dgemm
  gemm(101, 111, 111, n, n, n, 1, a, n, b, n, 0, c, n)
  return c
}
