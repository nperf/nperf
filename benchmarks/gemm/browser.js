import { blas } from '../../packages/openblas-wasm/index.js'
import { measure, product } from './measure.js'
const {
  instance: { exports: wasm },
} = await WebAssembly.instantiateStreaming(fetch('./kernel.wasm'))
function multiply(data, n) {
  const c = new Float64Array(n * n)
  // Pack four columns, then accumulate four dot products together.
  const packed = new Float64Array(4 * n)
  for (let j = 0; j < n; j += 4) {
    for (let k = 0; k < n; k++) {
      const b = n * n + k * n + j
      for (let r = 0; r < 4; r++) packed[k * 4 + r] = data[b + r]
    }
    for (let i = 0; i < n; i++) {
      const row = i * n
      let p = 0,
        q = 0,
        r = 0,
        s = 0
      for (let k = 0; k < n; k++) {
        const a = data[row + k]
        p += a * packed[k * 4]
        q += a * packed[k * 4 + 1]
        r += a * packed[k * 4 + 2]
        s += a * packed[k * 4 + 3]
      }
      c[row + j] = p
      c[row + j + 1] = q
      c[row + j + 2] = r
      c[row + j + 3] = s
    }
  }
  return c
}
function simd(data, n) {
  const base = Number(wasm.__heap_base),
    bytes = n * n * 8
  const pages = Math.ceil(
    (base + 3 * bytes - wasm.memory.buffer.byteLength) / 65536,
  )
  if (pages > 0) wasm.memory.grow(pages)
  const buffer = wasm.memory.buffer
  new Float64Array(buffer, base, 2 * n * n).set(data)
  wasm.gemm(n, base, base + bytes, base + 2 * bytes)
  return new Float64Array(buffer, base + 2 * bytes, n * n).slice()
}
export const runs = await measure(
  {
    javascript: (_a, _b, n, data) => multiply(data, n),
    simd: (_a, _b, n, data) => simd(data, n),
    openblasWasm: (a, b, n) => product(blas, a, b, n),
  },
  (rows) => {
    document.querySelector('pre').textContent +=
      rows[0].n + '\t' + rows.map((x) => x.ms.toFixed(3)).join('\t') + '\n'
  },
)
