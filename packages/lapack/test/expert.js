import nodeTest from 'node:test'
import assert from 'node:assert/strict'

// Matrices are arrays of rows holding [re, im] pairs. Real data has im = 0.
export const times = ([a, b], [c, d]) => [a * c - b * d, a * d + b * c]
export const plus = ([a, b], [c, d]) => [a + c, b + d]
export const abs = ([a, b]) => Math.hypot(a, b)
export const build = (m, n, f) =>
  Array.from({ length: m }, (_, i) => Array.from({ length: n }, (_, j) => f(i, j)))
export const eye = (m, n = m) => build(m, n, (i, j) => [i === j ? 1 : 0, 0])
export const adjoint = (a) =>
  build(a[0].length, a.length, (i, j) => [a[j][i][0], -a[j][i][1]])
export const transpose = (a) => build(a[0].length, a.length, (i, j) => a[j][i])
export const add = (a, b, sign = 1) =>
  build(a.length, a[0].length, (i, j) => plus(a[i][j], b[i][j].map((v) => sign * v)))
export const product = (...all) =>
  all.reduce((a, b) =>
    build(a.length, b[0].length, (i, j) =>
      b.reduce((sum, _, k) => plus(sum, times(a[i][k], b[k][j])), [0, 0]),
    ),
  )
export const largest = (a) => Math.max(...a.flat().map(abs))
export const slice = (a, rows, cols) => a.slice(...rows).map((r) => r.slice(...cols))
const PAD = 77

export function suite(api, prefix) {
  const T = 'sc'.includes(prefix) ? Float32Array : Float64Array
  const complex = 'cz'.includes(prefix)
  const size = complex ? 2 : 1
  const tol = T === Float32Array ? 5e-4 : 1e-10
  const flip = complex ? 'C' : 'T'
  const raw = (op, ...args) => api['LAPACKE_' + prefix + op](...args)
  const run = (op, ...args) => assert.equal(raw(op, ...args), 0, prefix + op)
  let state = 7
  const random = () => ((state = (state * 48271) % 2147483647) / 2147483647) * 2 - 1
  const value = () => [random(), complex ? random() : 0]
  const general = (m, n = m) => build(m, n, value)
  const triangle = (n, shift = 3) =>
    build(n, n, (i, j) => (i > j ? [0, 0] : i === j ? [shift + i, 0] : value()))
  const symmetric = (n, hermitian) => {
    const a = general(n)
    return add(a, hermitian ? adjoint(a) : transpose(a))
  }
  const positive = (n) => {
    const a = general(n)
    return add(product(a, adjoint(a)), eye(n))
  }
  // Every buffer has padding. Read checks that the call left it unchanged.
  const store = (layout, a, Type = T, pad = 2) => {
    const m = a.length, n = a[0].length
    const ld = (layout === 101 ? n : m) + pad
    const data = new Type(size * ld * (layout === 101 ? m : n)).fill(PAD)
    const at = (i, j) => size * (layout === 101 ? i * ld + j : j * ld + i)
    a.forEach((row, i) => row.forEach((v, j) => data.set(v.slice(0, size), at(i, j))))
    return {
      data,
      ld,
      read() {
        const seen = new Set()
        const out = build(m, n, (i, j) => {
          const k = at(i, j)
          for (let c = 0; c < size; c++) seen.add(k + c)
          return [data[k], complex ? data[k + 1] : 0]
        })
        data.forEach((v, i) => seen.has(i) || assert.equal(v, PAD, 'padding changed'))
        return out
      },
    }
  }
  const blank = (layout, m, n = m, pad) => store(layout, build(m, n, () => [0, 0]), T, pad)
  const vector = (x) => build(x.length / size, 1, (i) => [x[size * i], complex ? x[2 * i + 1] : 0])
  const near = (a, b, label) => {
    assert.equal(a.length, b.length)
    const error = largest(add(a, b, -1))
    assert.ok(
      error <= tol * Math.max(1, largest(b)),
      `${prefix}${label}: error ${error}`,
    )
  }
  const unitary = (q, label) =>
    near(product(adjoint(q), q), eye(q[0].length), label + ' orthogonality')
  const diagonal = (m, n, d) => build(m, n, (i, j) => [i === j ? d[i] : 0, 0])
  const closeTo = (a, b, label) =>
    near([...a].map((v) => [[v, 0]]), [...b].map((v) => [[v, 0]]), label)
  const singular = (a) => {
    const m = a.length, n = a[0].length, s = new T(Math.min(m, n))
    const x = store(102, a), u = new T(size)
    run('gesdd', 102, 'N', m, n, x.data, x.ld, s, u, 1, u.slice(), 1)
    return s
  }
  const unit = (n) => {
    const q = store(102, general(n)), tau = new T(size * n)
    run('geqrf', 102, n, n, q.data, q.ld, tau)
    run(complex ? 'ungqr' : 'orgqr', 102, n, n, n, q.data, q.ld, tau)
    return q.read()
  }
  return {
    T, complex, size, tol, flip, raw, run, random, value, general, triangle, symmetric,
    positive, store, blank, vector, near, unitary, diagonal, closeTo, singular, unit,
  }
}

