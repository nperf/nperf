import test from 'node:test'
import assert from 'node:assert/strict'
import { accelerateUnavailable, guardedAccelerate, unavailableStatus } from '../scripts/accelerate-policy.mjs'
import { collectCoverage } from '../scripts/coverage-evidence.mjs'
import { snapshot } from '../scripts/coverage-snapshot.mjs'
import { providerStatus } from '../website/coverage-view.mjs'

test('only passing numerical cases verify routines, smoke success does not', async () => {
  const api = {
    cblas_sdot: () => 6,
    cblas_ddot: () => 6,
    cblas_sgemm: () => 1,
    cblas_dgemm: () => { throw Error('numerical failure') },
    cblas_scopy: () => { throw TypeError('invalid argument') },
    cblas_dscal: () => 0,
  }
  const symbols = [...Object.keys(api), 'cblas_dcopy']
  const report = await collectCoverage({
    api, symbols, abi: [], provider: 'openblas',
    suite(tracked, abi, numeric, smoke) {
      numeric('dot numerical check', () => assert.equal(tracked.cblas_sdot(), 6))
      smoke('minimal ABI case', () => assert.equal(tracked.cblas_ddot(), 6))
      numeric('incorrect result', () => assert.equal(tracked.cblas_sgemm(), 0))
      numeric('unexpected throw', () => tracked.cblas_dgemm())
      smoke('failed smoke check', () => assert.equal(tracked.cblas_dscal(), 1))
      numeric('expected argument rejection', () => assert.throws(tracked.cblas_scopy, TypeError))
    },
  })
  assert.deepEqual(report.states, {
    verified: ['cblas_sdot'],
    available: ['cblas_ddot', 'cblas_scopy'],
    restricted: ['cblas_dgemm', 'cblas_dscal', 'cblas_sgemm'],
    missing: ['cblas_dcopy'],
  })
  assert.equal(report.evidence.filter((e) => !e.passed).length, 3)
  assert.ok(report.limitations.cblas_dgemm[0].includes('failed numerical test'))
})

test('known restrictions are not overridden by a passing test', async () => {
  const name = 'LAPACKE_zhetri2x'
  const make = (osVersion) => collectCoverage({
    api: { [name]: () => 0 },
    abi: [], symbols: [name], provider: 'accelerate', osVersion,
    suite(api, abi, numeric) {
      numeric('lassq', () => assert.equal(api[name](), 0))
    },
  })
  assert.deepEqual((await make('26.7.3')).states.restricted, [name])
  assert.deepEqual((await make('27.3')).states.verified, [name])
})

test('snapshot and API reference retain the weakest evidence across variants', () => {
  const raw = (variant, states) => ({
    schema: 1,
    provider: 'openblas-wasm',
    environment: { platform: 'linux', variant, runtime: 'Chrome', source: 'CI' },
    interfaces: { blas: { states, limitations: {}, evidence: [] } },
  })
  const a = raw('1-0', { verified: ['cblas_sdot','cblas_ddot'], available: [], restricted: [], missing: [] })
  const b = raw('4-1', { verified: ['cblas_sdot'], available: [], restricted: [], missing: ['cblas_ddot'] })
  const coverage = snapshot([a,b])
  const data = { coverage, lacks: {}, reported: {} }
  assert.equal(providerStatus(data, 'blas', ['cblas_sdot'], 'openblas-wasm').state, 'verified')
  const alias = providerStatus(data, 'blas', ['cblas_sdot', 'cblas_ddot'], 'openblas-wasm')
  assert.equal(alias.state, 'restricted')
  assert.equal(alias.environments.length, 2)
  assert.equal(providerStatus(data, 'blas', ['cblas_sdot'], 'openblas').state, 'unknown')
  assert.equal(providerStatus({ ...data, lacks: { mkl: ['gecxx'] } }, 'lapack', ['LAPACKE_sgecxx'], 'mkl').state, 'unknown')
  assert.throws(() => snapshot([a,a]), /Duplicate report environment/)
  assert.throws(() => snapshot([raw('x', {
    verified: ['cblas_sdot'], available: ['cblas_sdot'], restricted: [], missing: [],
  })]), /Duplicate routine status/)
})

test('Accelerate rejects only the six unverified complex routines before the observed-good version', () => {
  for (const version of ['13.3', '26.7.3', '27.0', '27.2.9'])
    assert.deepEqual(Object.keys(accelerateUnavailable('accelerate', version)).sort(), [...guardedAccelerate].sort())
  for (const version of ['27.3', '27.3.1', '28.0'])
    assert.deepEqual(accelerateUnavailable('accelerate', version), {})
  assert.deepEqual(accelerateUnavailable('openblas', '26.7.3'), {})
  assert.equal(guardedAccelerate.has('LAPACKE_zlassq'), false)
  assert.equal(accelerateUnavailable('accelerate', '26.7.3').LAPACKE_zgejsv, unavailableStatus)
})
