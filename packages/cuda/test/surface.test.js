import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { blas, lapack } from '@nperf/cuda'

for (const [kind, api] of [
  ['blas', blas],
  ['lapack', lapack],
]) {
  test(kind + ' metadata matches exported host bindings', () => {
    const abi = JSON.parse(
      readFileSync(
        new URL(import.meta.resolve('@nperf/cuda/' + kind + '/abi')),
      ),
    )
    for (const fn of abi) {
      assert.ok(fn.signature.startsWith(fn.name + '('))
      assert.ok(fn.args.every((a) => a.id !== 'ctx' && a.id !== 'answer'))
    }
    const names = abi.map((fn) => fn.name)
    if (kind === 'blas') names.push('cblas_scabs1', 'cblas_dcabs1')
    assert.deepEqual(names.sort(), Object.keys(api).sort())
  })
}

test('mixed precision dot, offset complex GEMM and untouched padding', () => {
  const x = Float32Array.of(2 ** 25, 1, -(2 ** 25))
  const y = Float32Array.of(1, 1, 1)
  assert.equal(blas.cblas_dsdot(3, x, 1, y, 1), 1)
  assert.equal(blas.cblas_sdsdot(3, 2, x, 1, y, 1), 3)
  for (const T of [Float32Array, Float64Array]) {
    const p = T === Float32Array ? 'c' : 'z'
    const a = T.of(99, 1, 2, 3, 4).subarray(1)
    const b = T.of(0, 1)
    const c = new T(9).fill(77)
    const run = (out) =>
      blas['cblas_' + p + 'gemm'](
        101,
        113,
        111,
        2,
        1,
        1,
        T.of(1, 0),
        a,
        2,
        b,
        1,
        T.of(0, 0),
        out,
        2,
      )
    run(c.subarray(1))
    assert.deepEqual([...c], [77, 2, 1, 77, 77, 4, 3, 77, 77])
    assert.throws(() => run(c.subarray(1, 6)), TypeError)
  }
})

for (const layout of [101, 102]) {
  test(
    'mixed precision solves preserve B and report iterations in layout ' +
      layout,
    () => {
      for (const name of ['dsgesv', 'zcgesv']) {
        const complex = name === 'zcgesv'
        const a = Float64Array.from(
          complex ? [2, 0, 0, 0, 0, 0, 4, 0] : [2, 0, 0, 4],
        )
        const b = Float64Array.from(complex ? [4, 2, 12, -4] : [4, 12])
        const original = b.slice()
        const x = new Float64Array(b.length)
        const pivots = new Int32Array(2)
        const iter = Int32Array.of(999)
        const ld = layout === 101 ? 1 : 2
        const run = (it) =>
          lapack['LAPACKE_' + name](
            layout,
            2,
            1,
            a,
            2,
            pivots,
            b,
            ld,
            x,
            ld,
            it,
          )
        assert.throws(() => run(new Int32Array(0)), TypeError)
        assert.equal(run(iter), 0)
        assert.notEqual(iter[0], 999)
        assert.deepEqual(b, original)
        assert.deepEqual([...pivots], [1, 2])
        const expected = complex ? [2, 1, 3, -1] : [2, 3]
        x.forEach((v, i) => assert.ok(Math.abs(v - expected[i]) < 1e-12))
      }
    },
  )

  if (lapack.LAPACKE_zhetrf && lapack.LAPACKE_zhetrs) {
    test(
      'Hermitian indefinite solves retain signed pivots in layout ' + layout,
      () => {
        for (const prefix of ['c', 'z']) {
          const T = prefix === 'c' ? Float32Array : Float64Array
          const call = (op, ...args) =>
            lapack['LAPACKE_' + prefix + op](layout, 'U', 2, ...args)
          const a =
            layout === 101
              ? T.of(0, 0, 0, 1, 0, -1, 0, 0)
              : T.of(0, 0, 0, -1, 0, 1, 0, 0)
          const opposite = layout === 101 ? 4 : 2
          a[opposite] = 77
          const piv = new Int32Array(2)
          const b = T.of(0, 3, 0, -2)
          const ld = layout === 101 ? 1 : 2
          assert.equal(call('hetrf', a, 2, piv), 0)
          assert.equal(a[opposite], 77)
          assert.ok(piv[0] < 0 && piv[0] === piv[1])
          assert.equal(call('hetrs', 1, a, 2, piv, b, ld), 0)
          assert.deepEqual(
            [...b].map((v) => v + 0),
            [2, 0, 3, 0],
          )
          const rhs = T.of(0, 3, 0, -2)
          assert.equal(call('hpsv', 1, T.of(0, 0, 0, 1, 0, 0), piv, rhs, ld), 0)
          assert.deepEqual(
            [...rhs].map((v) => v + 0),
            [2, 0, 3, 0],
          )
        }
      },
    )
  }

  if (lapack.LAPACKE_sstedc) {
    test('tridiagonal eigenvectors satisfy Tz = λz in layout ' + layout, () => {
      for (const prefix of ['s', 'd', 'c', 'z']) {
        const T = 'sc'.includes(prefix) ? Float32Array : Float64Array
        const stride = 'cz'.includes(prefix) ? 2 : 1
        const d = T.of(2, 2)
        const z = new T(4 * stride)
        assert.equal(
          lapack['LAPACKE_' + prefix + 'stedc'](
            layout,
            'I',
            2,
            d,
            T.of(1, 0),
            z,
            2,
          ),
          0,
        )
        for (let j = 0; j < 2; j++) {
          const a = z[stride * (layout === 101 ? j : 2 * j)]
          const b = z[stride * (layout === 101 ? 2 + j : 2 * j + 1)]
          assert.ok(Math.abs(d[j] - (1 + 2 * j)) < 1e-5)
          assert.ok(Math.abs(a * a + b * b - 1) < 1e-5)
          assert.ok(Math.abs(2 * a + b - d[j] * a) < 1e-5)
        }
      }
    })
  }
}

test('optional declarations and exported CUDA adapters agree', () => {
  const { available, missing } = JSON.parse(
    readFileSync(new URL('../build/gpu/availability.json', import.meta.url)),
  )
  for (const symbol of [...available, ...missing]) {
    if (!symbol.startsWith('nv_LAPACKE_')) continue
    assert.equal(
      Object.hasOwn(lapack, symbol.slice(3)),
      available.includes(symbol),
      symbol,
    )
  }
})
