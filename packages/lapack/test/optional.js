import nodeTest from 'node:test'
import assert from 'node:assert/strict'
import {
  suite, abs, build, eye, adjoint, transpose, add, product, slice,
} from './expert.js'

// Providers bind only the routines that their library exports.
export function testOptional(api, test = nodeTest) {
  for (const prefix of 'sdcz') {
    const t = suite(api, prefix)
    const { T, complex, size, tol, raw, run, near, unitary, store, blank } = t
    const each = (ops, name, f, layouts = [101, 102]) => {
      for (const op of ops.split(' ').filter((op) => api['LAPACKE_' + prefix + op]))
        for (const layout of layouts)
          test(`${prefix}${op} ${name} in layout ${layout}`, () => f(layout, op))
    }
    const ints = (n) => new Int32Array(n)
    const seed = () => Int32Array.of(1, 2, 3, 5)
    const zero = (a, keep, label) =>
      a.forEach((row, i) =>
        row.forEach((v, j) => keep(i, j) || assert.ok(abs(v) < 50 * tol, label)),
      )
    const sorted = (x) => Array.from(x, Math.abs).sort((a, b) => b - a)
    const real = (n, scale = 1) => T.from({ length: n }, () => scale * t.random())
    const columns = (a, list) => a.map((row) => list.map((j) => row[j]))
    const form = complex ? 'un' : 'or'

    each(form + 'hr_col', 'reconstructs Householder vectors', (layout, op) => {
      for (const [m, n, nb] of [[7, 4, 2], [5, 5, 3], [6, 3, 3]]) {
        const q = slice(t.unit(m), [0, m], [0, n])
        const block = nb
        const v = store(layout, q), f = blank(layout, block, n, layout === 101 ? 2 : 1)
        const d = new T(size * n)
        run(op, layout, m, n, nb, v.data, v.ld, f.data, f.ld, d)
        const [c, vc, fc] = [eye(m, n), v.read(), f.read()].map((x) => store(102, x))
        run('gemqrt', 102, 'L', 'N', m, n, n, block, vc.data, vc.ld, fc.data, fc.ld, c.data, c.ld)
        const signs = t.vector(d).map(([x]) => x)
        assert.ok(signs.every((x) => Math.abs(abs(x) - 1) < tol))
        near(c.read(), product(q, build(n, n, (i, j) => (i === j ? signs[i] : [0, 0]))), op)
        assert.throws(() => raw(op, layout, m, n, n + 1, v.data, v.ld, f.data, f.ld, d), TypeError)
        assert.throws(() => raw(op, layout, n, m + 1, nb, v.data, v.ld, f.data, f.ld, d), TypeError)
      }
    })

    if (api['LAPACKE_' + prefix + 'lassq'])
      test(prefix + 'lassq accumulates a scaled sum of squares', () => {
        const x = new T(size * 9).fill(NaN)
        let expected = 4 * 3
        for (let i = 0; i < 5; i++)
          for (let c = 0; c < size; c++) {
            x[size * 2 * i + c] = i + c - 2
            expected += (i + c - 2) ** 2
          }
        const scale = T.of(2), sum = T.of(3)
        run('lassq', 5, x, 2, scale, sum)
        assert.ok(Math.abs((scale[0] ** 2 * sum[0]) / expected - 1) < tol)
        const big = T === Float32Array ? 1e30 : 1e300
        x.fill(big)
        scale[0] = 0
        sum[0] = 1
        run('lassq', 9, x, 1, scale, sum)
        assert.ok(Math.abs((scale[0] / big) * Math.sqrt(sum[0]) / Math.sqrt(9 * size) - 1) < tol)
        assert.throws(() => raw('lassq', 6, x, 2, scale, sum), TypeError)
      })

    each('geqpf', 'factors a pivoted matrix', (layout, op) => {
      for (const [m, n] of [[6, 4], [3, 5]]) {
        const r = Math.min(m, n), input = t.general(m, n), a = store(layout, input)
        const jpvt = ints(n), tau = new T(size * r)
        run(op, layout, m, n, a.data, a.ld, jpvt, tau)
        const f = a.read(), q = store(layout, slice(f, [0, m], [0, r]))
        run(form + 'gqr', layout, m, r, r, q.data, q.ld, tau)
        const upper = build(r, n, (i, j) => (i > j ? [0, 0] : f[i][j]))
        near(product(q.read(), upper), columns(input, [...jpvt].map((j) => j - 1)), op)
        for (let i = 1; i < r; i++) assert.ok(abs(f[i][i]) <= abs(f[i - 1][i - 1]) * (1 + tol))
      }
    })

    each('ggsvd ggsvp', 'decomposes a matrix pair', (layout, op) => {
      const n = 4
      for (const [m, p] of [[6, 5], [6, 2], [3, 5]]) {
        const wide = op === 'ggsvp' && layout === 101
        const left = t.general(m, n), right = t.general(p, n)
        const a = store(layout, left), b = store(layout, right), k = ints(1), l = ints(1)
        const [u, v, q] = [m, wide ? Math.max(m, p) : p, n].map((n) => blank(layout, n))
        const factors = [u, v, q].flatMap((x) => [x.data, x.ld])
        const alpha = new T(n), beta = new T(n), pivots = ints(n), eps = 100 * (T === Float32Array ? 2 ** -23 : 2 ** -52)
        if (op === 'ggsvd')
          run(op, layout, 'U', 'V', 'Q', m, n, p, k, l, a.data, a.ld, b.data, b.ld, alpha, beta, ...factors, pivots)
        else {
          const call = () =>
            raw(op, layout, 'U', 'V', 'Q', m, p, n, a.data, a.ld, b.data, b.ld, eps, eps, k, l, ...factors)
          if (wide && p > m) {
            assert.throws(call, TypeError)
            continue
          }
          assert.equal(call(), 0)
        }
        const [U, V, Q] = [u.read(), slice(v.read(), [0, p], [0, p]), q.read()]
        for (const x of [U, V, Q]) unitary(x, op)
        assert.equal(l[0], Math.min(p, n))
        assert.equal(k[0], Math.min(m, n - l[0]))
        const x = product(adjoint(U), left, Q), y = product(adjoint(V), right, Q)
        if (op === 'ggsvp') {
          near(a.read(), x, op + ' A')
          near(b.read(), y, op + ' B')
          continue
        }
        const end = Math.min(m, k[0] + l[0])
        // Applying the exchanges in IWORK sorts ALPHA.
        const order = alpha.slice()
        for (let i = k[0]; i < end; i++) {
          const j = pivots[i] - 1
          ;[order[i], order[j]] = [order[j], order[i]]
          assert.ok(i === k[0] || order[i] <= order[i - 1])
        }
        for (let i = 0; i < k[0] + l[0]; i++)
          assert.ok(Math.abs(alpha[i] ** 2 + beta[i] ** 2 - 1) < 10 * tol, op + ' cosines')
        for (let i = k[0]; i < end; i++)
          near(
            [x[i].map((z) => z.map((w) => w * beta[i]))],
            [y[i - k[0]].map((z) => z.map((w) => w * alpha[i]))],
            op + ' quotients',
          )
        zero(x, (i) => i < end, op)
        zero(y, (i) => i < l[0], op)
      }
    })

    each('lagge', 'generates a band matrix with given singular values', (layout, op) => {
      for (const [m, n, kl, ku] of [[6, 4, 1, 2], [4, 6, 3, 0], [5, 5, 4, 4]]) {
        const d = real(Math.min(m, n), 5), a = blank(layout, m, n), iseed = seed()
        run(op, layout, m, n, kl, ku, d, a.data, a.ld, iseed)
        const out = a.read()
        t.closeTo(t.singular(out), sorted(d), op)
        zero(out, (i, j) => i - j <= kl && j - i <= ku, op + ' band')
        assert.notDeepEqual([...iseed], [...seed()])
        assert.throws(() => raw(op, layout, m, n, m, ku, d, a.data, a.ld, seed()), TypeError)
        assert.throws(() => raw(op, layout, m, n, kl, ku, d, a.data, a.ld, ints(4)), TypeError)
      }
    })

    each('lagsy laghe', 'generates a matrix with given eigenvalues', (layout, op) => {
      const n = 6
      for (const k of [1, 2, 5]) {
        const d = real(n, 3), a = blank(layout, n)
        run(op, layout, n, k, d, a.data, a.ld, seed())
        const out = a.read()
        near(out, op === 'laghe' ? adjoint(out) : transpose(out), op + ' symmetry')
        t.closeTo(t.singular(out), sorted(d), op)
        zero(out, (i, j) => Math.abs(i - j) <= k, op + ' band')
        for (const bad of [0, n])
          assert.throws(() => raw(op, layout, n, bad, d, a.data, a.ld, seed()), TypeError)
      }
    })

    each('latms', 'generates matrices with a given spectrum', (layout, op) => {
      // Column-major calls clear the padding.
      const room = (m, n, pad = layout === 101 ? 2 : 0) => blank(layout, m, n, pad)
      const make = (m, n, sym, d, mode, cond, dmax, kl, ku, pack, a) =>
        raw(op, layout, m, n, 'U', seed(), sym, d, mode, cond, dmax, kl, ku, pack, a.data, a.ld)
      for (const [m, n, kl, ku] of [[6, 4, 5, 3], [4, 6, 2, 2]]) {
        const d = real(Math.min(m, n), 4), wanted = sorted(d), a = room(m, n)
        assert.equal(make(m, n, 'N', d, 0, 1, 1, kl, ku, 'N', a), 0)
        t.closeTo(t.singular(a.read()), wanted, op)
        const e = new T(Math.min(m, n)), b = room(m, n)
        assert.equal(make(m, n, 'N', e, 3, 100, 10, kl, ku, 'N', b), 0)
        const s = t.singular(b.read())
        t.closeTo(s, sorted(e), op + ' mode 3')
        assert.ok(Math.abs(s[0] - 10) < 100 * tol && Math.abs(s[0] / s.at(-1) - 100) < 1e4 * tol)
      }
      const n = 5, k = 1, d = real(n, 4), a = room(n, n)
      for (const sym of 'SHP') {
        const x = sym === 'P' ? d.map(Math.abs) : d.slice()
        assert.equal(make(n, n, sym, x, 0, 1, 1, k, k, 'N', a), 0)
        const out = a.read()
        t.closeTo(t.singular(out), sorted(d), op + sym)
        near(out, sym === 'S' ? transpose(out) : adjoint(out), op + sym + ' symmetry')
      }
      const full = a.read(), P = d.map(Math.abs)
      for (const [pack, keep] of [['U', (i, j) => i <= j], ['L', (i, j) => i >= j]]) {
        const b = room(n, n)
        assert.equal(make(n, n, 'P', P.slice(), 0, 1, 1, k, k, pack, b), 0)
        near(b.read(), build(n, n, (i, j) => (keep(i, j) ? full[i][j] : [0, 0])), op + pack)
      }
      const lists = {
        C: full.flatMap((_, j) => full.slice(0, j + 1).map((row) => row[j])),
        R: full.flatMap((_, j) => full.slice(j).map((row) => row[j])),
      }
      const bands = { B: [0, k], Q: [k, 0], Z: [k, k] }
      for (const pack of 'CRBQZ') {
        const b = room(n, n, 0)
        const call = () => make(n, n, 'P', P.slice(), 0, 1, 1, k, k, pack, b)
        if (layout === 101) {
          assert.throws(call, TypeError)
          continue
        }
        assert.equal(call(), 0)
        if (lists[pack])
          near(t.vector(b.data).slice(0, lists[pack].length), lists[pack].map((x) => [x]), op + pack)
        else {
          const [up, down] = bands[pack], out = b.read()
          near(
            build(up + down + 1, n, (i, j) => (full[i + j - up]?.[j] ? out[i][j] : [0, 0])),
            build(up + down + 1, n, (i, j) => full[i + j - up]?.[j] ?? [0, 0]),
            op + pack,
          )
        }
      }
      if (layout === 102) {
        const short = new T(size * ((n - 1) * (n + 2) + n))
        assert.throws(() => make(n, n, 'N', d, 0, 1, 1, 2, 2, 'N', { data: short, ld: n + 2 }), TypeError)
      }
      for (const bad of [
        [n, n, 'P', d, 0, 1, 1, 1, 2, 'N'],
        [n, n - 1, 'S', d, 0, 1, 1, 1, 1, 'N'],
        [n, n, 'N', d, 0, 1, 1, 1, 0, 'N'],
        [n, n, 'N', d, 3, 0.5, 1, 2, 2, 'N'],
        [n, n, 'N', d, 3, NaN, 1, 2, 2, 'N'],
        [n, n, 'N', d, 0, 1, 1, 2, 2, 'U'],
        [n, n, 'N', d, 7, 1, 1, 2, 2, 'N'],
      ])
        assert.throws(() => make(...bad, a), TypeError)
    })

    // Extra-precise solvers.
    const system = (op, n, ku = 2) => {
      const kind = op.slice(0, 2)
      const shift = build(n, n, (i, j) => [i === j ? 6 : 0, 0])
      if (kind === 'ge') return add(t.general(n), shift)
      if (kind === 'gb')
        return build(n, n, (i, j) => (i - j > 1 || j - i > ku ? [0, 0] : i === j ? [4, 0] : t.value()))
      return add(kind === 'po' ? t.positive(n) : t.symmetric(n, kind === 'he'), shift)
    }
    const scaled = (a) => build(a.length, a.length, (i, j) => a[i][j].map((v) => v * 64 ** ((i === 1) + (j === 1))))
    const bandOf = (layout, a, lower, upper, extra = 0) =>
      store(layout, build(extra + lower + upper + 1, a.length, (i, j) => a[i + j - upper - extra]?.[j] ?? [0, 0]))
    const bounds = (nrhs, count) => [new T(nrhs * count + 3).fill(77), new T(nrhs * count + 3).fill(77)]
    const checkBounds = (layout, e, nrhs, count, label) => {
      for (const x of e) {
        assert.deepEqual([...x.slice(nrhs * count)], [77, 77, 77], label + ' overran the bounds')
        for (let i = 0; i < nrhs; i++) {
          const at = (j) => x[layout === 101 ? i * count + j : j * nrhs + i]
          assert.equal(at(0), 1, label + ' trust')
          assert.ok(at(1) > 0 && at(1) < 1e-3, label + ' error bound')
          if (count > 2) assert.ok(at(2) > 0 && at(2) <= 1, label + ' condition')
        }
      }
    }
    const n = 6
    each('gesvxx gbsvxx posvxx sysvxx hesvxx', 'solves with error bounds', (layout, op) => {
      const general = op[0] === 'g', band = op.startsWith('gb')
      for (const fact of 'NE')
        for (const [nrhs, count, params] of [[2, 3, []], [5, 2, [-1, -1, -1]], [1, 2, [1, 20]]])
          for (const flag of general ? (complex ? 'NTC' : 'NT') : 'UL') {
            const ku = band && layout === 101 && flag !== 'N' ? 1 : 2
            const input = fact === 'E' ? scaled(system(op, n, ku)) : system(op, n, ku)
            const solution = t.general(n, nrhs)
            const matrix = flag === 'T' ? transpose(input) : flag === 'C' ? adjoint(input) : input
            const a = band ? bandOf(layout, input, 1, ku) : store(layout, input)
            const af = band ? blank(layout, 3 + ku, n) : blank(layout, n)
            const b = store(layout, product(matrix, solution)), x = blank(layout, n, nrhs)
            const equed = new Uint8Array(1), rcond = new T(1), growth = new T(1), berr = new T(nrhs)
            const e = bounds(nrhs, count), ipiv = ints(n)
            const label = `${op} ${fact}${flag} ${nrhs}x${count}`
            const call = (upper) => raw(
              op, layout, fact, flag, n, ...(band ? [1, upper] : []), nrhs, a.data, a.ld, af.data, af.ld,
              ...(op === 'posvxx' ? [] : [ipiv]), equed, ...(general ? [new T(n), new T(n)] : [new T(n)]),
              b.data, b.ld, x.data, x.ld, rcond, growth, berr, count, ...e, params.length, T.from(params.length ? params : [0]),
            )
            if (ku === 1) assert.throws(() => call(0), TypeError)
            assert.equal(call(ku), 0, label)
            near(x.read(), solution, label)
            checkBounds(layout, e, nrhs, count, label)
            assert.ok(rcond[0] > 0 && rcond[0] <= 1 + tol && growth[0] > 0, label)
            assert.ok(berr.every((v) => v < tol), label)
            const letter = String.fromCharCode(equed[0])
            assert.ok(fact === 'N' ? letter === 'N' : (general ? 'RCB' : 'Y').includes(letter), label)
            b.read()
          }
      if (op === 'gesvxx') {
        assert.throws(
          () => raw(
            op, layout, 'N', 'N', 1, 1, new T(size).fill(1), 1, new T(size), 1, ints(1), new Uint8Array(1), new T(1),
            new T(1), new T(size), 1, new T(size), 1, new T(1), new T(1), new T(1), 1, new T(3), new T(3), 0, new T(1),
          ), TypeError,
        )
        const singular = build(n, n, () => [1, 0])
        const [a, b] = [singular, build(n, 1, () => [1, 0])].map((x) => store(layout, x))
        const af = blank(layout, n), x = blank(layout, n, 1)
        const info = raw(
          op, layout, 'N', 'N', n, 1, a.data, a.ld, af.data, af.ld, ints(n), new Uint8Array(1), new T(n), new T(n),
          b.data, b.ld, x.data, x.ld, new T(1), new T(1), new T(1), 3, ...bounds(1, 3), 0, new T(1),
        )
        assert.ok(info > 0 && info <= n)
      }
    })

    each('gerfsx gbrfsx porfsx syrfsx herfsx', 'refines a perturbed solution', (layout, op) => {
      const kind = op.slice(0, 2), general = kind[0] === 'g', band = kind === 'gb'
      for (const [nrhs, count] of [[2, 3], [5, 2]])
        for (const flag of general ? (complex ? 'NTC' : 'NT') : 'UL') {
          const input = system(op, n), solution = t.general(n, nrhs)
          const matrix = flag === 'T' ? transpose(input) : flag === 'C' ? adjoint(input) : input
          const a = band ? bandOf(layout, input, 1, 2) : store(layout, input)
          const af = band ? bandOf(layout, input, 1, 2, 1) : store(layout, input), ipiv = ints(n)
          if (band) run('gbtrf', layout, n, n, 1, 2, af.data, af.ld, ipiv)
          else if (general) run('getrf', layout, n, n, af.data, af.ld, ipiv)
          else run(kind + 'trf', layout, flag, n, af.data, af.ld, ...(kind === 'po' ? [] : [ipiv]))
          const b = store(layout, product(matrix, solution))
          const x = store(layout, build(n, nrhs, (i, j) => solution[i][j].map((v) => v * (1 + 1e-4))))
          const rcond = new T(1), berr = new T(nrhs), e = bounds(nrhs, count)
          const scales = new T(n).fill(1), label = `${op} ${flag} ${nrhs}x${count}`
          const info = raw(
            op, layout, flag, 'N', n, ...(band ? [1, 2] : []), nrhs, a.data, a.ld, af.data, af.ld,
            ...(kind === 'po' ? [] : [ipiv]), scales, ...(general ? [scales] : []), b.data, b.ld, x.data, x.ld,
            rcond, berr, count, ...e, 0, new T(1),
          )
          assert.equal(info, 0, label)
          near(x.read(), solution, label)
          checkBounds(layout, e, nrhs, count, label)
          assert.ok(rcond[0] > 0 && rcond[0] <= 1 + tol)
        }
    }, [102])

    each('gecxx', 'approximates a matrix from its own columns', (layout, op) => {
      const m = 7
      const call = (n, input, { fact = 'X', usesd = 'N', rows = ints(m), cols = ints(n), max = n, abstol = -1, reltol = -1 }) => {
        const r = Math.min(m, n), used = fact !== 'P', full = fact === 'X'
        const a = store(layout, input), one = () => new T(1), k = ints(1)
        const ld = (rows, cols, on) => (layout === 101 ? cols : on ? rows : 1)
        const empty = (cols) => ({ data: new T(size), ld: ld(m, cols, false), read: () => null })
        const c = used ? blank(layout, m, n) : empty(n)
        const qrc = full ? blank(layout, m, r) : empty(r)
        const x = full ? blank(layout, m, n) : empty(n)
        const norms = [one(), one(), one()], ipiv = ints(m), jpiv = ints(n)
        const info = raw(
          op, layout, fact, usesd, m, n, rows, cols, max, abstol, reltol, a.data, a.ld, k, ...norms,
          ipiv, jpiv, new T(size * r), c.data, c.ld, qrc.data, qrc.ld, x.data, x.ld,
        )
        return { info, k: k[0], norms: norms.map(([v]) => v), ipiv, jpiv: [...jpiv].map((j) => j - 1), c: c.read(), x: x.read(), a: a.read() }
      }
      for (const n of [5, 9]) {
        const input = t.general(m, n), r = Math.min(m, n)
        const all = call(n, input, {})
        assert.equal(all.info, 0)
        assert.equal(all.k, r)
        near(columns(all.c, [...Array(r).keys()]), columns(input, all.jpiv.slice(0, r)), op + ' C')
        near(
          product(columns(all.c, [...Array(r).keys()]), all.x.slice(0, r)),
          input, op + ' reconstruction',
        )
        const three = [0, 1, 2]
        const some = call(n, input, { usesd: 'C', cols: Int32Array.from({ length: n }, (_, j) => (j === 3 ? 1 : j === 1 ? -1 : 0)), max: 2 })
        assert.equal(some.info, 0)
        assert.equal(some.k, 3)
        assert.equal(some.jpiv[0], 3)
        assert.equal(some.jpiv[n - 1], 1)
        const C = columns(some.c, three)
        near(C, columns(input, some.jpiv.slice(0, 3)), op + ' selected columns')
        const residual = add(input, product(C, some.x.slice(0, 3)), -1)
        near(product(adjoint(C), residual), build(3, n, () => [0, 0]), op + ' normal equations')
        const rows = Int32Array.from({ length: m }, (_, i) => (i === 2 ? -1 : 0))
        const less = call(n, input, { usesd: 'A', rows, fact: 'C', max: 3 })
        assert.equal(less.info, 0)
        assert.equal(less.ipiv[m - 1], 3)
        near(columns(less.c, three), columns(input, less.jpiv.slice(0, 3)), op + ' deselected row')
        const only = call(n, input, { fact: 'P', max: 3 })
        assert.equal(only.info, 0)
        assert.deepEqual([...only.jpiv].sort((a, b) => a - b), [...Array(n).keys()])
        if (n > m) continue
        const low = call(n, product(t.general(m, 2), t.general(2, n)), { fact: 'P', reltol: 100 * tol })
        assert.equal(low.k, 2)
        assert.ok(low.norms[1] <= 100 * tol)
        assert.throws(() => call(n, input, { abstol: NaN }), TypeError)
        assert.throws(() => call(n, input, { reltol: NaN }), TypeError)
        assert.throws(
          () => call(n, input, { usesd: 'A', rows: ints(m).fill(-1, 1), cols: ints(n).fill(1) }), TypeError,
        )
      }
    })

    each('gesvdmr3 gesvdx', 'computes selected singular triplets', (layout, op) => {
      for (const [m, n] of [[7, 4], [4, 7], [5, 5], [30, 3]]) {
        const r = Math.min(m, n), input = t.general(m, n), wanted = t.singular(input)
        const call = (range, vl, vu, il, iu, job = 'V') => {
          const a = store(layout, input), s = new T(r), ns = ints(1)
          const u = blank(layout, m, r), vt = blank(layout, r, n)
          const info = raw(
            op, layout, job, job, range, m, n, a.data, a.ld, vl, vu, il, iu, ns, s, u.data, u.ld, vt.data, vt.ld, ints(12 * r),
          )
          assert.equal(info, 0)
          return { s: [...s.slice(0, ns[0])], u: slice(u.read(), [0, m], [0, ns[0]]), vt: vt.read().slice(0, ns[0]) }
        }
        const middle = (wanted[0] + wanted[1]) / 2
        for (const [args, from, to] of [
          [['A', 0, 1, 1, 1], 0, r],
          [['I', 0, 1, 2, r], 1, r],
          [['V', middle, 2 * wanted[0], 1, 1], 0, 1],
        ]) {
          const { s, u, vt } = call(...args)
          t.closeTo(s, wanted.slice(from, to), op + args[0])
          unitary(u, op + args[0])
          unitary(adjoint(vt), op + args[0])
          near(product(input, adjoint(vt)), u.map((row) => row.map((z, j) => z.map((v) => v * s[j]))), op + args[0])
        }
        t.closeTo(call('A', 0, 1, 1, 1, 'N').s, wanted, op + ' values')
        assert.throws(() => call('V', -1, 1, 1, 1), TypeError)
        assert.throws(() => call('V', 1, 1, 1, 1), TypeError)
        assert.throws(() => call('I', 0, 1, 1, r + 1), TypeError)
      }
    })
    if (complex) continue

    each('bdsvdmr3 bdsvdx', 'decomposes a bidiagonal matrix', (layout, op) => {
      for (const [n, uplo] of [[6, 'U'], [6, 'L'], [40, 'U'], [2, 'L']]) {
        const d = T.from({ length: n }, () => 2 + t.random()), e = real(n)
        const input = build(n, n, (i, j) => [i === j ? d[i] : (uplo === 'U' ? j - i : i - j) === 1 ? e[Math.min(i, j)] : 0, 0])
        const wanted = t.singular(input)
        const call = (range, vl, vu, il, iu) => {
          const z = blank(layout, 2 * n, n + 1), s = new T(n), ns = ints(1)
          assert.equal(
            raw(
              op, layout, uplo, 'V', range, n, d.slice(), e.slice(), vl, vu, il, iu, ns, s, z.data, z.ld,
              ...(op === 'bdsvdx' ? [ints(12 * n)] : []),
            ), 0,
          )
          const all = slice(z.read(), [0, 2 * n], [0, ns[0]])
          return [[...s.slice(0, ns[0])], all.slice(0, n), all.slice(n)]
        }
        for (const [args, from, to] of [
          [['A', 0, 1, 1, 1], 0, n],
          [['I', 0, 1, 2, n], 1, n],
          [['V', (wanted[0] + wanted[1]) / 2, 2 * wanted[0], 1, 1], 0, 1],
        ]) {
          const [s, u, v] = call(...args)
          t.closeTo(s, wanted.slice(from, to), op + args[0])
          unitary(u, op)
          unitary(v, op)
          near(product(input, v), u.map((row) => row.map(([z], j) => [z * s[j], 0])), op + args[0])
        }
        assert.throws(() => call('V', 2, 1, 1, 1), TypeError)
      }
    })

    each('stebr steds', 'solves tridiagonal eigenproblems', (layout, op) => {
      for (const n of [1, 5, 60, 150]) {
        const d = real(n), e = real(n), values = d.slice(), ref = d.slice()
        run('sterf', n, ref, e.slice())
        if (op === 'stebr') {
          run(op, n, values, e.slice())
          t.closeTo(values, ref, op)
          continue
        }
        const picks = Int32Array.from([...new Set([1, Math.ceil(n / 2), n])]), m = picks.length
        for (const isel of [picks, Int32Array.from({ length: n }, (_, i) => i + 1)]) {
          const m = isel.length, z = blank(layout, n, m), w = d.slice()
          run(op, layout, n, w, e.slice(), m, isel, z.data, z.ld)
          t.closeTo(w, ref, op)
          const x = z.read()
          unitary(x, op)
          const at = (i, j) => x[i]?.[j][0] ?? 0
          near(
            build(n, m, (i, j) => [(i ? e[i - 1] * at(i - 1, j) : 0) + d[i] * at(i, j) + e[i] * at(i + 1, j), 0]),
            build(n, m, (i, j) => [w[isel[j] - 1] * at(i, j), 0]), op,
          )
        }
        const z = blank(layout, n, m)
        for (const bad of [picks.map(() => 0), picks.map(() => n + 1), ...(m > 1 ? [picks.slice().reverse()] : [])])
          assert.throws(() => raw(op, layout, n, d.slice(), e.slice(), m, bad, z.data, z.ld), TypeError)
      }
    })
  }
}
