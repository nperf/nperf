import { existsSync } from 'node:fs'
import { defineLibrary } from '@nperf/bindgen'
import { cblas } from '@nperf/blas/bindgen'
import { lapacke } from '@nperf/lapack/bindgen'

const prefix =
  process.env.OPENBLAS_PREFIX ??
  [
    '/opt/homebrew/opt/openblas',
    '/usr/local/opt/openblas',
    '/usr/local',
    '/usr',
  ].find((d) => existsSync(d + '/include/cblas.h')) ??
  '/usr'
const options = {
  includeDirs: [prefix + '/include'],
  libraryDirs: [prefix + '/lib'],
  link: ['openblas'],
}

export default [
  defineLibrary({
    ...options,
    name: 'blas',
    headers: ['blas.h'],
    plugins: [cblas],
  }),
  defineLibrary({
    ...options,
    name: 'lapack',
    headers: ['lapack.h'],
    plugins: [lapacke],
    link:
      process.platform === 'darwin' ? options.link : ['lapacke', 'openblas'],
  }),
]
