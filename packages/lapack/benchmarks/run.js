import { execFileSync } from 'node:child_process'
import { createRequire } from 'node:module'
import { resolve, join } from 'node:path'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import assert from 'node:assert/strict'
import { prepare } from '@nperf/bindgen'
import { backend } from '@nperf/lapack'
console.log('lapack provider', backend)
const mac = process.platform === 'darwin',
  cc = process.env.CLANG ?? 'clang'
import { solve, rawGesv, dgesv } from '@nperf/lapack'
const require = createRequire(import.meta.url)
const dir = mkdtempSync(join(tmpdir(), 'bindgen-bench-'))
process.on('exit', () => rmSync(dir, { recursive: true, force: true }))
const flags = [
  '-O3',

  ...(mac ? ['-bundle', '-undefined', 'dynamic_lookup'] : ['-shared', '-fPIC']),
]
function compile(name, args, provider) {
  const out = join(dir, name + '.node')
  execFileSync(cc, [
    ...flags,
    ...provider.include,
    ...args,
    ...provider.link,
    '-o',
    out,
  ])
  return require(out)
}
let gesv
if (process.env.NLAPACK) {
  // nlapack always targets LAPACKE, including during an Accelerate run.
  const prefix =
    process.env.OPENBLAS_PREFIX ??
    (mac
      ? process.arch === 'arm64'
        ? '/opt/homebrew/opt/openblas'
        : '/usr/local/opt/openblas'
      : '/usr')
  const reference = prepare({
    headers: ['lapacke.h'],
    includeDirs: [prefix + '/include'],
    libraryDirs: [prefix + '/lib'],
    link: mac ? ['openblas'] : ['lapacke', 'openblas'],
  })
  const root = resolve(process.env.NLAPACK)
  const init =
    '#include "routines.h"\nvoid Init(v8::Local<v8::Object> exports){ NODE_SET_METHOD(exports,"dgesv",dgesv); }\nNODE_MODULE(addon,Init)'
  const { writeFileSync } = require('node:fs')
  writeFileSync(join(dir, 'init.cc'), init)
  gesv = compile(
    'gesv',
    [
      '-std=c++20',
      '-I' + join(root, 'lib'),
      join(dir, 'init.cc'),
      join(root, 'routines/lineq/drivers/gesv.cc'),
    ],
    reference,
  ).dgesv
}
let sink = 0
function measure(label, fn, count) {
  for (let i = 0; i < Math.min(count, 500); i++) fn()
  const samples = []
  for (let j = 0; j < 7; j++) {
    const start = performance.now()
    for (let i = 0; i < count; i++) sink += fn() ?? 0
    samples.push(((performance.now() - start) * 1e6) / count)
  }
  console.log(
    label.padEnd(28),
    Math.round(samples.sort((a, b) => a - b)[3]),
    'ns/call',
  )
}
const m = new Float64Array([3, 1, 1, 2]),
  b = new Float64Array([9, 8])
const work = m.slice(),
  rhs = b.slice(),
  p = new Int32Array(2)
function driver(call) {
  work.set(m)
  rhs.set(b)
  return call(2, 1, work, 2, p, rhs, 1)
}
for (const [name, fn] of [
  ['bindgen', rawGesv.bind(null, 101)],
  ['nlapack', gesv],
])
  if (fn) {
    assert.equal(driver(fn), 0)
    assert.deepEqual([...rhs], [2, 3])
    measure('gesv 2 preallocated ' + name, () => driver(fn), 5000)
  }
measure('solve 2 with copies', () => solve(m, b)[0], 5000)
for (const n of [32, 128]) {
  const a = new Float64Array(n * n),
    b = new Float64Array(n),
    pivots = new Int32Array(n)
  // Strictly diagonally dominant system with solution x = ones.
  for (let i = 0; i < n; i++)
    for (let j = 0; j < n; j++) {
      const v = i === j ? 2 * n : (((i * 3 + j) % 7) - 3) / 4
      a[i * n + j] = v
      b[i] += v
    }
  const matrix = a.slice(),
    rhs = b.slice()
  const run = () => {
    matrix.set(a)
    rhs.set(b)
    return dgesv(101, n, 1, matrix, n, pivots, rhs, 1)
  }
  assert.equal(run(), 0)
  assert.ok(rhs.every((x) => Math.abs(x - 1) < 1e-10))
  measure('gesv ' + n + ' preallocated bindgen', run, n === 32 ? 300 : 40)
}
assert.ok(Number.isFinite(sink))
const start = performance.now()
execFileSync(process.execPath, [
  '--input-type=module',
  '-e',
  "import '@nperf/lapack'",
])
console.log(
  'package import including startup',
  Math.round(performance.now() - start),
  'ms',
)
