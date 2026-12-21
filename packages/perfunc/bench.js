import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { cpus } from 'node:os'
import { perfunc as auto, wasmArrays } from '@nperf/perfunc'
import { perfunc as native } from '@nperf/perfunc/native'
import { perfunc as wasm } from '@nperf/perfunc/wasm'

const cases = {
  square: {
    expression: (x) => x * x,
    args: (x) => [x],
    js(out, x) {
      for (let i = 0; i < x.length; i++) out[i] = x[i] * x[i]
      return out
    },
  },
  normalize: {
    expression: (x, mean, std) => (x - mean) / std,
    args: (x) => [x, 0.375, 1.75],
    js(out, x, mean, std) {
      for (let i = 0; i < x.length; i++) out[i] = (x[i] - mean) / std
      return out
    },
  },
  distance: {
    expression: (x, y) => Math.sqrt(x * x + y * y),
    args: (x, y) => [x, y],
    js(out, x, y) {
      for (let i = 0; i < x.length; i++)
        out[i] = Math.sqrt(x[i] * x[i] + y[i] * y[i])
      return out
    },
  },
}
const sizes = [
  1, 16, 64, 128, 256, 384, 512, 640, 768, 896, 1024, 1280, 1536, 2048, 3072,
  4096, 8192, 16384, 32768, 65536, 262144, 1048576,
]
const [, file, operation, precision] = process.argv
if (!operation) {
  console.log(cpus()[0].model, process.platform, process.arch, process.version)
  console.log(
    'Warm medians of 9 rotated batches, ns/call. First use includes parsing and compilation.',
  )
  // Isolate JIT feedback for each typed array and reference loop.
  for (const name of Object.keys(cases))
    for (const type of ['f32', 'f64'])
      execFileSync(process.execPath, [file, name, type], { stdio: 'inherit' })
  process.exit(0)
}

const Type = precision === 'f32' ? Float32Array : Float64Array
const { expression, args, js } = cases[operation]
const inputs = (n) =>
  args(
    Type.from({ length: n }, (_, i) => (((i * 37) % 509) - 254) / 64),
    Type.from({ length: n }, (_, i) => (((i * 11) % 251) - 125) / 32),
  )
const small = inputs(16)
function first(compile) {
  const start = performance.now()
  const fn = compile(expression)
  fn(...small)
  return [fn, (performance.now() - start).toFixed(3)]
}
if (process.argv[4] === 'startup') {
  const [, ms] = first(auto)
  process.stdout.write(ms)
  process.exit(0)
}
if (process.argv[4] === 'cached') {
  const [, ms] = first(native)
  process.stdout.write(ms)
  process.exit(0)
}
const [compiled, nativeMs] = first(native)
const [portable, wasmMs] = first(wasm)
const autoMs = execFileSync(
  process.execPath,
  [file, operation, precision, 'startup'],
  { encoding: 'utf8' },
)
const cacheMs = execFileSync(
  process.execPath,
  [file, operation, precision, 'cached'],
  { encoding: 'utf8' },
)
const adaptive = auto(expression)
// Warm promotion using the same native binary as the explicit backend.
const hot = inputs(8192)
for (let i = 0; i < 10; i++) adaptive(...hot)
console.log(
  '\n',
  operation,
  precision,
  'first ms native',
  nativeMs,
  'wasm',
  wasmMs,
  'auto',
  autoMs,
  'cached',
  cacheMs,
)
console.log('output elements js native wasm auto wasmDirect(reuse only)')

let sink = 0
function batch(fn, count) {
  let total = 0
  const start = performance.now()
  for (let i = 0; i < count; i++) total += fn()[0]
  const elapsed = performance.now() - start
  sink += total
  return elapsed
}
function measure(fns, limit) {
  const counts = fns.map((fn) => {
    let n = 1
    while (n < limit && batch(fn, n) < 1) n = Math.min(n * 2, limit)
    return n
  })
  const times = fns.map(() => [])
  for (let round = 0; round < 9; round++)
    for (let j = 0; j < fns.length; j++) {
      const i = (round + j) % fns.length
      times[i].push((batch(fns[i], counts[i]) * 1e6) / counts[i])
    }
  return times.map((t) => Math.round(t.sort((a, b) => a - b)[4]))
}

for (const reuse of [true, false]) {
  for (const n of sizes) {
    const values = inputs(n)
    const out = new Type(n)
    const fns = [
      () => js(reuse ? out : new Type(n), ...values),
      reuse ? () => compiled.into(out, ...values) : () => compiled(...values),
      reuse ? () => portable.into(out, ...values) : () => portable(...values),
      reuse ? () => adaptive.into(out, ...values) : () => adaptive(...values),
    ]
    if (reuse) {
      const [dest, ...arrays] = wasmArrays(
        Type,
        n,
        1 + values.filter((x) => typeof x !== 'number').length,
      )
      const resident = values.map((x) => {
        if (typeof x === 'number') return x
        const a = arrays.shift()
        a.set(x)
        return a
      })
      fns.push(() => portable.into(dest, ...resident))
    }
    const expected = js(new Type(n), ...values)
    for (const fn of fns) {
      out.fill(NaN)
      const actual = fn()
      assert.equal(actual.length, n)
      for (let i = 0; i < n; i++)
        if (
          !(
            Math.abs(actual[i] - expected[i]) <=
            1e-6 * Math.max(1, Math.abs(expected[i]))
          )
        )
          throw Error('Mismatch at ' + i)
    }
    // Warm up wrappers, V8, native caches and Wasm memory outside timed batches.
    const warm = Math.min(3000, Math.ceil(65536 / n))
    for (const fn of fns) batch(fn, warm)
    const limit = reuse
      ? 200000
      : Math.max(1, Math.floor(16777216 / out.byteLength))
    console.log(reuse ? 'reuse' : 'new', n, ...measure(fns, limit))
  }
}
assert.ok(Number.isFinite(sink))
