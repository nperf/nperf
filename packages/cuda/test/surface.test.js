import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { blas, lapack } from '@nperf/cuda'

for (const [kind, api, prefix] of [
  ['blas', blas, 'cblas_'],
  ['lapack', lapack, 'LAPACKE_'],
]) {
  test(kind + ' metadata matches exported host bindings', () => {
    const abi = JSON.parse(
      readFileSync(new URL('../build/' + kind + '.json', import.meta.url)),
    )
    const names = abi.map((fn) => fn.name)
    if (kind === 'blas') names.push('cblas_scabs1', 'cblas_dcabs1')
    assert.deepEqual(
      names.sort(),
      Object.keys(api)
        .filter((name) => name.startsWith(prefix))
        .sort(),
    )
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
