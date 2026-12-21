import type { Binding } from '@nperf/bindgen'
// Named ergonomic operations are available only when both precisions exist.
const methods = {
  solve: [
    'a, b',
    'a: T, b: T',
    'T',
    `
    const n=order(a), nrhs=b.length/n
    if (!Number.isInteger(nrhs)||!nrhs) throw RangeError('solve: invalid shape')
    const Type=precision(a,b), x=new Type(b)
    status('solve',rawGesv(101,n,nrhs,new Type(a),n,new Int32Array(n),x,nrhs))
    return x`,
  ],
  inv: [
    'a',
    'a: T',
    'T',
    `
    const n=order(a), x=new (precision(a))(a), p=new Int32Array(n)
    status('inv',rawGetrf(101,n,n,x,n,p))
    status('inv',rawGetri(101,n,x,n,p))
    return x`,
  ],
  svd: [
    'a, n',
    'a: T, n: number',
    '{ u: T, s: T, vt: T }',
    `
    const m=rows(a,n), k=Math.min(m,n), Type=precision(a)
    const u=new Type(m*k), s=new Type(k), vt=new Type(k*n)
    status('svd',rawGesdd(101,'S',m,n,new Type(a),n,s,u,k,vt,n))
    return {u,s,vt}`,
  ],
  qr: [
    'a, n',
    'a: T, n: number',
    '{ q: T, r: T }',
    `
    const m=rows(a,n), k=Math.min(m,n), Type=precision(a)
    const work=new Type(a), tau=new Type(k), r=new Type(k*n)
    status('qr',rawGeqrf(101,m,n,work,n,tau))
    for(let i=0;i<k;i++) r.set(work.subarray(i*n+i,(i+1)*n),i*n+i)
    const q=new Type(m*k)
    for(let i=0;i<m;i++) q.set(work.subarray(i*n,i*n+k),i*k)
    status('qr',rawOrgqr(101,m,k,k,q,k,tau))
    return {q,r}`,
  ],
  eig: [
    'a',
    'a: T',
    '{ real: T, imag: T, left: T, right: T }',
    `
    const n=order(a), Type=precision(a)
    const real=new Type(n), imag=new Type(n), left=new Type(n*n), right=new Type(n*n)
    status('eig',rawGeev(101,'V','V',n,new Type(a),n,real,imag,left,n,right,n))
    return {real,imag,left,right}`,
  ],
}

function precision(a: Float32Array | Float64Array, b = a) {
  const Type = a instanceof Float32Array ? Float32Array : Float64Array
  if (!(a instanceof Type && b instanceof Type))
    throw TypeError('expected matching float arrays')
  return Type
}
function order(a: ArrayLike<number>) {
  const n = Math.sqrt(a.length)
  if (!Number.isInteger(n) || !n) throw RangeError('expected a square matrix')
  return n
}
function rows(a: ArrayLike<number>, n: number) {
  if (!Number.isSafeInteger(n) || n <= 0 || !a.length || a.length % n)
    throw RangeError('invalid column count')
  return a.length / n
}
function status(name: string, info: number) {
  if (info > 0 && (name === 'solve' || name === 'inv'))
    throw RangeError(name + ': singular matrix at pivot ' + info)
  if (info) throw Error(name + ' failed with LAPACK info ' + info)
}

export function helpers(api: readonly Binding[]) {
  let js = '',
    types = ''
  // The short names are aliases, so hot calls incur no extra dispatch.
  for (const fn of api) {
    const alias = fn.name.slice('LAPACKE_'.length)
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
  if (available.size) js += [precision, order, rows, status].join('\n') + '\n'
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
