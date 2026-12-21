import { backend, type Compiler, type Loop } from './index.js'
import { compileWasm } from './wasm.js'

// Only the validated stack program reaches this emitter. Never evaluate
// callback source or captured variables. Round each float32 intermediate.
const javascript: Compiler = (code, scalar, double) => {
  const stack: string[] = []
  const round = (expr: string) => (double ? expr : 'Math.fround(' + expr + ')')
  const lines: string[] = []
  code.forEach((op, i) => {
    let expr: string
    if (typeof op === 'number')
      expr = round(Object.is(op, -0) ? '-0' : String(op))
    else if (typeof op === 'object') {
      const a = 'a' + op.input
      expr = scalar[op.input] ? round(a) : a + '[i]'
    } else {
      const x = stack.pop()!
      if (op === 'neg') expr = '-' + x
      else if (op === 'abs' || op === 'sqrt')
        expr = round('Math.' + op + '(' + x + ')')
      else expr = round(stack.pop()! + op + x)
    }
    lines.push('const v' + i + '=' + expr + ';')
    stack.push('v' + i)
  })
  return new Function(
    'out',
    ...scalar.map((_, i) => 'a' + i),
    '"use strict";for(let i=0;i<out.length;i++){' +
      lines.join('') +
      'out[i]=' +
      stack[0] +
      ';}',
  ) as Loop
}

type Promote = (...args: Parameters<Compiler>) => () => Loop | null | undefined
export function adaptive(promote?: Promote) {
  return backend((...signature) => {
    let small: Loop | undefined,
      wasm: Loop | undefined,
      native: Loop | undefined
    let calls = 0,
      elements = 0,
      disabled = !promote
    let poll: ReturnType<Promote> | undefined
    let threshold = 256
    return (out, ...args) => {
      if (out.length < threshold) {
        if (!small) {
          try {
            small = javascript(...signature)
          } catch (error) {
            if (!(error instanceof EvalError)) throw error
            threshold = 0 // Browser CSP can allow Wasm but forbid Function.
          }
        }
        if (small) return small(out, ...args)
      }
      if (!native && !disabled) {
        elements += out.length
        if (++calls >= 8 && elements >= 65536) {
          try {
            poll ??= promote!(...signature)
            const ready = poll()
            if (ready === null) disabled = true
            else native = ready
          } catch {
            disabled = true
          } // Missing toolchain or read-only cache.
        }
      }
      const loop = native ?? (wasm ??= compileWasm(...signature))
      loop(out, ...args)
    }
  })
}
