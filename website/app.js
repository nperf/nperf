const $ = (id) => document.getElementById(id)
const { api, suites } = data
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
const colors = [
  '#007968',
  '#d4623d',
  '#43669c',
  '#a97419',
  '#8162a5',
  '#577c87',
]
const savedColors = {
  Accelerate: colors[0],
  'OpenBLAS Auto': colors[1],
  'Standard SIMD': colors[2],
  'Relaxed SIMD': colors[4],
  'SIMD · 4 threads': colors[3],
}
const fmt = (n, d = 3) =>
  Number(n).toLocaleString('en-US', { maximumFractionDigits: d })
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
function render() {
  const { data: times, source, notes } = suite()
  const op = $('op').value,
    rows = times[op],
    n = $('size').value,
    ns = Object.keys(rows)
  const names = Object.keys(rows[n]).sort((a, b) => rows[n][a] - rows[n][b])
  const color = (name) =>
    Number($('suite').value) === 0
      ? savedColors[name]
      : colors[Object.keys(rows[n]).indexOf(name)]
  const max = Math.max(...Object.values(rows[n]))
  const [unit, factor] =
    max < 0.001 ? ['ns', 1e6] : max < 1 ? ['µs', 1000] : ['ms', 1]
  const show = (ms) => fmt(ms * factor, ms * factor < 0.1 ? 6 : 3)
  $('unit').textContent = unit + ' / call'
  $('bars').innerHTML = names
    .map((name) => {
      const ms = rows[n][name]
      const ratio =
        rows[n].JavaScript && name !== 'JavaScript'
          ? ' · ' + fmt(rows[n].JavaScript / ms, 2) + '× JS'
          : ''
      return `<div style="--color:${color(name)}"><div class="barline"><span class="dot"></span>${name}<b>${show(ms)} ${unit}${ratio}</b></div><div class="track"><div style="width:${(100 * ms) / max}%"></div></div></div>`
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
  $('download').download = 'nperf-' + op + '-' + $('suite').value + '.csv'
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
    const links = api.filter(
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
    svg += `<path d="M58 ${y(v)}H444" stroke="#dce6e2" stroke-dasharray="3 4"/><text x="49" y="${y(v) + 4}" text-anchor="end">${label >= 1000 ? fmt(label / 1000, 1) + 'k' : fmt(label, 5)}</text>`
  }
  const active = x(ns.indexOf(selected))
  svg += `<path d="M${active} 10V212" stroke="#9eb5b0"/>`
  for (const name of names) {
    const points = ns.map((n, i) => [
      x(i),
      y(log ? Math.log10(rows[n][name] * factor) : rows[n][name] * factor),
    ])
    svg += `<polyline points="${points.join(' ')}" fill="none" stroke="${color(name)}" stroke-width="2.4" stroke-linejoin="round"/>`
    points.forEach(([a, b], i) => {
      svg += `<circle cx="${a}" cy="${b}" r="${ns[i] === selected ? 5 : 3.4}" fill="${color(name)}" stroke="white" stroke-width="1.3"/>`
    })
  }
  const width = Math.min(56, 386 / (ns.length - 1))
  ns.forEach((n, i) => {
    svg += `<g role="button" aria-label="Size ${n}" tabindex="0" data-size="${n}"><title>${names.map((name) => name + ' ' + fmt(rows[n][name], 6) + ' ms').join('\n')}</title><text x="${x(i)}" y="232" text-anchor="middle" style="${selected === n ? 'font-weight:bold;fill:#007968' : ''}">${n >= 1e6 ? fmt(n / 1e6, 2) + 'M' : n >= 10000 ? fmt(n / 1000, 1) + 'k' : n}</text><rect x="${x(i) - width / 2}" y="0" width="${width}" height="240" fill="transparent"/></g>`
  })
  $('plot').innerHTML = svg + '</svg>'
}
let filter = 'All',
  current
function list() {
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
        : `<h3>Further reading</h3><a href="${r.url || 'https://github.com/nperf/nperf/tree/main/packages/fft'}">${r.url ? 'Netlib · ' + (r.alias ?? r.name).split('_')[1].toUpperCase() : 'FFT guide'} ↗</a>`)
  $('copy').onclick = async () => {
    try {
      await navigator.clipboard.writeText(importLine)
      $('copy').textContent = 'Copied'
    } catch {
      prompt('Copy this import', importLine)
    }
  }
}
function route() {
  const docs = location.hash.startsWith('#api')
  $('reference').hidden = !docs
  $('bench').hidden = docs
  $('benchNav').classList.toggle('active', !docs)
  $('apiNav').classList.toggle('active', docs)
  document.querySelector('h1').textContent = docs
    ? 'API reference'
    : 'Benchmarks'
  $('subtitle').textContent = docs
    ? 'Search ' +
      api.length +
      ' routines across BLAS, LAPACK, FFT, Math and native vectors.'
    : 'Compare numerical performance across backends and hardware.'
  document.title = 'nperf · ' + document.querySelector('h1').textContent
  if (docs) reference(location.hash.split('/')[1])
  else {
    const id = location.hash.split('/')[1]
    const idx = suites.findIndex((s) => id && (s.route ?? s.vector) === id)
    if (idx >= 0) {
      $('suite').value = idx
      chooseSuite()
      const op = location.hash.split('/')[2]
      if (Object.hasOwn(suite().data, op)) {
        $('op').value = op
        chooseOp()
      }
    }
    $('search').value = ''
    filter = 'All'
  }
  if (innerWidth < 681 && docs && location.hash.includes('/'))
    $('detail').scrollIntoView()
  else window.scrollTo(0, 0)
}
const canvas = document.querySelector('.hero canvas')
const ctx = canvas.getContext('2d')
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)')
// Highlight the row and column whose dot product fills each output cell.
const size = 6
const cells = Array.from({ length: size * size }, (_, i) => i)
const left = cells.map(i => 0.5 + 0.5 * Math.sin(i * 2.4 + i * i))
const right = cells.map(i => 0.5 + 0.5 * Math.cos(i * 3.8 + i * i))
const product = cells.map(i => {
  let sum = 0
  for (let k = 0; k < size; k++)
    sum += left[i - (i % size) + k] * right[k * size + (i % size)]
  return sum
})
const peak = Math.max(...product)
const matrices = [left, right, product.map(v => v / peak)]
let phase = 0,
  last = 0,
  frame = 0,
  visible = false

