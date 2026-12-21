import { parse, type Expression } from 'acorn'
import type { Float, Instruction, Kernel } from '@nperf/simd'

type Inputs<P extends number[], T extends Float> = {
  [I in keyof P]: T | number
}
export interface Perfunc<P extends number[]> {
  (...args: Inputs<P, Float32Array>): Float32Array
  (...args: Inputs<P, Float64Array>): Float64Array
  (...args: Inputs<P, Float>): Float
  into(out: Float32Array, ...args: Inputs<P, Float32Array>): Float32Array
  into(out: Float64Array, ...args: Inputs<P, Float64Array>): Float64Array
  into(out: Float, ...args: Inputs<P, Float>): Float
}

export function compiler(kernel: Kernel) {
  return function perfunc<P extends number[]>(
    fn: (...args: P) => number,
  ): Perfunc<P> {
    const source = Function.prototype.toString.call(fn)
    if (source.length > 8192) throw RangeError('Expression too large')
    const program = parse('(' + source + '\n)', { ecmaVersion: 'latest' })
    const statement = program.body[0]
    if (program.body.length !== 1 || statement.type !== 'ExpressionStatement')
      throw TypeError('Expected one function')
    const f = statement.expression
    if (
      (f.type !== 'ArrowFunctionExpression' &&
        f.type !== 'FunctionExpression') ||
      f.async ||
      f.generator
    )
      throw TypeError('Expected a synchronous function')
    const names = f.params.map((p) => {
      if (p.type !== 'Identifier' || p.name === 'Math')
        throw TypeError('Use simple parameter names other than Math')
      return p.name
    })
    if (new Set(names).size !== names.length)
      throw TypeError('Duplicate parameter')
    const code: Instruction[] = []
    function emit(e: Expression) {
      switch (e.type) {
        case 'Identifier': {
          const input = names.indexOf(e.name)
          if (input < 0)
            throw TypeError(
              'Pass ' + e.name + ' as an argument instead of capturing it',
            )
          code.push({ input })
          return
        }
        case 'Literal':
          if (typeof e.value === 'number') {
            code.push(e.value)
            return
          }
          break
        case 'BinaryExpression': {
          const op = e.operator
          if (
            (op === '+' || op === '-' || op === '*' || op === '/') &&
            e.left.type !== 'PrivateIdentifier'
          ) {
            emit(e.left)
            emit(e.right)
            code.push(op)
            return
          }
          break
        }
        case 'UnaryExpression':
          if (e.operator === '-') {
            emit(e.argument)
            code.push('neg')
            return
          }
          break
        case 'CallExpression': {
          const c = e.callee
          const arg = e.arguments[0]
          if (
            c.type === 'MemberExpression' &&
            !c.computed &&
            c.object.type === 'Identifier' &&
            c.object.name === 'Math' &&
            c.property.type === 'Identifier' &&
            e.arguments.length === 1 &&
            arg.type !== 'SpreadElement'
          ) {
            const op = c.property.name
            if (op === 'abs' || op === 'sqrt') {
              emit(arg)
              code.push(op)
              return
            }
          }
          break
        }
      }
      throw TypeError(
        'Unsupported expression: ' + source.slice(e.start - 1, e.end - 1),
      )
    }
    if (f.body.type === 'BlockStatement') {
      const r = f.body.body[0]
      if (
        f.body.body.length !== 1 ||
        r.type !== 'ReturnStatement' ||
        !r.argument
      )
        throw TypeError('Expected a single return expression')
      emit(r.argument)
    } else emit(f.body)
    return kernel(names.length, code) as Perfunc<P>
  }
}
