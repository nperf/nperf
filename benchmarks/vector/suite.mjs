// Specialize the inner loops so V8 sees a direct Math call.
const loops = {
  exp(x, y, z) {
    for (let i = 0; i < x.length; i++) z[i] = Math.exp(x[i])
  },
  log(x, y, z) {
    for (let i = 0; i < x.length; i++) z[i] = Math.log(x[i])
  },
  sin(x, y, z) {
    for (let i = 0; i < x.length; i++) z[i] = Math.sin(x[i])
  },
  sqrt(x, y, z) {
    for (let i = 0; i < x.length; i++) z[i] = Math.sqrt(x[i])
  },
  add(x, y, z) {
    for (let i = 0; i < x.length; i++) z[i] = x[i] + y[i]
  },
}
function median(fn) {
  const batch = (n) => {
    const start = performance.now()
    for (let i = 0; i < n; i++) fn()
    return performance.now() - start
  }
  let n = 1
  while (batch(n) < 3) n *= 2
  return Array.from({ length: 7 }, () => batch(n) / n).sort((a, b) => a - b)[3]
}
export function suite(backends) {
  const rows = []
  for (const bits of [32, 64]) {
    const T = bits === 32 ? Float32Array : Float64Array
    for (const [op, loop] of Object.entries(loops)) {
      for (const n of [8, 64, 256, 1024, 4096, 65536, 1048576]) {
        const x = T.from(
          { length: n },
          (_, i) => 0.05 + ((i * 71) % 1021) / 512,
        )
        const y = T.from(x, (t) => t + 0.25)
        const ref = new T(n)
        loop(x, y, ref)
        const z = new T(n)
        const cases = backends({ op, bits, n, x, y, z })
        if (!Object.keys(cases).length) continue
        for (const [label, fn] of Object.entries({
          JavaScript: () => loop(x, y, z),
          ...cases,
        })) {
          z.fill(NaN)
          fn()
          for (let i = 0; i < n; i++)
            if (!(Math.abs(z[i] - ref[i]) < (bits === 32 ? 1e-5 : 1e-12)))
              throw Error([label, op, bits, i, z[i], ref[i]].join(' '))
          rows.push({ op, bits, n, label, ms: median(fn) })
        }
      }
    }
  }
  return rows
}
