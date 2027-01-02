import { spawnSync } from 'node:child_process'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { lapacke, optional } from '@nperf/lapack/bindgen'

interface Options {
  headers: string[]
  includeDirs?: string[]
  libraryDirs?: string[]
  link?: string[]
  sources?: string[]
  frameworks?: string[]
  defines?: string[]
}

// Headers declare routines that some builds leave out, for example without
// XBLAS. Link a small program to find the optional routines that exist. Any
// other missing routine still fails the build.
// Paths are relative to root, because the config can load from any directory.
export function available(root: string, options: Options) {
  const names = new Set(lapacke.symbols.filter((name) => optional.test(name)))
  const dir = mkdtempSync(join(tmpdir(), 'nperf-'))
  try {
    for (;;) {
      const source =
        options.headers.map((h) => '#include "' + h + '"\n').join('') +
        'void *volatile p[] = {' +
        [...names].map((name) => '(void *)' + name).join(',') +
        '};\nint main(void) { return !p[0]; }\n'
      const { status, stderr, error } = spawnSync(
        process.env.CC || 'clang',
        [
          '-x', 'c', '-', ...(options.sources ?? []), '-w', '-ferror-limit=0', '-I.',
          ...(options.defines ?? []).map((d) => '-D' + d),
          ...(options.frameworks ?? []).flatMap((f) => ['-framework', f]),
          ...(options.includeDirs ?? []).map((d) => '-I' + d),
          ...(options.libraryDirs ?? []).map((d) => '-L' + d),
          ...(options.link ?? []).map((l) => '-l' + l),
          '-lm', '-o', join(dir, 'probe'),
        ],
        { cwd: root, input: source, encoding: 'utf8', env: { ...process.env, LC_ALL: 'C' }, maxBuffer: 1 << 26 },
      )
      if (error) throw error
      if (!status) break
      const missing = Array.from(
        stderr.matchAll(
          /(?:undeclared identifier|undefined reference to|undefined symbol:?|^ *)[ ]*['"`]?_?(LAPACKE_\w+)/gm,
        ),
        (m) => m[1],
      ).filter((name) => names.delete(name))
      if (!missing.length)
        throw Error('Cannot link the LAPACK library\n' + stderr)
      if (!names.size) break
    }
  } finally {
    rmSync(dir, { recursive: true })
  }
  return {
    ...lapacke,
    preamble:
      (names.has('LAPACKE_slagge') ? '#define NP_LAGGE\n' : '') +
      lapacke.preamble,
    symbols: lapacke.symbols.filter((s) => !optional.test(s) || names.has(s)),
  }
}
