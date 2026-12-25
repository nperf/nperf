import { test } from 'node:test'
import assert from 'node:assert/strict'
import * as api from '@nperf/blas'
import { blas } from '@nperf/openblas-wasm'

test('browser condition exposes the complete Wasm provider', () => {
  assert.equal(api.backend, 'openblas-wasm')
  for (const [name, fn] of Object.entries(blas)) assert.equal(api[name], fn)
  const a = new Float64Array([1, 2, 3, 4])
  const out = new Float64Array(4)
  api.cblas_dgemm(101, 111, 111, 2, 2, 2, 1, a, 2, a, 2, 0, out, 2)
  assert.deepEqual([...out], [7, 10, 15, 22])
})

import * as lapackApi from '@nperf/lapack'
import { lapack } from '@nperf/openblas-wasm'

test('browser entry exposes LAPACK through the public API', () => {
  assert.equal(lapackApi.backend, 'openblas-wasm')
  for (const [name, fn] of Object.entries(lapack))
    assert.equal(lapackApi[name], fn)
})
