import { execFileSync } from 'node:child_process'
import { createRequire } from 'node:module'
import { resolve, join } from 'node:path'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import assert from 'node:assert/strict'
import { prepare } from '@nperf/bindgen'
import { backend } from '@nperf/blas'
console.log('blas provider', backend)
const mac = process.platform === 'darwin',
  cc = process.env.CLANG ?? 'clang'
import { cblas_ddot, cblas_dgemm } from '@nperf/blas'
const blas = backend
import adapter from '../examples/vectorious.js'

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
const root =
  process.env.OPENBLAS_PREFIX ??
  (mac
    ? process.arch === 'arm64'
      ? '/opt/homebrew/opt/openblas'
      : '/usr/local/opt/openblas'
    : '/usr')
const baseline =
  process.env.NPERF_BASELINE === '1' &&
  compile(
    'baseline',
    ['benchmarks/baseline.c'],
    prepare({
      headers: ['benchmarks/baseline.c'],
      ...(backend === 'accelerate'
        ? { frameworks: ['Accelerate'], defines: ['ACCELERATE_NEW_LAPACK'] }
        : {
            includeDirs: [root + '/include'],
            libraryDirs: [root + '/lib'],
            link: ['openblas'],
          }),
    }),
  )
const nblas = process.env.NBLAS && require(resolve(process.env.NBLAS))
let Vector, Matrix, apply
if (process.env.VECTORIOUS) {
  const lib = createRequire(resolve(process.env.VECTORIOUS, 'package.json'))
  Vector = lib('./built/vector').default
  Matrix = lib('./built/matrix').default
  apply = lib('./built/applyBlasOptimizations').default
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
console.log(
  process.version,
  process.platform,
  process.arch,
  blas,
  nblas
    ? 'nblas ' + require(resolve(process.env.NBLAS, 'package.json')).version
    : '',
  'median of 7 batches',
)
if (baseline) measure('Node-API noop', baseline.noop, 100000)
for (const n of [8, 256, 65536]) {
  const x = new Float64Array(n).fill(2),
    y = new Float64Array(n).fill(3)
  const count = Math.ceil(1e6 / Math.sqrt(n))
  const cases = {
    js: () => {
      let sum = 0
      for (let i = 0; i < n; i++) sum += x[i] * y[i]
      return sum
    },
    ...(baseline && { handwritten: () => baseline.dot(x, y) }),
    bindgen: () => cblas_ddot(n,x,1,y,1),
  }
  if (nblas) cases.nblas = () => nblas.dot(x, y)
  if (Vector) {
    const a = new Vector(x),
      b = new Vector(y)
    cases.vectorious = () => a.dot(b)
  }
  for (const [name, fn] of Object.entries(cases)) {
    assert.equal(fn(), 6 * n)
    measure('dot ' + n + ' ' + name, fn, count)
  }
}
if (apply) {
  apply(Vector, Matrix, adapter)
  assert.equal(new Vector([1, 2]).dot(new Vector([3, 4])), 11)
  assert.equal(
    new Matrix([[1, 2]]).multiply(new Matrix([[3], [4]])).data[0],
    11,
  )
  console.log('Vectorious adapter passed vector and matrix checks')
}
for (const n of [8, 64, 256]) {
  const a = new Float64Array(n * n).fill(1),
    b = new Float64Array(n * n).fill(2),
    c = new Float64Array(n * n)
  const count = n === 8 ? 20000 : n === 64 ? 500 : 30
  const cases = {
    bindgen: () => cblas_dgemm(101, 111, 111, n, n, n, 1, a, n, b, n, 0, c, n),
  }
  if (nblas)
    cases.nblas = () => nblas.dgemm(111, 111, n, n, n, 1, a, n, b, n, 0, c, n)
  for (const [name, fn] of Object.entries(cases)) {
    c.fill(0)
    fn()
    assert.ok(c.every((x) => x === 2 * n))
    measure(
      'gemm ' + n + ' ' + name,
      () => {
        fn()
        return c[0]
      },
      count,
    )
  }
}
assert.ok(Number.isFinite(sink))
const start = performance.now()
execFileSync(process.execPath, [
  '--input-type=module',
  '-e',
  "import '@nperf/blas'",
])
console.log(
  'package import including startup',
  Math.round(performance.now() - start),
  'ms',
)
