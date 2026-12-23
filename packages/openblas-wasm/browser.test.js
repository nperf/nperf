import { test } from 'node:test'
import assert from 'node:assert/strict'
import * as api from '@nperf/blas'
import { blas } from '@nperf/openblas-wasm'

test('browser condition exposes the complete Wasm provider', () => {
  assert.equal(api.backend, 'openblas-wasm')
  for (const [name, fn] of Object.entries(blas)) assert.equal(api[name], fn)
  const a = new Float64Array([1, 2, 3, 4])
  assert.deepEqual([...api.matmul(a, a, 2)], [7, 10, 15, 22])
})

import * as lapackApi from '@nperf/lapack'
import { lapack } from '@nperf/openblas-wasm'

test('browser entry exposes LAPACK through the public API', () => {
  assert.equal(lapackApi.backend, 'openblas-wasm')
  for (const [name, fn] of Object.entries(lapack))
    assert.equal(lapackApi[name], fn)
})
