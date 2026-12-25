import { test } from 'node:test'
import assert from 'node:assert/strict'
import { blas } from './index.js'
import { testBlas } from '@nperf/blas/testing'
import abi from './build/abi.json' with { type: 'json' }
testBlas(blas, abi)
test('Wasm grows memory and preserves the original arrays', () => {
  const x = new Float64Array(1500000).fill(2)
  assert.equal(blas.cblas_ddot(x.length, x, 1, x, 1), 6000000)
  assert.equal(x[0], 2)
  const a = new Float64Array([1, 2, 3, 4])
  const out = new Float64Array(4)
  blas.cblas_dgemm(101, 111, 111, 2, 2, 2, 1, a, 2, a, 2, 0, out, 2)
  assert.deepEqual([...out], [7, 10, 15, 22])
})
test('copy back only the selected spans, including disjoint subarrays', () => {
  const data = new Float64Array([99, 1, 2, 3, 4, 0, 0, 0, 0, 88])
  const a = data.subarray(1, 5)
  const c = data.subarray(5, 9)
  blas.cblas_dgemm(101, 111, 111, 2, 2, 2, 1, a, 2, a, 2, 0, c, 2)
  assert.deepEqual([...data], [99, 1, 2, 3, 4, 7, 10, 15, 22, 88])
  assert.throws(
    () =>
      blas.cblas_dgemm(
        101,
        111,
        111,
        2,
        2,
        2,
        1,
        a,
        2,
        a,
        2,
        0,
        data.subarray(4),
        2,
      ),
    TypeError,
  )
})

import { lapack } from './index.js'
import { testLapack } from '@nperf/lapack/testing'
import lapackAbi from './build/lapack/abi.json' with { type: 'json' }
testLapack(lapack, lapackAbi)

test('overwrite hints preserve unused tails, padding and accumulation', () => {
  const x = Float64Array.of(1, 2, 3, 4)
  const y = new Float64Array(256).fill(-7)
  blas.cblas_dcopy(2, x, 1, y, 2)
  assert.deepEqual([...y.slice(0, 4)], [1, -7, 2, -7])
  const multiply = (beta, stride) =>
    blas.cblas_dgemm(101, 111, 111, 2, 2, 2, 1, x, 2, x, 2, beta, y, stride)
  multiply(0, 3)
  assert.deepEqual([...y.slice(0, 6)], [7, 10, 2, 15, 22, -7])
  multiply(0, 2)
  multiply(2, 2)
  assert.deepEqual([...y.slice(0, 5)], [21, 30, 45, 66, 22])
  assert.ok(y.slice(5).every((v) => v === -7))
})
