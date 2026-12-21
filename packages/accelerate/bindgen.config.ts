import { defineLibrary } from '@nperf/bindgen'
import { fftLibrary } from '@nperf/fft/bindgen'
import { cblas } from '@nperf/blas/bindgen'
import { lapacke } from '@nperf/lapack/bindgen'

if (process.platform !== 'darwin') throw Error('Accelerate requires macOS')
const options = {
  frameworks: ['Accelerate'],
  defines: ['ACCELERATE_NEW_LAPACK'],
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
  defineLibrary({ ...fftLibrary, ...options }),
]
