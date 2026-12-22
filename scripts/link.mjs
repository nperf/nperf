// Runs in the installed macOS platform package. Only create package-local
// links to the consumer's matching ABI. Do not copy or modify system libraries.
import {
  existsSync,
  mkdirSync,
  readFileSync,
  symlinkSync,
  lstatSync,
  unlinkSync,
} from 'node:fs'
import { homedir } from 'node:os'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('.', import.meta.url))
const { provider, libraries } = JSON.parse(
  readFileSync(join(root, 'libraries.json'), 'utf8'),
)
const env = provider.toUpperCase() + '_PREFIX'
const formula = provider === 'netlib' ? 'lapack' : provider
const prefixes = process.env[env]
  ? [process.env[env]]
  : [
      ...(provider === 'netlib'
        ? [join(homedir(), '.local/opt/nperf-netlib')]
        : []),
      ...['/opt/homebrew', '/usr/local'].map((p) => join(p, 'opt', formula)),
      '/usr/local',
    ]
const prefix = prefixes.find((p) =>
  libraries.every((lib) => existsSync(join(p, 'lib', lib))),
)
if (!prefix) {
  console.warn(
    'nperf: missing ' +
      libraries.join(', ') +
      '. Set ' +
      env +
      ' and run npm rebuild @nperf/' +
      provider +
      '-darwin-' +
      process.arch,
  )
} else {
  const dir = join(root, 'build/lib')
  mkdirSync(dir, { recursive: true })
  for (const lib of libraries) {
    const dest = join(dir, lib)
    if (lstatSync(dest, { throwIfNoEntry: false })?.isSymbolicLink())
      unlinkSync(dest)
    symlinkSync(resolve(prefix, 'lib', lib), dest)
  }
}
