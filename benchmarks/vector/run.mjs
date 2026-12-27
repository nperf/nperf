import { cpus } from 'node:os'
import { suite } from './suite.mjs'
import { modules, vectors } from '../../shared/vector.ts'
const providers = process.argv.slice(2)
if (!providers.length) throw Error('Pass accelerate or mkl aocl')
const bindings = {}
for (const provider of providers) {
  const pkg = await import('@nperf/' + provider)
  for (const group of modules[provider]) bindings[group] = pkg[group]
}
const rows = suite(({ op, bits, n, x, y, z }) => {
  const cases = {}
  for (const v of vectors.filter(
    (v) => v.op === op && v.bits === bits && bindings[v.group],
  )) {
    const fn = bindings[v.group][v.name]
    const count = Int32Array.of(n),
      len = BigInt(n)
    const label = {
      vforce: 'vForce',
      vdsp: 'vDSP',
      vml: 'VML',
      libm: 'AOCL-LibM',
    }[v.group]
    cases[label] =
      v.group === 'vforce'
        ? () => fn(z, x, count)
        : v.group === 'vdsp'
          ? () => fn(x, 1n, y, 1n, z, 1n, len)
          : op === 'add'
            ? () => fn(n, x, y, z)
            : () => fn(n, x, z)
  }
  return cases
})
console.log(
  JSON.stringify(
    { cpu: cpus()[0].model, runtime: 'Node ' + process.version, rows },
    null,
    2,
  ),
)
