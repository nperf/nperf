import type { Binding } from '@nperf/bindgen'
// Named ergonomic operations are available only when both precisions exist.
const methods = {
  dot: [
    'x, y',
    'x: T, y: T',
    'number',
    `
    if (x.length !== y.length) throw RangeError('dot: unequal lengths')
    return rawDot(x.length,x,1,y,1)`,
  ],
  axpy: [
    'alpha, x, y',
    'alpha: number, x: T, y: T',
    'T',
    `
    if (x.length !== y.length) throw RangeError('axpy: unequal lengths')
    rawAxpy(x.length,alpha,x,1,y,1)
    return y`,
  ],
  norm: ['x', 'x: T', 'number', 'return rawNrm2(x.length,x,1)'],
  scale: [
    'alpha, x',
    'alpha: number, x: T',
    'T',
    'rawScal(x.length,alpha,x,1); return x',
  ],
  matmul: [
    'a, b, k',
    'a: T, b: T, k: number',
    'T',
    `
    const m=a.length/k, n=b.length/k
    if (![m,n,k].every(v=>Number.isSafeInteger(v)&&v>0)) throw RangeError('matmul: invalid shape')
    const c=new (blasPrecision(a,b))(m*n)
    rawGemm(101,111,111,m,n,k,1,a,k,b,n,0,c,n)
    return c`,
  ],
}

function blasPrecision(a: Float32Array | Float64Array, b = a) {
  const Type = a instanceof Float32Array ? Float32Array : Float64Array
  if (!(a instanceof Type && b instanceof Type))
    throw TypeError('expected matching float arrays')
  return Type
}
export function helpers(api: readonly Binding[]) {
  let js = '',
    types = ''
  // The short names are aliases, so hot calls incur no extra dispatch.
  for (const fn of api) {
    const alias = fn.name.slice('cblas_'.length)
    js += 'export const ' + alias + '=' + fn.name + '\n'
    types += 'export declare const ' + alias + ': typeof ' + fn.name + ';\n'
  }
  const available = new Set()
  for (const op of new Set(
    api.map((f) => f.family).filter((op) => op !== undefined),
  )) {
    const pair = api.filter((f) => f.family === op)
    if (pair.length !== 2) continue
    const single = pair.find((f) => f.args.some((a) => a.array === 'Float32'))
    const double = pair.find((f) => f.args.some((a) => a.array === 'Float64'))
    if (!single || !double) continue
    const name =
      'raw' +
      op[0].toUpperCase() +
      op.slice(1).replace(/_([a-z])/g, (_, letter) => letter.toUpperCase())
    const params = single.args.map((a) => a.param).join(', ')
    const first = single.args.find((a) => a.array === 'Float32')!.param
    js += `export function ${name}(${params}) {
      return (${first} instanceof Float32Array ? ${single.name} : ${double.name})(${params})
    }\n`
    for (const f of pair)
      types += `export declare function ${name}(${f.args
        .map((a) => a.param + ': ' + a.ts)
        .join(', ')}): ${f.result === 'void' ? 'void' : 'number'};\n`
    available.add(name)
  }
  if (available.size) js += blasPrecision.toString() + '\n'
  for (const [name, [args, params, result, body]] of Object.entries(methods)) {
    if (!body.match(/raw\w+/g)!.every((raw) => available.has(raw))) continue
    js += `export function ${name}(${args}) {\n  ${body}\n}\n`
    for (const type of ['Float32Array', 'Float64Array'])
      types += `export declare function ${name}(${params.replaceAll(
        'T',
        type,
      )}): ${result.replaceAll('T', type)};\n`
  }
  return { js, types }
}
