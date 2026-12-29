const $ = (id) => document.getElementById(id)
const { suites } = data
let api = []
const operations = {
  dgemm: 'Matrix multiply · Float64',
  sgemm: 'Matrix multiply · Float32',
  dgesv: 'Linear solve · Float64',
  ddot: 'Dot product · Float64',
  fft: 'Complex FFT',
  ifft: 'Inverse complex FFT',
  rfft: 'Real FFT',
  irfft: 'Inverse real FFT',
}
for (const [key, label] of Object.entries({
  exp: 'Exponential',
  log: 'Natural log',
  sin: 'Sine',
  sqrt: 'Square root',
  add: 'Addition',
})) {
  for (const bits of [32, 64])
    operations[key + bits] = label + ' · Float' + bits
}
// The style sheet defines these for light and dark mode.
const colors = [0, 1, 2, 3, 4, 5].map((i) => 'var(--series-' + i + ')')
const savedColors = {
  Accelerate: colors[0],
  'OpenBLAS Auto': colors[1],
  'Standard SIMD': colors[2],
  'Relaxed SIMD': colors[4],
  'SIMD · 4 threads': colors[3],
  JavaScript: colors[1],
  'OpenBLAS Wasm': colors[2],
  'Handwritten SIMD': colors[4],
  nperf: colors[0],
  'M2 Pro · OpenBLAS Wasm': colors[2],
  'M2 Pro · Accelerate': colors[5],
}
const fmt = (n, d = 3) =>
  Number(n).toLocaleString('en-US', { maximumFractionDigits: d })
const speedup = (x) => fmt(x, x < 10 ? 1 : 0)
const matrix = (op) => op.endsWith('gemm') || op === 'dgesv'
function options(id, items, selected) {
  $(id).innerHTML = items
    .map(
      ([value, text]) => '<option value="' + value + '">' + text + '</option>',
    )
    .join('')
  if (items.some(([k]) => k == selected)) $(id).value = selected
}
function suite() {
  return suites[Number($('suite').value)]
}
function chooseMachine(selected) {
  options(
    'suite',
    suites
      .map((s, i) => [i, s.compare, s.machine])
      .filter(([, , machine]) => machine === $('machine').value),
    selected,
  )
  chooseSuite()
}
function selectSuite(index) {
  const machines = [...new Set(suites.map((s) => s.machine))]
  options(
    'machine',
    machines.map((m) => [m, m]),
    suites[index].machine,
  )
  chooseMachine(index)
}
function chooseSuite() {
  const list = Object.keys(suite().data).sort(
    (a, b) =>
      Object.keys(operations).indexOf(a) - Object.keys(operations).indexOf(b),
  )
  options(
    'op',
    list.map((k) => [k, operations[k]]),
    $('op').value,
  )
  chooseOp()
}
function chooseOp() {
  const op = $('op').value
  const sizes = Object.keys(suite().data[op])
  $('sizeField').firstChild.textContent = matrix(op)
    ? 'Matrix size'
    : op === 'ddot' || suite().vector || suite().publicAPI
      ? 'Vector length'
      : 'Signal length'
  options(
    'size',
    sizes.map((n) => [n, fmt(n) + (matrix(op) ? ' × ' + fmt(n) : '')]),
    sizes.includes($('size').value) ? $('size').value : sizes.at(-1),
  )
  render()
}
function selectSize(n) {
  $('size').value = n
  render()
}
const bar = (name, color, text, share) =>
  `<div style="--color:${color}"><div class="barline"><span class="dot"></span>${name}<b>${text}</b></div><div class="track"><div style="width:${100 * share}%"></div></div></div>`
