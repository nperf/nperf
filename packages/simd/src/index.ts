export type Float = Float32Array | Float64Array
export type Input = Float | number
export type Instruction =
  | number
  | { input: number }
  | '+'
  | '-'
  | '*'
  | '/'
  | 'neg'
  | 'abs'
  | 'sqrt'
export type Loop = (out: Float, ...args: Input[]) => void
export type Compiler = (
  code: Instruction[],
  scalar: boolean[],
  double: boolean,
) => Loop

// Validate and snapshot the stack program before passing it to a code generator.
function validate(arity: number, code: readonly Instruction[]): Instruction[] {
  if (!Number.isInteger(arity) || arity < 1 || arity > 32 || code.length > 512)
    throw RangeError('Invalid kernel size')
  let depth = 0
  const result = Array.from(code, (op) => {
    if (typeof op === 'number' && Number.isFinite(op)) {
      depth++
      return op
    }
    if (op && typeof op === 'object') {
      const i = op.input
      if (Number.isInteger(i) && i >= 0 && i < arity) {
        depth++
        return { input: i }
      }
    }
    if (op === '+' || op === '-' || op === '*' || op === '/') depth--
    else if (op !== 'neg' && op !== 'abs' && op !== 'sqrt')
      throw TypeError('Invalid SIMD instruction')
    if (depth < 1) throw TypeError('Missing operand')
    return op
  })
  if (depth !== 1) throw TypeError('Expected one result')
  return result
}

export type Kernel = ReturnType<typeof backend>

export function backend(compile: Compiler) {
  return function kernel(arity: number, instructions: readonly Instruction[]) {
    const code = validate(arity, instructions)
    const loops = new Map<number, Loop>()
    let lastKey = -1
    let lastLoop: Loop
    function execute(output: Float | undefined, args: Input[]) {
      if (args.length !== arity) throw TypeError('Wrong number of inputs')
      let index = 0
      while (typeof args[index] === 'number') index++
      const first = args[index]
      if (!(first instanceof Float32Array || first instanceof Float64Array))
        throw TypeError('Expected at least one array')
      const double = first instanceof Float64Array
      const Type = double ? Float64Array : Float32Array
      const n = first.length
      if (n > 0x7fffffff) throw RangeError('Input too long')
      const out = output === undefined ? new Type(n) : output
      if (
        !(out instanceof Type) ||
        !(out.buffer instanceof ArrayBuffer) ||
        out.buffer.detached
      )
        throw TypeError('Expected matching, attached output')
      if (out.length !== n) throw RangeError('Unequal lengths')
      // Up to 32 argument bits plus one precision bit fit exactly in a number.
      let key = double ? 1 : 0
      for (let i = 0; i < arity; i++) {
        const a = args[i]
        key *= 2
        if (typeof a === 'number') {
          key++
          continue
        }
        if (
          !(a instanceof Type) ||
          !(a.buffer instanceof ArrayBuffer) ||
          a.buffer.detached
        )
          throw TypeError('Expected matching, attached float arrays')
        if (a.length !== n) throw RangeError('Unequal lengths')
        if (
          a.buffer === out.buffer &&
          Math.abs(a.byteOffset - out.byteOffset) < out.byteLength
        )
          throw TypeError('Overlapping output')
      }
      if (!n) return out
      if (key !== lastKey) {
        let loop = loops.get(key)
        if (!loop) {
          loop = compile(
            code,
            args.map((x) => typeof x === 'number'),
            double,
          )
          loops.set(key, loop)
        }
        lastLoop = loop
        lastKey = key
      }
      lastLoop(out, ...args)
      return out
    }
    return Object.assign((...args: Input[]) => execute(undefined, args), {
      into: (out: Float, ...args: Input[]) => execute(out, args),
    })
  }
}
