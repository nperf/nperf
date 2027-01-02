import puppeteer from 'puppeteer-core'
import { createServer } from 'node:http'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { release, version } from 'node:os'
import { execFileSync } from 'node:child_process'
import { resolve, sep } from 'node:path'
const root = resolve('site')
const server = createServer((req, res) => {
  if (!process.env.UNISOLATED) {
    res.setHeader('Cross-Origin-Opener-Policy', 'same-origin')
    res.setHeader('Cross-Origin-Embedder-Policy', 'require-corp')
  }
  if (req.url === '/favicon.ico') return res.writeHead(204).end()
  if (req.url === '/')
    return res
      .writeHead(200, { 'Content-Type': 'text/html' })
      .end('<body></body>')
  const file = resolve(root, '.' + req.url)
  if (!file.startsWith(root + sep) || !/[.](m?js|json|wasm)$/.test(file))
    return res.writeHead(404).end()
  try {
    const b = readFileSync(file)
    res
      .writeHead(200, {
        'Content-Type': file.endsWith('.wasm')
          ? 'application/wasm'
          : file.endsWith('.json')
            ? 'application/json'
            : 'text/javascript',
      })
      .end(b)
  } catch {
    console.log('missing', req.url)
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
    headless: true,
    protocolTimeout: 600000,
  })
  console.log(await browser.version())
  const variants =
    process.argv.length > 2
      ? process.argv.slice(2)
      : ['current', '1-0', '1-1', '4-0', '4-1']
  for (const variant of variants) {
    if (!['current', '1-0', '1-1', '4-0', '4-1'].includes(variant))
      throw Error('Unknown variant')
    const page = await browser.newPage()
    const requested = new Set()
    page.on('request', (request) => {
      const match = request.url().match(/variant-([14]-[01])\.mjs$/)
      if (match) requested.add(match[1])
    })
    const logs = [],
      workers = []
    page.on('console', (msg) => {
      logs.push(msg.text())
      console.log(variant, msg.text().slice(0, 200))
    })
    page.on('workercreated', (w) => {
      workers.push(
        w.url().startsWith('blob:') ? 'pthread' : new URL(w.url()).pathname,
      )
      console.log('worker', workers.at(-1))
    })
    page.on('pageerror', (err) => console.log(err.message.slice(0, 240)))
    await page.goto('http://127.0.0.1:' + server.address().port)
    const result = await page.evaluate(
      ({ variant, smoke, coverage }) =>
        new Promise((resolve, reject) => {
          const worker = new Worker('./worker.js', { type: 'module' })
          const timeout = setTimeout(
            () => reject(Error('timeout')),
            coverage ? 120000 : smoke ? 20000 : 160000,
          )
          worker.onerror = (e) => reject(Error(e.message))
          worker.onmessage = ({ data }) => {
            if (data.error) reject(Error(data.error))
            else if (data.result) {
              clearTimeout(timeout)
              resolve(data.result)
            } else console.log(JSON.stringify(data))
          }
          worker.postMessage({ variant, smoke, coverage })
        }),
      { variant, smoke: !!process.env.SMOKE, coverage: !!process.env.COVERAGE },
    )
    if (variant === 'current') {
      console.log('Selected', ...requested)
      if (process.env.EXPECT && !requested.has(process.env.EXPECT))
        throw Error('Expected ' + process.env.EXPECT)
    }
    if (process.env.COVERAGE) {
      if (variant !== 'current' && (requested.size !== 1 || !requested.has(variant)))
        throw Error('Pinned variant did not load exactly ' + variant)
      const dir = resolve(process.env.NPERF_COVERAGE_DIR ?? '../../../coverage-out')
      mkdirSync(dir, { recursive: true })
      const report = {
        schema: 1, provider: 'openblas-wasm',
        environment: {
          platform: process.platform, arch: process.arch,
          osVersion: process.platform === 'darwin'
            ? execFileSync('sw_vers', ['-productVersion'], { encoding: 'utf8' }).trim()
            : release(),
          osBuild: process.platform === 'darwin'
            ? execFileSync('sw_vers', ['-buildVersion'], { encoding: 'utf8' }).trim()
            : version(),
          runtime: await browser.version(), variant,
          source: process.env.GITHUB_SHA ? 'CI' : 'local',
          ...(process.env.GITHUB_JOB ? { job: process.env.GITHUB_JOB } : {}),
          ...(process.env.NPERF_COVERAGE_CONTEXT ? { context: process.env.NPERF_COVERAGE_CONTEXT } : {}),
          dirty: !!execFileSync('git', ['status', '--porcelain', '--untracked-files=no'], { encoding: 'utf8' }).trim(),
          revision: process.env.GITHUB_SHA ?? execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim(),
          packageVersion: JSON.parse(readFileSync('../../../packages/openblas-wasm/package.json')).version,
        },
        interfaces: result.coverage,
      }
      writeFileSync(resolve(dir, 'openblas-wasm-browser-' + variant + '.json'), JSON.stringify(report, null, 2) + '\n')
      for (const [kind, record] of Object.entries(result.coverage)) {
        const failed = record.evidence.filter((e) => !e.passed)
        console.log(variant, kind, Object.fromEntries(Object.entries(record.states).map(([k, v]) => [k, v.length])), failed.length + ' failed tests')
        for (const test of failed) console.error(test.name, test.error)
        if (failed.length) process.exitCode = 1
      }
      await page.close()
      continue
    }
    writeFileSync(
      (process.env.SMOKE ? 'smoke-' : 'result-') + variant + '.json',
      JSON.stringify(
        {
          ...result,
          requested: [...requested],
          chrome: await browser.version(),
          workers,
          logs,
        },
        null,
        2,
      ) + '\n',
    )
    await page.close()
  }
} finally {
  await browser?.close()
  server.close()
}
