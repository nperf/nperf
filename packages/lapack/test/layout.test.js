import { backend } from '@nperf/lapack'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { ColMajor, gesv, gesdd } from '@nperf/lapack'
for (const T of [Float32Array, Float64Array]) {
  test(
    T.name + ' column-major multiple right-hand sides and thin SVD',
    () => {
      const a = T.of(3, 1, 77, 2, 4)
      const b = T.of(12, 14, 77, 10, 5)
      const piv = new Int32Array(2)
      assert.throws(() => gesv(ColMajor, 2, 1, a, 3, piv, b, 1))
      assert.throws(() => gesv(ColMajor, 2, 2, a, 3, piv, b, 4))
      if (backend === 'cuda') {
        assert.throws(() => gesv(ColMajor, 2, 2, a, 3, piv, b, 3), /row-major/)
        assert.equal(gesv(RowMajor, 2, 2, a, 3, piv, b, 3), 0)
        return
      }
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

import { cgesv, cheev, RowMajor, syev, gesvd, sbgvd } from '@nperf/lapack'
for (const T of [Float32Array, Float64Array]) {
  test(
    T.name + ' complex dispatch, eigenvalues only and full SVD',
    () => {
      const b = T.of(0, 2)
      const run = () => cgesv(RowMajor, 1, 1, T.of(1, 1), 1, new Int32Array(1), b, 1)
      if (backend === 'cuda')
        return assert.throws(run, /cuda does not implement/)
      assert.equal(run(), 0)
      // A complex solve can round even when the exact solution is 1 + i.
      const epsilon = T === Float32Array ? 2 ** -23 : Number.EPSILON
      for (const component of b) assert.ok(Math.abs(component - 1) <= 4 * epsilon)
      const w = new T(2)
      assert.equal(
        cheev(ColMajor, 'N', 'U', 2, T.of(2, 0, 0, -1, 0, 1, 2, 0), 2, w),
        0,
      )
      assert.ok(Math.abs(w[0] - 1) < 1e-5 && Math.abs(w[1] - 3) < 1e-5)
      assert.equal(syev(ColMajor, 'N', 'U', 2, T.of(3, 0, 0, 6), 2, w), 0)
      assert.deepEqual([...w], [3, 6])
      const full = (u) =>
        gesvd(
          RowMajor,
          'A',
          'N',
          3,
          2,
          T.of(3, 0, 0, 2, 0, 0),
          2,
          w,
          u,
          3,
          new T(1),
          2,
          new T(2),
        )
      assert.throws(() => full(new T(8)), TypeError)
      assert.equal(full(new T(9)), 0)
      assert.deepEqual([...w], [3, 2])
      assert.throws(
        () =>
          sbgvd(
            RowMajor,
            'V',
            'U',
            1,
            0,
            0,
            T.of(1),
            1,
            T.of(1),
            1,
            w,
            new T(1),
            1,
          ),
        TypeError,
      )
    },
  )
}
