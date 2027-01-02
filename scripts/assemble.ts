// Merge only archives that passed the installed-consumer tests, never a release/*.tgz glob.
import { createHash } from 'node:crypto'
import { execFileSync } from 'node:child_process'
import { copyFileSync, existsSync, mkdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { deepStrictEqual as equal } from 'node:assert'
import { targets } from './targets.ts'
import type { Backend } from '../shared/backend.ts'

const inputs = process.argv.slice(2)
const extra = (['cuda', 'aocl', 'armpl'] as const).find(
  (n) => inputs[0] === '--' + n,
)
if (extra) inputs.shift()
const selected: Backend[] = extra
  ? [extra]
  : (Object.keys(targets) as Backend[]).filter(
      (n) => !n.endsWith('-wasm') && !['cuda', 'aocl', 'armpl'].includes(n),
    )
const platforms = new Set(selected.flatMap((n) => targets[n]))
const files = new Map<string, { path: string; hash: string }>()
const byPlatform = new Map<string, string[]>()
for (const dir of inputs) {
  const matches = Array.from(platforms).filter((p) =>
    existsSync(join(dir, 'verified-' + p + '.json')),
  )
  const platform = matches[0]
  if (matches.length !== 1 || byPlatform.has(platform))
    throw Error('Expected one distinct verified build per directory: ' + dir)
  const record = JSON.parse(
    readFileSync(join(dir, 'verified-' + platform + '.json'), 'utf8'),
  )
  byPlatform.set(platform, Object.keys(record))
  for (const [file, expected] of Object.entries(record)) {
    if (!/^nperf-[a-z0-9.-]+\.tgz$/.test(file))
      throw Error('Invalid archive name')
    const path = join(dir, file)
    const hash = createHash('sha256').update(readFileSync(path)).digest('hex')
    if (hash !== expected)
      throw Error('Archive changed after verification: ' + path)
    if (files.has(file) && files.get(file)!.hash !== hash)
      throw Error('Different copies of ' + file)
    files.set(file, { path, hash })
  }
}
function archive(name: string, version: string, required: string[]) {
  const file = 'nperf-' + name + '-' + version + '.tgz'
  for (const platform of required) {
    if (!byPlatform.get(platform)?.includes(file))
      throw Error('Missing verified ' + platform + ' archive: ' + file)
  }
  const path = files.get(file)!.path
  const manifest = JSON.parse(
    execFileSync('tar', ['-xOf', path, 'package/package.json'], {
      encoding: 'utf8',
    }),
  )
  equal(manifest.name, '@nperf/' + name)
  equal(manifest.version, version)
  equal(manifest.publishConfig?.access, 'public')
  if (manifest.private) throw Error('Private archive ' + file)
  output.set(file, path)
  return manifest
}
const output = new Map<string, string>()
const version = (name: string) =>
  JSON.parse(readFileSync('packages/' + name + '/package.json', 'utf8')).version
for (const name of selected) {
  const v = version(name)
  const deps: Record<string, string> = {}
  for (const platform of targets[name]) {
    const [os, cpu] = platform.split('-')
    const pkg = archive(name + '-' + platform, v, [platform])
    equal(pkg.os, [os])
    equal(pkg.cpu, [cpu])
    if (os === 'linux') equal(pkg.libc, ['glibc'])
    deps[pkg.name] = v
  }
  equal(archive(name, v, targets[name]).optionalDependencies, deps)
}
if (!extra)
  for (const api of ['blas', 'lapack', 'fft', 'math', 'highway-wasm'])
    archive(api, version(api), [...platforms])
const dir = 'release/' + (extra ?? 'cpu')
mkdirSync('release', { recursive: true })
mkdirSync(dir)
for (const [file, path] of output) copyFileSync(path, join(dir, file))
console.log(output.size + ' verified archives in ' + dir)
