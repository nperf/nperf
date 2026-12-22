import { execFileSync } from 'node:child_process'
import { readFileSync, writeFileSync, mkdirSync, copyFileSync } from 'node:fs'
import { cblas } from '@nperf/blas/bindgen'

mkdirSync('build', { recursive: true })
const api = JSON.parse(
  readFileSync('../openblas/build/blas/abi.json', 'utf8'),
).map(({ location, ...fn }) => fn)
const names = api.map((x) => x.name)
if (names.join() !== cblas.symbols.join())
  throw Error('Rebuild native OpenBLAS metadata')
writeFileSync(
  'build/exports.json',
  JSON.stringify(['_malloc', '_free', ...names.map((n) => '_' + n)]),
)
execFileSync('docker', ['build', '--output', 'type=local,dest=build', '.'], {
  stdio: 'inherit',
})
writeFileSync('build/abi.json', JSON.stringify(api))
copyFileSync('../openblas/build/blas/index.d.ts', 'build/blas.d.ts')
const header = `import init from './openblas.mjs'
import {bind} from '../runtime.js'
const wasm=await init()
`
const wrappers = api.map(
  ({ name, args, comparisons }) =>
    'export const ' +
    name +
    '=bind(wasm,' +
    JSON.stringify({ name, args, comparisons }) +
    ')',
)
writeFileSync(
  'build/blas.js',
  header + wrappers.join('\n') + '\n' + cblas.emit(api).js,
)