function render() {
  const { data: times, source, notes } = suite()
  const op = $('op').value,
    rows = times[op],
    n = $('size').value,
    ns = Object.keys(rows)
  const names = Object.keys(rows[n]).sort((a, b) => rows[n][a] - rows[n][b])
  const known = Object.keys(rows[n]).every((name) => savedColors[name])
  const color = (name) =>
    known ? savedColors[name] : colors[Object.keys(rows[n]).indexOf(name)]
  const max = Math.max(...Object.values(rows[n]))
  const [unit, factor] =
    max < 0.001 ? ['ns', 1e6] : max < 1 ? ['µs', 1000] : ['ms', 1]
  const show = (ms) => fmt(ms * factor, ms * factor < 0.1 ? 6 : 3)
  $('unit').textContent = unit + ' / call'
  $('bars').innerHTML = names
    .map((name) => {
      const ms = rows[n][name]
      const ratio =
        rows[n].JavaScript &&
        name !== 'JavaScript' &&
        !name.startsWith('M2 Pro')
          ? ' · ' + speedup(rows[n].JavaScript / ms) + '× JS'
          : ''
      return bar(name, color(name), `${show(ms)} ${unit}${ratio}`, ms / max)
    })
    .join('')
  $('scaleLabel').textContent =
    'Median time (' +
    unit +
    ') by ' +
    $('sizeField').firstChild.textContent.toLowerCase()
  drawPlot(rows, ns, n, names, color, factor)
  const columns = Object.keys(rows[n])
  document.querySelector('table').innerHTML =
    '<thead><tr><th>Size</th>' +
    columns.map((k) => '<th>' + k + ' (' + unit + ')</th>').join('') +
    '</tr></thead><tbody>' +
    ns
      .map(
        (size) =>
          `<tr class="${size === n ? 'selected' : ''}"><td><button data-size="${size}">${fmt(size)}${matrix(op) ? '²' : ''}</button></td>${columns.map((k) => '<td>' + show(rows[size][k]) + '</td>').join('')}</tr>`,
      )
      .join('') +
    '</tbody>'
  const csv = [
    ['operation', 'size', ...columns.map((k) => k + ' (ms)')],
    ...ns.map((i) => [op, i, ...columns.map((k) => rows[i][k])]),
  ]
  $('download').href =
    'data:text/csv;charset=utf-8,' +
    encodeURIComponent(csv.map((r) => r.join(',')).join('\n'))
  $('download').download = 'nperf-' + op + '-' + suite().route + '.csv'
  const publicName =
    { ddot: 'dot', dgemm: 'gemm', dgesv: 'gesv' }[op] ??
    op.replace(/(32|64)$/, '')
  const description = rows[n].JavaScript
    ? ' Speedup is relative to the JavaScript loop in this runtime.'
    : op === 'dgesv'
      ? ' The solver reuses a square identity matrix and a single right-hand side. Times include binding overhead and any layout conversions.'
      : ' Short names select precision from the input arrays. The prefixed entries call the raw bindings.'
  $('method').textContent = notes + (suite().publicAPI ? description : '')
  $('source').href =
    'https://github.com/nperf/nperf/' +
    (source.includes('.') ? 'blob' : 'tree') +
    '/main/benchmarks/' +
    source
  if (suite().publicAPI) {
    $('routine').innerHTML =
      '<a href="#api/' + publicName + '">' + publicName + ' reference →</a>'
    return
  }
  if (suite().vector) {
    const links = data.vectorRoutines.filter(
      (r) =>
        r.op === op &&
        (suite().vector === 'mac'
          ? r.pkg === 'accelerate'
          : ['mkl', 'aocl'].includes(r.pkg)),
    )
    $('routine').innerHTML =
      suite().vector === 'chrome'
        ? '<a href="https://github.com/nperf/nperf/tree/main/benchmarks/vector">Highway experiment ↗</a>'
        : links
            .map((r) => '<a href="#api/' + r.name + '">' + r.name + ' →</a>')
            .join(' · ')
    return
  }
  const routine =
    op === 'dgesv'
      ? 'LAPACKE_dgesv'
      : op.startsWith('d') || op === 'sgemm'
        ? 'cblas_' + op
        : op
  $('routine').innerHTML =
    '<a href="#api/' + routine + '">' + routine + ' reference →</a>'
}
function drawPlot(rows, ns, selected, names, color, factor) {
  const log = $('log').checked
  const all = Object.values(rows)
    .flatMap((r) => Object.values(r))
    .map((t) => t * factor)
  const min = log ? Math.floor(Math.log10(Math.min(...all))) : 0
  const max = log
    ? Math.ceil(Math.log10(Math.max(...all)))
    : Math.max(...all) * 1.06
  const x = (i) => 58 + (i * 386) / (ns.length - 1)
  const y = (v) => 207 - (190 * (v - min)) / (max - min)
  const count = log ? max - min : 4
  const step = log ? Math.ceil(count / 5) : 1
  let svg =
    '<svg viewBox="0 0 472 245" role="group" aria-label="Select a problem size. Exact values are in the measurements table.">'
  for (let i = 0; i <= count; i += step) {
    const v = min + ((max - min) * i) / count
    const label = log ? 10 ** v : v
    svg += `<path d="M58 ${y(v)}H444" class="grid" stroke-dasharray="3 4"/><text x="49" y="${y(v) + 4}" text-anchor="end">${label >= 1000 ? fmt(label / 1000, 1) + 'k' : fmt(label, 5)}</text>`
  }
  const active = x(ns.indexOf(selected))
  svg += `<path d="M${active} 10V212" class="cursor"/>`
  for (const name of names) {
    const points = ns.map((n, i) => [
      x(i),
      y(log ? Math.log10(rows[n][name] * factor) : rows[n][name] * factor),
    ])
    svg += `<polyline points="${points.join(' ')}" fill="none" style="stroke:${color(name)}" stroke-width="2.4" stroke-linejoin="round"/>`
    points.forEach(([a, b], i) => {
      svg += `<circle cx="${a}" cy="${b}" r="${ns[i] === selected ? 5 : 3.4}" style="fill:${color(name)}" class="point"/>`
    })
  }
  const width = Math.min(56, 386 / (ns.length - 1))
  ns.forEach((n, i) => {
    svg += `<g role="button" aria-label="Size ${n}" tabindex="0" data-size="${n}"><title>${names.map((name) => name + ' ' + fmt(rows[n][name], 6) + ' ms').join('\n')}</title><text x="${x(i)}" y="232" text-anchor="middle" style="${selected === n ? 'font-weight:bold;fill:var(--teal)' : ''}">${n >= 1e6 ? fmt(n / 1e6, 2) + 'M' : n >= 10000 ? fmt(n / 1000, 1) + 'k' : n}</text><rect x="${x(i) - width / 2}" y="0" width="${width}" height="240" fill="transparent"/></g>`
  })
  $('plot').innerHTML = svg + '</svg>'
}
let filter = 'All',
  current
