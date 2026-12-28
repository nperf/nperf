import * as api from '@nperf/lapack'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { testLapack } from '@nperf/lapack/testing'
import { lapacke, optional } from '@nperf/lapack/bindgen'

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
const abi = JSON.parse(
  readFileSync(new URL(import.meta.resolve(id + '/lapack/abi'))),
)
const missing = lapacke.symbols.filter((n) => !(n in provider.lapack))
test('direct provider and selected functions are identical', () => {
  assert.equal(
    api.backend,
    process.env.NPERF_LAPACK ?? process.env.NPERF_BACKEND ?? api.backend,
  )
  assert.deepEqual(
    Object.keys(api)
      .filter((n) => n.startsWith('LAPACKE_') && !missing.includes(n))
      .sort(),
    Object.keys(provider.lapack).sort(),
  )
  for (const [name, fn] of Object.entries(provider.lapack))
    assert.equal(api[name], fn, name)
})
test('routines that the provider lacks fail explicitly', () => {
  for (const name of missing) {
    assert.match(name, optional)
    assert.throws(() => api[name](), {
      message: api.backend + ' does not implement lapack.' + name,
    })
  }
})
testLapack(provider.lapack, abi)
