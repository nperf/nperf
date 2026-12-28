import type { Plugin, ParameterRule } from '@nperf/bindgen'
import { buffers, comparisons } from './rules.js'

const flags: Record<string, number[]> = {
  layout: [101, 102],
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
const special: Record<string, string[]> = {
  complex_asum: ['scasum', 'dzasum'],
  complex_nrm2: ['scnrm2', 'dznrm2'],
  complex_iamax: ['icamax', 'izamax'],
  complex_real_scal: ['csscal', 'zdscal'],
}
const families = new Map<string, string>()
for (const op of Object.keys(buffers)) {
  const names =
    special[op] ??
    (op === 'dsdot' || op === 'sdsdot'
      ? [op]
      : op === 'iamax'
        ? ['isamax', 'idamax']
        : op.startsWith('complex_')
          ? ['c', 'z'].map((p) => p + op.slice(8))
          : ['s', 'd'].map((p) => p + op))
  for (const name of names) families.set('cblas_' + name, op)
}
export const cblas: Plugin = {
  name: 'blas',
  symbols: [...families.keys()],
  // Some providers omit the two scalar CABS1 helpers. ASUM on one
  // complex element has exactly their semantics and reuses pointer checks.
  emit(selected) {
    let js = '',
      types = ''
    for (const [prefix, reduction, array] of [
      ['s', 'scasum', 'Float32Array'],
      ['d', 'dzasum', 'Float64Array'],
    ]) {
      if (!selected.some((fn) => fn.name === 'cblas_' + reduction)) continue
      const name = 'cblas_' + prefix + 'cabs1'
      js +=
        'export function ' +
        name +
        '(z) { return cblas_' +
        reduction +
        '(1, z, 1) }\n'
      types +=
        'export declare function ' + name + '(z: ' + array + '): number;\n'
    }
    return { js, types }
  },
  describe(fn) {
    const family = families.get(fn.name)!
    const complex = family.startsWith('complex_')
    const op = family.replace(/^complex_/, '')
    const extents = { ...buffers[family] }
    const parameters: Record<string, ParameterRule> = {}
    for (const p of fn.parameters) {
      const lower = p.name.toLowerCase()
      const id =
        ['spr2', 'hpr', 'hpr2', 'hpmv', 'tpmv', 'tpsv'].includes(op) &&
        lower === 'a'
          ? 'ap'
          : (labels[lower] ?? lower)
      const bandwidth =
        ['kl', 'ku'].includes(id) ||
        (id === 'k' && ['sbmv', 'hbmv', 'tbmv', 'tbsv'].includes(op))
      const rule: ParameterRule = {
        name: id,
        min: bandwidth ? 0 : 1,
        values: flags[id],
      }
      if (complex && p.type.includes('*'))
        rule.element = /^cblas_(c|sc|ic)/.test(fn.name) ? 'Float32' : 'Float64'
      if (complex && p.type.includes('*') && (id === 'alpha' || id === 'beta'))
        extents[id] = { count: 1, components: 2 }
      if (complex && id.startsWith('trans'))
        rule.values = /^her2?k$/.test(op)
          ? [111, 113]
          : /^syr2?k$/.test(op)
            ? [111, 112]
            : [111, 112, 113]
      parameters[p.name] = rule
    }
    return {
      family,
      parameters,
      buffers: extents,
      comparisons: comparisons(op === 'hbmv' ? 'sbmv' : op),
      numberResult: op === 'iamax',
    }
  },
}