let apiRequest
function loadApi() {
  return (apiRequest ??= new Promise((resolve, reject) => {
    const script = document.createElement('script')
    script.src = 'api.js'
    script.onload = () => resolve((api = globalThis.nperfApi))
    script.onerror = () => {
      apiRequest = undefined
      script.remove()
      reject(Error('Could not load the API reference'))
    }
    document.head.append(script)
  }))
}
function list() {
  if (!api.length) return
  const query = $('search').value.toLowerCase().trim()
  $('tabs').innerHTML = ['All', 'BLAS', 'LAPACK', 'FFT', 'Math', 'Vector']
    .map(
      (k) =>
        `<button data-filter="${k}" class="${filter === k ? 'active' : ''}">${k}</button>`,
    )
    .join('')
  let last = '',
    html = ''
  for (const r of api) {
    if (
      filter !== 'All' &&
      (r.module ? 'vector' : r.pkg) !== filter.toLowerCase()
    )
      continue
    const haystack = (
      r.name +
      ' ' +
      r.group +
      ' ' +
      r.summary +
      ' ' +
      (operations[r.name.split('_').at(-1)] || '')
    ).toLowerCase()
    if (!query.split(/\s+/).every((word) => haystack.includes(word))) continue
    if (r.group !== last) html += '<strong>' + (last = r.group) + '</strong>'
    html += `<a href="#api/${r.name}" class="${r === current ? 'active' : ''}">${r.name}</a>`
  }
  $('list').innerHTML = html || 'No matching routines'
}
// Covers the JavaScript and shell that this page shows, not whole languages.
const syntax =
  /(?<comment>\/\/.*)|(?<string>'[^']*'|@[\w-]+\/[\w-]+)|(?<keyword>\b(?:import|from|as|const|new)\b|→)|(?<type>\b(?:\w+Array|Plan|void|number)\b)|(?<number>\b\d+\b)|(?<call>\b\w+(?=\()|^npm\b)/gm
