#!/usr/bin/env node
import { modules } from '../shared/vector.ts'
// Dev-only. Stage publishable archives without changing source manifests.
import {
  cpSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  writeFileSync,
} from 'node:fs'
import { execFileSync } from 'node:child_process'
import { resolve, join } from 'node:path'
import { tmpdir } from 'node:os'
import { rmSync } from 'node:fs'

import { documentBindings } from './reference.ts'
import { binaries } from './targets.ts'
import { relocate } from './relocate.ts'
import { providers, type Backend } from '../shared/backend.ts'
const pkg = JSON.parse(readFileSync('package.json', 'utf8'))
const { name, version, type } = pkg
// Public CPU plugins remain compatible with the released bindgen API.
// Keep the workspace's development Git pin out of published peer ranges.
const bindgen = '^0.1.3'
const native = pkg.files ? [] : binaries(name)
const host = name + '-' + process.platform + '-' + process.arch
if (!pkg.files && !native.includes(host))
  throw Error('Unsupported release target: ' + host)
const optionalDependencies = Object.fromEntries(
  native.map((binary) => [binary, version]),
)
const output = resolve('../../release')
mkdirSync(output, { recursive: true })
const temp = mkdtempSync(join(tmpdir(), 'nperf-pack-'))
function pack(
  manifest: { name: string; [key: string]: unknown },
  files: string[],
  entry?: string,
  metadata: Record<string, string> = {},
) {
  const dir = join(temp, manifest.name.split('/')[1])
  mkdirSync(dir)
  for (const file of files) cpSync(file, join(dir, file), { recursive: true })
  for (const file of files.filter((f) => f.endsWith('/index.d.ts'))) {
    const path = join(dir, file)
    writeFileSync(path, documentBindings(readFileSync(path, 'utf8')))
  }
  for (const path of Object.values(metadata)) {
    const abi = JSON.parse(readFileSync(path, 'utf8'))
    writeFileSync(
      join(dir, path),
      JSON.stringify(
        abi.map(({ location, ...fn }: Record<string, unknown>) => fn),
      ),
    )
  }
  const runtime = relocate(dir, files, name.split('/')[1])
  if (runtime.scripts)
    cpSync(resolve('../../scripts/link.mjs'), join(dir, 'link.mjs'))
  if (entry) writeFileSync(join(dir, 'index.js'), entry)
  writeFileSync(
    join(dir, 'package.json'),
    JSON.stringify(
      {
        type,
        version,
        // npm provenance requires the repository that runs the release.
        repository: {
          type: 'git',
          url: 'git+https://github.com/nperf/nperf.git',
          directory: 'packages/' + name.split('/')[1],
        },
        publishConfig: { access: 'public' },
        ...manifest,
        ...runtime,
        ...(manifest.os && process.platform === 'linux'
          ? { libc: ['glibc'] }
          : {}),
      },
      null,
      2,
    ),
  )
  execFileSync(
    'npm',
    ['pack', '--silent', '--ignore-scripts', '--pack-destination', output],
    { cwd: dir, stdio: 'inherit' },
  )
}
const metadata = Object.fromEntries(
  Object.entries(pkg.exports as Record<string, string>).filter(([key]) =>
    key.endsWith('/abi'),
  ),
)
try {
  if (name === '@nperf/math') {
    const { exports, dependencies, peerDependencies, peerDependenciesMeta } =
      pkg
    pack(
      { name, exports, dependencies, peerDependencies, peerDependenciesMeta },
      [...pkg.files, 'README.md'],
    )
  } else if (name.endsWith('-wasm')) {
    pack(
      { name, exports: pkg.exports },
      [...pkg.files, 'README.md'],
      undefined,
      metadata,
    )
  } else if (pkg.files) {
    pack(
      {
        name,
        exports: pkg.exports,
        peerDependencies: {
          ...pkg.peerDependencies,
          '@nperf/bindgen': bindgen,
        },
        peerDependenciesMeta: {
          ...pkg.peerDependenciesMeta,
          '@nperf/bindgen': { optional: true },
        },
        dependencies: pkg.dependencies,
      },
      [...pkg.files, 'README.md'],
    )
  } else if (name === '@nperf/cuda') {
    const { platform, arch } = process
    const binary = name + '-' + platform + '-' + arch
    pack(
      { name: binary, os: [platform], cpu: [arch], exports: './dist/index.js' },
      ['dist/index.js', 'build/gpu/bindings.node', 'build/gpu/index.js'],
    )
    pack(
      {
        name,
        exports: { '.': { types: './dist/index.d.ts', default: './index.js' }, ...metadata },
        optionalDependencies,
      },
      ['README.md', 'COVERAGE.md', 'dist/index.d.ts', 'build/gpu/index.d.ts'],
      "export * from '" + binary + "'\n",
      metadata,
    )
  } else {
    const { platform, arch } = process
    const platformPackage = name + '-' + platform + '-' + arch
    const backend = name.split('/')[1] as Backend
    const capabilities = [...providers[backend], ...(modules[backend] ?? [])]
    const files = capabilities.map((kind) => 'build/' + kind)
    pack(
      {
        name: platformPackage,
        os: [platform],
        cpu: [arch],
        exports: './index.js',
      },
      [
        'index.js',
        ...files.flatMap((dir) => [dir + '/bindings.node', dir + '/index.js']),
      ],
    )
    pack(
      {
        name,
        exports: { '.': pkg.exports['.'], ...metadata },
        optionalDependencies,
      },
      ['README.md', 'index.d.ts', ...files.map((dir) => dir + '/index.d.ts')],
      'export const { ' +
        capabilities.join(', ') +
        " } = await import('" +
        name +
        "-' + process.platform + '-' + process.arch)\n",
      metadata,
    )
  }
} finally {
  rmSync(temp, { recursive: true, force: true })
}