export function testExpert(api, test = nodeTest, unavailable = {}) {
  for (const prefix of 'sdcz') {
    const t = suite(api, prefix)
    const { T, complex, size, tol, flip, raw, run, near, unitary, store, blank } = t
    const each = (name, f, layouts = [101, 102]) => {
      for (const layout of layouts)
        test(`${prefix}${name} in layout ${layout}`, () => f(layout))
    }
    const ints = (n) => new Int32Array(n)
    const supported = (...ops) => ops.every((op) =>
      !Object.hasOwn(unavailable, 'LAPACKE_' + prefix + op),
    )

    each('gees and geesx order the Schur form with a callback', (layout) => {
      const n = 6, input = t.general(n)
      for (const op of ['gees', 'geesx'])
        for (const sort of ['N', 'S'])
          for (const jobvs of ['V', 'N']) {
            const a = store(layout, input), v = blank(layout, jobvs === 'V' ? n : 1, n)
            const w = complex ? [new T(2 * n)] : [new T(n), new T(n)]
            const sdim = ints(1), conditions = [new T(1), new T(1)]
            const call = (select) =>
              raw(
                op, layout, jobvs, sort, select, ...(op === 'geesx' ? [sort === 'S' ? 'B' : 'N'] : []), n,
                a.data, a.ld, sdim, ...w, v.data, v.ld, ...(op === 'geesx' ? conditions : []),
              )
            if (sort === 'S') {
              assert.throws(() => call(null), TypeError)
              const stop = new Error('stop')
              assert.throws(() => call(() => { throw stop }), (e) => e === stop)
              near(a.read(), input, op + ' input after an exception')
            }
            if (op === 'geesx')
              assert.throws(
                () => raw(op, layout, jobvs, 'N', null, 'B', n, a.data, a.ld, sdim, ...w, v.data, v.ld, ...conditions),
                TypeError,
              )
            assert.equal(call(sort === 'S' ? (re) => re > 0 : null), 0)
            const s = a.read()
            const re = Array.from({ length: n }, (_, i) => w[0][size * i])
            const wanted = re.filter((x) => x > 0).length
            if (sort === 'S') {
              assert.equal(sdim[0], wanted)
              assert.ok(re.every((x, i) => x > 0 === i < wanted))
              if (op === 'geesx' && wanted && wanted < n)
                assert.ok(conditions.every(([x]) => x > 0))
            }
            for (let i = 0; i < n; i++)
              for (let j = 0; j < i - (complex ? 0 : 1); j++)
                assert.ok(t.tol > Math.hypot(...s[i][j]))
            if (jobvs === 'V') {
              const q = v.read()
              unitary(q, op)
              near(product(q, s, adjoint(q)), input, op)
            }
          }
    })

    each('gges, gges3 and ggesx order the generalized Schur form', (layout) => {
      const n = 5, left = t.general(n), right = add(t.general(n), eye(n))
      for (const op of ['gges', 'gges3', 'ggesx']) {
        const a = store(layout, left), b = store(layout, right)
        const vsl = blank(layout, n), vsr = blank(layout, n)
        const alpha = complex ? [new T(2 * n)] : [new T(n), new T(n)]
        const beta = new T(size * n), sdim = ints(1), e = new T(2), v = new T(2)
        const calls = []
        const select = (...x) => {
          assert.equal(x.length, complex ? 4 : 3)
          calls.push(x)
          return x[0] * x.at(complex ? 2 : -1) + (complex ? x[1] * x[3] : 0) > 0
        }
        const call = (select) =>
          raw(
            op, layout, 'V', 'V', 'S', select, ...(op === 'ggesx' ? ['B'] : []), n,
            a.data, a.ld, b.data, b.ld, sdim, ...alpha, beta, vsl.data, vsl.ld,
            vsr.data, vsr.ld, ...(op === 'ggesx' ? [e, v] : []),
          )
        assert.throws(() => call(null), TypeError)
        assert.equal(call(select), 0)
        assert.ok(calls.length >= n)
        const l = vsl.read(), r = vsr.read()
        unitary(l, op)
        unitary(r, op)
        near(product(l, a.read(), adjoint(r)), left, op + ' A')
        near(product(l, b.read(), adjoint(r)), right, op + ' B')
        const chosen = Array.from({ length: n }, (_, i) =>
          complex
            ? alpha[0][2 * i] * beta[2 * i] + alpha[0][2 * i + 1] * beta[2 * i + 1] > 0
            : alpha[0][i] * beta[i] > 0,
        )
        assert.equal(sdim[0], chosen.filter(Boolean).length)
        assert.ok(chosen.every((x, i) => x === i < sdim[0]))
      }
    })

    if (supported('gejsv')) each('gejsv reconstructs tall matrices for every vector job', (layout) => {
      for (const [m, n] of [[6, 4], [4, 4], [3, 1]]) {
        const input = t.general(m, n), s = t.singular(input)
        for (const joba of 'CEFGAR')
          for (const jobu of 'UFN')
            for (const jobv of jobu === 'N' ? 'VN' : 'VJN') {
              const a = store(layout, input), sva = new T(n), stat = new T(7), istat = ints(3)
              const u = blank(layout, jobu === 'N' ? 1 : m, jobu === 'N' ? 1 : jobu === 'F' ? m : n)
              const v = blank(layout, jobv === 'N' ? 1 : n, n)
              run(
                'gejsv', layout, joba, jobu, jobv, 'N', 'N', 'N', m, n, a.data, a.ld, sva,
                u.data, u.ld, v.data, v.ld, stat, istat,
              )
              const label = 'gejsv ' + [m, n, joba, jobu, jobv]
              const values = sva.map((x) => (x * stat[0]) / stat[1])
              t.closeTo(values, s, label)
              assert.equal(istat[0], n)
              if (jobu !== 'N') unitary(u.read(), label)
              if (jobv !== 'N') unitary(v.read(), label)
              if (jobu !== 'N' && jobv !== 'N') {
                const thin = slice(u.read(), [0, m], [0, n])
                near(product(thin, t.diagonal(n, n, values), adjoint(v.read())), input, label)
              }
            }
      }
      const x = () => new T(size * 16)
      for (const [jobv, m, n] of [['N', 2, 3], ['J', 3, 3]])
        assert.throws(
          () => raw('gejsv', layout, 'C', 'N', jobv, 'N', 'N', 'N', m, n, x(), 3, new T(4), x(), 1, x(), 3, new T(7), ints(3)),
          TypeError,
        )
    })

    if (supported('gesvj')) each('gesvj applies Jacobi rotations to columns', (layout) => {
      const m = 6, n = 4
      for (const joba of 'GUL')
        for (const jobv of 'VAN') {
          const full = t.general(m, n)
          const input = build(m, n, (i, j) =>
            (joba === 'U' && i > j) || (joba === 'L' && i < j) ? [0, 0] : full[i][j],
          )
          const a = store(layout, input), sva = new T(n), stat = new T(6)
          // Complex kernels normalize the accumulated columns, so start from an isometry.
          const start = complex ? slice(t.unit(5), [0, 5], [0, n]) : t.general(5, n)
          const v = jobv === 'A' ? store(layout, start) : blank(layout, jobv === 'V' ? n : 1, n)
          run('gesvj', layout, joba, 'U', jobv, m, n, a.data, a.ld, sva, 5, v.data, v.ld, stat)
          const values = sva.map((x) => x * stat[0])
          t.closeTo(values, t.singular(input), 'gesvj ' + joba + jobv)
          unitary(a.read(), 'gesvj')
          const us = product(a.read(), t.diagonal(n, n, values))
          if (jobv === 'V') near(product(us, adjoint(v.read())), input, 'gesvj ' + joba)
          // The final V is start * V, and V * sigma = A^H U.
          if (jobv === 'A')
            near(product(v.read(), t.diagonal(n, n, values)), product(start, adjoint(input), a.read()), 'gesvj A')
          for (const huge of [Infinity, T === Float32Array ? 3.4e38 : 1.7e308]) {
            const x = a.data.slice()
            x[0] = huge
            assert.throws(
              () => raw('gesvj', layout, joba, 'N', jobv, m, n, x, a.ld, sva, 5, v.data, v.ld, stat),
              TypeError,
            )
          }
          stat[0] = 1
          assert.throws(
            () => raw('gesvj', layout, joba, 'C', jobv, m, n, a.data, a.ld, sva, 5, v.data, v.ld, stat),
            TypeError,
          )
        }
    })

    each('gesvdq reveals rank and reconstructs', () => {
      const m = 6, n = 4
      const some = t.general(m, n)
      const low = build(m, n, (i, j) => (j % 2 ? some[i][j] : [0, 0]))
      for (const [input, rank] of [[t.general(m, n), n], [low, 2]])
        for (const joba of 'HAME')
          for (const jobp of 'NP')
            for (const [jobu, jobv] of ['SA', 'AA', 'UV', 'RR', 'NN', 'NA', 'FV']) {
              const label = 'gesvdq ' + [rank, joba, jobp, jobu, jobv]
              const full = jobu === 'A' ? m : n
              const a = store(102, input), s = new T(n), numrank = ints(1)
              const u = blank(102, jobu === 'N' ? 1 : jobu === 'F' ? n : m, jobu === 'N' ? 1 : full)
              const v = blank(102, jobv === 'N' && joba !== 'E' ? 1 : n)
              run('gesvdq', 102, joba, jobp, 'N', jobu, jobv, m, n, a.data, a.ld, s, u.data, u.ld, v.data, v.ld, numrank)
              t.closeTo(s, t.singular(input), label)
              assert.equal(numrank[0], rank, label)
              const k = numrank[0]
              if ('SAUR'.includes(jobu) && jobv !== 'N') {
                const us = slice(u.read(), [0, m], [0, k]), vt = slice(v.read(), [0, k], [0, n])
                near(product(us, t.diagonal(k, k, s), vt), input, label)
              }
            }
      const x = () => new T(size * 16)
      assert.throws(
        () => raw('gesvdq', 101, 'H', 'N', 'N', 'N', 'N', 2, 2, x(), 2, new T(2), x(), 1, x(), 1, ints(1)),
        TypeError,
      )
      for (const [first, jobu, jobv] of [[1, 'R', 'V'], [Infinity, 'N', 'N'], [NaN, 'N', 'N']]) {
        const a = x()
        a[0] = first
        assert.throws(
          () => raw('gesvdq', 102, 'H', 'N', 'N', jobu, jobv, 2, 2, a, 2, new T(2), x(), 2, x(), 2, ints(1)),
          TypeError,
        )
      }
    }, [102])

    each('gemqr and gemlq apply factors from geqr and gelq', (layout) => {
      const m = 7, n = 4, k = 3
      const q = (op, factor, rows, cols, side, trans, c) => {
        const a = store(layout, factor)
        const query = new T(size * 5)
        const make = op === 'gemqr' ? 'geqr' : 'gelq'
        // The first entry of T returns the optimal length.
        const probe = store(layout, factor)
        assert.ok([0, -7, -8].includes(raw(make, layout, rows, cols, probe.data, probe.ld, new T(size * 2000), 2000)))
        const f = new T(size * 2000)
        run(make, layout, rows, cols, a.data, a.ld, f, 2000)
        const x = store(layout, c)
        const call = (header) =>
          raw(op, layout, side, trans, c.length, c[0].length, Math.min(rows, cols), a.data, a.ld, header, 2000, x.data, x.ld)
        for (const [index, bad] of [[1, 0], [1, NaN], [1, 1e6], [2, 0], [2, 99], [2, Infinity]]) {
          const header = f.slice()
          header[size * index] = bad
          assert.throws(() => call(header), TypeError, op + index + bad)
        }
        assert.throws(() => call(query), TypeError)
        assert.equal(call(f), 0)
        return { x: x.read(), a: a.read() }
      }
      for (const trans of ['N', flip]) {
        const op = (x) => (trans === 'N' ? x : adjoint(x))
        const tall = t.general(m, k)
        const Q = q('gemqr', tall, m, k, 'L', 'N', eye(m))
        unitary(Q.x, 'gemqr')
        const r = build(m, k, (i, j) => (i > j ? [0, 0] : Q.a[i][j]))
        near(product(Q.x, r), tall, 'gemqr')
        let c = t.general(m, n)
        near(q('gemqr', tall, m, k, 'L', trans, c).x, product(op(Q.x), c), 'gemqr L')
        c = t.general(n, m)
        near(q('gemqr', tall, m, k, 'R', trans, c).x, product(c, op(Q.x)), 'gemqr R')
        const wide = t.general(k, m)
        const P = q('gemlq', wide, k, m, 'L', 'N', eye(m))
        const l = build(k, m, (i, j) => (i < j ? [0, 0] : P.a[i][j]))
        near(product(l, P.x), wide, 'gemlq')
        c = t.general(m, n)
        near(q('gemlq', wide, k, m, 'L', trans, c).x, product(op(P.x), c), 'gemlq L')
        c = t.general(m, m)
        near(q('gemlq', wide, k, m, 'R', trans, c).x, product(c, op(P.x)), 'gemlq R')
        c = t.general(n, m)
        const right = () => q('gemlq', wide, k, m, 'R', trans, c).x
        if (layout === 101) assert.throws(right, TypeError)
        else near(right(), product(c, op(P.x)), 'gemlq rectangular R')
      }
    })

    each('gemqr checks the workspace of blocked factors', () => {
      const m = 9000, n = 20, tsize = 20000
      const a = new T(size * m * n).map(() => t.random())
      const input = a.slice(), f = new T(size * tsize)
      run('geqr', 102, m, n, a, m, f, tsize)
      const mb = f[size], nb = f[2 * size]
      const step = mb - n
      const used = 5 + nb * n * (step > 0 && mb < m ? Math.ceil((m - n) / step) : 1)
      const call = (length) => raw('gemqr', 102, 'L', flip, m, n, n, a, m, f, length, input, m)
      assert.throws(() => call(used - 1), TypeError)
      assert.equal(call(used), 0)
      // Q^H A must equal R.
      let error = 0
      for (let j = 0; j < n; j++)
        for (let i = 0; i < m; i++)
          for (let c = 0; c < size; c++) {
            const k = size * (j * m + i) + c
            error = Math.max(error, Math.abs(input[k] - (i > j ? 0 : a[k])))
          }
      assert.ok(error < 100 * tol, 'blocked gemqr error ' + error)
    }, [102])

    each((complex ? 'un' : 'or') + 'gtsqr_row forms Q from row blocks', () => {
      const m = 11, n = 3, nb = 2
      const name = (complex ? 'un' : 'or') + 'gtsqr_row'
      for (const mb of [4, 5, 7, 12]) {
        const input = t.general(m, n), a = store(102, input)
        const step = mb - n, blocks = Math.max(1, Math.ceil((m - n) / step))
        const f = new T(size * nb * n * blocks)
        const first = Math.min(m, mb)
        run('geqrt', 102, first, n, nb, a.data, a.ld, f, nb)
        const top = a.data.subarray(0, size * (a.ld * (n - 1) + n))
        // Factor each following block against R, as LATSQR does.
        for (let row = first, i = 1; row < m; row += step, i++) {
          const rows = Math.min(step, m - row)
          const r = new T(size * n * n), b = new T(size * rows * n)
          for (let j = 0; j < n; j++) {
            r.set(top.subarray(size * j * a.ld, size * (j * a.ld + n)), size * j * n)
            const k = size * (j * a.ld + row)
            b.set(a.data.subarray(k, k + size * rows), size * j * rows)
          }
          run('tpqrt', 102, rows, n, 0, nb, r, n, b, rows, f.subarray(size * i * nb * n), nb)
          for (let j = 0; j < n; j++) {
            a.data.set(r.subarray(size * j * n, size * (j * n + j + 1)), size * j * a.ld)
            a.data.set(b.subarray(size * j * rows, size * (j + 1) * rows), size * (j * a.ld + row))
          }
        }
        const r = slice(a.read(), [0, n], [0, n]).map((x, i) => x.map((v, j) => (i > j ? [0, 0] : v)))
        assert.throws(() => raw(name, 102, m, n, mb, nb, a.data, a.ld, f.subarray(1), nb), TypeError)
        assert.throws(() => raw(name, 102, m, n, n, nb, a.data, a.ld, f, nb), TypeError)
        run(name, 102, m, n, mb, nb, a.data, a.ld, f, nb)
        unitary(a.read(), name)
        near(product(a.read(), r), input, name + ' mb ' + mb)
      }
    }, [102])

    each('hsein computes selected left and right eigenvectors', (layout) => {
      const n = 5
      const input = build(n, n, (i, j) => (i > j + 1 ? [0, 0] : t.value()))
      const s = store(layout, input), z = blank(layout, n)
      const w = complex ? [new T(2 * n)] : [new T(n), new T(n)]
      run('hseqr', layout, 'E', 'N', n, 1, n, s.data, s.ld, ...w, z.data, z.ld)
      for (const eigsrc of 'QN') {
        const h = store(layout, input), vl = blank(layout, n), vr = blank(layout, n)
        const m = ints(1), left = ints(n), right = ints(n), values = w.map((x) => x.slice())
        run(
          'hsein', layout, 'B', eigsrc, 'N', ints(n).fill(1), n, h.data, h.ld, ...values,
          vl.data, vl.ld, vr.data, vr.ld, n, m, left, right,
        )
        assert.equal(m[0], n)
        const R = vr.read(), L = vl.read()
        for (let j = 0; j < n; j++) {
          const lambda = complex ? [values[0][2 * j], values[0][2 * j + 1]] : [values[0][j], values[1][j]]
          const pair = !complex && lambda[1] !== 0
          const pick = (v) => v.map((row) => [pair ? [row[j][0], row[j + 1][0]] : row[j]])
          const x = pick(R), y = pick(L)
          near(product(input, x), x.map(([v]) => [times(lambda, v)]), 'hsein right')
          const conj = [lambda[0], -lambda[1]]
          near(product(adjoint(input), y), y.map(([v]) => [times(conj, v)]), 'hsein left')
          if (pair) j++
        }
      }
      const one = () => blank(layout, n)
      const bad = (initv, values, mm = n) => {
        const h = store(layout, input), l = one(), r = one()
        return raw('hsein', layout, 'R', 'N', initv, ints(n).fill(1), n, h.data, h.ld, ...values, l.data, l.ld, r.data, r.ld, mm, ints(1), ints(n), ints(n))
      }
      assert.throws(() => bad('N', w, n - 1), TypeError)
      if (layout === 101) assert.throws(() => bad('U', w), TypeError)
      // An unpaired complex eigenvalue makes the kernel read past SELECT.
      if (!complex) assert.throws(() => bad('N', [w[0], new T(n).fill(0).with(n - 1, 1)]), TypeError)
    })

    each('stein computes vectors for the blocks from stebz', (layout) => {
      const n = 6
      const d = T.from({ length: n }, () => 3 * t.random()), e = T.from({ length: n }, () => t.random())
      e[2] = 0
      const m = ints(1), nsplit = ints(1), w = new T(n), iblock = ints(n), isplit = ints(n)
      const real = 'sc'.includes(prefix) ? 's' : 'd'
      assert.equal(
        api['LAPACKE_' + real + 'stebz']('A', 'B', n, 0, 0, 1, n, 0, d, e, m, nsplit, w, iblock, isplit),
        0,
      )
      assert.equal(nsplit[0], 2)
      const z = blank(layout, n)
      const call = (block, split) =>
        raw('stein', layout, n, d, e, n, w, block, split, z.data, z.ld, ints(n))
      for (const [i, bad] of [[0, 0], [n - 1, 1], [n - 1, n + 1]])
        assert.throws(() => call(iblock.with(i, bad), isplit), TypeError)
      for (const bad of [0, 7]) assert.throws(() => call(iblock, isplit.with(0, bad)), TypeError)
      w.reverse()
      assert.throws(() => call(ints(n).fill(1), isplit), TypeError)
      w.reverse()
      assert.equal(call(iblock, isplit), 0)
      const tri = build(n, n, (i, j) => [i === j ? d[i] : Math.abs(i - j) === 1 ? e[Math.min(i, j)] : 0, 0])
      unitary(z.read(), 'stein')
      near(product(tri, z.read()), product(z.read(), t.diagonal(n, n, w)), 'stein')
    })

    each('tgsja completes the generalized SVD from ggsvp3', (layout) => {
      const m = 5, p = 3, n = 4
      const left = t.general(m, n), right = t.general(p, n)
      const a = store(layout, left), b = store(layout, right)
      const u = blank(layout, m), v = blank(layout, p), q = blank(layout, n)
      const k = ints(1), l = ints(1), cycles = ints(1), alpha = new T(n), beta = new T(n)
      run('ggsvp3', layout, 'U', 'V', 'Q', m, p, n, a.data, a.ld, b.data, b.ld, tol, tol, k, l, u.data, u.ld, v.data, v.ld, q.data, q.ld)
      const call = (k, l) =>
        raw('tgsja', layout, 'U', 'V', 'Q', m, p, n, k, l, a.data, a.ld, b.data, b.ld, tol / 100, tol / 100, alpha, beta, u.data, u.ld, v.data, v.ld, q.data, q.ld, cycles)
      assert.throws(() => call(k[0], p + 1), TypeError)
      assert.throws(() => call(n, l[0]), TypeError)
      assert.equal(call(k[0], l[0]), 0)
      const rank = k[0] + l[0]
      assert.equal(rank, n)
      const r = build(n, n, (i, j) => (i > j ? [0, 0] : a.read()[i][j]))
      for (const x of [u, v, q]) unitary(x.read(), 'tgsja')
      near(product(adjoint(u.read()), left, q.read()), product(t.diagonal(m, n, alpha), r), 'tgsja A')
      const s = build(p, n, (i, j) => [j === i + k[0] ? beta[j] : 0, 0])
      near(product(adjoint(v.read()), right, q.read()), product(s, r), 'tgsja B')
    })

    if (prefix === 'd' || prefix === 'z')
      each('mixed-precision solvers refine to double precision', (layout) => {
        const low = prefix === 'd' ? 's' : 'c'
        for (const op of ['gesv', 'posv'])
          for (const uplo of op === 'gesv' ? [null] : ['U', 'L']) {
            const n = 5, input = op === 'gesv' ? add(t.general(n), eye(n)) : t.positive(n)
            const rhs = t.general(n, 2)
            const a = store(layout, input), b = store(layout, rhs), x = blank(layout, n, 2)
            const iter = ints(1)
            const call = () =>
              raw(
                low + op, layout, ...(uplo ? [uplo] : []), n, 2, a.data, a.ld,
                ...(uplo ? [] : [ints(n)]), b.data, b.ld, x.data, x.ld, iter,
              )
            assert.equal(call(), 0)
            assert.ok(iter[0] >= 0)
            near(product(input, x.read()), rhs, low + op)
            near(b.read(), rhs, low + op + ' right-hand side')
            a.data.fill(0)
            assert.ok(call() > 0, 'singular matrix')
          }
      })

    each('lag2 converts between precisions', (layout) => {
      const [op, Other] = {
        s: ['lag2d', Float64Array], d: ['lag2s', Float32Array],
        c: ['lag2z', Float64Array], z: ['lag2c', Float32Array],
      }[prefix]
      const input = t.general(3, 2), a = store(layout, input)
      const out = store(layout, build(3, 2, () => [0, 0]), Other, 1)
      run(op, layout, 3, 2, a.data, a.ld, out.data, out.ld)
      const loose = build(3, 2, (i, j) => out.read()[i][j])
      assert.ok(largest(add(loose, input, -1)) < 1e-6)
      if ('dz'.includes(prefix)) {
        a.data[0] = 1e300
        assert.equal(raw(op, layout, 3, 2, a.data, a.ld, out.data, out.ld), 1)
      }
    })

    if (prefix !== 'c')
      each('trsyl3 solves triangular Sylvester equations', (layout) => {
        const m = 5, n = 3, left = t.triangle(m), right = t.triangle(n, 9), c = t.general(m, n)
        const apply = (x, trans) => (trans === 'N' ? x : adjoint(x))
        for (const trana of ['N', flip])
          for (const tranb of ['N', flip])
            for (const sign of [1, -1]) {
              const a = store(layout, left), b = store(layout, right), x = store(layout, c)
              const scale = new T(1)
              run('trsyl3', layout, trana, tranb, sign, m, n, a.data, a.ld, b.data, b.ld, x.data, x.ld, scale)
              const sum = add(product(apply(left, trana), x.read()), product(x.read(), apply(right, tranb)), sign)
              near(sum, c.map((row) => row.map((v) => v.map((y) => y * scale[0]))), 'trsyl3 ' + trana + tranb + sign)
            }
      })

    test(prefix + 'lacn2 estimates a one-norm by reverse communication', () => {
      const n = 5, a = t.general(n)
      const norm = Math.max(...transpose(a).map((c) => c.reduce((s, x) => s + abs(x), 0)))
      const v = new T(size * n), x = new T(size * n), est = new T(1), kase = ints(1), isave = ints(3)
      const extra = complex ? [] : [ints(n)]
      const step = () => raw('lacn2', n, v, x, ...extra, est, kase, isave)
      let count = 0
      do {
        assert.equal(step(), 0)
        if (!kase[0]) break
        const y = product(kase[0] === 1 ? a : adjoint(a), t.vector(x))
        y.forEach(([z], i) => x.set(z.slice(0, size), size * i))
      } while (++count < 20)
      assert.ok(count > 1 && count < 20)
      assert.ok(est[0] <= norm * (1 + tol) && est[0] >= norm / 3)
      kase[0] = 1
      for (const bad of [[0, 1, 1], [6, 1, 1], [4, 0, 1], [4, n + 1, 1]]) {
        isave.set(bad)
        assert.throws(step, TypeError)
      }
    })

    each('laswp applies row interchanges', (layout) => {
      const m = 5, n = 3, input = t.general(m, n)
      for (const inc of [1, 2]) {
        const [k1, k2] = [2, 4], pivots = [4, 5, 4]
        if (layout === 101) pivots[1] = 3
        const p = ints(k1 + (k2 - k1) * inc).fill(-9)
        pivots.forEach((v, i) => (p[k1 - 1 + i * inc] = v))
        const expected = input.slice()
        pivots.forEach((v, i) => {
          const row = k1 - 1 + i
          ;[expected[row], expected[v - 1]] = [expected[v - 1], expected[row]]
        })
        const a = store(layout, input)
        const call = (p) => raw('laswp', layout, n, a.data, a.ld, k1, k2, p, inc)
        assert.throws(() => call(p.subarray(1)), TypeError)
        for (const bad of [0, a.ld + 1, 100]) assert.throws(() => call(p.with(k1 - 1, bad)), TypeError)
        assert.equal(call(p), 0)
        near(a.read(), expected, 'laswp')
      }
    })

    for (const kind of complex ? ['sy', 'he'] : ['sy']) {
      const hermitian = kind === 'he' || !complex
      if (supported(...['trf', 'trs', 'sv'].map((op) => kind + op + '_aa_2stage')))
      each(kind + ' two-stage Aasen solvers', () => {
        const n = 9, input = t.symmetric(n, hermitian), rhs = t.general(n, 2)
        for (const uplo of 'UL')
          for (const ltb of [4 * n, 12 * n + 5]) {
            const a = store(102, input), b = store(102, rhs)
            const tb = new T(size * ltb), p = ints(n), p2 = ints(n)
            run(kind + 'trf_aa_2stage', 102, uplo, n, a.data, a.ld, tb, ltb, p, p2)
            const solve = (tb, p, p2) =>
              raw(kind + 'trs_aa_2stage', 102, uplo, n, 2, a.data, a.ld, tb, ltb, p, p2, b.data, b.ld)
            for (const bad of [0, NaN, n + 1000]) {
              const header = tb.slice()
              header[0] = bad
              assert.throws(() => solve(header, p, p2), TypeError)
            }
            assert.throws(() => solve(tb, p.with(0, n + 1), p2), TypeError)
            assert.throws(() => solve(tb, p, p2.with(n - 1, 0)), TypeError)
            assert.equal(solve(tb, p, p2), 0)
            near(product(input, b.read()), rhs, kind + 'trs_aa_2stage')
            const c = store(102, input), x = store(102, rhs)
            assert.throws(
              () => raw(kind + 'sv_aa_2stage', 102, uplo, n, 2, c.data, c.ld, tb, 4 * n - 1, p, p2, x.data, x.ld),
              TypeError,
            )
            run(kind + 'sv_aa_2stage', 102, uplo, n, 2, c.data, c.ld, tb, ltb, p, p2, x.data, x.ld)
            near(product(input, x.read()), rhs, kind + 'sv_aa_2stage')
          }
      }, [102])

      if (kind === 'sy')
        each('syconv converts and reverts padded matrices', (layout) => {
          const n = 6, input = t.symmetric(n, false)
          for (const uplo of 'UL') {
            const a = store(layout, input), p = ints(n), e = new T(size * n)
            run('sytrf', layout, uplo, n, a.data, a.ld, p)
            const factors = a.data.slice()
            run('syconv', layout, uplo, 'C', n, a.data, a.ld, p, e)
            a.read()
            run('syconv', layout, uplo, 'R', n, a.data, a.ld, p, e)
            assert.deepEqual(a.data, factors)
          }
        })

      if (supported(kind + 'tri2x')) each(kind + 'tri2x inverts for every block size', (layout) => {
        const n = 7, input = t.symmetric(n, hermitian)
        for (const uplo of 'UL')
          for (const nb of [1, 2, 3, n]) {
            const a = store(layout, input), p = ints(n)
            run(kind + 'trf', layout, uplo, n, a.data, a.ld, p)
            assert.throws(() => raw(kind + 'tri2x', layout, uplo, n, a.data, a.ld, p, n + 1), TypeError)
            assert.throws(() => raw(kind + 'tri2x', layout, uplo, n, a.data, a.ld, ints(n), nb), TypeError)
            run(kind + 'tri2x', layout, uplo, n, a.data, a.ld, p, nb)
            const half = a.read()
            const inverse = build(n, n, (i, j) => {
              if (uplo === 'U' ? i <= j : i >= j) return half[i][j]
              const [re, im] = half[j][i]
              return [re, hermitian ? -im : im]
            })
            near(product(input, inverse), eye(n), kind + 'tri2x ' + nb)
          }
      })
    }

    each((complex ? 'hb' : 'sb') + 'evx_2stage finds selected eigenvalues', (layout) => {
      const n = 8, op = (complex ? 'hb' : 'sb') + 'evx_2stage'
      for (const kd of [0, 1, 3])
        for (const uplo of 'UL') {
          const full = t.symmetric(n, true)
          const input = build(n, n, (i, j) => (Math.abs(i - j) > kd ? [0, 0] : full[i][j]))
          const band = build(kd + 1, n, (r, j) => {
            const i = uplo === 'U' ? j + r - kd : j + r
            return i < 0 || i >= n ? [PAD, complex ? PAD : 0] : input[i][j]
          })
          const e = store(102, input), all = new T(n)
          run(complex ? 'heev' : 'syev', 102, 'N', uplo, n, e.data, e.ld, all)
          const middle = [(all[1] + all[2]) / 2, (all[5] + all[6]) / 2]
          for (const [range, expected] of [['A', all], ['I', all.slice(1, 4)], ['V', all.slice(2, 6)]]) {
            const ab = store(layout, band), q = blank(layout, n), z = blank(layout, n)
            const m = ints(1), w = new T(n)
            run(
              op, layout, 'N', range, uplo, n, kd, ab.data, ab.ld, q.data, q.ld, ...middle,
              2, 4, 0, m, w, z.data, z.ld, ints(n),
            )
            assert.equal(m[0], expected.length)
            t.closeTo(w.slice(0, m[0]), expected, op + [kd, uplo, range])
          }
        }
    })

    const form = complex ? 'un' : 'or'
    // Each block of the transformed matrix has at most one entry per row and column.
    const sparse = (block, label) => {
      for (const line of [...block, ...transpose(block)])
        assert.ok(line.filter((v) => abs(v) > 10 * tol).length <= 1, prefix + label)
    }
    const norms = (block) =>
      transpose(block).map((c) => Math.hypot(...c.map(abs))).sort((a, b) => a - b)
    const partitions = (x, p, q) => [
      slice(x, [0, p], [0, q]), slice(x, [0, p], [q]),
      slice(x, [p], [0, q]), slice(x, [p], [q]),
    ]
    each(form + 'csd diagonalizes the four partitions', (layout) => {
      for (const [m, p, q] of [[6, 3, 2], [7, 3, 4], [6, 2, 3], [5, 4, 3], [2, 1, 1]])
        for (const trans of 'NT')
          for (const signs of 'DO') {
            const effective = trans === 'T' ? 101 : layout
            const label = form + 'csd ' + [m, p, q, trans, signs]
            const input = t.unit(m), r = Math.min(p, m - p, q, m - q)
            const blocks = partitions(input, p, q)
            const theta = new T(r)
            const call = (jobs, factors) => {
              const x = blocks.map((b) => store(effective, b))
              return raw(
                form + 'csd', layout, ...jobs, trans, signs, m, p, q,
                ...x.flatMap((b) => [b.data, b.ld]), theta,
                ...factors.flatMap((b) => [b.data, b.ld]),
              )
            }
            const factors = [p, m - p, q, m - q].map((n) => blank(effective, n))
            assert.equal(call('YYYY', factors), 0, label)
            const [u1, u2, v1, v2] = factors.map((f) => f.read())
            for (const f of [u1, u2, v1, v2]) unitary(f, label)
            const done = [
              product(adjoint(u1), blocks[0], adjoint(v1)), product(adjoint(u1), blocks[1], adjoint(v2)),
              product(adjoint(u2), blocks[2], adjoint(v1)), product(adjoint(u2), blocks[3], adjoint(v2)),
            ]
            done.forEach((b) => sparse(b, label))
            for (const angle of theta)
              for (const [b, v] of [[done[0], Math.cos(angle)], [done[2], Math.sin(angle)]])
                assert.ok(b.flat().some((x) => Math.abs(abs(x) - v) < 10 * tol), label)
            const angles = theta.slice()
            assert.equal(call('NNNN', [1, 1, 1, 1].map((n) => blank(effective, n))), 0)
            t.closeTo(theta, angles, label + ' without vectors')
          }
    })

    each(form + 'bdb and bbcsd reproduce the angles', (layout) => {
      const m = 7, p = 3, q = 2
      for (const trans of 'NT') {
        const effective = trans === 'T' ? 101 : layout
        const input = t.unit(m), blocks = partitions(input, p, q)
        const x = blocks.map((b) => store(effective, b))
        const theta = new T(q), phi = new T(q)
        const tau = [p, m - p, q, m - q].map((n) => new T(size * n))
        const reduce = (p, q) =>
          raw(form + 'bdb', layout, trans, 'D', m, p, q, ...x.flatMap((b) => [b.data, b.ld]), theta, phi, ...tau)
        assert.throws(() => reduce(p, 4), TypeError)
        assert.equal(reduce(p, q), 0)
        const u = [p, m - p, q, m - q].map((n) => store(effective, eye(n)))
        const b = Array.from({ length: 8 }, () => new T(q))
        run('bbcsd', layout, 'Y', 'Y', 'Y', 'Y', trans, m, p, q, theta, phi, ...u.flatMap((f) => [f.data, f.ld]), ...b)
        for (const f of u) unitary(f.read(), 'bbcsd')
        t.closeTo(
          Array.from(theta, Math.cos).sort((a, b) => a - b),
          Array.from(t.singular(blocks[0])).sort((a, b) => a - b),
          'bbcsd',
        )
      }
    })

    each(form + 'csd2by1 diagonalizes two stacked blocks', (layout) => {
      for (const [m, p, q] of [[6, 3, 2], [7, 2, 3], [7, 5, 3], [6, 3, 4], [2, 1, 1]]) {
        const label = form + 'csd2by1 ' + [m, p, q]
        const input = slice(t.unit(m), [0, m], [0, q])
        const blocks = [input.slice(0, p), input.slice(p)]
        const x = blocks.map((b) => store(layout, b))
        const theta = new T(Math.min(p, m - p, q, m - q))
        const factors = [p, m - p, q].map((n) => blank(layout, n))
        const call = () =>
          raw(
            form + 'csd2by1', layout, 'Y', 'Y', 'Y', m, p, q, ...x.flatMap((b) => [b.data, b.ld]),
            theta, ...factors.flatMap((b) => [b.data, b.ld]),
          )
        if (prefix === 'z' && m - p < Math.min(p, q, m - q)) {
          assert.throws(call, TypeError)
          continue
        }
        assert.equal(call(), 0)
        x.forEach((b, i) => near(b.read(), blocks[i], label + ' input'))
        const [u1, u2, v1] = factors.map((f) => f.read())
        for (const f of [u1, u2, v1]) unitary(f, label)
        const done = [product(adjoint(u1), blocks[0], adjoint(v1)), product(adjoint(u2), blocks[1], adjoint(v1))]
        done.forEach((b) => sparse(b, label))
        norms(done[0]).forEach((v, i, all) => {
          const s = norms(done[1])
          assert.ok(Math.abs(v ** 2 + s[all.length - 1 - i] ** 2 - 1) < 10 * tol, label)
        })
      }
    })

    if (!complex)
      test(prefix + 'lamch and lapy return scalars', () => {
        const epsilon = T === Float32Array ? 2 ** -24 : 2 ** -53
        assert.equal(raw('lamch', 'E'), epsilon)
        assert.equal(raw('lamch', 'P'), 2 * epsilon)
        assert.equal(raw('lamch', 'B'), 2)
        assert.equal(raw('lamch', 'O'), T === Float32Array ? (2 - 2 ** -23) * 2 ** 127 : Number.MAX_VALUE)
        assert.throws(() => raw('lamch', 'X'), TypeError)
        assert.ok(Math.abs(raw('lapy2', 3, 4) - 5) < 1e-6)
        assert.ok(Math.abs(raw('lapy3', 2, 3, 6) - 7) < 1e-6)
        assert.ok(Math.abs(raw('lapy2', 3e30, 4e30) / 5e30 - 1) < 1e-6)
      })
  }
}