function highlight(pre) {
  const text = pre.textContent
  const parts = []
  let end = 0
  for (const match of text.matchAll(syntax)) {
    const token = document.createElement('span')
    token.className = Object.keys(match.groups).find((k) => match.groups[k])
    token.textContent = match[0]
    parts.push(text.slice(end, match.index), token)
    end = match.index + match[0].length
  }
  pre.replaceChildren(...parts, text.slice(end))
}
async function copy(button, text) {
  try {
    await navigator.clipboard.writeText(text)
    button.textContent = 'Copied'
  } catch {
    prompt('Copy this text', text)
  }
}
function reference(name) {
  current =
    api.find((r) => r.name === name) ?? api.find((r) => r.name === 'gemm')
  const r = current
  if (
    filter !== 'All' &&
    filter !==
      (r.module ? 'Vector' : r.pkg === 'math' ? 'Math' : r.pkg.toUpperCase())
  )
    filter = 'All'
  list()
  const selected = $('list').querySelector('.active')
  if (selected)
    $('list').scrollTop = selected.offsetTop - $('list').offsetTop - 66
  const params = r.args.map((p) => p.arg + (p.optional ? '?' : '')).join(', ')
  const call =
    (r.pkg === 'math' ? 'math.' : r.module ? r.module + '.' : '') +
    r.name +
    '(' +
    params +
    ')'
  const signature =
    call.length > 68 ? call.split('(')[0] + '(\n  ' + params + '\n)' : call
  const importLine =
    r.pkg === 'math'
      ? "import * as math from '@nperf/math'"
      : 'import { ' + (r.module ?? r.name) + " } from '@nperf/" + r.pkg + "'"
  const bench =
    r.module &&
    suites.find(
      (s) =>
        s.vector === (r.pkg === 'accelerate' ? 'mac' : 'linux') && s.data[r.op],
    )
  const link = bench
    ? ` · <a href="#benchmarks/${bench.vector}/${r.op}">Compare with JavaScript →</a>`
    : ''
  const key =
    { dot: 'ddot', gemm: 'dgemm', gesv: 'dgesv' }[r.name] ??
    (r.pkg === 'math' ? r.name + '32' : null)
  const examples = key
    ? suites
        .filter((s) => s.publicAPI && s.data[key])
        .map(
          (s) =>
            '<a href="#benchmarks/' +
            s.route +
            '/' +
            key +
            '">' +
            s.title.slice(6) +
            ' ↗</a>',
        )
        .join(' · ')
    : ''
  const layout =
    r.alias && r.args.some((a) => a.arg === 'layout')
      ? '<p>Import RowMajor and ColMajor from the same package. Leading dimensions are strides between consecutive rows or columns, measured in elements.</p>'
      : ''
  $('detail').innerHTML =
    `<div class="between"><span class="tag">@nperf/${r.pkg}</span><button id="copy">Copy import</button></div><h2>${r.name}</h2><p>${r.summary}</p><pre>${importLine}\n\n${signature} → ${r.type}</pre>` +
    (r.args.length
      ? '<h3>Parameters</h3><dl>' +
        r.args
          .map(
            (p) =>
              `<div><dt>${p.arg}${p.optional ? '?' : ''}<small>${p.type}</small></dt><dd>${p.text}</dd></div>`,
          )
          .join('') +
        '</dl>'
      : '') +
    (r.returns ? '<h3>Returns</h3><p>' + r.returns + '</p>' : '') +
    layout +
    (examples ? '<h3>Benchmarks</h3>' + examples : '') +
    (r.pkg === 'math'
      ? `<p>Use NPERF_MATH to select a Node provider.</p><a href="https://github.com/nperf/nperf/tree/main/packages/math">Math guide ↗</a>`
      : r.module
        ? `<p>Use positive lengths and separate output buffers.</p><h3>Further reading</h3><a href="https://github.com/nperf/nperf/tree/main/packages/${r.pkg}">${r.group} provider ↗</a>${link}`
        : `<h3>Further reading</h3><a href="${r.url || 'https://github.com/nperf/nperf/tree/main/packages/fft'}">${r.url ? 'Netlib · ' + (r.alias ?? r.name).replace(/^(cblas_|LAPACKE_)/, '').toUpperCase() : 'FFT guide'} ↗</a>`)
  highlight($('detail').querySelector('pre'))
  $('copy').onclick = () => copy($('copy'), importLine)
}
const pages = {
  home: {
    title: 'Fast BLAS, LAPACK and FFT for JavaScript',
    text: 'Call native libraries from Node.js and WebAssembly SIMD from the browser through one typed-array API.',
  },
  benchmarks: {
    title: 'Benchmarks',
    text: 'Compare numerical performance across backends and hardware.',
  },
  api: {
    title: 'API reference',
    text:
      'Search ' +
      fmt(data.routines) +
      ' routines across BLAS, LAPACK, FFT, Math and native vectors.',
  },
}
const currentPage = () => {
  const name = location.hash.slice(1).split('/')[0]
  return Object.hasOwn(pages, name) ? name : 'home'
}
function route() {
  const page = currentPage()
  const { title, text } = pages[page]
  $('home').hidden = $('intro').hidden = $('links').hidden = page !== 'home'
  $('bench').hidden = page !== 'benchmarks'
  $('reference').hidden = page !== 'api'
  $('actions').hidden = $('status').hidden = page !== 'benchmarks'
  $('homeNav').classList.toggle('active', page === 'home')
  $('benchNav').classList.toggle('active', page === 'benchmarks')
  $('apiNav').classList.toggle('active', page === 'api')
  document.querySelector('h1').textContent = title
  $('subtitle').textContent = text
  document.title = 'nperf · ' + title
  if (page === 'benchmarks') {
    const [, id, op] = location.hash.split('/')
    const idx = suites.findIndex((s) => s.route === id)
    if (idx >= 0) {
      selectSuite(idx)
      if (Object.hasOwn(suite().data, op)) {
        $('op').value = op
        chooseOp()
      }
    }
  }
  if (page === 'api') showReference()
  else {
    $('search').value = ''
    filter = 'All'
  }
  window.scrollTo(0, 0)
}
function drawHome() {
  const { data } = suites.find((s) => s.route === 'js-wasm-native')
  const n = Object.keys(data.dgemm).at(-1)
  const rows = data.dgemm[n]
  $('headline').textContent = `Multiplying ${fmt(n)} × ${fmt(n)} matrices`
  $('homeBars').innerHTML = ['JavaScript', 'OpenBLAS Wasm', 'Accelerate']
    .map((name) =>
      bar(
        name,
        savedColors[name],
        fmt(rows[name], 0) +
          ' ms' +
          (name === 'JavaScript'
            ? ''
            : ' · ' + speedup(rows.JavaScript / rows[name]) + '× JS'),
        rows[name] / rows.JavaScript,
      ),
    )
    .join('')
}
async function showReference() {
  if (!api.length) $('list').textContent = 'Loading…'
  try {
    await loadApi()
  } catch (error) {
    $('list').textContent = error.message
    return
  }
  if (currentPage() !== 'api') return
  reference(location.hash.split('/')[1])
  if (innerWidth < 681 && location.hash.includes('/'))
    $('detail').scrollIntoView()
}

