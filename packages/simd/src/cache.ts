import { build, prepare } from '@nperf/bindgen'
import { createHash } from 'node:crypto'
import { homedir } from 'node:os'
import { join, resolve } from 'node:path'
import { createRequire } from 'node:module'
import {
  mkdirSync,
  mkdtempSync,
  lstatSync,
  renameSync,
  rmSync,
  writeFileSync,
  readFileSync,
} from 'node:fs'
import type { Loop } from './index.js'

const require = createRequire(import.meta.url)
export type Job = { header: string; spans: string[]; file: string }

let version: string | undefined
export function job(header: string, spans: string[]): Job {
  const dir = resolve(
    process.env.NPERF_CACHE || join(homedir(), '.cache', 'nperf', 'kernels'),
  )
  mkdirSync(dir, { recursive: true, mode: 0o700 })
  const stat = lstatSync(dir)
  if (
    !stat.isDirectory() ||
    stat.uid !== process.getuid?.() ||
    (stat.mode & 0o077) !== 0
  )
    throw Error('Expected private kernel cache directory: ' + dir)
  version ??= JSON.parse(
    readFileSync(
      new URL('../package.json', import.meta.resolve('@nperf/bindgen')),
      'utf8',
    ),
  ).version
  const hash = createHash('sha256')
    .update(
      JSON.stringify([
        version,
        process.platform,
        process.arch,
        process.versions.modules,
        process.env.CLANG,
        process.env.NODE_INCLUDE,
        header,
        spans,
      ]),
    )
    .digest('hex')
  return { header, spans, file: join(dir, hash + '.node') }
}

export function load(file: string): Loop | undefined {
  const stat = lstatSync(file, { throwIfNoEntry: false })
  if (!stat) return
  if (
    !stat.isFile() ||
    stat.uid !== process.getuid?.() ||
    (stat.mode & 0o022) !== 0
  )
    throw Error('Unsafe cached kernel')
  const { run } = require(file)
  return (out, ...args) => run(out.length, out, ...args)
}

export function buildJob({ file, header, spans }: Job) {
  const dir = mkdtempSync(file + '.tmp-')
  try {
    const source = join(dir, 'kernel.h')
    writeFileSync(source, header)
    const destination = join(dir, 'addon')
    build(
      prepare({ headers: [source], include: ['run'], spans, link: ['m'] }),
      destination,
    )
    // Publish only a complete binary, even with concurrent processes.
    renameSync(join(destination, 'bindings.node'), file)
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
}
