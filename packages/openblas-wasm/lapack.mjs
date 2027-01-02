import { prepare, build } from './dist/index.js'
import { lapacke, extraPrecise } from './lapack/index.js'

build(
  prepare({
    backend: 'wasm',
    headers: ['lapack-netlib/LAPACKE/include/lapacke.h'],
    // OpenBLAS needs XBLAS for these.
    plugins: [
      {
        ...lapacke,
        symbols: lapacke.symbols.filter((s) => !extraPrecise.test(s)),
      },
    ],
    libraryDirs: ['.'],
    link: ['openblas'],
  }),
  '/out',
)
