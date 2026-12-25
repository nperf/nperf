import { cpus } from 'node:os'
import { measure, product } from './measure.js'

const names = process.argv.slice(2)
if (!names.length)
  throw Error(
    'Specify providers, for example node benchmarks/gemm/native.js openblas armpl',
  )
const engines = {}
for (const name of names) {
  const { blas } = await import('@nperf/' + name)
  engines[name] = (a, b, n) => product(blas, a, b, n)
}
const runs = await measure(engines)
console.log(
  JSON.stringify(
    {
      cpu: cpus()[0].model,
      arch: process.arch,
      os: process.platform,
      node: process.version,
      runs,
    },
    null,
    2,
  ),
)
