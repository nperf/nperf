import { test } from 'node:test'
import assert from 'node:assert/strict'
import { ColMajor, gesv, gesdd, backend } from '@nperf/lapack'
for (const T of [Float32Array, Float64Array]) {
  test(
    T.name + ' column-major multiple right-hand sides and thin SVD',
    { skip: backend === 'cuda' },
    () => {
      const a = T.of(3, 1, 77, 2, 4)
      const b = T.of(12, 14, 77, 10, 5)
      const piv = new Int32Array(2)
      assert.throws(() => gesv(ColMajor, 2, 1, a, 3, piv, b, 1))
      assert.throws(() => gesv(ColMajor, 2, 2, a, 3, piv, b, 4))
      assert.equal(gesv(ColMajor, 2, 2, a, 3, piv, b, 3), 0)
      for (const [i, t] of [2, 3, 77, 3, 0.5].entries())
        assert.ok(Math.abs(b[i] - t) < 1e-5)
      assert.equal(a[2], 77)
      const u = new T(7).fill(99),
        s = new T(2),
        vt = new T(5).fill(99)
      assert.equal(
        gesdd(
          ColMajor,
          'S',
          3,
          2,
          T.of(3, 0, 0, 99, 0, 2, 0),
          4,
          s,
          u,
          4,
          vt,
          3,
        ),
        0,
      )
      assert.deepEqual([...s], [3, 2])
      assert.equal(u[3], 99)
      assert.equal(vt[2], 99)
    },
  )
}
