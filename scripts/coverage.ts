// Use the lapack-netlib directory from the OpenBLAS revision in the Wasm Dockerfile.
// No network or provider installation required. Pass --missing for the full list.
// Pass --check to fail when a numerical routine has no binding.
import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { spawnSync } from 'node:child_process'
import { cblas } from '@nperf/blas/bindgen'
import { lapacke } from '@nperf/lapack/bindgen'
const root = process.argv[2]
if (root === '--provider') {
  const result = spawnSync(process.execPath, [
    'scripts/provider-coverage.mjs', ...process.argv.slice(3),
  ], { stdio: 'inherit' })
  if (result.error) throw result.error
  process.exit(result.status ?? 1)
}
if (!root)
  throw Error(
    'Usage: node scripts/coverage.ts path/to/lapack-netlib [--missing]',
  )
// Exclude allocator macros and housekeeping entry points from numerical coverage.
const omit = new Set([
  'cblas_xerbla',
  'LAPACKE_malloc',
  'LAPACKE_free',
  'LAPACKE_ilaver',
  'LAPACKE_get_nancheck',
  'LAPACKE_set_nancheck',
])
// Use defined symbols from nm, or Fortran declarations for the Apple SDK.
// Presence is only a prerequisite. It does not imply a compatible calling convention.
const providers = new Map<string, Set<string>>()
for (let i = 3; i < process.argv.length; i++) {
  const option = process.argv[i]
  if (option === '--accelerate') {
    const header = readFileSync(process.argv[++i], 'utf8')
    providers.set(
      'accelerate-sdk',
      new Set(
        Array.from(
          header.matchAll(/^([sdcz]\w+)_\(/gm),
          (m) => 'LAPACKE_' + m[1],
        ),
      ),
    )
  }
  if (option === '--symbols') {
    const match = /^([\w.-]+)=(.+)$/.exec(process.argv[++i] ?? '')
    if (!match) throw Error('Use --symbols provider=path-to-nm-output')
    const symbols = readFileSync(match[2], 'utf8')
    providers.set(
      match[1],
      new Set(
        Array.from(
          symbols.matchAll(/\b[TW]\s+_?(LAPACKE_\w+)\b/g),
          (m) => m[1],
        ),
      ),
    )
  }
}
for (const [id, set] of providers)
  if (!set.size) throw Error('No LAPACKE symbols found for ' + id)
const report = [
  ['interface', 'symbol', 'status', ...providers.keys()].join(','),
]

for (const [file, prefix, plugin] of [
  ['CBLAS/include/cblas.h', 'cblas_', cblas],
  ['LAPACKE/include/lapacke.h', 'LAPACKE_', lapacke],
] as const) {
  const header = readFileSync(join(root, file), 'utf8').replace(
    /\/\*[\s\S]*?\*\//g,
    '',
  )
  const symbols = new Set(
    Array.from(
      header.matchAll(new RegExp('\\b(' + prefix + '\\w+)\\s*\\(', 'g')),
      (m) => m[1],
    ).filter((n) => !n.endsWith('_work') && !omit.has(n)),
  )
  const generated = new Set(plugin.symbols)
  const helpers = plugin === cblas ? ['cblas_scabs1', 'cblas_dcabs1'] : []
  for (const name of [...symbols].sort()) {
    const status = generated.has(name)
      ? 'bound'
      : helpers.includes(name)
        ? 'adapter'
        : 'missing'
    const availability = [...providers.values()].map((set) =>
      plugin === cblas ? '' : set.has(name) ? 'present' : 'absent',
    )
    report.push([plugin.name, name, status, ...availability].join(','))
  }
  const missing = [...symbols]
    .filter((n) => !generated.has(n) && !helpers.includes(n))
    .sort()
  const types = readFileSync('packages/' + plugin.name + '/api.d.ts', 'utf8')
  for (const name of [...generated, ...helpers]) {
    if (!symbols.has(name)) throw Error('Unknown reference symbol ' + name)
    if (!types.includes('function ' + name + '('))
      throw Error('Missing declaration ' + name)
  }
  console.log(
    file,
    generated.size +
      ' bindings + ' +
      helpers.length +
      ' adapters of ' +
      symbols.size +
      ', ' +
      missing.length +
      ' missing',
  )
  if (plugin === lapacke && providers.size) {
    const shared = (name: string) =>
      [...providers.values()].every((set) => set.has(name))
    console.log(
      missing.filter(shared).length +
        ' missing bindings with symbols in every audited provider',
    )
    for (const [id, set] of providers) {
      const absent = [...symbols].filter((n) => !set.has(n))
      console.log(
        id,
        absent.length +
          ' absent, ' +
          absent.filter((n) => generated.has(n)).length +
          ' bound but absent',
      )
    }
  }
  if (process.argv.includes('--missing')) console.log(missing.join('\n'))
  if (process.argv.includes('--check') && missing.length) {
    console.error('Missing bindings: ' + missing.join(', '))
    process.exitCode = 1
  }
}

const csv = process.argv.indexOf('--csv')
if (csv >= 0) writeFileSync(process.argv[csv + 1], report.join('\n') + '\n')
