import { vector } from '../../shared/vector.ts'
import { existsSync } from 'node:fs'
import { defineLibrary } from '@nperf/bindgen'
import { cblas } from '@nperf/blas/bindgen'
import { lapacke } from '@nperf/lapack/bindgen'
import { fftLibrary } from '@nperf/fft/bindgen'
import { mkl } from '../../shared/native.ts'

if (!mkl) throw Error('Set MKLROOT to your oneMKL installation')
// mkl_rt exposes FFTW wrappers globally and can hijack lazy symbol resolution.
const libraryDirs = [mkl + '/lib', mkl + '/lib/intel64'].filter((d) =>
  existsSync(d),
)
const link = ['intel_lp64', 'sequential', 'core'].map((component) => {
  const base = 'libmkl_' + component + '.so'
  const file = [base, base + '.3', base + '.2'].find((f) =>
    libraryDirs.some((dir) => existsSync(dir + '/' + f)),
  )
  if (!file) throw Error('Missing ' + base + ' under ' + mkl)
  return ':' + file
})
const options = {
  includeDirs: [mkl + '/include'],
  libraryDirs,
  link,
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
  }),
  defineLibrary({ ...options, ...fftLibrary }),
  defineLibrary({
    ...options,
    name: 'vml',
    headers: ['vml.h'],
    plugins: [vector('vml')],
  }),
]
