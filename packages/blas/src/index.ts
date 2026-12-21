import type { Plugin, ParameterRule } from '@nperf/bindgen'
import { buffers, comparisons } from './rules.js'
import { helpers } from './helpers.js'

const flags: Record<string, number[]> = {
  layout: [101],
  transA: [111, 112],
  transB: [111, 112],
  side: [141, 142],
  uplo: [121, 122],
  diag: [131, 132],
}
const labels: Record<string, string> = {
  order: 'layout',
  trans: 'transA',
  transa: 'transA',
  transb: 'transB',
  ret: 'output',
  dotu: 'output',
  dotc: 'output',
}
const families = new Map<string, string>()
for (const op of Object.keys(buffers)) {
  const names =
    op === 'dsdot' || op === 'sdsdot'
      ? [op]
      : op === 'iamax'
      ? ['isamax', 'idamax']
      : op.startsWith('complex_')
      ? ['c', 'z'].map((p) => p + op.slice(8))
      : ['s', 'd'].map((p) => p + op)
  for (const name of names) families.set('cblas_' + name, op)
}
export const cblas: Plugin = {
  name: 'blas',
  symbols: [...families.keys()],
  emit: helpers,
  describe(fn) {
    const family = families.get(fn.name)!
    const parameters: Record<string, ParameterRule> = {}
    for (const p of fn.parameters) {
      const lower = p.name.toLowerCase()
      const id =
        family === 'spr2' && lower === 'a' ? 'ap' : labels[lower] ?? lower
      const bandwidth =
        ['kl', 'ku'].includes(id) ||
        (id === 'k' && ['sbmv', 'tbmv', 'tbsv'].includes(family))
      const rule: ParameterRule = {
        name: id,
        min: bandwidth ? 0 : 1,
        values: flags[id],
      }
      if (
        family.startsWith('complex_') &&
        /^(const )?(void|__LAPACK_(float|double)_complex) \*$/.test(p.type)
      )
        rule.element = fn.name.startsWith('cblas_c') ? 'Float32' : 'Float64'
      parameters[p.name] = rule
    }
    return {
      family,
      parameters,
      buffers: buffers[family],
      comparisons: comparisons(family),
      numberResult: family === 'iamax',
    }
  },
}
