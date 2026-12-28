import { defineLibrary } from '@nperf/bindgen'
import { cblas } from '@nperf/blas/bindgen'
import { available } from '../../shared/lapack.ts'
import { netlib, triplet } from '../../shared/native.ts'
import { existsSync } from 'node:fs'

if (!netlib)
  throw Error(
    'Set NETLIB_PREFIX to a reference LAPACK installation with CBLAS and LAPACKE',
  )
const lib = netlib + '/lib'
const options = {
  includeDirs: [netlib + '/include'],
  libraryDirs: [
    lib + '/' + triplet + '/blas',
    lib + '/' + triplet + '/lapack',
    lib,
  ].filter((dir) => existsSync(dir)),
}
const lapack = {
  ...options,
  headers: ['lapack.h'],
  link: ['lapacke', 'lapack', 'blas'],
}
export default [
  defineLibrary({
    ...options,
    name: 'blas',
    headers: ['blas.h'],
    plugins: [cblas],
    link:
      existsSync(lib + '/libcblas.dylib') || existsSync(lib + '/libcblas.so')
        ? ['cblas', 'blas']
        : ['blas'],
  }),
  defineLibrary({ ...lapack, name: 'lapack', plugins: [available(import.meta.dirname, lapack)] }),
]
