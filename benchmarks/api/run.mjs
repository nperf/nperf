import { cpus } from 'node:os'
import { backend } from '@nperf/blas'
import { linear } from './linear.mjs'
import { vectors } from './math.mjs'
import * as math from '@nperf/math'
const rows = linear()
const vector = vectors()
console.log(
  JSON.stringify(
    {
      cpu: cpus()[0].model,
      runtime: 'Node ' + process.version,
      backend,
      math: math.backend,
      rows,
      vector,
    },
    null,
    2,
  ),
)
