import type { Plugin, Extent } from '@nperf/bindgen'

export const modules: Record<string, string[]> = {
  accelerate: ['vforce', 'vdsp'],
  mkl: ['vml'],
  aocl: ['libm'],
}
const unary =
  'exp exp2 expm1 log log2 log10 log1p sin cos tan asin acos atan cosh sqrt cbrt abs'
const extra = 'sinh tanh asinh acosh atanh ceil floor'
const arithmetic = 'add sub mul div'
const reductions = 'sve meanv maxv minv rmsqv'
const operations = {
  vforce: [unary, extra, 'pow'].join(' '),
  vdsp: [arithmetic, 'abs neg sq', reductions].join(' '),
  vml: [unary, extra, arithmetic, 'pow'].join(' '),
  libm: unary + ' pow',
}
const descriptions: Record<string, string> = {
  add: 'x + y',
  sub: 'x − y',
  mul: 'x × y',
  div: 'x / y',
  pow: 'x raised to y',
  neg: '−x',
  sq: 'x²',
  abs: 'the absolute value of x',
  sve: 'the sum',
  meanv: 'the arithmetic mean',
  maxv: 'the maximum',
  minv: 'the minimum',
  rmsqv: 'the root mean square',
  exp: 'e raised to x',
  exp2: '2 raised to x',
  expm1: 'exp(x) − 1',
  log: 'the natural logarithm of x',
  log2: 'the base-2 logarithm of x',
  log10: 'the base-10 logarithm of x',
  log1p: 'the natural logarithm of 1 + x',
  sin: 'the sine of x in radians',
  cos: 'the cosine of x in radians',
  tan: 'the tangent of x in radians',
  asin: 'the inverse sine of x (in radians)',
  acos: 'the inverse cosine of x (in radians)',
  atan: 'the inverse tangent of x (in radians)',
  sinh: 'the hyperbolic sine of x',
  cosh: 'the hyperbolic cosine of x',
  tanh: 'the hyperbolic tangent of x',
  asinh: 'the inverse hyperbolic sine of x',
  acosh: 'the inverse hyperbolic cosine of x',
  atanh: 'the inverse hyperbolic tangent of x',
  sqrt: 'the square root of x',
  cbrt: 'the cube root of x',
  ceil: 'x rounded toward positive infinity',
  floor: 'x rounded toward negative infinity',
}
export const vectors = Object.entries(operations).flatMap(([group, ops]) =>
  ops.split(' ').flatMap((op) =>
    [32, 64].map((bits) => {
      const single = bits === 32
      const suffix = single ? 'f' : ''
      const c = op === 'abs' ? 'fabs' : op
      const mkl: Record<string, string> = { log: 'Ln', log1p: 'Log1p' }
      const names: Record<string, string> = {
        vforce: 'vv' + c + suffix,
        vdsp:
          'vDSP_' +
          (reductions.split(' ').includes(op) ? '' : 'v') +
          op +
          (single ? '' : 'D'),
        vml:
          (single ? 'vs' : 'vd') +
          (mkl[op] ?? op[0].toUpperCase() + op.slice(1)),
        libm: (single ? 'amd_vrsa_' : 'amd_vrda_') + c + suffix,
      }
      const name = names[group]
      const reduce = reductions.split(' ').includes(op)
      const binary = arithmetic.split(' ').includes(op) || op === 'pow'
      const args =
        group === 'vforce'
          ? binary
            ? 'z y x n'
            : 'z x n'
          : group === 'vdsp'
            ? reduce
              ? 'x ix z n'
              : binary
                ? op === 'sub' || op === 'div'
                  ? 'y iy x ix z iz n'
                  : 'x ix y iy z iz n'
                : 'x ix z iz n'
            : binary
              ? 'n x y z'
              : 'n x z'
      const summary =
        (reduce
          ? 'Writes ' + descriptions[op] + ' of x to z[0].'
          : 'Writes ' +
            (descriptions[op] ?? op + '(x)') +
            ' elementwise to z.') +
        (group === 'vforce'
          ? ' Pass the element count in n[0].'
          : group === 'vdsp'
            ? ' Strides are measured in elements.'
            : ' n is the element count.')
      return { name, op, group, bits, args: args.split(' '), summary, reduce }
    }),
  ),
)
export function vector(group: keyof typeof operations): Plugin {
  const entries = vectors.filter((v) => v.group === group)
  return {
    name: group,
    symbols: entries.map((v) => v.name),
    describe(fn) {
      const v = entries.find((v) => v.name === fn.name)!
      if (fn.parameters.length !== v.args.length)
        throw Error('Unexpected signature for ' + v.name)
      fn.documentation = v.summary
      const buffers: Record<string, Extent> = {}
      const count = group === 'vforce' ? { read: 'n' } : 'n'
      if (group === 'vforce')
        buffers.n = { count: 1, values: { min: 1, max: 2147483647 } }
      const parameters = Object.fromEntries(
        fn.parameters.map((p, i) => {
          const name = v.args[i]
          if (['x', 'y', 'z'].includes(name)) {
            buffers[name] =
              v.reduce && name === 'z'
                ? { count: 1 }
                : group === 'vdsp'
                  ? { count, stride: 'i' + name }
                  : { count }
          }
          return [p.name, name in buffers ? { name } : { name, min: 1 }]
        }),
      )
      return { parameters, buffers }
    },
  }
}
