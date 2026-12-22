import { test } from 'node:test'
import assert from 'node:assert/strict'
import { blas } from './index.js'
import { testBlas } from '@nperf/blas/testing'
import abi from './build/abi.json' with { type: 'json' }
testBlas(blas, abi)
test('Wasm grows memory and preserves the original arrays', () => {
  const x = new Float64Array(1500000).fill(2)
  assert.equal(blas.dot(x, x), 6000000)
  assert.equal(x[0], 2)
  const a = new Float64Array([1, 2, 3, 4])
  assert.deepEqual([...blas.matmul(a, a, 2)], [7, 10, 15, 22])
})
test('copy back only the selected spans, including disjoint subarrays', () => {
  const data = new Float64Array([99, 1, 2, 3, 4, 0, 0, 0, 0, 88])
  const a = data.subarray(1, 5)
  const c = data.subarray(5, 9)
  blas.dgemm(101, 111, 111, 2, 2, 2, 1, a, 2, a, 2, 0, c, 2)
  assert.deepEqual([...data], [99, 1, 2, 3, 4, 7, 10, 15, 22, 88])
  assert.throws(
    () =>
      blas.dgemm(101, 111, 111, 2, 2, 2, 1, a, 2, a, 2, 0, data.subarray(4), 2),
    TypeError,
  )
})
