import { backend } from '@nperf/blas'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  gemm,
  gemv,
  gbmv,
  ColMajor,
  RowMajor,
  NoTrans,
  Trans,
  dot,
  iamax,
  cgemm,
} from '@nperf/blas'
for (const T of [Float32Array, Float64Array]) {
  test(
    T.name + ' layout, padding, transposition and dispatch',
    () => {
      const a = T.of(1, 4, 99, 2, 5, 99, 3, 6)
      const b = T.of(1, 2, 3, 99, 4, 5, 6)
      const c = T.of(0, 0, 99, 0, 0)
      const run = (lda = 3, ldc = 3) =>
        gemm(ColMajor, NoTrans, NoTrans, 2, 2, 3, 1, a, lda, b, 4, 0, c, ldc)
      if (backend === 'cuda') {
        assert.throws(() => run(), /row-major/)
        assert.equal(dot(2, a, 1, b, 1), 9)
        return
      }
      run()
      assert.deepEqual([...c], [14, 32, 99, 32, 77])
      assert.throws(() => run(1))
      assert.throws(() => run(4))
      assert.throws(() => run(3, 1))
      const z = new T(3)
      gemv(ColMajor, Trans, 2, 3, 1, a, 3, T.of(2, 1), 1, 0, z, 1)
      assert.deepEqual([...z], [6, 9, 12])
      assert.throws(() =>
        gemv(RowMajor, Trans, 2, 3, 1, a, 2, T.of(2, 1), 1, 0, z, 1),
      )
      const d = new T(2)
      gbmv(
        ColMajor,
        NoTrans,
        2,
        3,
        0,
        1,
        1,
        T.of(0, 1, 2, 3, 4, 0),
        2,
        T.of(2, 3, 4),
        1,
        0,
        d,
        1,
      )
      assert.deepEqual([...d], [8, 25])
      assert.throws(() =>
        gbmv(
          ColMajor,
          NoTrans,
          2,
          3,
          0,
          1,
          1,
          new T(4),
          2,
          new T(3),
          1,
          0,
          d,
          1,
        ),
      )
      assert.equal(dot(2, d, 1, d, 1), 689)
      assert.equal(iamax(2, d, 1), 1)
      assert.throws(() =>
        dot(
          2,
          d,
          1,
          T === Float32Array ? new Float64Array(2) : new Float32Array(2),
          1,
        ),
      )
      const complex = new T(4)
      cgemm(
        ColMajor,
        NoTrans,
        NoTrans,
        2,
        1,
        1,
        T.of(1, 0),
        T.of(2, 1, 3, 2),
        2,
        T.of(0, 1),
        1,
        T.of(0, 0),
        complex,
        2,
      )
      assert.deepEqual([...complex], [-1, 2, -2, 3])
    },
  )
}

import { cgemv, ConjTrans, cabs1 } from '@nperf/blas'
for (const T of [Float32Array, Float64Array]) {
  test(
    T.name + ' complex conjugate dispatch',
    () => {
      const out = new T(2)
      const run = () => cgemv(
        RowMajor,
        ConjTrans,
        1,
        1,
        T.of(1, 0),
        T.of(3, 4),
        1,
        T.of(0, 1),
        1,
        T.of(0, 0),
        out,
        1,
      )
      if (backend === 'cuda')
        return assert.throws(run, /cuda does not implement/)
      run()
      assert.deepEqual([...out], [4, 3])
      assert.equal(cabs1(out), 7)
    },
  )
}
