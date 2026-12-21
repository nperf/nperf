import { backend, type Compiler, type Float } from './index.js'

// Unsigned LEB128 for section lengths, indices and extended SIMD opcodes.
function uint(n: number): number[] {
  return n < 128 ? [n] : [(n & 127) | 128, ...uint(n >>> 7)]
}
function block(bytes: number[]) {
  return [...uint(bytes.length), ...bytes]
}
function section(id: number, bytes: number[]) {
  return [id, ...block(bytes)]
}

// Exact views own a padded final vector. Ordinary arrays and subarrays still
// use the copy path, so their neighbours are never read or overwritten.
const owners = new WeakMap<Float, WebAssembly.Memory>()
type FloatType = Float32ArrayConstructor | Float64ArrayConstructor
export function wasmArrays<T extends FloatType>(
  Type: T,
  length: number,
  count?: number,
): InstanceType<T>[]
export function wasmArrays(
  Type: FloatType,
  length: number,
  count = 2,
): Float[] {
  if (
    (Type !== Float32Array && Type !== Float64Array) ||
    !Number.isSafeInteger(length) ||
    length < 0 ||
    !Number.isInteger(count) ||
    count < 1 ||
    count > 33
  )
    throw RangeError('Invalid Wasm array dimensions')
  const stride = Math.ceil((length * Type.BYTES_PER_ELEMENT) / 16) * 16
  if (stride * count >= 2 ** 32) throw RangeError('Wasm memory limit exceeded')
  const memory = new WebAssembly.Memory({
    initial: Math.max(1, Math.ceil((stride * count) / 65536)),
  })
  return Array.from({ length: count }, (_, i) => {
    const view = new Type(memory.buffer, i * stride, length)
    owners.set(view, memory)
    return view
  })
}

export const compileWasm: Compiler = (code, scalar, double) => {
  const Type = double ? Float64Array : Float32Array
  const width = Type.BYTES_PER_ELEMENT
  const lanes = 16 / width
  const simd = (op: number) => [0xfd, ...uint(op)]
  // run(size, output, ...inputs). Arrays use byte offsets, scalars use float parameters.
  const pos = scalar.length + 2
  const get = (i: number) => [0x20, ...uint(i)]
  const ops = {
    abs: 224,
    neg: 225,
    sqrt: 227,
    '+': 228,
    '-': 229,
    '*': 230,
    '/': 231,
  }
  const expr = code.flatMap((op) => {
    if (typeof op === 'number') {
      const data = new DataView(new ArrayBuffer(width))
      if (double) data.setFloat64(0, op, true)
      else data.setFloat32(0, op, true)
      return [
        double ? 0x44 : 0x43,
        ...new Uint8Array(data.buffer),
        ...simd(double ? 20 : 19),
      ]
    }
    if (typeof op === 'object')
      return scalar[op.input]
        ? [...get(op.input + 2), ...simd(double ? 20 : 19)]
        : [...get(op.input + 2), ...get(pos), 0x6a, ...simd(0), 4, 0]
    return simd(ops[op] + (double ? 12 : 0))
  })
  // prettier-ignore
  const body = [
    1, 1, 0x7f, // one i32 local, initially zero
    0x03, 0x40, // loop
    ...get(1), ...get(pos), 0x6a, ...expr, ...simd(11), 4, 0, // v128.store
    ...get(pos), 0x41, 16, 0x6a, 0x22, ...uint(pos), // pos += 16
    ...get(0), 0x49, 0x0d, 0, // branch while pos < end
    0x0b, 0x0b,
  ]
  const name = (s: string) => block([...new TextEncoder().encode(s)])
  // prettier-ignore
  const bytes = new Uint8Array([
    0, 97, 115, 109, 1, 0, 0, 0, // magic and version
    ...section(1, [1, 0x60, pos, 0x7f, 0x7f, ...scalar.map(s=>s?(double?0x7c:0x7d):0x7f), 0]),
    ...section(2, [1, ...name("env"), ...name("mem"), 2, 0, 1]),
    ...section(3, [1, 0]),
    ...section(7, [1, ...name('run'), 0, 0]),
    ...section(10, [1, ...block(body)]),
  ])
  const module = new WebAssembly.Module(bytes)
  const instances = new WeakMap<WebAssembly.Memory, CallableFunction>()
  const params = new Array<number>(scalar.length)
  let scratch: WebAssembly.Memory | undefined
  return (out, ...args) => {
    const count = Math.ceil(out.length / lanes) * lanes
    const size = count * width
    let memory = owners.get(out)
    if (memory) {
      for (let i = 0; i < args.length; i++) {
        const a = args[i]
        if (typeof a === 'number') params[i] = a
        else if (owners.get(a) === memory) params[i] = a.byteOffset
        else {
          memory = undefined
          break
        }
      }
    }
    const direct = !!memory
    if (!memory) {
      let bytes = size
      for (let i = 0; i < args.length; i++) {
        const a = args[i]
        if (typeof a === 'number') params[i] = a
        else {
          params[i] = bytes
          bytes += size
        }
      }
      if (bytes >= 2 ** 32) throw RangeError('Wasm memory limit exceeded')
      memory = scratch ??= new WebAssembly.Memory({ initial: 1 })
      const pages = Math.ceil((bytes - memory.buffer.byteLength) / 65536)
      if (pages > 0) memory.grow(pages)
    }
    let run = instances.get(memory)
    if (!run) {
      run = new WebAssembly.Instance(module, { env: { mem: memory } }).exports
        .run as CallableFunction
      instances.set(memory, run)
    }
    if (direct) {
      run(size, out.byteOffset, ...params)
      return
    }
    const data = new Type(memory.buffer)
    for (let i = 0; i < args.length; i++) {
      const a = args[i]
      if (typeof a !== 'number') data.set(a, params[i] / width)
    }
    run(size, 0, ...params)
    out.set(data.subarray(0, out.length))
  }
}

export const kernel = backend(compileWasm)
