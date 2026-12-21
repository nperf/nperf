#!/usr/bin/env node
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

import { providers, type Backend } from '../shared/backend.ts'
const pkg = JSON.parse(readFileSync('package.json', 'utf8'))
const { name, version, type } = pkg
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
  for (const path of Object.values(metadata)) {
    const abi = JSON.parse(readFileSync(path, 'utf8'))
    writeFileSync(
      join(dir, path),
      JSON.stringify(
        abi.map(({ location, ...fn }: Record<string, unknown>) => fn),
      ),
    )
  }
  if (entry) writeFileSync(join(dir, 'index.js'), entry)
  writeFileSync(
    join(dir, 'package.json'),
    JSON.stringify({ type, version, ...manifest }, null, 2),
  )
  execFileSync(
    'npm',
    ['pack', '--silent', '--ignore-scripts', '--pack-destination', output],
    { cwd: dir, stdio: 'inherit' },
  )
}
try {
  if (pkg.files) {
    pack(
      {
        name,
        exports: pkg.exports,
        peerDependencies: pkg.peerDependencies,
        peerDependenciesMeta: pkg.peerDependenciesMeta,
        dependencies: pkg.dependencies,
      },
      [...pkg.files, 'README.md'],
    )
  } else {
    const { platform, arch } = process
    const platformPackage = name + '-' + platform + '-' + arch
    const capabilities = providers[name.split('/')[1] as Backend]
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
    const metadata = Object.fromEntries(
      Object.entries(pkg.exports as Record<string, string>).filter(([key]) =>
        key.endsWith('/abi'),
      ),
    )
    pack(
      {
        name,
        exports: { '.': pkg.exports['.'], ...metadata },
        optionalDependencies: { [platformPackage]: version },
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
