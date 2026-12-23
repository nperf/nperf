import { prepare, build } from './dist/index.js'
import { lapacke } from './lapack/index.js'

build(
  prepare({
    backend: 'wasm',
    headers: ['lapack-netlib/LAPACKE/include/lapacke.h'],
    plugins: [lapacke],
    libraryDirs: ['.'],
    link: ['openblas'],
  }),
  '/out',
)
