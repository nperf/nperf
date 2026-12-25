import { testBlas } from './test-blas.js'
import { testLapack } from './test-lapack.js'
import { tests } from './suite.js'
import { measure, product } from './measure.js'
import { more } from './more.js'

const send = (data) => postMessage(data)
self.onmessage = async ({ data: { variant, smoke } }) => {
  try {
    if (!crossOriginIsolated && variant.startsWith('4-'))
      throw Error('Cross-origin isolation required')
    const start = performance.now()
    const blas = await import('./' + variant + '/index.js')
    const lapack = await import('./' + variant + '/lapack/index.js')
    const init = performance.now() - start
    send({ progress: 'loaded', init })
    testBlas(blas, await (await fetch('./current/abi.json')).json())
    testLapack(lapack, await (await fetch('./current/lapack/abi.json')).json())
    for (const [name, fn] of tests) {
      try {
        await fn()
      } catch (error) {
        throw new Error(name + ' ' + error.stack)
      }
    }
    send({ progress: 'tests', passed: tests.length })
    const n = 512,
      x = new Float64Array(n * n).fill(2)
    const check = product(blas, x, x, n)
    if (!check.every((v) => v === n * 4)) throw Error('wrong parallel product')
    send({ progress: 'product' })
    const runs = smoke
      ? []
      : await measure(
          { [variant]: (a, b, k) => product(blas, a, b, k) },
          (rows) => send({ progress: 'gemm', n: rows[0].n, ms: rows[0].ms }),
        )
    const extra = smoke ? [] : more(blas, lapack, product)
    if (!smoke) {
      await import('./' + variant + '/blas.js')
      await import('./' + variant + '/lapack.js')
      await import('./' + variant + '/transfers.js')
    }
    send({
      result: {
        variant,
        init,
        passed: tests.length,
        runs,
        extra,
      },
    })
  } catch (e) {
    send({ error: e.stack || String(e) })
  }
}
