// Publish one complete release from CI. Every expected archive must be present before the first upload.
// Usage: node scripts/publish.ts vX.Y.Z [--dry-run] directory...
import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { targets } from './targets.ts'

const [tag, ...rest] = process.argv.slice(2)
const dry = rest.includes('--dry-run')
const dirs = rest.filter((arg) => arg !== '--dry-run')
if (!/^v\d+\.\d+\.\d+$/.test(tag ?? '') || !dirs.length)
  throw Error(
    'Usage: node scripts/publish.ts vX.Y.Z [--dry-run] directory...',
  )
const version = tag.slice(1)
const url = 'git+https://github.com/nperf/nperf.git'

// Dependencies come first, so an interrupted release never exposes a package without its parts.
// CUDA archives are verified separately on the manual GPU runner.
const releaseTargets = Object.keys(targets).filter((name) => name !== 'cuda')
const names = [
  ...releaseTargets.flatMap((name) =>
    targets[name as keyof typeof targets].map((platform) => name + '-' + platform),
  ),
  'highway-wasm',
  ...releaseTargets,
  'blas',
  'lapack',
  'fft',
  'math',
]
const archives = names.map((name) => {
  const file = 'nperf-' + name + '-' + version + '.tgz'
  const dir = dirs.find((d) => existsSync(join(d, file)))
  if (!dir) throw Error('Missing archive ' + file)
  const path = resolve(dir, file)
  const manifest = JSON.parse(
    execFileSync('tar', ['-xOf', path, 'package/package.json'], {
      encoding: 'utf8',
    }),
  )
  if (
    manifest.name !== '@nperf/' + name ||
    manifest.version !== version ||
    manifest.repository?.url !== url ||
    manifest.private
  )
    throw Error('Unexpected manifest in ' + file)
  return { id: manifest.name + '@' + version, name: manifest.name, path }
})

async function published(name: string) {
  const response = await fetch(
    'https://registry.npmjs.org/' + name.replace('/', '%2f'),
    { headers: { 'cache-control': 'no-cache' } },
  )
  if (response.status === 404) return false
  if (!response.ok) throw Error('npm returned ' + response.status + ' for ' + name)
  const { versions } = (await response.json()) as {
    versions: Record<string, unknown>
  }
  return version in versions
}
const done = await Promise.all(archives.map(({ name }) => published(name)))
for (const [i, { id, path }] of archives.entries()) {
  // Re-running a failed job continues where it stopped.
  if (done[i]) {
    console.log('Already published', id)
    continue
  }
  console.log(dry ? 'Would publish' : 'Publishing', id)
  execFileSync(
    'npm',
    [
      'publish',
      path,
      '--access',
      'public',
      '--ignore-scripts',
      ...(dry ? ['--dry-run', '--silent'] : []),
    ],
    { stdio: 'inherit' },
  )
}
console.log(archives.length + ' packages checked for ' + tag)
