// Extended cases for larger systems and single precision GEMM.
export function more(blas, lapack, product) {
  const rows = []
  function time(name, n, fn, check) {
    for (let i = 0; i < 2; i++) check(fn())
    const count = n === 1024 ? 1 : n === 512 ? 3 : 12
    const samples = []
    for (let r = 0; r < 7; r++) {
      let value
      const start = performance.now()
      for (let i = 0; i < count; i++) value = fn()
      samples.push((performance.now() - start) / count)
      check(value)
    }
    rows.push({
      name,
      n,
      count,
      samples,
      ms: samples.toSorted((a, b) => a - b)[3],
    })
  }
  for (const n of [256, 512, 1024]) {
    const x = new Float32Array(n * n).fill(2),
      y = new Float32Array(n * n).fill(3)
    time(
      'sgemm',
      n,
      () => product(blas, x, y, n),
      (c) => {
        if (!c.every((v) => v === 6 * n)) throw Error('sgemm')
      },
    )
    const a = new Float64Array(n * n),
      b = new Float64Array(n),
      p = new Int32Array(n)
    for (let i = 0; i < n; i++)
      for (let j = 0; j < n; j++) {
        const v = i === j ? 2 * n : (((i * 3 + j) % 7) - 3) / 4
        a[i * n + j] = v
        b[i] += v
      }
    const work = a.slice(),
      rhs = b.slice()
    time(
      'dgesv',
      n,
      () => {
        work.set(a)
        rhs.set(b)
        return lapack.LAPACKE_dgesv(101, n, 1, work, n, p, rhs, 1)
      },
      (status) => {
        if (status !== 0 || !rhs.every((v) => Math.abs(v - 1) < 1e-10))
          throw Error('dgesv ' + n + ' status ' + status)
      },
    )
  }
  return rows
}
