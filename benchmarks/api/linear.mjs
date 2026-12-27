import {
  dot,
  cblas_ddot,
  gemm,
  cblas_dgemm,
  RowMajor,
  ColMajor,
  NoTrans,
} from '@nperf/blas'
import { gesv, LAPACKE_dgesv } from '@nperf/lapack'
import { median } from '../vector/suite.mjs'
export function linear() {
  const rows = []
  function record(op, n, label, fn, valid) {
    const value = fn()
    if (!valid(value)) throw Error([op, n, label, value].join(' '))
    rows.push({ op, n, label, ms: median(fn) })
  }
  for (const n of [8, 64, 256, 1024, 4096, 65536, 1048576]) {
    const x = new Float64Array(n).fill(2),
      y = new Float64Array(n).fill(3)
    for (const [label, fn] of Object.entries({ cblas_ddot, dot }))
      record(
        'ddot',
        n,
        label,
        () => fn(n, x, 1, y, 1),
        (v) => v === 6 * n,
      )
  }
  for (const n of [4, 8, 16, 32, 64, 128, 256]) {
    const a = new Float64Array(n * n).fill(1),
      b = new Float64Array(n * n).fill(2),
      c = new Float64Array(n * n)
    const matrix = new Float64Array(n * n),
      rhs = new Float64Array(n),
      piv = new Int32Array(n)
    for (let i = 0; i < n; i++) matrix[i * n + i] = 1
    for (const [order, layout] of [
      ['Row', RowMajor],
      ['Column', ColMajor],
    ]) {
      for (const [name, fn] of Object.entries({ cblas_dgemm, gemm })) {
        c.fill(NaN)
        record(
          'dgemm',
          n,
          name + ' · ' + order,
          () => fn(layout, NoTrans, NoTrans, n, n, n, 1, a, n, b, n, 0, c, n),
          () => c.every((v) => v === 2 * n),
        )
      }
      const ld = layout === RowMajor ? 1 : n
      // Identity and its LU factors are identical, so repeated solves need no reset.
      for (const [name, fn] of Object.entries({ LAPACKE_dgesv, gesv })) {
        rhs.fill(3)
        record(
          'dgesv',
          n,
          name + ' · ' + order,
          () => fn(layout, n, 1, matrix, n, piv, rhs, ld),
          (info) => info === 0 && rhs.every((v) => v === 3),
        )
      }
    }
  }
  return rows
}
