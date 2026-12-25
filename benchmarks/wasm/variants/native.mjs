import { cpus } from 'node:os'
import { measure, product } from '../../gemm/measure.js'
import { more } from './more.js'
import { blas, lapack } from '@nperf/accelerate'
const runs = await measure({ accelerate: (a, b, k) => product(blas, a, b, k) })
console.log(
  JSON.stringify(
    {
      variant: 'accelerate',
      cpu: cpus()[0].model,
      node: process.version,
      runs,
      extra: more(blas, lapack, product),
    },
    null,
    2,
  ),
)
