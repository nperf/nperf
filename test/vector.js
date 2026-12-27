import { basename } from 'node:path'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { modules, vectors } from '../shared/vector.ts'
const provider = basename(process.cwd())
const ops = {
  exp2: (x) => 2 ** x,
  add: (x, y) => x + y,
  sub: (x, y) => x - y,
  mul: (x, y) => x * y,
  div: (x, y) => x / y,
  neg: (x) => -x,
  sq: (x) => x * x,
  sve: (a) => a.reduce((s, x) => s + x, 0),
  meanv: (a) => ops.sve(a) / a.length,
  maxv: (a) => Math.max(...a),
  minv: (a) => Math.min(...a),
  rmsqv: (a) => Math.sqrt(ops.meanv(a.map(ops.sq))),
}
for (const group of modules[provider] ?? []) {
  const api = (await import('@nperf/' + provider))[group]
  for (const v of vectors.filter((v) => v.group === group)) {
    test(v.name, () => {
      const T = v.bits === 32 ? Float32Array : Float64Array
      const n = 19
      const step = group === 'vdsp' ? 2 : 1
      const x = T.from(
        { length: n * step },
        (_, i) =>
          (i + 1) / 50 + (v.op === 'acosh' ? 1 : v.op === 'abs' ? -0.5 : 0),
      )
      const y = T.from(x, (t) => 1.5 + t)
      const z = new T(v.reduce ? 1 : x.length).fill(-1)
      const args = {
        x,
        y,
        z,
        ix: 2n,
        iy: 2n,
        iz: 2n,
        n:
          group === 'vdsp'
            ? BigInt(n)
            : group === 'vforce'
              ? Int32Array.of(n)
              : n,
      }
      const run = () => api[v.name](...v.args.map((k) => args[k]))
      run()
      const reference = ops[v.op] ?? Math[v.op]
      for (let i = 0; i < z.length; i++) {
        const expected = v.reduce
          ? reference(Array.from(x).filter((_, j) => j % step === 0))
          : i % step
            ? -1
            : reference(x[i], y[i])
        assert.ok(
          Math.abs(z[i] - expected) < (v.bits === 32 ? 2e-5 : 1e-12),
          v.name + ' ' + z[i] + ' vs ' + expected,
        )
      }
      args.x = x.subarray(0, x.length - step)
      assert.throws(run)
      args.x = x
      args.z = x
      assert.throws(run)
      args.z = z
      args.n = group === 'vdsp' ? 0n : group === 'vforce' ? Int32Array.of(0) : 0
      assert.throws(run)
    })
  }
}
