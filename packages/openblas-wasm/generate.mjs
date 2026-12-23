import { prepare, build } from './dist/index.js'
import { cblas } from './blas/index.js'

build(
  prepare({
    backend: 'wasm',
    headers: ['cblas.h'],
    plugins: [cblas],
    libraryDirs: ['.'],
    link: ['openblas'],
  }),
  '/out',
)
