import test from 'node:test'
import assert from 'node:assert/strict'
export function testLapack(api, abi) {
  for (const [prefix, T] of [
    ['s', Float32Array],
    ['d', Float64Array],
  ]) {
    const lapack = (name) => api['LAPACKE_' + prefix + name]
    test(
      prefix +
        'gesv overwrites the right-hand side and reports singular systems',
      () => {
        const a = new T([3, 1, 1, 2]),
          b = new T([9, 8])
        assert.ok(
          lapack('gesv')(
            101,
            2,
            1,
            new T([1, 1, 1, 1]),
            2,
            new Int32Array(2),
            b.slice(),
            1,
          ) > 0,
        )
        assert.equal(
          lapack('gesv')(101, 2, 1, a, 2, new Int32Array(2), b, 1),
          0,
        )
        assert.deepEqual([...b], [2, 3])
      },
    )
    if (abi === null) continue
    test(prefix + 'gesdd reconstructs rectangular matrices', () => {
      for (const [m, n] of [
        [3, 2],
        [2, 3],
      ]) {
        const a = new T([1, 2, 3, 4, 5, 6]),
          s = new T(2),
          u = new T(m * 2),
          vt = new T(n * 2)
        assert.equal(lapack('gesdd')(101, 'S', m, n, a, n, s, u, 2, vt, n), 0)
        for (let i = 0; i < m; i++)
          for (let j = 0; j < n; j++) {
            const value =
              u[2 * i] * s[0] * vt[j] + u[2 * i + 1] * s[1] * vt[n + j]
            assert.ok(Math.abs(value - (i * n + j + 1)) < 1e-5)
          }
      }
    })
  }

  for (const T of [Float32Array, Float64Array]) {
    const prefix = T === Float32Array ? 's' : 'd'
    const lapack = (name) => api['LAPACKE_' + prefix + name]
    test(
      T.name +
        ' nonsymmetric solve with padding, pivoting and two right-hand sides',
      () => {
        const a = new T([1, 2, 99, 3, 5, 99])
        const b = new T([7, 10, 99, 18, 26, 99])
        const pivots = new Int32Array(2)
        assert.equal(lapack('gesv')(101, 2, 2, a, 3, pivots, b, 3), 0)
        close(b, [1, 2, 99, 3, 4, 99])
        assert.deepEqual([...pivots], [2, 2])
        assert.equal(a[2], 99)
        assert.equal(a[5], 99)
      },
    )
    if (abi === null) continue
    test(T.name + ' Cholesky solve and symmetric eigenvalues', () => {
      for (const uplo of ['U', 'L']) {
        const a = new T([3, 1, 1, 2]),
          b = new T([9, 8])
        assert.equal(lapack('potrf')(101, uplo, 2, a, 2), 0)
        assert.equal(lapack('potrs')(101, uplo, 2, 1, a, 2, b, 1), 0)
        close(b, [2, 3])
        const w = new T(2)
        assert.equal(
          lapack('syev')(101, 'V', uplo, 2, new T([3, 1, 1, 2]), 2, w),
          0,
        )
        close(w, [(5 - Math.sqrt(5)) / 2, (5 + Math.sqrt(5)) / 2])
      }
    })
  }
  if (abi === null) return
  // Independent reference multiplication for reconstruction checks.
  function matmul(a, b, k) {
    const n = b.length / k,
      c = new Float64Array((a.length / k) * n)
    for (let i = 0; i < a.length / k; i++)
      for (let j = 0; j < n; j++)
        for (let r = 0; r < k; r++) c[i * n + j] += a[i * k + r] * b[r * n + j]
    return c
  }
  function close(x, y) {
    assert.equal(x.length, y.length)
    x.forEach((v, i) => assert.ok(Math.abs(v - y[i]) < 1e-4, `${v} != ${y[i]}`))
  }
  for (const T of [Float32Array, Float64Array]) {
    const prefix = T === Float32Array ? 's' : 'd'
    const lapack = (name) => api['LAPACKE_' + prefix + name]
    test(T.name + ' matrix operations and decompositions', () => {
      const a = new T([3, 1, 1, 2]),
        identity = [1, 0, 0, 1]
      const inverse = a.slice(),
        pivots = new Int32Array(2)
      assert.equal(lapack('getrf')(101, 2, 2, inverse, 2, pivots), 0)
      assert.equal(lapack('getri')(101, 2, inverse, 2, pivots), 0)
      close(matmul(a, inverse, 2), identity)
      const real = new T(2),
        imag = new T(2),
        right = new T(4)
      assert.equal(
        lapack('geev')(
          101,
          'V',
          'V',
          2,
          a.slice(),
          2,
          real,
          imag,
          new T(4),
          2,
          right,
          2,
        ),
        0,
      )
      close(imag, [0, 0])
      close(
        matmul(a, right, 2),
        right.map((x, i) => x * real[i % 2]),
      )
      close(a, [3, 1, 1, 2])
      for (const n of [2, 3]) {
        const x = new T([1, 2, 3, 4, 5, 6])
        const m = x.length / n,
          tau = new T(2),
          work = x.slice()
        assert.equal(lapack('geqrf')(101, m, n, work, n, tau), 0)
        const r = new T(2 * n),
          q = new T(m * 2)
        for (let i = 0; i < 2; i++)
          r.set(work.subarray(i * n + i, (i + 1) * n), i * n + i)
        for (let i = 0; i < m; i++)
          q.set(work.subarray(i * n, i * n + 2), i * 2)
        assert.equal(lapack('orgqr')(101, m, 2, 2, q, 2, tau), 0)
        close(matmul(q, r, 2), x)
      }
      const p = new Int32Array([1, 3])
      assert.throws(() => lapack('getri')(101, 2, a, 2, p))
    })
  }
  for (const [prefix, T] of [
    ['c', Float32Array],
    ['z', Float64Array],
  ]) {
    const call = (op, ...args) => api['LAPACKE_' + prefix + op](...args)
    const close = (values, expected) =>
      expected.forEach((value, i) =>
        assert.ok(
          Math.abs(value - values[i]) < 2e-5,
          prefix + ' index ' + i + ' expected ' + value + ' got ' + values[i],
        ),
      )
    for (const layout of [101, 102]) {
      test(
        prefix +
          ' complex LU, eigenvalues, SVD and least squares in layout ' +
          layout,
        () => {
          const a = T.of(1, 1, 0, 0, 0, 0, 2, -1)
          const piv = new Int32Array(2)
          assert.equal(call('getrf', layout, 2, 2, a, 2, piv), 0)
          const b = T.of(0, 2, 5, 0)
          assert.equal(
            call(
              'getrs',
              layout,
              'N',
              2,
              1,
              a,
              2,
              piv,
              b,
              layout === 101 ? 1 : 2,
            ),
            0,
          )
          close(b, [1, 1, 2, 1])
          assert.throws(
            () => call('getrs', layout, 'N', 2, 1, a, 2, piv, new T(3), 2),
            TypeError,
          )
          assert.throws(
            () =>
              call('getrs', layout, 'N', 2, 1, a, 2, Int32Array.of(0, 2), b, 2),
            TypeError,
          )
          const h =
            layout === 101
              ? T.of(2, 0, 0, 1, 0, -1, 2, 0)
              : T.of(2, 0, 0, -1, 0, 1, 2, 0)
          const w = new T(2)
          assert.equal(call('heevd', layout, 'N', 'U', 2, h, 2, w), 0)
          close(w, [1, 3])
          const tall =
            layout === 101
              ? T.of(3, 4, 0, 0, 0, 0, 0, 2, 0, 0, 0, 0)
              : T.of(3, 4, 0, 0, 0, 0, 0, 0, 0, 2, 0, 0)
          const lda = layout === 101 ? 2 : 3
          for (const job of ['S', 'N', 'A']) {
            const u = new T(job === 'N' ? 2 : job === 'A' ? 18 : 12)
            const vt = new T(job === 'N' ? 2 : 8)
            assert.equal(
              call(
                'gesdd',
                layout,
                job,
                3,
                2,
                tall.slice(),
                lda,
                w,
                u,
                job === 'N' ? 1 : job === 'A' ? 3 : lda,
                vt,
                2,
              ),
              0,
            )
            close(w, [5, 2])
          }
          const rhs = T.of(3, 4, 0, 4, 0, 0)
          const rank = new Int32Array(1)
          assert.equal(
            call(
              'gelsd',
              layout,
              3,
              2,
              1,
              tall,
              lda,
              rhs,
              layout === 101 ? 1 : 3,
              w,
              -1,
              rank,
            ),
            0,
          )
          close(rhs, [1, 0, 2, 0])
          assert.equal(rank[0], 2)
          assert.throws(
            () =>
              call(
                'gels',
                layout,
                'N',
                2,
                3,
                1,
                tall,
                3,
                new T(4),
                layout === 101 ? 1 : 3,
              ),
            TypeError,
          )
        },
      )
    }
  }
  test('selected eigenpairs, packed storage and banded solves', () => {
    const w = new Float64Array(2),
      count = new Int32Array(1)
    assert.equal(
      api.LAPACKE_dsyevr(
        101,
        'V',
        'I',
        'L',
        2,
        Float64Array.of(3, 0, 0, 5),
        2,
        0,
        0,
        2,
        2,
        0,
        count,
        w,
        new Float64Array(4),
        2,
        new Int32Array(4),
      ),
      0,
    )
    assert.equal(count[0], 1)
    assert.equal(w[0], 5)
    const ap = new Float64Array(6)
    assert.equal(
      api.LAPACKE_dtrttp(
        101,
        'U',
        3,
        Float64Array.of(1, 2, 3, 0, 4, 5, 0, 0, 6),
        3,
        ap,
      ),
      0,
    )
    assert.deepEqual([...ap], [1, 2, 3, 4, 5, 6])
    const b = Float64Array.of(5, 5)
    assert.equal(
      api.LAPACKE_dgbsv(
        101,
        2,
        1,
        1,
        1,
        Float64Array.of(0, 0, 0, 1, 2, 3, 1, 0),
        2,
        new Int32Array(2),
        b,
        1,
      ),
      0,
    )
    assert.deepEqual([...b], [2, 1])
  })
  test('signed pivot pairs solve indefinite systems and invalid indices fail before mutation', () => {
    for (const layout of [101, 102])
      for (const uplo of ['U', 'L']) {
        const a = Float64Array.of(0, 2, 2, 0),
          ipiv = new Int32Array(2),
          b = Float64Array.of(4, 6)
        assert.equal(api.LAPACKE_dsytrf(layout, uplo, 2, a, 2, ipiv), 0)
        assert.ok(ipiv[0] < 0 && ipiv[0] === ipiv[1])
        const solve = (p) =>
          api.LAPACKE_dsytrs(
            layout,
            uplo,
            2,
            1,
            a,
            2,
            p,
            b,
            layout === 101 ? 1 : 2,
          )
        for (const bad of [
          [0, 2],
          [-1, 2],
          [-1, -2],
          [-3, -3],
          [1, 3],
          [-2147483648, 1],
        ])
          assert.throws(() => solve(Int32Array.from(bad)), TypeError)
        assert.equal(solve(ipiv), 0)
        assert.deepEqual([...b], [3, 2])
      }
    const a = Float64Array.of(1, 2, 3, 4)
    assert.throws(
      () => api.LAPACKE_dlapmt(101, 1, 2, 2, a, 2, Int32Array.of(2, 2)),
      TypeError,
    )
    assert.equal(api.LAPACKE_dlapmt(101, 1, 2, 2, a, 2, Int32Array.of(2, 1)), 0)
    assert.deepEqual([...a], [2, 1, 4, 3])
    assert.throws(
      () => api.LAPACKE_dlarnv(1, new Int32Array(4), 4, a),
      TypeError,
    )
  })
  test('rectangular full packed conversion preserves both triangles for odd and even orders', () => {
    for (const n of [3, 4])
      for (const layout of [101, 102])
        for (const trans of ['N', 'T'])
          for (const uplo of ['U', 'L']) {
            const a = Float64Array.from({ length: n * n }, (_, i) => i + 1),
              arf = new Float64Array((n * (n + 1)) / 2),
              out = new Float64Array(n * n)
            assert.equal(
              api.LAPACKE_dtrttf(layout, trans, uplo, n, a, n, arf),
              0,
            )
            assert.equal(
              api.LAPACKE_dtfttr(layout, trans, uplo, n, arf, out, n),
              0,
            )
            for (let i = 0; i < n; i++)
              for (let j = 0; j < n; j++) {
                if (uplo === 'U' ? i > j : i < j) continue
                const k = layout === 101 ? i * n + j : j * n + i
                assert.equal(out[k], a[k])
              }
          }
  })
  test('expert driver returns solution, equilibration flag and condition estimate', () => {
    for (const layout of [101, 102]) {
      const x = new Float64Array(2),
        flag = new Uint8Array(1),
        rcond = new Float64Array(1),
        ld = layout === 101 ? 1 : 2
      assert.equal(
        api.LAPACKE_dposvx(
          layout,
          'N',
          'U',
          2,
          1,
          Float64Array.of(4, 0, 0, 2),
          2,
          new Float64Array(4),
          2,
          flag,
          new Float64Array(2),
          Float64Array.of(4, 6),
          ld,
          x,
          ld,
          rcond,
          new Float64Array(1),
          new Float64Array(1),
        ),
        0,
      )
      close(x, [1, 3])
      assert.equal(flag[0], 78)
      assert.ok(Math.abs(rcond[0] - 0.5) < 1e-10)
    }
  })
  test('every generated preset accepts a minimal problem and checks each buffer', async () => {
    assert.ok(abi.length > 0)
    for (const fn of abi) {
      const bandDriver = /^[sh]bgvd$/.test(fn.family)
      const args = fn.args.map((arg) => {
        if (arg.array) {
          const view = new globalThis[arg.ts](16)
          view[0] = fn.family === 'tgsyl' && arg.id === 'a' ? 2 : 1
          if (arg.id === 'iseed') view[3] = 1
          if (bandDriver && arg.id === 'bb')
            view[arg.extent.components ?? 1] = 1
          return view
        }
        if (arg.id === 'mb1' || (fn.family === 'bdsvdx' && arg.id === 'ldz'))
          return 2
        if (arg.id === 'tsize') return 6
        if (bandDriver && (arg.id === 'n' || arg.id.startsWith('ld'))) return 2
        if (['kd', 'kl', 'ku', 'ka', 'kb'].includes(arg.id)) return 0
        if (arg.role === 'c') return JSON.parse(arg.ts.split(' | ')[0])
        if (arg.ts !== 'number') return Number(arg.ts.split(' | ')[0])
        return 1
      })
      for (const [i, arg] of fn.args.entries()) {
        if (!arg.array) continue
        const invalid = args.slice()
        invalid[i] = new globalThis[arg.ts](0)
        assert.throws(
          () => api[fn.name](...invalid),
          TypeError,
          fn.name + ' ' + arg.id,
        )
      }
      const result = api[fn.name](...args)
      if (fn.result === 'Int32') assert.equal(result, 0, fn.name)
      else if (fn.result !== 'void') assert.ok(Number.isFinite(result), fn.name)
    }
  })
}