function drawMatrices(time) {
  const w = canvas.clientWidth,
    h = canvas.clientHeight
  const d = devicePixelRatio
  if (!w || !h) return
  const width = Math.round(w * d),
    height = Math.round(h * d)
  if (canvas.width !== width || canvas.height !== height) {
    canvas.width = width
    canvas.height = height
    ctx.setTransform(width / w, 0, 0, height / h, 0, 0)
  }
  ctx.clearRect(0, 0, w, h)
  const step = Math.min(w / 23, h / 8)
  const cursor = (time / (2 * Math.PI)) * cells.length
  const index = Math.floor(cursor)
  const fade = Math.min(1, (cursor - index) * 2)
  const previous = (index + cells.length - 1) % cells.length
  ctx.save()
  ctx.translate(w / 2, h / 2)
  ctx.scale(step, step)
  ctx.fillStyle = '#007968'
  ctx.fillRect(3.55, -0.29, 0.9, 0.16)
  ctx.fillRect(3.55, 0.13, 0.9, 0.16)
  ctx.save()
  ctx.translate(-4, 0)
  ctx.rotate(Math.PI / 4)
  ctx.fillRect(-0.55, -0.08, 1.1, 0.16)
  ctx.fillRect(-0.08, -0.55, 0.16, 1.1)
  ctx.restore()
  for (const [m, values] of matrices.entries()) {
    for (const i of cells) {
      const row = Math.floor(i / size)
      const col = i % size
      const matches = n =>
        m === 0 ? row === Math.floor(n / size) : m === 1 ? col === n % size : i === n
      const active = (matches(previous) ? 1 - fade : 0) + (matches(index) ? fade : 0)
      const x = (m - 1) * 8 + col - 2.5
      const y = row - 2.5
      const r = 0.39 + 0.07 * active
      ctx.fillStyle = '#007968'
      ctx.globalAlpha = 0.1 + values[i] * (m === 2 ? 0.78 : 0.42)
      ctx.fillRect(x - r, y - r, 2 * r, 2 * r)
      if (active) {
        ctx.globalAlpha = active
        ctx.fillStyle = m === 2 ? '#ee661c' : '#003e39'
        ctx.fillRect(x - r, y - r, 2 * r, 2 * r)
      }
    }
  }
  ctx.restore()
}

function animate(now) {
  if (last)
    phase =
      (phase + (Math.min(now - last, 50) * Math.PI) / 6500) % (2 * Math.PI)
  last = now
  drawMatrices(phase)
  frame = requestAnimationFrame(animate)
}
function updateMotion() {
  cancelAnimationFrame(frame)
  last = 0
  if (!visible || document.hidden) return
  if (reducedMotion.matches) drawMatrices(0)
  else frame = requestAnimationFrame(animate)
}
new IntersectionObserver(([entry]) => {
  visible = entry.isIntersecting
  updateMotion()
}).observe(canvas)
new ResizeObserver(() => drawMatrices(reducedMotion.matches ? 0 : phase)).observe(
  canvas,
)
document.addEventListener('visibilitychange', updateMotion)
reducedMotion.addEventListener('change', updateMotion)

$('version').textContent = 'nperf  /  v' + data.version
options(
  'suite',
  suites
    .map((s, i) => [i, s.title])
    .sort(
      ([a], [b]) =>
        Number(!!suites[b].publicAPI) - Number(!!suites[a].publicAPI),
    ),
  suites.findIndex((s) => s.publicAPI),
)
$('suite').onchange = () => {
  chooseSuite()
  history.replaceState(
    null,
    '',
    (suite().route ?? suite().vector)
      ? '#benchmarks/' + (suite().route ?? suite().vector)
      : '#benchmarks',
  )
}
$('op').onchange = () => {
  chooseOp()
  if (suite().route || suite().vector)
    history.replaceState(
      null,
      '',
      '#benchmarks/' + (suite().route ?? suite().vector) + '/' + $('op').value,
    )
}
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
chooseSuite()
route()
