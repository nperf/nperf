import type { Plugin, ParameterRule, Extent, Size } from '@nperf/bindgen'
import { helpers } from './helpers.js'

const square = { count: 'n', width: 'n', stride: 'lda' }
const a = { count: 'm', width: 'n', stride: 'lda' }
const rhs = { a: square, b: { count: 'n', width: 'nrhs', stride: 'ldb' } }
const rank: Size = { min: ['m', 'n'] }
const buffers: Record<string, Record<string, Extent>> = {
  gesv: { ...rhs, ipiv: { count: 'n' } },
  gesdd: {
    a,
    s: { count: rank },
    u: { count: 'm', width: rank, stride: 'ldu' },
    vt: { count: rank, width: 'n', stride: 'ldvt' },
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
  emit: helpers,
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
      if (id === 'layout') rule.values = [101]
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
