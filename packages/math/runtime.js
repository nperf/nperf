function overlaps(x, z) {
  return (
    x.buffer === z.buffer &&
    x.byteOffset < z.byteOffset + z.byteLength &&
    z.byteOffset < x.byteOffset + x.byteLength
  )
}
export function operation({ native, kernel, backend }, name, scalar, binary) {
  // AOCL 5.3 vector logs can produce finite values at zero and infinity.
  const checkLog = backend === 'aocl' && ['log', 'log2', 'log10'].includes(name)
  const count = new Int32Array(1)
  return function run(x, second, third) {
    const T =
      x instanceof Float32Array
        ? Float32Array
        : x instanceof Float64Array
          ? Float64Array
          : null
    if (!T) throw TypeError('Expected Float32Array or Float64Array')
    const n = x.length,
      y = binary ? second : undefined
    const out = binary ? third : second
    const z = out === undefined ? new T(n) : out
    if (
      !(z instanceof T) ||
      z.length !== n ||
      (binary && (!(y instanceof T) || y.length !== n))
    )
      throw TypeError('Expected the same precision and length')
    if (overlaps(x, z) || (binary && overlaps(y, z)))
      throw TypeError('Use a separate output buffer')
    if (n === 0) return z
    const fn = native?.[name + (T === Float32Array ? 32 : 64)]
    if (
      fn &&
      n <= 2147483647 &&
      x.buffer instanceof ArrayBuffer &&
      z.buffer instanceof ArrayBuffer &&
      (!binary || y.buffer instanceof ArrayBuffer)
    ) {
      count[0] = n
      fn(x, y, z, n, count)
      if (checkLog) {
        const normal = T === Float32Array ? 2 ** -126 : 2 ** -1022
        for (let i = 0; i < n; i++)
          if (!(x[i] >= normal && x[i] < Infinity)) z[i] = scalar(x[i])
      }
    } else if (!kernel?.(name, x, y, z)) {
      if (binary) for (let i = 0; i < n; i++) z[i] = scalar(x[i], y[i])
      else for (let i = 0; i < n; i++) z[i] = scalar(x[i])
    }
    return z
  }
}
