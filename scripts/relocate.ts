import { execFileSync } from 'node:child_process'
import { basename, join } from 'node:path'
import { writeFileSync } from 'node:fs'

function output(command: string, ...args: string[]) {
  return execFileSync(command, args, { encoding: 'utf8' })
}

// Only modify copies in the staging directory. Never redistribute vendor libraries.
export function relocate(dir: string, files: string[], provider: string) {
  const links = new Set<string>()
  for (const file of files.filter((f) => f.endsWith('.node'))) {
    const binary = join(dir, file)
    if (process.platform === 'linux') {
      const dynamic = output('readelf', '-d', binary)
      for (const line of dynamic.split('\n')) {
        if (/\((RPATH|RUNPATH|NEEDED)\)/.test(line) && /[\[:]\//.test(line))
          throw Error('Absolute ELF dependency in ' + file + ': ' + line)
      }
      continue
    }
    const deps = (path: string) =>
      output('otool', '-L', path)
        .split('\n')
        .slice(1)
        .map((line) => line.trim().split(' (compatibility')[0])
        .filter(Boolean)
        .filter(
          (id) =>
            !id.startsWith('/System/Library/') && !id.startsWith('/usr/lib/'),
        )
    const changes: string[] = []
    for (const id of deps(binary)) {
      const lib = basename(id)
      if (!/^lib[\w.+-]+\.dylib$/.test(lib))
        throw Error('Unexpected library ' + id)
      links.add(lib)
      changes.push('-change', id, '@rpath/' + lib)
    }
    if (changes.length) {
      output(
        'install_name_tool',
        ...changes,
        '-add_rpath',
        '@loader_path/../lib',
        binary,
      )
      output('codesign', '--force', '--sign', '-', binary)
      output('codesign', '--verify', binary)
    }
    if (
      deps(binary).some((id) => !id.startsWith('@rpath/')) ||
      /LC_RPATH\s+cmdsize \d+\s+path \//.test(output('otool', '-l', binary))
    )
      throw Error('Nonportable Mach-O paths in ' + file)
  }
  if (!links.size) return {}
  writeFileSync(
    join(dir, 'libraries.json'),
    JSON.stringify({ provider, libraries: [...links] }),
  )
  return { scripts: { postinstall: 'node link.mjs' } }
}
