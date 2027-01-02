const constants = {
  RowMajor: 101,
  ColMajor: 102,
  NoTrans: 111,
  Trans: 112,
  ConjTrans: 113,
  Upper: 121,
  Lower: 122,
  NonUnit: 131,
  Unit: 132,
  Left: 141,
  Right: 142,
}

// These have one precision, convert between two, or take no array to dispatch on.
export const single =
  /^(dsdot|sdsdot|ds(gesv|posv)|zc(gesv|posv)|[sdcz]lag2[sdcz]|ztrsyl3|[sd](lamch|lapy[23]))$/

// Callback types contain commas, so split only outside parentheses.
export function parameters(signature: string) {
  const out: { arg: string; type: string }[] = []
  let depth = 0
  let start = 0
  for (let i = 0; i <= signature.length; i++) {
    if (signature[i] === '(') depth++
    if (signature[i] === ')') depth--
    if (i < signature.length && (depth || signature[i] !== ',')) continue
    const pair = signature.slice(start, i).trim()
    const colon = pair.indexOf(': ')
    out.push({ arg: pair.slice(0, colon), type: pair.slice(colon + 2) })
    start = i + 1
  }
  return out
}

export function shortName(name: string) {
  const id = name.replace(/^(cblas_|LAPACKE_)/, '')
  if (single.test(id)) return id
  if (/^i[cz]amax$/.test(id)) return 'icamax'
  if (/^(sc|dz)(asum|nrm2)$/.test(id)) return 'c' + id.slice(2)
  if (id === 'csscal' || id === 'zdscal') return 'crscal'
  if (/^i[sd]amax$/.test(id)) return 'iamax'
  if (/^[cz]/.test(id)) return 'c' + id.slice(1).replace('_sub', '')
  return id.slice(1)
}

// Generate fixed-arity calls so hot loops don't build argument arrays.
export function dispatch(kind: string, types: string) {
  let js = '',
    declarations = '\n// Precision-independent API\n'
  for (const [key, value] of Object.entries(constants)) {
    if (kind === 'lapack' && value > 102) continue
    js += 'export const ' + key + ' = ' + value + '\n'
    declarations += 'export declare const ' + key + ': ' + value + '\n'
  }
  const pairs = new Map<string, string[]>()
  for (const [, comment, raw, sig, result] of types.matchAll(
    /(\/\*\*[\s\S]*?\*\/\n)export declare function (\w+)\((.*)\): (\w+);/g,
  )) {
    const name = shortName(raw)
    declarations +=
      comment +
      'export declare function ' +
      name +
      '(' +
      sig +
      '): ' +
      result +
      ';\n'
    const pair = pairs.get(name) ?? []
    pair.push(raw)
    pairs.set(name, pair)
  }
  for (const [name, pair] of pairs) {
    if (pair.length > 2) throw Error('Ambiguous precision dispatch for ' + name)
    const [first, second] = pair
    if (!second) {
      if (!single.test(name))
        throw Error('Missing precision for ' + name)
      js += 'export { ' + first + ' as ' + name + ' }\n'
      continue
    }
    const line = types.split('function ' + first + '(')[1].split('\n')[0]
    const sig = parameters(line.slice(0, line.lastIndexOf('): ')))
    const args = sig.map((p) => p.arg).join(', ')
    const input = sig.find((p) => p.type === 'Float32Array')!.arg
    js +=
      'export function ' +
      name +
      '(' +
      args +
      ') {\n  return (' +
      input +
      '.BYTES_PER_ELEMENT === 4 ? ' +
      first +
      ' : ' +
      second +
      ')(' +
      args +
      ')\n}\n'
  }
  return { js, declarations }
}
