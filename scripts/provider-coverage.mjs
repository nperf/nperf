import { execFileSync } from 'node:child_process'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname } from 'node:path'
import { homedir, release, version } from 'node:os'
import { providers } from '../shared/backend.ts'
import { accelerateUnavailable } from './accelerate-policy.mjs'
import { collectCoverage } from './coverage-evidence.mjs'
import { testBlas } from '@nperf/blas/testing'
import { testLapack } from '@nperf/lapack/testing'

const [provider, output] = process.argv.slice(2)
if (!output || !Object.hasOwn(providers, provider))
  throw Error('Usage: node scripts/coverage.ts --provider PROVIDER OUTPUT.json')
const kinds = providers[provider].filter((kind) => kind === 'blas' || kind === 'lapack')
if (!kinds.length) throw Error(provider + ' does not provide BLAS or LAPACK')
const read = (file) => readFileSync(file, 'utf8')
const json = (file) => JSON.parse(read(file))
const command = (cmd, args) => execFileSync(cmd, args, { encoding: 'utf8' }).trim()
const osVersion = process.platform === 'darwin'
  ? command('sw_vers', ['-productVersion']) : release()
const packageName = '@nperf/' + provider
const api = await import(packageName)
const report = {
  schema: 1,
  provider,
  environment: {
    platform: process.platform, arch: process.arch, osVersion,
    osBuild: process.platform === 'darwin' ? command('sw_vers', ['-buildVersion']) : version(),
    runtime: 'Node ' + process.version,
    ...(provider.endsWith('-wasm') ? { variant: 'auto' } : {}),
    revision: process.env.GITHUB_SHA ?? command('git', ['rev-parse', 'HEAD']),
    source: process.env.GITHUB_SHA ? 'CI' : 'local',
    ...(process.env.GITHUB_JOB ? { job: process.env.GITHUB_JOB } : {}),
    ...(process.env.NPERF_COVERAGE_CONTEXT ? { context: process.env.NPERF_COVERAGE_CONTEXT } : {}),
    ...(process.env.OPENBLAS_CORETYPE ? { coreType: process.env.OPENBLAS_CORETYPE } : {}),
    dirty: !!command('git', ['status', '--porcelain', '--untracked-files=no']),
    packageVersion: json('packages/' + provider + '/package.json').version,
  },
  interfaces: {},
}
let failure = false
for (const kind of kinds) {
  const prefix = kind === 'blas' ? 'cblas_' : 'LAPACKE_'
  const symbols = Array.from(read('packages/' + kind + '/api.d.ts').matchAll(
    new RegExp('^export declare function (' + prefix + '\\w+)\\(', 'gm'),
  ), (m) => m[1])
  const abi = json(new URL(import.meta.resolve(packageName + '/' + kind + '/abi')))
  for (const fn of abi)
    if (typeof api[kind][fn.name] !== 'function')
      throw Error('ABI export missing: ' + fn.name)
  if (symbols.length === 0) throw Error('No public reference symbols: ' + kind)
  const collected = await collectCoverage({
    api: api[kind], abi, symbols, provider, osVersion,
    unavailable: accelerateUnavailable(provider, osVersion),
    suite: kind === 'blas' ? testBlas : (api, abi, test, smoke, unavailable) =>
      testLapack(api, abi, test, smoke, unavailable, provider === 'cuda'),
  })
  const failed = collected.evidence.filter((e) => !e.passed)
  report.interfaces[kind] = collected
  // Include linked library identities in native reports, not the SDK inventory.
  if (!provider.endsWith('-wasm')) {
    const file = 'packages/' + provider + '/build/' + (provider === 'cuda' ? 'gpu' : kind) + '/bindings.node'
    collected.linkage = command(process.platform === 'darwin' ? 'otool' : 'ldd',
      process.platform === 'darwin' ? ['-L', file] : [file]).replaceAll(homedir(), '~')
  }
  console.log(provider, kind, Object.fromEntries(
    Object.entries(collected.states).map(([state, names]) => [state, names.length]),
  ), failed.length + ' failed tests')
  for (const e of failed) console.error(e.name + '\n' + e.error)
  failure ||= failed.length > 0
}
mkdirSync(dirname(output), { recursive: true })
writeFileSync(output, JSON.stringify(report, null, 2) + '\n')
if (failure) process.exitCode = 1
