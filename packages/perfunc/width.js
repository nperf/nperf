import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { createRequire } from 'node:module'
import { perfunc } from '@nperf/perfunc/native'
import { cases, measure, batch } from './measure.js'

const arm = process.arch === 'arm64' && process.platform === 'darwin'
if (!arm) {
  const flags =
    readFileSync('/proc/cpuinfo', 'utf8')
      .match(/^flags\s*:\s*(.*)$/m)?.[1]
      .split(' ') ?? []
  assert.ok(
    flags.includes('avx2') && flags.includes('avx512f'),
    'Need both CPU widths for comparison',
  )
}
const require = createRequire(import.meta.url)
const variants = (arm ? [128] : [256, 512]).flatMap((bits) =>
  [0, 1, 2, 4, 8].map((unroll) => ({ bits, unroll })),
)
console.log('operation,precision,elements,bytes,variant,ns')
for (const [name, { expression, args, js }] of Object.entries(cases)) {
  for (const Type of [Float32Array, Float64Array]) {
    const precision = Type === Float32Array ? 'f32' : 'f64'
    const ops = variants.map(({ bits, unroll }) => {
      process.env.NPERF_SIMD_BITS = String(bits)
      process.env.NPERF_UNROLL = String(unroll)
      const op = perfunc(expression)
      const before = new Set(Object.keys(require.cache))
      for (const n of [
        1, 7, 8, 15, 16, 17, 31, 32, 63, 64, 127, 128, 129, 513,
      ]) {
        const x = Type.from(
          { length: n + 1 },
          (_, i) => (i - 103) / 32,
        ).subarray(1)
        const y = x.map((v) => v + 0.75)
        const inputs = args(x, y)
        const dest = new Type(n + 2).fill(-7)
        const expected = js(new Type(n), ...inputs)
        op.into(dest.subarray(1, n + 1), ...inputs)
        assert.equal(dest[0], -7)
        assert.equal(dest[n + 1], -7)
        for (let i = 0; i < n; i++)
          assert.ok(
            Math.abs(dest[i + 1] - expected[i]) <=
              1e-6 * Math.max(1, Math.abs(expected[i])),
          )
      }
      const path = Object.keys(require.cache).find(
        (k) => k.endsWith('.node') && !before.has(k),
      )
      if (arm) {
        const asm = execFileSync('otool', ['-tvV', path], { encoding: 'utf8' })
        assert.match(asm, /fmul\.(4s|2d)|fdiv\.(4s|2d)/)
      } else {
        const asm = execFileSync('objdump', ['-d', path], { encoding: 'utf8' })
        assert.ok(
          asm.includes(bits === 512 ? '%zmm' : '%ymm'),
          name + ' missing ' + bits + '-bit instructions',
        )
        if (bits === 256) assert.ok(!asm.includes('%zmm'))
      }
      return op
    })
    for (const n of [
      256, 1024, 4096, 16384, 65536, 262144, 1048576, 16777216,
    ]) {
      const x = new Type(n).fill(1.75)
      const inputs = args(
        x,
        name === 'distance' ? new Type(n).fill(2.5) : undefined,
      )
      const out = new Type(n).fill(0)
      const bytes =
        out.byteLength *
        (1 + inputs.filter((v) => typeof v !== 'number').length)
      const fns = ops.map((op) => () => op.into(out, ...inputs))
      const labels = variants.map((v) => v.bits + 'x' + (v.unroll || 'auto'))
      if (name === 'square') {
        labels.push('copy')
        fns.push(() => {
          out.set(x)
          return out
        })
      }
      for (const fn of fns) batch(fn, Math.max(1, Math.ceil(65536 / n)))
      const times = measure(fns, 200000)
      times.forEach((time, i) =>
        console.log([name, precision, n, bytes, labels[i], time].join(',')),
      )
    }
  }
}
