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
  for (const name of symbols) {
    const alias = name.slice('LAPACKE_'.length)
    assert.ok(
      types.includes('const ' + alias + ': typeof ' + name + ';'),
      alias,
    )
  }
})

const id = '@nperf/' + api.backend
const provider = await import(id)
const abi = JSON.parse(
  readFileSync(new URL(import.meta.resolve(id + '/lapack/abi'))),
)
test('direct provider and selected functions are identical', () => {
  assert.equal(
    api.backend,
    process.env.NPERF_LAPACK ?? process.env.NPERF_BACKEND ?? api.backend,
  )
  assert.deepEqual(
    Object.keys(api)
      .filter((n) => n !== 'backend')
      .sort(),
    Object.keys(provider.lapack).sort(),
  )
  for (const [name, fn] of Object.entries(provider.lapack))
    assert.equal(api[name], fn, name)
  for (const fn of abi)
    assert.equal(api[fn.name.slice('LAPACKE_'.length)], api[fn.name])
})
testLapack(api, abi)
