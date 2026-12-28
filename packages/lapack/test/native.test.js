import * as api from '@nperf/lapack'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { testLapack } from '@nperf/lapack/testing'
import { lapacke } from '@nperf/lapack/bindgen'

test('binding rules and public declarations cover every operation', () => {
  const types = readFileSync(new URL('../api.d.ts', import.meta.url), 'utf8')
  const symbols = [
    ...types.matchAll(/^export declare function (LAPACKE_\w+)\(/gm),
  ].map((m) => m[1])
  assert.deepEqual(symbols, lapacke.symbols)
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
    : JSON.parse(readFileSync(new URL(import.meta.resolve(id + '/lapack/abi'))))
test('direct provider and selected functions are identical', () => {
  assert.equal(
    api.backend,
    process.env.NPERF_LAPACK ?? process.env.NPERF_BACKEND ?? api.backend,
  )
  if (abi)
    assert.deepEqual(
      Object.keys(api)
        .filter((n) => n.startsWith('LAPACKE_'))
        .sort(),
      Object.keys(provider.lapack).sort(),
    )
  for (const [name, fn] of Object.entries(provider.lapack))
    if (name.startsWith('LAPACKE_')) assert.equal(api[name], fn, name)
})
testLapack(api, abi)

if (!abi)
  test('unsupported operations fail explicitly', () => {
    assert.throws(() => api.LAPACKE_dgesdd(), /cuda does not implement/)
  })
