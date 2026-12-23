import { prepare, build } from './dist/index.js'
import { fftLibrary } from './fft/dist/index.js'

build(
  prepare({
    ...fftLibrary,
    backend: 'wasm',
    sources: ['fft.o'],
    link: ['c++', 'c++abi'],
  }),
  '/out',
)
