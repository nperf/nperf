import assert from 'node:assert/strict'
import puppeteer from 'puppeteer-core'
import { createServer } from 'node:http'
import { readFileSync } from 'node:fs'

// Run from the prepared site. The optional bundle is an ES module exposing
// the two public APIs as blas and lapack.
const server = createServer((req, res) => {
  if (req.url.startsWith('/isolated')) {
    res.setHeader('Cross-Origin-Opener-Policy', 'same-origin')
    res.setHeader('Cross-Origin-Embedder-Policy', 'require-corp')
    if (req.url.endsWith('blocked'))
      res.setHeader('Content-Security-Policy', "worker-src 'none'")
  }
  if (/^\/(isolated|ordinary)/.test(req.url))
    return res
      .writeHead(200, { 'Content-Type': 'text/html' })
      .end('<body></body>')
  if (!/^\/(bundle\.js|current\/(lapack\/)?[\w.-]+\.m?js)$/.test(req.url))
    return res.writeHead(404).end()
  try {
    const source = readFileSync('site' + req.url)
    res.writeHead(200, { 'Content-Type': 'text/javascript' }).end(source)
  } catch {
    res.writeHead(404).end()
  }
})
await new Promise((r) => server.listen(0, '127.0.0.1', r))
let browser
try {
  browser = await puppeteer.launch({
    executablePath:
      process.env.CHROME ||
      '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  })
  for (const [mode, relaxed, expected] of [
    ['ordinary', false, '1-0'],
    ['ordinary', true, '1-1'],
    ['isolated', false, '4-0'],
    ['isolated', true, '4-1'],
    ['isolated-blocked', true, '1-1'],
    ['isolated-blocked', false, '1-0'],
  ]) {
    const page = await browser.newPage()
    const requests = []
    page.on('request', (req) => {
      const key = req.url().match(/variant-([14]-[01])\.mjs$/)
      if (key) requests.push(key[1])
    })
    await page.goto('http://127.0.0.1:' + server.address().port + '/' + mode)
    const result = await page.evaluate(
      async (relaxed, bundle) => {
        if (!relaxed) WebAssembly.validate = () => false
        const { blas, lapack } = bundle
          ? await import('/bundle.js')
          : {
              blas: await import('/current/index.js'),
              lapack: await import('/current/lapack/index.js'),
            }
        const n = 512,
          a = new Float64Array(n * n).fill(2),
          c = new Float64Array(n * n)
        blas.cblas_dgemm(101, 111, 111, n, n, n, 1, a, n, a, n, 0, c, n)
        const rhs = new Float64Array([9, 8])
        const status = lapack.LAPACKE_dgesv(
          101,
          2,
          1,
          new Float64Array([3, 1, 1, 2]),
          2,
          new Int32Array(2),
          rhs,
          1,
        )
        return [c.every((x) => x === 4 * n), status, ...rhs]
      },
      relaxed,
      !!process.env.BUNDLE,
    )
    assert.deepEqual(result, [true, 0, 2, 3])
    if (!process.env.BUNDLE)
      assert.equal(requests.filter((k) => k === expected).length, 2)
    console.log(mode, relaxed, requests.join(','), page.workers().length)
    assert.equal(page.workers().length, expected[0] === '4' ? 6 : 0)
    await page.close()
  }
} finally {
  await browser?.close()
  server.close()
}
