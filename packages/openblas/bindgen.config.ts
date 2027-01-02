import { existsSync } from 'node:fs'
import { defineLibrary } from '@nperf/bindgen'
import { cblas } from '@nperf/blas/bindgen'
import { available } from '../../shared/lapack.ts'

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

const lapack = {
  ...options,
  headers: ['lapack.h'],
  link: process.platform === 'darwin' ? options.link : ['lapacke', 'openblas'],
}

export default [
  defineLibrary({
    ...options,
    name: 'blas',
    headers: ['blas.h'],
    plugins: [cblas],
  }),
  defineLibrary({ ...lapack, name: 'lapack', plugins: [available(import.meta.dirname, lapack)] }),
]
