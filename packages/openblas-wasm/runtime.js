// Evaluate bindgen's CBLAS storage rules before crossing into linear memory.
function size(expr, params) {
  if (typeof expr === 'number') return expr
  if (typeof expr === 'string') return params[expr]
  if (expr.when)
    return size(
      params[expr.when] === expr.equals ? expr.then : expr.otherwise,
      params,
    )
  if (expr.add) return size(expr.add[0], params) + size(expr.add[1], params)
  if (expr.multiply)
    return size(expr.multiply[0], params) * size(expr.multiply[1], params)
  if (expr.divide)
    return size(expr.divide[0], params) / size(expr.divide[1], params)
  throw TypeError('Unknown BLAS extent')
}
function check(ok, id) {
  if (!ok) throw TypeError('Invalid BLAS argument: ' + id)
}
export function bind(wasm, { name, args, comparisons = [] }) {
  const fn = wasm['_' + name]
  if (typeof fn !== 'function') throw Error('Missing ' + name)
  return (...values) => {
    check(values.length === args.length, name)
    const params = Object.create(null)
    for (const [i, { id, role, minimum, values: allowed }] of args.entries()) {
      const v = values[i]
      params[id] = v
      if (role === 'i')
        check(Number.isInteger(v) && v >= minimum && v <= 2147483647, id)
      if (role === 'e') check(allowed.includes(v), id)
      if (role === 'r') check(typeof v === 'number', id)
    }
    for (const [a, op, b] of comparisons)
      check(op === '<' && params[a] < params[b], a)
    const buffers = []
    let total = 0
    for (const [i, { id, array, extent, direction }] of args.entries()) {
      if (!array) continue
      const v = values[i]
      check(
        v instanceof (array === 'Float32' ? Float32Array : Float64Array) &&
          v.buffer instanceof ArrayBuffer,
        id,
      )
      const count = size(extent.count, params)
      const width = size(extent.width ?? 1, params)
      const stride = size(extent.stride ?? 1, params)
      const length = ((count - 1) * stride + width) * (extent.components ?? 1)
      check(
        stride >= width &&
          Number.isSafeInteger(length) &&
          length > 0 &&
          length <= v.length,
        id,
      )
      const bytes = new Uint8Array(
        v.buffer,
        v.byteOffset,
        length * v.BYTES_PER_ELEMENT,
      )
      const write = direction !== 'in'
      for (const prev of buffers) {
        const p = prev.bytes
        if ((write || prev.write) && p.buffer === bytes.buffer)
          check(
            p.byteOffset + p.byteLength <= bytes.byteOffset ||
              bytes.byteOffset + bytes.byteLength <= p.byteOffset,
            id,
          )
      }
      buffers.push({ bytes, write, i, offset: total })
      total += Math.ceil(bytes.byteLength / 8) * 8
    }
    check(total > 0 && total < 2147483648, name)
    const ptr = wasm._malloc(total)
    if (!ptr) throw RangeError('OpenBLAS Wasm allocation failed')
    try {
      for (const { bytes, i, offset } of buffers) {
        values[i] = ptr + offset
        wasm.HEAPU8.set(bytes, ptr + offset)
      }
      const result = fn(...values)
      for (const { bytes, write, offset } of buffers)
        if (write)
          bytes.set(
            wasm.HEAPU8.subarray(ptr + offset, ptr + offset + bytes.length),
          )
      return result
    } finally {
      wasm._free(ptr)
    }
  }
}
