import nodeTest from 'node:test'
import assert from 'node:assert/strict'
import { testExpert } from './expert.js'
import { testOptional } from './optional.js'
export function testLapack(api, abi, test = nodeTest, smoke = test, unavailable = {}) {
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
  testScalars(api, test, smoke)
  testExpert(api, test, unavailable)
  testOptional(api, test)
  const checkPreset = (fn) => {
    const bandDriver = /^[sh]bgvd$/.test(fn.family)
    const args = fn.args.map((arg) => {
      if (arg.array) {
        const view = new globalThis[arg.ts](16)
        view[0] = fn.family === 'tgsyl' && arg.id === 'a' ? 2 : 1
        if (arg.id === 'iseed') view[3] = 1
        if (fn.family === 'hsein' && arg.id === 'wi') view[0] = 0
        // T starts with its length and both block sizes.
        if (/^gem(qr|lq)$/.test(fn.family) && arg.id === 't')
          for (const i of [1, 2]) view[i * (arg.extent.components ?? 1)] = 1
        if (bandDriver && arg.id === 'bb')
          view[arg.extent.components ?? 1] = 1
        return view
      }
      if (arg.role === 'callback') return null
      // Partitioned routines need a row and a column in every block.
      if (arg.id === 'm' && /^(or|un)(bdb|csd|csd2by1)$|^bbcsd$/.test(fn.family))
        return 2
      if (arg.id === 'mb') return 2
      if (arg.id === 'ltb') return 4
      if (arg.id === 'k' && /^(tgsja|lag(sy|he))$/.test(fn.family)) return 0
      if (arg.id === 'mb1' || (/^bdsvd(x|mr3)$/.test(fn.family) && arg.id === 'ldz'))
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
    const expected = unavailable[fn.name]
    if (expected !== undefined) {
      const layout = fn.args.findIndex((a) => a.id === 'layout')
      const layouts = layout < 0 ? [undefined]
        : fn.args[layout].ts.split(' | ').map(Number)
      for (const value of layouts) {
        if (layout >= 0) args[layout] = value
        const before = args.map((arg) => ArrayBuffer.isView(arg) ? arg.slice() : arg)
        assert.equal(api[fn.name](...args), expected, fn.name)
        assert.deepEqual(args, before, fn.name + ' modified buffers before rejecting')
      }
      return
    }
    const result = api[fn.name](...args)
    if (fn.result === 'Int32') assert.equal(result, 0, fn.name)
    else if (fn.result !== 'void') assert.ok(Number.isFinite(result), fn.name)
  }
  for (const fn of abi)
    if (Object.hasOwn(unavailable, fn.name))
      smoke(fn.name + ' rejects on older Accelerate without modifying buffers', () => checkPreset(fn))
  smoke('every generated preset accepts a minimal problem and checks each buffer', async () => {
    assert.ok(abi.length > 0)
    for (const fn of abi)
      if (!Object.hasOwn(unavailable, fn.name)) checkPreset(fn)
  })
}

// Compare against direct arithmetic on [re, im] pairs, addressed by row and column.
function testScalars(api, test, smoke) {
  const mul = ([a, b], [c, d]) => [a * c - b * d, a * d + b * c]
  const plus = ([a, b], [c, d]) => [a + c, b + d]
  const conj = ([a, b]) => [a, -b]
  for (const [prefix, T] of [
    ['s', Float32Array],
    ['d', Float64Array],
    ['c', Float32Array],
    ['z', Float64Array],
  ]) {
    const complex = 'cz'.includes(prefix)
    const size = complex ? 2 : 1
    const call = (op, ...args) => api['LAPACKE_' + prefix + op](...args)
    const scalar = (re, im) => (complex ? T.of(re, im) : re)
    const pair = (re, im) => [re, complex ? im : 0]
    const get = (x, i) => [x[size * i], complex ? x[2 * i + 1] : 0]
    const set = (x, i, v) => x.set(complex ? v : [v[0]], size * i)
    // Fill every element with distinct values, including padding.
    const matrix = (layout, m, n) => {
      // Some reference releases require ldb >= m for row-major tfsm.
      const ld = Math.max(m, n) + 1
      const data = new T(size * ld * (layout === 101 ? m : n))
      for (let i = 0; i < data.length; i++) data[i] = ((i * 7) % 11) - 4
      return { data, ld, at: (i, j) => (layout === 101 ? i * ld + j : j * ld + i) }
    }
    const near = (actual, expected, label) => {
      assert.equal(actual.length, expected.length)
      expected.forEach((v, i) =>
        assert.ok(
          Math.abs(actual[i] - v) <= 2e-4 * Math.max(1, Math.abs(v)),
          `${prefix}${label} index ${i} expected ${v} got ${actual[i]}`,
        ),
      )
    }
    for (const layout of [101, 102]) {
      test(prefix + ' scalar arguments in layout ' + layout, () => {
        for (const uplo of ['U', 'L', 'A']) {
          const a = matrix(layout, 3, 2)
          const expected = a.data.slice()
          for (let i = 0; i < 3; i++)
            for (let j = 0; j < 2; j++)
              if (i === j) set(expected, a.at(i, j), pair(3, -4))
              else if (uplo === 'A' || (uplo === 'U' ? i < j : i > j))
                set(expected, a.at(i, j), pair(1, 2))
          assert.equal(
            call('laset', layout, uplo, 3, 2, scalar(1, 2), scalar(3, -4), a.data, a.ld),
            0,
          )
          near(a.data, expected, 'laset ' + uplo)
        }
        if (complex)
          for (const uplo of ['U', 'L']) {
            const a = matrix(layout, 3, 3)
            const x = T.of(1, 2, 9, 9, -3, 1, 9, 9, 0, 2)
            const expected = a.data.slice()
            for (let i = 0; i < 3; i++)
              for (let j = 0; j < 3; j++) {
                if (uplo === 'U' ? i > j : i < j) continue
                const term = mul([2, -1], mul(get(x, 2 * i), get(x, 2 * j)))
                set(expected, a.at(i, j), plus(get(a.data, a.at(i, j)), term))
              }
            assert.equal(call('syr', layout, uplo, 3, T.of(2, -1), x, 2, a.data, a.ld), 0)
            near(a.data, expected, 'syr ' + uplo)
          }
        // Orders above ten use the general reflector code.
        for (const [m, n] of [[2, 3], [3, 2], [12, 3], [3, 12]])
          for (const side of ['L', 'R']) {
            const c = matrix(layout, m, n)
            const order = side === 'L' ? m : n
            const v = new T(size * order).map((_, i) => ((i * 5) % 7) - 2)
            const expected = c.data.slice()
            const tau = pair(0.5, -0.25)
            for (let i = 0; i < m; i++)
              for (let j = 0; j < n; j++) {
                let sum = [0, 0]
                for (let k = 0; k < order; k++)
                  sum = plus(
                    sum,
                    side === 'L'
                      ? mul(conj(get(v, k)), get(c.data, c.at(k, j)))
                      : mul(get(c.data, c.at(i, k)), get(v, k)),
                  )
                const other = side === 'L' ? get(v, i) : conj(get(v, j))
                const [re, im] = mul(tau, mul(sum, other))
                set(expected, c.at(i, j), plus(get(c.data, c.at(i, j)), [-re, -im]))
              }
            const work = new T(size * (side === 'L' ? n : m))
            assert.equal(
              call('larfx', layout, side, m, n, v, scalar(0.5, -0.25), c.data, c.ld, work),
              0,
            )
            near(c.data, expected, `larfx ${side} ${m}x${n}`)
          }
      })
      test(prefix + 'tfsm solves from both sides in layout ' + layout, () => {
        const flip = complex ? 'C' : 'T'
        for (const [m, n] of [[3, 3], [4, 4], [2, 3], [4, 2]])
          for (const side of ['L', 'R'])
            for (const transr of ['N', flip])
              for (const uplo of ['U', 'L'])
                for (const trans of ['N', flip])
                  for (const diag of ['N', 'U']) {
                    const order = side === 'L' ? m : n
                    const capacity = Math.max(order, n)
                    const a = matrix(layout, order, order)
                    for (let i = 0; i < order; i++) set(a.data, a.at(i, i), pair(9, i + 1))
                    const packed = (order * (order + 1)) / 2
                    const rfp = new T((size * capacity * (capacity + 1)) / 2)
                    assert.equal(
                      call(
                        'trttf',
                        layout,
                        transr,
                        uplo,
                        order,
                        a.data,
                        a.ld,
                        rfp.subarray(0, size * packed),
                      ),
                      0,
                    )
                    const b = matrix(layout, m, n)
                    const x = b.data.slice()
                    const solve = (rfp) =>
                      call(
                        'tfsm',
                        layout,
                        transr,
                        side,
                        uplo,
                        trans,
                        diag,
                        m,
                        n,
                        scalar(2, 1),
                        rfp,
                        x,
                        b.ld,
                      )
                    if (layout === 101 && side === 'L' && m !== n) {
                      assert.throws(() => solve(rfp), TypeError)
                      continue
                    }
                    assert.throws(() => solve(rfp.subarray(1)), TypeError)
                    assert.equal(solve(rfp), 0)
                    const element = (i, j) => {
                      if (trans !== 'N') return conj(stored(j, i))
                      return stored(i, j)
                    }
                    const stored = (i, j) => {
                      if (i === j && diag === 'U') return [1, 0]
                      if (uplo === 'U' ? i > j : i < j) return [0, 0]
                      return get(a.data, a.at(i, j))
                    }
                    // op(A)X or X op(A) must reproduce alpha B, with padding untouched.
                    const product = x.slice()
                    const expected = b.data.slice()
                    for (let i = 0; i < m; i++)
                      for (let j = 0; j < n; j++) {
                        let sum = [0, 0]
                        for (let k = 0; k < order; k++)
                          sum = plus(
                            sum,
                            side === 'L'
                              ? mul(element(i, k), get(x, b.at(k, j)))
                              : mul(get(x, b.at(i, k)), element(k, j)),
                          )
                        set(product, b.at(i, j), sum)
                        const rhs = mul(pair(2, 1), get(b.data, b.at(i, j)))
                        set(expected, b.at(i, j), rhs)
                      }
                    near(
                      product,
                      expected,
                      `tfsm ${side}${transr}${uplo}${trans}${diag} ${m}x${n}`,
                    )
                  }
      })
    }
  }
  smoke('scalar arguments reject invalid values before writing', () => {
    const a = Float64Array.of(1, 2)
    const one = Float64Array.of(1, 0)
    for (const bad of [new Float64Array(1), new Float32Array(2), 1])
      assert.throws(
        () => api.LAPACKE_zlaset(102, 'A', 1, 1, bad, one, a, 1),
        TypeError,
      )
    assert.throws(
      () => api.LAPACKE_dtfsm(102, 'N', 'L', 'U', 'C', 'N', 1, 1, 1, one, a, 1),
      TypeError,
    )
    assert.deepEqual([...a], [1, 2])
  })
}
