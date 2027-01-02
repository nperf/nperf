import { vector } from '../../shared/vector.ts'
import { defineLibrary } from '@nperf/bindgen'
import { fftLibrary } from '@nperf/fft/bindgen'
import { cblas } from '@nperf/blas/bindgen'
import { lapacke, optional } from '@nperf/lapack/bindgen'

if (process.platform !== 'darwin') throw Error('Accelerate requires macOS')
const options = {
  frameworks: ['Accelerate'],
  defines: ['ACCELERATE_NEW_LAPACK'],
}

// lapack.h declares exactly the adapters in lapack.c, so the header shows which
// optional routines exist.
const lapack = {
  ...lapacke,
  symbols: lapacke.symbols.filter((name) => !optional.test(name)),
  optionalSymbols: lapacke.symbols.filter((name) => optional.test(name)),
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
    sources: ['lapack.c'],
    plugins: [lapack],
  }),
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
