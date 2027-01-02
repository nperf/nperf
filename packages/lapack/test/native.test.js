import * as api from '@nperf/lapack'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { accelerateUnavailable } from '../../../scripts/accelerate-policy.mjs'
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
    Object.keys(provider.lapack).filter((n) => n.startsWith('LAPACKE_')).sort(),
  )
  for (const [name, fn] of Object.entries(provider.lapack))
    if (name.startsWith('LAPACKE_')) assert.equal(api[name], fn, name)
})
test('routines that the provider lacks fail explicitly', () => {
  for (const name of missing) {
    if (api.backend !== 'cuda') assert.match(name, optional)
    assert.throws(() => api[name](), {
      message: api.backend + ' does not implement lapack.' + name,
    })
  }
})
const unavailable = accelerateUnavailable(
  api.backend,
  api.backend === 'accelerate'
    ? execFileSync('sw_vers', ['-productVersion'], { encoding: 'utf8' }).trim()
    : '',
)
testLapack(provider.lapack, abi, test, test, unavailable, api.backend === 'cuda')

if (api.backend === 'accelerate')
  test('zlassq real adapter preserves mixed-scale accumulated norms and handles a large stride', () => {
    for (const stride of [1, 2, 2147483647]) {
      const n = stride === 2147483647 ? 1 : 3
      const x = new Float64Array(2 * ((n - 1) * stride + 1)).fill(NaN)
      const components = [1e300, -1e-300, -3e299, 2e299, 1e-100, 4e299].slice(0, 2 * n)
      for (let i = 0; i < n; i++)
        x.set(components.slice(2*i, 2*i+2), 2*i*stride)
      const scale = Float64Array.of(1e299), sumsq = Float64Array.of(3)
      const initial = scale[0] * Math.sqrt(sumsq[0])
      assert.equal(provider.lapack.LAPACKE_zlassq(n, x, stride, scale, sumsq), 0)
      const expected = Math.hypot(initial, ...components)
      assert.ok(Math.abs((scale[0] / expected) * Math.sqrt(sumsq[0]) - 1) < 1e-10)
    }
  })
