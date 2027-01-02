import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
const root = '../../../'
const site = 'site/'
const packages = root + 'packages/'
const source = packages + 'openblas-wasm/build/'
const read = (p) => readFileSync(p, 'utf8')
mkdirSync(site, { recursive: true })
for (const name of ['more.js', 'worker.js', 'assert.js', 'suite.js'])
  copyFileSync(name, site + name)
copyFileSync('../../gemm/measure.js', site + 'measure.js')
const nodeModules = (s) =>
  s
    .replaceAll("'node:test'", "'./suite.js'")
    .replaceAll("'node:assert/strict'", "'./assert.js'")
for (const kind of ['blas', 'lapack'])
  writeFileSync(
    site + 'test-' + kind + '.js',
    nodeModules(read(packages + kind + '/test/conformance.js')),
  )
for (const name of ['expert.js', 'optional.js'])
  writeFileSync(
    site + name,
    nodeModules(read(packages + 'lapack/test/' + name)),
  )

// Portable coverage collector and the full declared symbol inventory.
for (const name of ['coverage-evidence.mjs', 'coverage-rules.mjs', 'accelerate-policy.mjs'])
  copyFileSync(root + 'scripts/' + name, site + name)
const symbols = Object.fromEntries(['blas', 'lapack'].map((kind) => [
  kind, Array.from(read(packages + kind + '/api.d.ts').matchAll(
    /^export declare function ((?:cblas_|LAPACKE_)\w+)\(/gm,
  ), (m) => m[1]),
]))
writeFileSync(site + 'symbols.json', JSON.stringify(symbols))

// 'current' exercises the package selector. The other cases pin a binary.
for (const key of ['current', '1-0', '1-1', '4-0', '4-1']) {
  const dir = site + key + '/'
  mkdirSync(dir + 'lapack', { recursive: true })
  for (const prefix of ['', 'lapack/']) {
    const target = dir + prefix
    const src = source + prefix
    for (const name of ['abi.json', 'runtime.js'])
      copyFileSync(src + name, target + name)
    copyFileSync(src + 'index.js', target + 'index.js')
    if (key === 'current')
      copyFileSync(src + 'module.mjs', target + 'module.mjs')
    else {
      copyFileSync(packages + 'openblas-wasm/select.mjs', target + 'select.mjs')
      writeFileSync(
        target + 'module.mjs',
        `import init from './select.mjs'\nexport default () => init(${key[0] === '4'},${key[2] === '1'},true)\n`,
      )
    }
    for (const id of key === 'current' ? ['1-0', '1-1', '4-0', '4-1'] : [key])
      copyFileSync(
        src + 'variant-' + id + '.mjs',
        target + 'variant-' + id + '.mjs',
      )
  }
  // Keep the original measured loops and remove Node-only optional baselines.
  for (const kind of ['blas', 'lapack']) {
    const src = read(packages + kind + '/benchmarks/run.js')
    const start = src.indexOf('let sink = 0')
    const stop = src.indexOf('assert.ok(Number.isFinite(sink))')
    if (start < 0 || stop < start)
      throw Error('Check benchmark layout for ' + kind)
    let body = src.slice(start, stop)
    const imports =
      kind === 'blas'
        ? "import {cblas_ddot,cblas_dgemm} from './index.js'\nconst baseline=null,nblas=null,Vector=null,apply=null"
        : "import {LAPACKE_dgesv} from './lapack/index.js'\nconst gesv=null"
    if (kind === 'blas')
      body = body.replace(
        /console\.log\(\s*process\.version,[\s\S]*?(?=if \(baseline\) measure)/,
        '',
      )
    writeFileSync(
      dir + kind + '.js',
      `import assert from '../assert.js'\n${imports}\n${body}assert.ok(Number.isFinite(sink))\n`,
    )
  }
  writeFileSync(
    dir + 'transfers.js',
    read('../transfers.js').replace(
      "import { backend, cblas_ddot, cblas_dcopy } from '@nperf/blas'",
      `const backend='${key}';import {cblas_ddot,cblas_dcopy} from './index.js'`,
    ),
  )
}
