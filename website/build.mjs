import { shortName, single } from '../scripts/dispatch.ts'
import { math } from '../scripts/math.ts'
import { vectors, modules } from '../shared/vector.ts'
import { createHash } from 'node:crypto'
import { copyFileSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { lacks } from './availability.mjs'
import { snapshot, readReports } from '../scripts/coverage-snapshot.mjs'
import { reportedRestriction } from '../scripts/coverage-rules.mjs'
import { inlineBlas } from './blas.mjs'
import { examples } from './examples.mjs'
import { routine } from '../scripts/reference.ts'
const read = (path) => readFileSync(path, 'utf8')
const json = (path) => JSON.parse(read(path))
const api = []
for (const pkg of ['blas', 'lapack']) {
  for (const [, name, params, type] of read(
    'packages/' + pkg + '/api.d.ts',
  ).matchAll(/export declare function (\w+)\((.*)\): (\w+);/g)) {
    if (!/^(cblas_|LAPACKE_)/.test(name)) continue
    const raw = { ...routine(name, params), pkg, type }
    api.push(raw)
    const short = shortName(name)
    if (!api.some((r) => r.name === short)) {
      const mixed = single.test(short)
      api.push({
        ...raw,
        name: short,
        alias: name,
        args: raw.args.map((p) => ({
          ...p,
          type: mixed
            ? p.type
            : p.type.replace('Float32Array', 'Float32Array | Float64Array'),
        })),
      })
    }
  }
}
for (const { op, binary, summary } of math) {
  const args = [
    { arg: 'x', type: 'Float32Array | Float64Array', text: 'Input vector.' },
  ]
  if (binary)
    args.push({
      arg: 'y',
      type: 'Same as x',
      text: 'Second input with the same length and precision.',
    })
  args.push({
    arg: 'out',
    type: 'Same as x',
    text: 'Optional separate output array of matching length and precision.',
    optional: true,
  })
  api.push({
    name: op,
    pkg: 'math',
    group: 'Math',
    type: 'Same as x',
    args,
    summary: summary.replace(' to z.', ' to the output.'),
    returns:
      'The supplied output or a new array. Native or Highway SIMD when available, with JavaScript fallback.',
  })
}
const fft = read('packages/fft/src/runtime.ts')
const fftTypes = {
  input: 'Float32Array | Float64Array',
  output: 'Same array type as input',
  kind: 'Transform',
  precision: "'float32' | 'float64'",
  n: 'number',
}
for (const [, doc, name] of fft.matchAll(
  /^\/\*\*\n((?: \*.*\n)+) \*\/\nexport (?:function|const) (\w+)/gm,
)) {
  if (api.some((r) => r.name === name)) continue
  const lines = doc
    .trimEnd()
    .split('\n')
    .map((l) => l.slice(3))
  const args = lines
    .filter((l) => l.startsWith('@param'))
    .map((l) => {
      const [, arg, text] = l.match(/^@param (\w+) - (.*)$/)
      return {
        arg,
        type: fftTypes[arg],
        text,
        optional: ['precision', 'output'].includes(arg),
      }
    })
  api.push({
    name,
    group: 'FFT',
    pkg: 'fft',
    summary: lines[0],
    args,
    returns: lines.find((l) => l.startsWith('@returns'))?.slice(9),
    type:
      name === 'plan'
        ? 'Plan'
        : name === 'clearCache'
          ? 'void'
          : 'Float32Array | Float64Array',
  })
}
const libraries = {
  vforce: 'vForce',
  vdsp: 'vDSP',
  vml: 'Intel VML',
  libm: 'AOCL-LibM',
}
for (const v of vectors) {
  const pkg = Object.keys(modules).find((p) => modules[p].includes(v.group))
  const dsp = v.group === 'vdsp'
  const args = v.args.map((arg) => {
    if (arg === 'n')
      return {
        arg,
        type: dsp ? 'bigint' : v.group === 'vforce' ? 'Int32Array' : 'number',
        text:
          v.group === 'vforce'
            ? 'Positive element count in the first slot.'
            : 'Positive element count.',
      }
    if (arg.startsWith('i'))
      return {
        arg,
        type: 'bigint',
        text: 'Positive stride of ' + arg[1] + ' in elements.',
      }
    return {
      arg,
      type: 'Float' + v.bits + 'Array',
      text:
        arg === 'z'
          ? v.reduce
            ? 'Output for one scalar.'
            : 'Output vector. Use a separate buffer.'
          : 'Input vector.',
    }
  })
  api.push({
    name: v.name,
    group: libraries[v.group],
    module: v.group,
    pkg,
    args,
    summary: v.summary,
    type: 'void',
    op: v.op + v.bits,
  })
}
// Short names list the routines they call, and those routines link back.
for (const r of api) {
  if (r.alias) {
    r.calls = api
      .filter((raw) => raw.pkg === r.pkg && !raw.alias && shortName(raw.name) === r.name)
      .map((raw) => raw.name)
    r.complex = r.calls.every((name) =>
      /^(cblas_|LAPACKE_)(i?[cz]|sc|dz)/.test(name),
    )
    r.group = r.pkg.toUpperCase() + (r.complex ? ' · Complex numbers' : '')
  } else if (r.pkg === 'blas' || r.pkg === 'lapack') r.short = shortName(r.name)
}
const coverage = process.env.NPERF_COVERAGE_DIR
  ? snapshot(readReports(process.env.NPERF_COVERAGE_DIR))
  : json('website/coverage.json')
if (!Object.keys(coverage).length) throw Error('No provider coverage reports')
const reported = { accelerate: {} }
for (const r of api) {
  const limitation = reportedRestriction(r.name, 'accelerate')
  if (limitation) reported.accelerate[r.name] = limitation
}
// Everyday functions come before their complex versions.
const packages = ['blas', 'lapack', 'fft', 'math']
const place = (r) => (r.module ? packages.length : packages.indexOf(r.pkg))
api.sort(
  (a, b) =>
    place(a) - place(b) ||
    !!a.complex - !!b.complex ||
    a.group.localeCompare(b.group) ||
    a.name.localeCompare(b.name),
)
const expected = ['blas','lapack'].reduce((total, pkg) => total + new Set(
  Array.from(read('packages/' + pkg + '/api.d.ts').matchAll(/export declare function (\w+)\(/g), m => m[1])
).size, 0)
if (api.length !== expected + vectors.length + 6 + math.length)
  throw Error('Check reference coverage: ' + api.length)
const suites = []
function suite(title, source, notes) {
  const data = {}
  suites.push({ title, source, notes, data })
  return (op, n, name, ms) => {
    if (!Number.isFinite(ms) || ms <= 0) throw Error(name + ' ' + ms)
    const group = (data[op] ??= {})
    const rows = (group[n] ??= {})
    rows[name] = ms
  }
}
const add = suite(
  'Apple M2 Pro · Wasm vs native',
  'wasm/variants',
  'Chrome 159 worker vs Node 24.22.1 on macOS. Wasm includes copies. Auto selected relaxed SIMD with four threads. DGEMM uses five batches, SGEMM and DGESV use seven. Startup is excluded.',
)
for (const [id, title] of Object.entries({
  '1-0': 'Standard SIMD',
  '1-1': 'Relaxed SIMD',
  '4-0': 'SIMD · 4 threads',
  current: 'OpenBLAS Auto',
  accelerate: 'Accelerate',
})) {
  const d = json('benchmarks/wasm/variants/result-' + id + '.json')
  for (const r of d.runs) add('dgemm', r.n, title, r.ms)
  for (const r of d.extra) add(r.name, r.n, title, r.ms)
}
const labels = {
  openblas: 'OpenBLAS',
  fftw: 'FFTW',
  mkl: 'MKL',
  netlib: 'Netlib',
  accelerate: 'Accelerate',
  blis: 'BLIS',
  javascript: 'JavaScript',
  simd: 'Handwritten SIMD',
  openblasWasm: 'OpenBLAS Wasm',
  aocl: 'AOCL',
  armpl: 'ArmPL',
}
for (const [key, cpu] of [
  ['macos-arm64', 'Apple M2 Pro'],
  ['linux-x64-xeon-6973p-c', 'Intel Xeon 6973P-C'],
  ['linux-x64-epyc-9v74', 'AMD EPYC 9V74'],
]) {
  const record = suite(
    cpu + ' · Native',
    key + '.txt',
    'Native Node calls with preallocated buffers and reusable FFT plans. Seven batches after warmup. ' +
      (key.startsWith('linux')
        ? 'Ubuntu 24.04 on GitHub Actions, one library thread.'
        : 'macOS arm64, Node 24.22.1.'),
  )
  measurements(record, read('benchmarks/' + key + '.txt'))
}
const wasm = suite(
  'Apple M2 Pro · Browser vs Node',
  'wasm',
  'Float64 on Chrome 159 and Node 24.22.1. Seven batches with preallocated outputs and reusable FFT plans. Includes Wasm copies. Single-thread OpenBLAS and PocketFFT.',
)
measurements(wasm, read('benchmarks/wasm/node.txt'))
measurements(wasm, read('benchmarks/wasm/chrome.txt'), 'Wasm · Chrome')
function measurements(record, log, provider) {
  for (const line of log.split('\n')) {
    const match = line.match(/^([\w-]+) (blas|lapack|fft)$/)
    if (match)
      provider =
        labels[match[1]] ?? (match[1].endsWith('-wasm') ? 'Wasm · Node' : null)
    const timing = line.match(
      /^(dot|gemm|gesv) (\d+) (?:preallocated )?bindgen\s+(\d+) ns\/call/,
    )
    if (timing) record('d' + timing[1], timing[2], provider, +timing[3] / 1e6)
    if (/^float64 /.test(line)) {
      const [, n, ...times] = line.split(/\s+/)
      ;['fft', 'ifft', 'rfft', 'irfft'].forEach((op, i) =>
        record(op, n, provider, +times[i] / 1e6),
      )
    }
  }
}
for (const [id, title] of [
  ['mac', 'Apple M2 Pro · JS vs Wasm vs native'],
  ['aocl', 'AMD EPYC 9V74 · AOCL vs OpenBLAS'],
  ['armpl', 'Neoverse N2 · ArmPL vs OpenBLAS'],
]) {
  const record = suite(
    title,
    'gemm',
    'Five batches with fresh output allocation. ' +
      (id === 'mac'
        ? 'Chrome 159 and Node 24.22.1. Earlier single-thread Wasm implementation.'
        : 'GitHub Actions on Ubuntu 24.04. One library thread.'),
  )
  for (const r of json('benchmarks/gemm/' + id + '.json').runs)
    record('dgemm', r.n, labels[r.name], r.ms)
}
for (const [id, title, note] of [
  ['mac', 'Accelerate', 'macOS arm64. Includes the native binding call.'],
  [
    'linux',
    'VML + AOCL-LibM',
    'Ubuntu x64 on GitHub Actions. Sequential MKL and single-thread AOCL. AOCL-LibM has no addition entry here.',
  ],
  [
    'chrome',
    'Highway Wasm',
    'Chrome on macOS. The copy path includes input and output transfers. Resident measures only the call on Wasm memory. Experimental SIMD128 kernels.',
  ],
]) {
  const { cpu, runtime, rows } = json('benchmarks/vector/' + id + '.json')
  const record = suite(
    'Vectors · ' + title,
    'vector/' + id + '.json',
    cpu +
      ' · ' +
      runtime +
      '. ' +
      note +
      ' Median of seven warmed batches with preallocated arrays. Speedups compare with JavaScript in this run.',
  )
  suites.at(-1).vector = id
  for (const { op, bits, n, label, ms } of rows) record(op + bits, n, label, ms)
}
for (const [id, title, note] of [
  [
    'mac',
    'Accelerate',
    'Apple Accelerate in Node. Column-major LAPACK uses the input buffers directly.',
  ],
  [
    'chrome',
    'Browser Wasm',
    'Chrome, single-thread OpenBLAS and Highway SIMD128. Includes copies into and out of Wasm.',
  ],
  [
    'mkl',
    'Intel oneMKL',
    'Ubuntu x64 on GitHub Actions. Sequential MKL with VML.',
  ],
  [
    'aocl',
    'AMD AOCL',
    'Ubuntu x64 on GitHub Actions. Single-thread AOCL. Addition uses the JavaScript fallback.',
  ],
]) {
  const source = 'api/' + id + '.json'
  const { cpu, runtime, rows, vector } = json('benchmarks/' + source)
  const common =
    cpu +
    ' · ' +
    runtime +
    '. ' +
    note +
    ' Median of seven warmed batches with preallocated arrays.'
  const record = suite('API · ' + title, source, common)
  Object.assign(suites.at(-1), { route: 'api-' + id, publicAPI: true })
  for (const { op, n, label, ms } of rows) record(op, n, label, ms)
  for (const { op, bits, n, label, ms } of vector)
    record(op + bits, n, label, ms)
}
for (const s of suites) {
  if (s.publicAPI && Object.keys(s.data).length !== 13) throw Error(s.title)
  if (s.vector ? Object.keys(s.data).length !== 10 : !s.data.dgemm)
    throw Error(s.title)
  for (const [op, series] of Object.entries(s.data)) {
    const rows = Object.values(series)
    const keys = Object.keys(rows[0])
    if (
      rows.length < 2 ||
      keys.length < 2 ||
      keys.some((k) => k === 'null' || k === 'undefined') ||
      rows.some((r) => keys.some((k) => !r[k]))
    )
      throw Error(s.title + ' ' + op)
  }
}
// The first menu picks a machine and the second picks what to compare. The page
// opens on the first suite.
const menu = {
  'Apple M2 Pro · JS vs Wasm vs native': [
    'Apple M2 Pro',
    'JavaScript, Wasm and native',
    'js-wasm-native',
  ],
  'Apple M2 Pro · Native': ['Apple M2 Pro', 'Native libraries', 'm2-native'],
  'Apple M2 Pro · Browser vs Node': [
    'Apple M2 Pro',
    'Browser and Node',
    'browser-node',
  ],
  'Apple M2 Pro · Wasm vs native': [
    'Apple M2 Pro',
    'Wasm builds and native',
    'wasm-builds',
  ],
  'Vectors · Accelerate': ['Apple M2 Pro', 'Vector math · Accelerate'],
  'Vectors · Highway Wasm': ['Apple M2 Pro', 'Vector math · Browser Wasm'],
  'API · Accelerate': ['Apple M2 Pro', 'nperf functions · Accelerate'],
  'API · Browser Wasm': ['Apple M2 Pro', 'nperf functions · Browser Wasm'],
  'AMD EPYC 9V74 · Native': [
    'AMD EPYC 9V74',
    'Native libraries',
    'epyc-native',
  ],
  'AMD EPYC 9V74 · AOCL vs OpenBLAS': [
    'AMD EPYC 9V74',
    'AOCL and OpenBLAS',
    'aocl-openblas',
  ],
  'Vectors · VML + AOCL-LibM': [
    'AMD EPYC 7763',
    'Vector math · VML and AOCL-LibM',
  ],
  'Intel Xeon 6973P-C · Native': [
    'Intel Xeon 6973P-C',
    'Native libraries',
    'xeon-native',
  ],
  'API · Intel oneMKL': ['Intel Xeon 6975P-C', 'nperf functions · oneMKL'],
  'API · AMD AOCL': ['Intel Xeon 6975P-C', 'nperf functions · AOCL'],
  'Neoverse N2 · ArmPL vs OpenBLAS': [
    'Arm Neoverse N2',
    'ArmPL and OpenBLAS',
    'armpl-openblas',
  ],
}
const titles = Object.keys(menu)
for (const s of suites) {
  if (!menu[s.title]) throw Error('Missing menu entry: ' + s.title)
  const [machine, compare, route] = menu[s.title]
  Object.assign(s, { machine, compare, route: s.route ?? s.vector ?? route })
}
suites.sort((a, b) => titles.indexOf(a.title) - titles.indexOf(b.title))
if (new Set(suites.map((s) => s.route)).size !== titles.length)
  throw Error('Every suite needs its own route')
// The benchmark view links to vector routines before the reference loads.
const vectorRoutines = api
  .filter((r) => r.op)
  .map(({ name, op, pkg }) => ({ name, op, pkg }))
const version = json('packages/blas/package.json').version
// A script rather than JSON, so the page also works from the file system.
const reference =
  'globalThis.nperfApi=' +
  JSON.stringify(api) +
  '\nglobalThis.apiData=' +
  JSON.stringify({ coverage, reported, lacks, examples }) +
  '\n'
const file = read('website/index.html')
  .replace('/*STYLE*/', () => read('website/style.css'))
  .replace('/*DATA*/', () =>
    JSON.stringify({
      // Keeps a cached script from an earlier version off this page.
      reference: createHash('sha256').update(reference).digest('hex').slice(0, 8),
      vectorRoutines,
      suites,
      version,
    }).replaceAll('<', '\\u003c'),
  )
  .replace('/*APP*/', () => read('website/app.js'))
  .replace('/*REFERENCE*/', () =>
    read('website/coverage-view.mjs').replace(/^export /gm, '') + '\n' +
    read('website/reference.js'),
  )
  .replace('/*SPHERE*/', () => read('website/sphere.js'))
  .replace('/*BLAS*/', inlineBlas)
mkdirSync('docs', { recursive: true })
writeFileSync('docs/index.html', file)
writeFileSync('docs/api.js', reference)
copyFileSync('website/preview.png', 'docs/preview.png')
console.log(
  api.length,
  'routines and',
  suites.length,
  'benchmark suites in docs/',
)
