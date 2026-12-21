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
        'gesv preserves inputs through solve and reports singular systems',
      () => {
        const a = new T([3, 1, 1, 2]),
          b = new T([9, 8])
        assert.deepEqual([...api.solve(a, b)], [2, 3])
        assert.deepEqual([...a], [3, 1, 1, 2])
        assert.deepEqual([...b], [9, 8])
        assert.throws(() => api.solve(new T([1, 1, 1, 1]), b), /singular/)
        assert.equal(
          lapack('gesv')(101, 2, 1, a, 2, new Int32Array(2), b, 1),
          0,
        )
        assert.deepEqual([...b], [2, 3])
      },
    )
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
    test(
      T.name +
        ' nonsymmetric solve with padding, pivoting and two right-hand sides',
      () => {
        const a = new T([1, 2, 99, 3, 5, 99])
        const b = new T([7, 10, 99, 18, 26, 99])
        const pivots = new Int32Array(2)
        assert.equal(api.rawGesv(101, 2, 2, a, 3, pivots, b, 3), 0)
        close(b, [1, 2, 99, 3, 4, 99])
        assert.deepEqual([...pivots], [2, 2])
        assert.equal(a[2], 99)
        assert.equal(a[5], 99)
      },
    )
    test(T.name + ' Cholesky solve and symmetric eigenvalues', () => {
      for (const uplo of ['U', 'L']) {
        const a = new T([3, 1, 1, 2]),
          b = new T([9, 8])
        assert.equal(api.rawPotrf(101, uplo, 2, a, 2), 0)
        assert.equal(api.rawPotrs(101, uplo, 2, 1, a, 2, b, 1), 0)
        close(b, [2, 3])
        const w = new T(2)
        assert.equal(
          api.rawSyev(101, 'V', uplo, 2, new T([3, 1, 1, 2]), 2, w),
          0,
        )
        close(w, [(5 - Math.sqrt(5)) / 2, (5 + Math.sqrt(5)) / 2])
      }
    })
  }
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
    test(T.name + ' matrix operations and decompositions', () => {
      const a = new T([3, 1, 1, 2]),
        identity = [1, 0, 0, 1]
      close(matmul(a, api.inv(a), 2), identity)
      assert.throws(() => api.inv(new T([1, 1, 1, 1])), /singular/)
      const { real, imag, right } = api.eig(a)
      close(imag, [0, 0])
      close(
        matmul(a, right, 2),
        right.map((x, i) => x * real[i % 2]),
      )
      close(a, [3, 1, 1, 2])
      for (const n of [2, 3]) {
        const x = new T([1, 2, 3, 4, 5, 6])
        const { q, r } = api.qr(x, n)
        close(matmul(q, r, 2), x)
        const { u, s, vt } = api.svd(x, n)
        close(
          matmul(
            u.map((v, i) => v * s[i % 2]),
            vt,
            2,
          ),
          x,
        )
      }
      const p = new Int32Array([1, 3])
      assert.throws(() => api.rawGetri(101, 2, a, 2, p))
    })
  }
  test('every generated preset accepts a minimal problem and checks each buffer', async () => {
    assert.equal(abi.length, 22)
    for (const fn of abi) {
      const args = fn.args.map((arg) => {
        if (arg.array) return new globalThis[arg.ts](5).fill(1)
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
      if (fn.name.startsWith('LAPACKE_')) assert.equal(result, 0, fn.name)
      else if (fn.result !== 'void') assert.ok(Number.isFinite(result), fn.name)
    }
  })
}