// Times the same product as benchmarks/gemm, so the saved M2 Pro results at
// these sizes are comparable.
const blas = new Promise((resolve) =>
  addEventListener('nperf', (e) => resolve(e.detail)),
)
const pause = (ms = 0) => new Promise((resolve) => setTimeout(resolve, ms))
function multiply(a, b, n) {
  const c = new Float64Array(n * n)
  // Pack four columns, then accumulate four dot products together.
  const packed = new Float64Array(4 * n)
  for (let j = 0; j < n; j += 4) {
    for (let k = 0; k < n; k++)
      for (let r = 0; r < 4; r++) packed[k * 4 + r] = b[k * n + j + r]
    for (let i = 0; i < n; i++) {
      let p = 0,
        q = 0,
        r = 0,
        s = 0
      for (let k = 0; k < n; k++) {
        const v = a[i * n + k]
        p += v * packed[k * 4]
        q += v * packed[k * 4 + 1]
        r += v * packed[k * 4 + 2]
        s += v * packed[k * 4 + 3]
      }
      c.set([p, q, r, s], i * n + j)
    }
  }
  return c
}
// Median of five batches. Each batch runs long enough for a coarse clock.
async function measure(run) {
  const time = (count) => {
    const start = performance.now()
    for (let i = 0; i < count; i++) run()
    return performance.now() - start
  }
  let count = 1
  while (time(count) < 25) count *= 2
  const samples = []
  for (let i = 0; i < 5; i++) {
    await pause()
    samples.push(time(count) / count)
  }
  return samples.sort((x, y) => x - y)[2]
}
async function runLocal() {
  $('run').disabled = true
  try {
    $('status').textContent = 'Loading nperf…'
    const loaded = await Promise.race([blas, pause(15000)])
    if (!loaded) throw Error('nperf did not load in this browser.')
    const saved = suites.find((s) => s.route === 'js-wasm-native').data.dgemm
    const rows = {}
    for (const n of [64, 128, 256, 512]) {
      $('status').textContent = `Multiplying ${n} × ${n} matrices…`
      await pause(30)
      const a = Float64Array.from({ length: n * n }, Math.random),
        b = Float64Array.from({ length: n * n }, Math.random)
      const product = () => {
        const c = new Float64Array(n * n)
        loaded.cblas_dgemm(101, 111, 111, n, n, n, 1, a, n, b, n, 0, c, n)
        return c
      }
      const expected = multiply(a, b, n)
      if (product().some((v, i) => Math.abs(v - expected[i]) > 1e-9 * n))
        throw Error('The two results differ.')
      rows[n] = {
        JavaScript: await measure(() => multiply(a, b, n)),
        nperf: await measure(product),
        'M2 Pro · OpenBLAS Wasm': saved[n]['OpenBLAS Wasm'],
        'M2 Pro · Accelerate': saved[n].Accelerate,
      }
    }
    const local = {
      machine: 'Your browser',
      compare: 'nperf and JavaScript',
      route: 'local',
      source: 'gemm',
      notes:
        'Measured on this page with single-thread OpenBLAS Wasm, SIMD128 and fresh output allocation. Median of five batches, including Wasm copies. The M2 Pro results are saved measurements from Chrome and Node.',
      data: { dgemm: rows },
    }
    const index = suites.findIndex((s) => s.route === 'local')
    if (index < 0) suites.push(local)
    else suites[index] = local
    selectSuite(suites.indexOf(local))
    const { JavaScript, nperf } = rows[512]
    $('status').textContent =
      `nperf multiplied 512 × 512 matrices ${speedup(JavaScript / nperf)}× as fast as JavaScript here.`
    // Show the result unless the reader has moved to another page.
    if (currentPage() === 'benchmarks') location.hash = '#benchmarks/local'
  } catch (error) {
    $('status').textContent = 'The benchmark stopped. ' + error.message
  } finally {
    $('run').disabled = false
  }
}
$('version').textContent = 'nperf  /  v' + data.version
function saveRoute() {
  const { route } = suite()
  history.replaceState(
    null,
    '',
    '#benchmarks/' + route + '/' + $('op').value,
  )
}
$('machine').onchange = () => {
  chooseMachine()
  saveRoute()
}
$('suite').onchange = () => {
  chooseSuite()
  saveRoute()
}
$('op').onchange = () => {
  chooseOp()
  saveRoute()
}
$('run').onclick = runLocal
$('copyInstall').onclick = () =>
  copy($('copyInstall'), 'npm install @nperf/blas @nperf/openblas')
$('apiNav').onpointerenter = () => loadApi().catch(() => {})
$('size').onchange = $('log').onchange = render
$('search').oninput = list
$('tabs').onclick = (e) => {
  if (e.target.dataset.filter) {
    filter = e.target.dataset.filter
    list()
  }
}
$('bench').onclick = (e) => {
  const el = e.target.closest('[data-size]')
  if (el) selectSize(el.dataset.size)
}
$('plot').onkeydown = (e) => {
  if (['Enter', ' '].includes(e.key) && e.target.dataset.size) {
    e.preventDefault()
    selectSize(e.target.dataset.size)
  }
}
window.onhashchange = route
document.querySelectorAll('pre').forEach(highlight)
drawHome()
selectSuite(0)
route()
