import { defineLibrary } from '@nperf/bindgen'
import { cblas } from '@nperf/blas/bindgen'
import { blis, triplet } from '../../shared/native.ts'
import { existsSync } from 'node:fs'

const prefix = blis ?? '/usr'
const include = prefix + '/include'
const headers = [
  'blis',
  ...['openmp', 'pthread', 'serial'].map((s) => triplet + '/blis-' + s),
]
  .map((dir) => include + '/' + dir)
  .find((dir) => existsSync(dir + '/cblas.h'))
export default defineLibrary({
  name: 'blas',
  headers: ['blas.h'],
  plugins: [cblas],
  includeDirs: [headers ?? include],
  libraryDirs: [prefix + '/lib'],
  link: ['blis'],
})
