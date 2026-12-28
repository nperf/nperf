import { vector } from '../../shared/vector.ts'
import { defineLibrary } from '@nperf/bindgen'
import { fftLibrary } from '@nperf/fft/bindgen'
import { cblas } from '@nperf/blas/bindgen'
import { available } from '../../shared/lapack.ts'

if (process.platform !== 'darwin') throw Error('Accelerate requires macOS')
const options = {
  frameworks: ['Accelerate'],
  defines: ['ACCELERATE_NEW_LAPACK'],
}

const lapack = { ...options, headers: ['lapack.h'], sources: ['lapack.c'] }

export default [
  defineLibrary({
    ...options,
    name: 'blas',
    headers: ['blas.h'],
    plugins: [cblas],
  }),
  defineLibrary({ ...lapack, name: 'lapack', plugins: [available(import.meta.dirname, lapack)] }),
  defineLibrary({ ...fftLibrary, ...options }),
  defineLibrary({
    ...options,
    name: 'vforce',
    headers: ['vforce.h'],
    plugins: [vector('vforce')],
  }),
  defineLibrary({
    ...options,
    name: 'vdsp',
    headers: ['vdsp.h'],
    plugins: [vector('vdsp')],
  }),
]
