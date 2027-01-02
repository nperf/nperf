// Measure cold transfer and startup of built openblas-wasm directories.
// Usage: node run.mjs before=/path/to/build after=/path/to/build
import puppeteer from 'puppeteer-core'
import { createServer } from 'node:http'
import { readFileSync } from 'node:fs'
import { resolve, sep } from 'node:path'
import { brotliCompressSync, constants, gzipSync } from 'node:zlib'

const builds = Object.fromEntries(
  process.argv.slice(2).map((arg) => arg.split('=')),
)
const samples = Number(process.env.SAMPLES || 7)
const encoders = {
  identity: (b) => b,
  gzip: (b) => gzipSync(b, { level: 6 }),
  br: (b) =>
    brotliCompressSync(b, { params: { [constants.BROTLI_PARAM_QUALITY]: 5 } }),
}
const cache = new Map()
function body(file, encoding) {
  const key = encoding + file
  if (!cache.has(key)) cache.set(key, encoders[encoding](readFileSync(file)))
  return cache.get(key)
}
const server = createServer((req, res) => {
  const [, mode, encoding, build, ...path] = req.url.split('/')
  if (mode === 'isolated') {
    res.setHeader('Cross-Origin-Opener-Policy', 'same-origin')
    res.setHeader('Cross-Origin-Embedder-Policy', 'require-corp')
  }
  if (path[0] === 'page')
    return res.setHeader('Content-Type', 'text/html').end('<body></body>')
  const root = builds[build] && resolve(builds[build])
  const file = root && resolve(root, path.join('/'))
  if (!file?.startsWith(root + sep) || !/\.m?js$/.test(file))
    return res.writeHead(404).end()
  res
    .writeHead(200, {
      'Content-Type': 'text/javascript',
      'Content-Encoding': encoding,
      'Cache-Control': 'no-store',
    })
    .end(body(file, encoding))
})
await new Promise((r) => server.listen(0, '127.0.0.1', r))
const origin = 'http://127.0.0.1:' + server.address().port
const entries = {
  blas: ['index.js'],
  lapack: ['lapack/index.js'],
  both: ['index.js', 'lapack/index.js'],
}
const browser = await puppeteer.launch({
  executablePath:
    process.env.CHROME ||
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
})

async function load(mode, encoding, build, files) {
  // A new context has empty HTTP and code caches.
  const context = await browser.createBrowserContext()
  const page = await context.newPage()
  const cdp = await page.createCDPSession()
  await cdp.send('Network.enable')
  let bytes = 0
  const prefix = [origin, mode, encoding, build, ''].join('/')
  await page.goto(prefix + 'page')
  cdp.on('Network.loadingFinished', (e) => (bytes += e.encodedDataLength))
  const ms = await page.evaluate(
    async (urls) => {
      const start = performance.now()
      await Promise.all(urls.map((url) => import(url)))
      return performance.now() - start
    },
    files.map((f) => prefix + f),
  )
  await context.close()
  return { ms, bytes }
}

const median = (v) => v.sort((a, b) => a - b)[v.length >> 1]
try {
  console.log(await browser.version())
  console.log('mode entry build | KiB identity gzip br | startup ms')
  for (const mode of ['ordinary', 'isolated'])
    for (const [entry, files] of Object.entries(entries)) {
      const times = {}
      // Interleave builds so drift affects them equally. Discard the first pass.
      for (let i = 0; i <= samples; i++)
        for (const build of Object.keys(builds)) {
          const { ms } = await load(mode, 'identity', build, files)
          if (i) (times[build] ??= []).push(ms)
        }
      for (const build of Object.keys(builds)) {
        const sizes = []
        for (const encoding of Object.keys(encoders)) {
          const { bytes } = await load(mode, encoding, build, files)
          sizes.push((bytes / 1024).toFixed(0))
        }
        console.log(
          mode,
          entry,
          build,
          '|',
          ...sizes,
          '|',
          median(times[build]).toFixed(1),
        )
      }
    }
} finally {
  await browser.close()
  server.close()
}
