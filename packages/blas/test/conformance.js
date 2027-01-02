import nodeTest from 'node:test'
import assert from 'node:assert/strict'
export function testBlas(api, abi, test = nodeTest, smoke = test) {
  for (const [prefix, T] of [
    ['s', Float32Array],
    ['d', Float64Array],
  ]) {
    const blas = (name) => api['cblas_' + prefix + name]
    test(prefix + ' vector reductions, scaling, copying and swapping', () => {
      const x = new T([-3, 99, 4])
      const y = new T([1, 2])
      assert.equal(blas('asum')(2, x, 2), 7)
      assert.equal(blas('nrm2')(2, x, 2), 5)
      blas('scal')(2, 2, x, 2)
      assert.deepEqual([...x], [-6, 99, 8])
      blas('swap')(2, x, 2, y, 1)
      assert.deepEqual([...y], [-6, 8])
      assert.deepEqual([...x], [1, 99, 2])
      blas('copy')(2, x, 2, y, 1)
      assert.deepEqual([...y], [1, 2])
      assert.throws(() => blas('copy')(2, x, 1, x, 1), TypeError)
      assert.throws(() => blas('scal')(3, 2, x, 2), TypeError)
    })
    test(prefix + 'dot and axpy respect subarray offsets and strides', () => {
      const x = new T([99, 1, 2, 3]).subarray(1)
      const base = new T([88, 4, 5, 6, 77])
      const y = base.subarray(1, 4)
      assert.equal(blas('dot')(3, x, 1, y, 1), 32)
      assert.equal(blas('dot')(2, x, 2, y, 2), 22)
      blas('axpy')(3, 2, x, 1, y, 1)
      assert.deepEqual([...base], [88, 6, 9, 12, 77])
      assert.throws(() => blas('dot')(3, x, 2, y, 1), TypeError)
      assert.throws(() => blas('axpy')(3, 1, y, 1, y, 1), TypeError)
    })
    test(prefix + 'gemm with transpose, padding and accumulation', () => {
      const a = new T([1, 2, 3, 4, 5, 6]),
        b = new T([2, 0, 1]),
        c = new T([1, 99, 2])
      blas('gemm')(101, 111, 112, 2, 1, 3, 1, a, 3, b, 3, 2, c, 2)
      assert.deepEqual([...c], [7, 99, 18])
      assert.throws(
        () => blas('gemm')(101, 111, 112, 2, 1, 3, 1, a, 2, b, 3, 2, c, 2),
        TypeError,
      )
    })
  }
  smoke('reject invalid native inputs', () => {
    const x = new Float64Array(2)
    for (const n of [0, -1, 1.5, NaN, Infinity, 2 ** 31])
      assert.throws(() => api.cblas_ddot(n, x, 1, x, 1), TypeError)
    assert.throws(
      () => api.cblas_ddot(2, x, 1, new Float32Array(2), 1),
      TypeError,
    )
    assert.throws(() => api.cblas_ddot(2, x, 1, x, 1, 0), TypeError)
    assert.throws(() => api.cblas_ddot(2, x, 1, x), TypeError)
    if (typeof SharedArrayBuffer === 'function')
      assert.throws(
        () =>
          api.cblas_ddot(
            2,
            x,
            1,
            new Float64Array(new SharedArrayBuffer(16)),
            1,
          ),
        TypeError,
      )
    structuredClone(x.buffer, { transfer: [x.buffer] })
    assert.throws(() => api.cblas_ddot(1, x, 1, x, 1), TypeError)
  })

  if (abi === null) return

  for (const [p, r, T] of [
    ['c', 's', Float32Array],
    ['z', 'd', Float64Array],
  ]) {
    test(p + ' complex norms and conjugate transpose', () => {
      const vec = T.of(-3, 4, 0, 0)
      assert.equal(api['cblas_' + r + 'cabs1'](vec), 7)
      assert.equal(api['cblas_' + r + p + 'nrm2'](2, vec, 1), 5)
      assert.equal(api['cblas_i' + p + 'amax'](2, vec, 1), 0)
      assert.throws(() => api['cblas_' + r + 'cabs1'](new T(1)), TypeError)
      const out = new T(4)
      api['cblas_' + p + 'gemv'](
        101,
        113,
        1,
        2,
        T.of(1, 0),
        T.of(1, 2, 3, 4),
        2,
        T.of(0, 1),
        1,
        T.of(0, 0),
        out,
        1,
      )
      assert.deepEqual([...out], [2, 1, 4, 3])
    })
  }
  smoke('every generated preset accepts a minimal problem and checks each buffer', async () => {
    for (const fn of abi) {
      const args = fn.args.map((arg) => {
        if (arg.array) return new globalThis[arg.ts](5).fill(1)
        if (arg.role === 'c') return JSON.parse(arg.ts.split(' | ')[0])
        if (arg.ts !== 'number') return Number(arg.ts.split(' | ')[0])
        if (
          ['kl', 'ku'].includes(arg.id) ||
          (arg.id === 'k' &&
            [
              'tbmv',
              'tbsv',
              'sbmv',
              'complex_tbmv',
              'complex_tbsv',
              'complex_hbmv',
            ].includes(fn.family))
        )
          return 0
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
      if (fn.result !== 'void') assert.ok(Number.isFinite(result), fn.name)
    }
  })

  function close(x, y) {
    assert.equal(x.length, y.length)
    x.forEach((v, i) => assert.ok(Math.abs(v - y[i]) < 1e-4, `${v} != ${y[i]}`))
  }
  for (const T of [Float32Array, Float64Array]) {
    const prefix = T === Float32Array ? 's' : 'd'
    const blas = (name) => api['cblas_' + prefix + name]
    const dotc = T === Float32Array ? api.cblas_cdotc_sub : api.cblas_zdotc_sub
    const iamax = T === Float32Array ? api.cblas_isamax : api.cblas_idamax
    test(
      T.name + ' dense, packed, banded, triangular and complex storage',
      () => {
        const a = new T([1, 2, 3, 4, 5, 6]),
          x = new T([1, 2, 3]),
          y = new T(2)
        blas('gemv')(101, 111, 2, 3, 1, a, 3, x, 1, 0, y, 1)
        close(y, [14, 32])
        assert.throws(() =>
          blas('gemv')(101, 112, 2, 3, 1, a, 3, x, 1, 0, y, 1),
        )
        blas('spmv')(101, 121, 2, 1, new T([1, 2, 3]), x, 1, 0, y, 1)
        close(y, [5, 8])
        assert.throws(() =>
          blas('spmv')(101, 121, 2, 1, new T(2), x, 1, 0, y, 1),
        )
        blas('gbmv')(101, 111, 2, 2, 0, 0, 1, new T([3, 4]), 1, x, 1, 0, y, 1)
        close(y, [3, 8])
        blas('trsm')(
          101,
          141,
          121,
          111,
          131,
          2,
          1,
          1,
          new T([1, 1, 0, 2]),
          2,
          y,
          1,
        )
        close(y, [-1, 4])
        assert.throws(() =>
          blas('trsm')(101, 144, 121, 111, 131, 2, 1, 1, new T(4), 2, y, 1),
        )
        const z = new T([1, 2, 3, 4])
        dotc(2, z, 1, z, 1, y)
        close(y, [30, 0])
        assert.throws(() => dotc(2, x, 1, z, 1, y))
        assert.equal(iamax(3, x, 1), 2)
      },
    )
  }
}
