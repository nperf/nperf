import binary from './simd.js'
const bytes = Uint8Array.from(atob(binary), (c) => c.charCodeAt(0))
export const supported =
  typeof WebAssembly !== 'undefined' && WebAssembly.validate(bytes)
const wasm = supported
  ? (await WebAssembly.instantiate(bytes)).instance.exports
  : null
if (wasm) wasm._initialize()

// One synchronous arena per module. No Wasm-backed views escape the call.
let heap, first, last
export function kernel(name, x, y, z) {
  const T = x instanceof Float32Array ? Float32Array : Float64Array
  const fn = wasm?.[name + T.BYTES_PER_ELEMENT * 8]
  if (typeof fn !== 'function') return false
  const n = x.length
  if (
    z.length !== n ||
    !(z instanceof T) ||
    !(x instanceof T) ||
    (y && (!(y instanceof T) || y.length !== n))
  )
    throw TypeError('Expected matching floating-point arrays')
  const binary = ['add', 'sub', 'mul', 'div'].includes(name)
  if (binary !== Boolean(y)) throw TypeError('Unexpected operand count')
  const { memory, __heap_base } = wasm
  const start = Number(__heap_base)
  const size = n * T.BYTES_PER_ELEMENT
  const end = start + size * (binary ? 3 : 2)
  if (end > 0x7fffffff) return false
  if (end > memory.buffer.byteLength) {
    try {
      memory.grow(Math.ceil((end - memory.buffer.byteLength) / 65536))
    } catch (e) {
      if (e instanceof RangeError) return false
      throw e
    }
  }
  if (
    !heap ||
    heap.buffer !== memory.buffer ||
    heap.constructor !== T ||
    last.length !== n ||
    first !== binary
  ) {
    heap = new T(memory.buffer, start)
    first = binary
    last = heap.subarray(binary ? 2 * n : n, binary ? 3 * n : 2 * n)
  }
  heap.set(x)
  if (binary) heap.set(y, n)
  if (!fn(start, binary ? start + size : start, last.byteOffset, n))
    return false
  z.set(last)
  return true
}
