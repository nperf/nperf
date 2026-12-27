import * as math from '@nperf/math'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { math as operations } from '../../scripts/math.ts'
const arithmetic = {
  add: (x, y) => x + y,
  sub: (x, y) => x - y,
  mul: (x, y) => x * y,
  div: (x, y) => x / y,
}
test('backend selection', () => {
  if (process.env.NPERF_MATH) assert.equal(math.backend, process.env.NPERF_MATH)
  else
    assert.ok(
      ['accelerate', 'mkl', 'aocl', 'highway-wasm', 'javascript'].includes(
        math.backend,
      ),
    )
})
for (const T of [Float32Array, Float64Array]) {
  for (const { op, binary } of operations)
    test(T.name + ' ' + op, () => {
      const x = T.from(
        { length: 19 },
        (_, i) => (i + 1) / 24 + (op === 'acosh' ? 1 : 0),
      )
      const y = T.from(x, (t) => t + 1.3)
      const args = binary ? [x, y] : [x]
      const result = math[op](...args)
      const ref = arithmetic[op] ?? Math[op]
      assert.ok(result instanceof T)
      const z = new T(21).fill(77),
        out = z.subarray(1, 20)
      assert.equal(math[op](...args, out), out)
      assert.equal(z[0], 77)
      assert.equal(z[20], 77)
      assert.ok(
        result.every(
          (v, i) =>
            Math.abs(v - ref(x[i], y[i])) < (T === Float32Array ? 2e-5 : 1e-12),
        ),
      )
      for (let i = 0; i < x.length; i++)
        assert.ok(
          Math.abs(ref(x[i], y[i]) - out[i]) <
            (T === Float32Array ? 2e-5 : 1e-12),
        )
    })
  test(T.name + ' checks, growth and exceptional inputs', () => {
    assert.throws(() => math.add(new T(1), new T(2)))
    assert.throws(() => math.sin(new T(1), new T(2)))
    assert.throws(() => math.add(new Float32Array(1), new Float64Array(1)))
    const x = new T(3)
    assert.throws(() => math.sin(x, x))
    assert.equal(math.sin(new T()).length, 0)
    if (math.backend === 'highway-wasm') {
      for (const op of ['sin', 'expm1'])
        assert.deepEqual(math[op](T.of(-0, 0, -0)), T.of(-0, 0, -0))
    }
    assert.equal(math.sqrt(new T(200001).fill(9))[200000], 3)
    const z = math.log(T.of(0, -1, Infinity, NaN))
    assert.deepEqual([...z], [-Infinity, NaN, Infinity, NaN])
    assert.ok(Math.abs(math.sin(T.of(1e6))[0] - Math.sin(1e6)) < 1e-6)
  })
}
