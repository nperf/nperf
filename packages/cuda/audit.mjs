// Look for exact routine matches, including generic 64-bit entry points.
// An unfamiliar match needs review for precision and argument compatibility.
import { readFileSync } from 'node:fs'
import { declarations, metadata } from './generate.mjs'
import { lapacke } from '@nperf/lapack/bindgen'

const root = process.env.CUDA_HOME ?? process.env.CUDA_PATH ?? '/usr/local/cuda'
const sdk = declarations(readFileSync(root + '/include/cusolverDn.h', 'utf8'))
const typed = new Set([...sdk].map((fn) => fn.toLowerCase()))
const missing = []
let enabled = 0
for (const name of lapacke.symbols) {
  const adapter = metadata['nv_' + name]
  if (adapter?.requires.every((fn) => sdk.has(fn))) {
    enabled++
    continue
  }
  const short = name.slice('LAPACKE_'.length)
  if (typed.has(short) || sdk.has('X' + short.slice(1))) missing.push(name)
}
console.log(enabled + ' LAPACKE bindings enabled for ' + root)
if (missing.length)
  throw Error('Review cuSOLVER matches for ' + missing.join(', '))
