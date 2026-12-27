import type { Plugin, ParameterRule, Extent, Size } from '@nperf/bindgen'

const matrix = (rows: Size, cols: Size, stride: string): Extent => ({
  count: { when: 'layout', equals: 101, then: rows, otherwise: cols },
  width: { when: 'layout', equals: 101, then: cols, otherwise: rows },
  stride,
})
const square = matrix('n', 'n', 'lda')
const a = matrix('m', 'n', 'lda')
const rhs = { a: square, b: matrix('n', 'nrhs', 'ldb') }
const rank: Size = { min: ['m', 'n'] }
const buffers: Record<string, Record<string, Extent>> = {
  gesv: { ...rhs, ipiv: { count: 'n' } },
  gesdd: {
    a,
    s: { count: rank },
    u: matrix('m', rank, 'ldu'),
    vt: matrix(rank, 'n', 'ldvt'),
  },
  getrf: { a, ipiv: { count: rank } },
  getri: { a: square, ipiv: { count: 'n', values: { min: 1, max: 'n' } } },
  potrf: { a: square },
  potrs: rhs,
  posv: rhs,
  geqrf: { a, tau: { count: rank } },
  orgqr: { a, tau: { count: 'k' } },
  syev: { a: square, w: { count: 'n' } },
  geev: {
    a: square,
    wr: { count: 'n' },
    wi: { count: 'n' },
    vl: { ...square, stride: 'ldvl' },
    vr: { ...square, stride: 'ldvr' },
  },
}
export const lapacke: Plugin = {
  name: 'lapack',
  symbols: Object.keys(buffers).flatMap((op) => [
    'LAPACKE_s' + op,
    'LAPACKE_d' + op,
  ]),
  describe(fn) {
    const family = fn.name.slice('LAPACKE_d'.length)
    const parameters: Record<string, ParameterRule> = {}
    for (const p of fn.parameters) {
      const id =
        p.name === 'matrix_layout'
          ? 'layout'
          : p.name === 'jobz'
            ? 'job'
            : p.name.toLowerCase()
      const rule: ParameterRule = { name: id, min: 1 }
      if (id === 'layout') rule.values = [101, 102]
      if (p.type === 'char')
        rule.values =
          id === 'uplo' ? ['U', 'L'] : family === 'gesdd' ? ['S'] : ['V']
      parameters[p.name] = rule
    }
    return {
      family,
      parameters,
      buffers: buffers[family],
      comparisons:
        family === 'orgqr'
          ? [
              ['k', '<=', 'n'],
              ['n', '<=', 'm'],
            ]
          : [],
    }
  },
}
