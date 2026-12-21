import test from 'node:test'
import assert from 'node:assert/strict'
import { kernel as wasm } from '@nperf/simd/wasm'
import { kernel as native } from '@nperf/simd/native'

for (const kernel of [native, wasm]) {
  test('validated program, scalar first and reused inputs', () => {
    const x = new Float32Array([1, 2, 3, 4, 5])
    const code = [{ input: 0 }, { input: 1 }, '*', { input: 2 }, '+']
    const op = kernel(3, code)
    code[0].input = 999
    assert.deepEqual(
      op(2, x, x),
      x.map((v) => 3 * v),
    )
    assert.throws(() => kernel(1, [{ input: 1 }]))
    assert.throws(() => kernel(1, [1, '+']))
    assert.throws(() => kernel(1, [1, 2]))
    assert.throws(() => kernel(1, ['unknown']))
    assert.throws(() => kernel(1, [Infinity]))
  })
}
