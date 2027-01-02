import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { defineLibrary } from '@nperf/bindgen'
import { cblas } from '@nperf/blas/bindgen'
import { available } from './lapack.ts'

// Use the standard LP64 C declarations. Link directly to the vendor DSOs.
export function vendor(name: 'aocl' | 'armpl') {
  const amd = name === 'aocl'
  const arch = amd ? 'x64' : 'arm64'
  if (process.platform !== 'linux' || process.arch !== arch)
    throw Error(name + ' requires linux-' + arch)
  const env = amd ? 'AOCL_ROOT' : 'ARMPL_DIR'
  const root = process.env[env]
  if (!root) throw Error('Set ' + env + ' to the vendor installation prefix')
  const dir = root + (amd ? '/lib_LP64' : '/lib')
  return (['blas', 'lapack'] as const).map((kind) => {
    const blas = kind === 'blas'
    const lib = amd ? (blas ? 'blis' : 'flame') : 'armpl_lp64'
    if (!existsSync(dir + '/lib' + lib + '.so'))
      throw Error('Missing ' + lib + ' in ' + dir)
    const library = {
      headers: [kind + '.h'],
      libraryDirs: [dir],
      link: [lib],
    }
    return defineLibrary({
      ...library,
      name: kind,
      plugins: [blas ? cblas : available(join(import.meta.dirname, '../packages', name), library)],
    })
  })
}
