import test from 'node:test'
import assert from 'node:assert/strict'
import { perfunc as auto, wasmArrays } from '@nperf/perfunc'
import { perfunc as native } from '@nperf/perfunc/native'
import { perfunc as wasm } from '@nperf/perfunc/wasm'

for (const perfunc of [native, wasm, auto]) {
  const target =
    perfunc === native ? 'native' : perfunc === wasm ? 'wasm' : 'auto'
  for (const T of [Float32Array, Float64Array] as const) {
    test(
      target + ' ' + T.name + ' fused array/scalar expression and output reuse',
      () => {
        const normalize = perfunc(
          (x: number, mean: number, std: number) => (x - mean) / std,
        )
        const lerp = perfunc((a, b, t) => a + t * (b - a))
        for (const n of [0, 1, 2, 3, 4, 7, 8, 9, 65, 20001, 3]) {
          const x = new T(n + 1).map((_, i) => i).subarray(1)
          const y = x.map((v) => v * 3)
          const buffer = new T(n + 2).fill(-1)
          const out = buffer.subarray(1, n + 1)
          assert.deepEqual(
            normalize(x, 3, 2),
            x.map((v) => (v - 3) / 2),
          )
          assert.equal(lerp.into(out, x, y, 0.25), out)
          assert.deepEqual(
            out,
            x.map((v) => 1.5 * v),
          )
          assert.equal(buffer[0], -1)
          assert.equal(buffer[n + 1], -1)
        }
      },
    )
    test(target + ' ' + T.name + ' unary expressions and constants', () => {
      const op = perfunc(function (x: number) {
        return -Math.sqrt(Math.abs(x)) * 0.5
      })
      const x = new T([0, -1, 4, 9, -16, Infinity, NaN])
      assert.deepEqual(
        [...op(x)],
        [...x.map((v) => -Math.sqrt(Math.abs(v)) * 0.5)],
      )
    })
  }
  test(
    target + ' rejects unsafe inputs and expressions without running them',
    () => {
      const add = perfunc((a, b) => a + b)
      const x = new Float32Array(4)
      assert.throws(() => add(x, x.subarray(1)), /length/)
      assert.throws(() => add.into(x, x, 1), /Overlapping/)
      assert.throws(
        () => Reflect.apply(add, null, [x, new Float64Array(4)]),
        /matching/,
      )
      assert.throws(() => add(1, 2), /array/)
      assert.throws(() => Reflect.apply(add, null, [x]), /number of inputs/)
      const offset = 3
      assert.throws(() => perfunc((x) => x + offset), /capturing/)
      assert.throws(() => perfunc((x) => Math.random() + x), /Unsupported/)
      assert.throws(
        () =>
          perfunc((x) => {
            throw Error('ran')
          }),
        /single return/,
      )
    },
  )
}

test('changing scalar positions selects the correct compiled loop', () => {
  for (const compile of [native, wasm, auto]) {
    const divide = compile((a, b) => a / b)
    const x = new Float64Array([2, 4, 8])
    assert.deepEqual([...divide(x, 2)], [1, 2, 4])
    assert.deepEqual([...divide(8, x)], [4, 2, 1])
    assert.deepEqual([...divide(x, 4)], [0.5, 1, 2])
  }
})

test('zero-copy views, odd tails, changing offsets and mixed-memory fallback', () => {
  for (const Type of [Float32Array, Float64Array] as const) {
    const [a, b, out] = wasmArrays(Type, 257, 3)
    assert.equal(a.buffer, out.buffer)
    const add = wasm((x, y) => x + y)
    a.fill(2)
    b.fill(3)
    out.set = () => {
      throw Error('unexpected copy')
    }
    assert.equal(add.into(out, a, b), out)
    assert.ok(out.every((v) => v === 5))
    assert.ok(a.every((v) => v === 2))
    assert.ok(b.every((v) => v === 3))
    const [other] = wasmArrays(Type, 257)
    other.fill(6)
    add.into(a, b, other)
    assert.ok(a.every((v) => v === 9))
    add.into(b.subarray(1), a.subarray(1), 4)
    assert.equal(b[0], 3)
    assert.ok(b.subarray(1).every((v) => v === 13))
  }
  assert.throws(() => wasmArrays(Float32Array, -1))
  assert.throws(() => wasmArrays(Float64Array, 2 ** 32))
})

test('automatic scalar loop preserves Float32 rounding across the threshold', () => {
  const f = auto((a, b) => a + b - a)
  const x = new Float32Array(257).fill(2 ** 24)
  for (const n of [255, 256, 257, 1])
    assert.ok(f(x.subarray(0, n), 1).every((v) => v === 0))
})

test('automatic calls retain validation on hot signatures', () => {
  const square = auto((x) => x * x)
  const x = new Float32Array(16)
  square(x)
  structuredClone(x.buffer, { transfer: [x.buffer] })
  assert.throws(() => square(x), /attached/)
  assert.throws(
    () => square(new Float64Array(new SharedArrayBuffer(16))),
    /attached/,
  )
})
