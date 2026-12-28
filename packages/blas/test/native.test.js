import * as api from '@nperf/blas'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { testBlas } from '@nperf/blas/testing'
import { cblas } from '@nperf/blas/bindgen'

test('binding rules and public declarations cover every operation', () => {
  const types = readFileSync(new URL('../api.d.ts', import.meta.url), 'utf8')
  const symbols = [
    ...types.matchAll(/^export declare function (cblas_\w+)\(/gm),
  ].map((m) => m[1])
  assert.deepEqual(symbols, [...cblas.symbols, 'cblas_scabs1', 'cblas_dcabs1'])
  assert.deepEqual(
    Object.keys(api).sort(),
    [
      ...new Set(
        [...types.matchAll(/^export declare (?:function|const) (\w+)/gm)].map(
          (m) => m[1],
        ),
      ),
    ].sort(),
  )
})

const id = '@nperf/' + api.backend
const provider = await import(id)
const abi =
  api.backend === 'cuda'
    ? null
    : JSON.parse(readFileSync(new URL(import.meta.resolve(id + '/blas/abi'))))
test('direct provider and selected functions are identical', () => {
  assert.equal(
    api.backend,
    process.env.NPERF_BLAS ?? process.env.NPERF_BACKEND ?? api.backend,
  )
  if (abi) assert.equal(abi.length, cblas.symbols.length)
  if (abi)
    assert.deepEqual(
      Object.keys(api)
        .filter((n) => n.startsWith('cblas_'))
        .sort(),
      Object.keys(provider.blas).sort(),
    )
  for (const [name, fn] of Object.entries(provider.blas))
    if (name.startsWith('cblas_')) assert.equal(api[name], fn, name)
})
testBlas(api, abi)

if (!abi)
  test('unsupported operations fail explicitly', () => {
    assert.throws(() => api.cblas_dtrsm(), /does not implement/)
  })
