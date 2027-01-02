// The API reference and the search in the header. The data comes from api.js,
// which loadApi fetches when it is first needed.
const { list, reference } = (() => {
  const backends = {
    openblas: {
      label: 'OpenBLAS',
      where: 'macOS and Linux',
      has: ['blas', 'lapack'],
    },
    mkl: {
      label: 'Intel MKL',
      where: 'Linux x64',
      has: ['blas', 'lapack', 'fft', 'math'],
    },
    accelerate: {
      label: 'Apple Accelerate',
      where: 'macOS',
      has: ['blas', 'lapack', 'fft', 'math'],
    },
    aocl: {
      label: 'AMD AOCL',
      where: 'Linux x64',
      has: ['blas', 'lapack', 'math'],
    },
    armpl: {
      label: 'Arm Performance Libraries',
      where: 'Linux arm64',
      has: ['blas', 'lapack'],
    },
    blis: { label: 'BLIS', where: 'macOS and Linux', has: ['blas'] },
    netlib: {
      label: 'Netlib',
      where: 'macOS and Linux',
      has: ['blas', 'lapack'],
    },
    fftw: { label: 'FFTW', where: 'macOS and Linux', has: ['fft'] },
    'openblas-wasm': {
      label: 'OpenBLAS Wasm',
      where: 'Browser and Node',
      has: ['blas', 'lapack'],
    },
    'pocketfft-wasm': {
      label: 'PocketFFT Wasm',
      where: 'Browser and Node',
      has: ['fft'],
    },
    'highway-wasm': {
      label: 'Highway Wasm',
      where: 'Browser and Node',
      has: ['math'],
    },
  }
  const tasks = {
    'Vectors and matrices': [
      ['gemm', 'Multiply two matrices'],
      ['gemv', 'Multiply a matrix by a vector'],
      ['dot', 'Dot product of two vectors'],
      ['nrm2', 'Length of a vector'],
      ['axpy', 'Add a scaled vector'],
    ],
    'Solve and factor': [
      ['gesv', 'Solve a linear system'],
      ['gels', 'Fit data by least squares'],
      ['syev', 'Eigenvalues of a symmetric matrix'],
      ['gesvd', 'Singular values (SVD)'],
      ['potrf', 'Cholesky factorization'],
    ],
    'Fourier transforms': [
      ['rfft', 'Transform a real signal'],
      ['irfft', 'Get the signal back'],
      ['fft', 'Transform complex data'],
      ['plan', 'Reuse a plan for speed'],
    ],
    'Elementwise math': [
      ['sin', 'Sine of every element'],
      ['exp', 'Exponential of every element'],
      ['add', 'Add two vectors'],
    ],
  }
  const plain = Object.fromEntries(Object.values(tasks).flat())
  // Lets a search for “matrix” find “matrices” too.
  const searchable = (text = '') =>
    text.toLowerCase().replace('matrices', 'matrices matrix')
  const areas = { blas: 'BLAS', lapack: 'LAPACK', fft: 'FFT', math: 'Math' }
  const tag = (text) => text.replaceAll('<', '&lt;')
  const kindOf = (r) =>
    r.calls || r.pkg === 'fft' || r.pkg === 'math' ? 'nperf' : 'backend'
  const area = (r) => (r.module ? 'Vector' : areas[r.pkg])
  const numerical = (r) => !r.module && ['blas', 'lapack'].includes(r.pkg)
  function status(r, name) {
    if (r.module) return { state: r.pkg === name ? 'yes' : 'missing' }
    if (!backends[name].has.includes(r.pkg)) return { state: 'missing' }
    if (!numerical(r)) return { state: 'yes' }
    return providerStatus(apiData, r.pkg, r.calls ?? [r.name], name)
  }
  const works = (r, name) => status(r, name).state !== 'missing'

  let kind = 'nperf',
    chosen = ''
  const href = (name = '', backend = chosen) =>
    '#api' + (backend ? '/' + backend : '') + (name ? '/' + name : '')
  const link = (name) => `<a href="${href(name)}"><code>${name}</code></a>`
  const fits = (r) => !chosen || works(r, chosen)
  // Browsers bundle Highway with @nperf/math.
  const install = (pkg, backend) =>
    'npm install @nperf/' +
    pkg +
    (backend && backend !== 'highway-wasm' ? ' @nperf/' + backend : '')

  function drawTools() {
    const count = (k) =>
      fmt(api.filter((r) => kindOf(r) === k && fits(r)).length)
    $('kinds').innerHTML = [
      ['nperf', 'nperf functions'],
      ['backend', 'Backend functions'],
    ]
      .map(
        ([k, label]) =>
          `<a href="${href(k === 'nperf' ? '' : 'original')}" class="${k === kind ? 'active' : ''}"${k === kind ? ' aria-current="true"' : ''}>${label} <small>${count(k)}</small></a>`,
      )
      .join('')
    const option = ([id, b]) =>
      `<option value="${id}"${id === chosen ? ' selected' : ''}>${b.label}</option>`
    const all = Object.entries(backends)
    const wasm = ([id]) => id.endsWith('-wasm')
    $('backend').innerHTML =
      `<option value="">Any backend</option><optgroup label="Browser and Node">${all.filter(wasm).map(option).join('')}</optgroup><optgroup label="Native, for Node">${all
        .filter((b) => !wasm(b))
        .map(option)
        .join('')}</optgroup>`
    $('about').innerHTML =
      kind === 'nperf'
        ? '<b>Start here.</b> Short names such as <code>gemm</code>. They pick Float32 or Float64 from your arrays, and your code stays the same when you change backend.'
        : '<b>The original names,</b> such as <code>cblas_sgemm</code>. Use them when you port C code or need one exact routine. Each works with one precision.'
  }
  function list() {
    const names = [
      'All',
      ...new Set(api.filter((r) => kindOf(r) === kind && fits(r)).map(area)),
    ]
    if (!names.includes(filter)) filter = 'All'
    $('tabs').innerHTML = names
      .map(
        (k) =>
          `<button data-filter="${k}" class="${filter === k ? 'active' : ''}">${k}</button>`,
      )
      .join('')
    let last = '',
      html = ''
    for (const r of api) {
      if (kindOf(r) !== kind || !fits(r)) continue
      if (filter !== 'All' && area(r) !== filter) continue
      const group = r.group
      if (group !== last) html += '<strong>' + (last = group) + '</strong>'
      html += `<a href="${href(r.name)}" class="${r === current ? 'active' : ''}">${r.name}<small>${tag(plain[r.name] ?? r.summary)}</small></a>`
    }
    $('list').innerHTML = html || 'Nothing here for this backend'
  }

  function start() {
    const b = backends[chosen]
    const intro = b
      ? `<span class="tag">${b.where}</span><h2 class="words">${kind === 'nperf' ? 'What you can do with ' + b.label : b.label + ' functions'}</h2>`
      : `<h2 class="words">${kind === 'nperf' ? 'What do you want to do?' : 'Pick a backend'}</h2>`
    if (kind === 'nperf') {
      const cards = Object.entries(tasks)
        .map(([title, items]) => {
          const rows = items
            .filter(([name]) => fits(api.find((r) => r.name === name)))
            .map(
              ([name, text]) =>
                `<a href="${href(name)}">${text}<code>${name}</code></a>`,
            )
          return rows.length
            ? `<div><h3>${title}</h3>${rows.join('')}</div>`
            : ''
        })
        .join('')
      $('detail').innerHTML =
        `${intro}<p class="soft">Pick a task for a short example. The list has every function.</p><div class="tasks">${cards}</div>${b ? setup(b) : ''}`
    } else if (b) {
      const own = api.filter((r) => r.module && r.pkg === chosen)
      const count = (pkg) =>
        fmt(
          api.filter((r) => r.pkg === pkg && kindOf(r) === 'backend' && fits(r))
            .length,
        )
      const rows = b.has
        .filter((pkg) => pkg === 'blas' || pkg === 'lapack')
        .map(
          (pkg) =>
            `<div><dt>${areas[pkg]}</dt><dd>${count(pkg)} functions, starting with <code>${pkg === 'blas' ? 'cblas_' : 'LAPACKE_'}</code></dd></div>`,
        )
      for (const group of new Set(own.map((r) => r.group)))
        rows.push(
          `<div><dt>${group}</dt><dd>${own.filter((r) => r.group === group).length} vector functions that only this backend has</dd></div>`,
        )
      $('detail').innerHTML =
        `${intro}${rows.length ? '<dl>' + rows.join('') + '</dl>' : `<p>This backend has no original functions listed here. Use it through the <a href="${href()}">nperf functions</a>.</p>`}${setup(b)}`
    } else {
      $('detail').innerHTML =
        `${intro}<p class="soft">Choose one to see only what it supports, or pick a function from the list.</p><div class="tasks">${Object.entries(
          backends,
        )
          .filter(([, b]) => b.has.includes('blas'))
          .map(
            ([id, b]) =>
              `<a class="card" href="${href('original', id)}"><b>${b.label}</b><small>${b.where}</small></a>`,
          )
          .join('')}</div>`
    }
    $('detail').querySelectorAll('pre').forEach(highlight)
  }
  function setup(b) {
    const packages = b.has.map((p) => '@nperf/' + p)
    if (chosen !== 'highway-wasm') packages.push('@nperf/' + chosen)
    return `<h3>Set it up</h3><pre>npm install ${packages.join(' ')}</pre>`
  }

  const labels = {
    yes: 'Available',
    verified: 'Verified',
    available: 'Available',
    restricted: 'Restricted',
    missing: 'Missing',
    unknown: 'Not measured',
  }
  const markers = { yes: '✓', verified: '✓', available: '○', restricted: '!', missing: '–', unknown: '?' }
  const escape = (text) => String(text).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;')
  const description = ({ state, environments = [], reported = [] }) =>
    [labels[state], ...environments.map((e) =>
      e.label + ': ' + labels[e.state] + (e.reasons.length ? ' — ' + e.reasons.join('; ') : ''),
    ), ...reported]
  function support(r) {
    const ids = Object.keys(backends).filter((id) =>
      r.module ? id === r.pkg : backends[id].has.includes(r.pkg),
    )
    const chips = ids.map((id) => {
      const result = status(r, id)
      const state = result.state
      return `<a href="${href(r.name, id)}" class="${state}${id === chosen ? ' active' : ''}" title="${escape(description(result).join('\n'))}"><i aria-hidden="true">${markers[state]}</i>${backends[id].label}${numerical(r) ? ' · ' + labels[state] : ''}</a>`
    }).join('')
    const note = numerical(r)
      ? '<p class="soft">Verified = exercised in passing numerical conformance tests on the reported build(s), not every parameter or version. Available = exported, not numerically verified. Restricted = known limitations or mixed results. Not measured = no matching report.</p>'
      : ''
    const details = chosen && numerical(r) && ids.includes(chosen)
      ? description(status(r, chosen)).slice(1) : []
    const selected = details.length
      ? '<ul class="coverage-details">' + details.map((text) => '<li>' + escape(text) + '</li>').join('') + '</ul>'
      : ''
    return '<div class="support">' + chips + '</div>' + note + selected
  }
  function precision(name) {
    const raw = api.find((r) => r.name === name)
    return raw.args
      .map((a) => a.type.match(/Float(32|64)Array/)?.[0])
      .find(Boolean)
  }
  function detail(r) {
    const own = kindOf(r) === 'nperf'
    const params = r.args.map((p) => p.arg + (p.optional ? '?' : '')).join(', ')
    const call =
      (r.pkg === 'math' ? 'math.' : r.module ? r.module + '.' : '') + r.name
    const signature =
      call.length + params.length > 66
        ? `${call}(\n  ${params}\n)`
        : `${call}(${params})`
    const importLine =
      r.pkg === 'math'
        ? "import * as math from '@nperf/math'"
        : 'import { ' + (r.module ?? r.name) + " } from '@nperf/" + r.pkg + "'"
    const usable = chosen && works(r, chosen)
    const steps = []
    if (r.module) steps.push('npm install @nperf/' + r.pkg)
    else
      steps.push(
        install(
          r.pkg,
          usable
            ? chosen
            : { blas: 'openblas', lapack: 'openblas', fft: 'fftw' }[r.pkg],
        ),
      )
    let html = `<div class="between"><span class="tag">${r.module ? backends[r.pkg].label + ' only' : own ? 'nperf function' : 'Backend function'}</span><button id="copy">Copy import</button></div><h2>${r.name}</h2>`
    if (plain[r.name]) html += `<p class="lead">${plain[r.name]}</p>`
    html += `<p>${tag(r.summary)}</p>`
    if (chosen && !usable)
      html += `<p class="warn">${backends[chosen].label} has no implementation in the reported inventory. Pick one of the backends below.</p>`
    if (r.short)
      html += `<p class="tip">Writing new code? ${link(r.short)} does the same and picks the precision from your arrays.</p>`
    if (apiData.examples[r.name])
      html += `<h3>Example</h3><pre>${tag(apiData.examples[r.name])}</pre>`
    html += `<h3>${apiData.examples[r.name] ? 'Arguments' : 'How to call it'}</h3><pre>${apiData.examples[r.name] ? '' : importLine + '\n\n'}${tag(signature)} → ${tag(r.type)}</pre>`
    if (r.args.length)
      html += `<dl>${r.args.map((p) => `<div><dt>${p.arg}${p.optional ? '?' : ''}<small>${tag(p.type)}</small></dt><dd>${tag(p.text)}</dd></div>`).join('')}</dl>`
    if (r.returns) html += `<h3>Returns</h3><p>${tag(r.returns)}</p>`
    html += `<h3>Backends</h3>${support(r)}<pre>${steps.join('\n')}</pre>`
    if (r.pkg === 'math')
      html +=
        '<p class="soft">Without a matching backend, nperf uses the bundled Wasm version or plain JavaScript.</p>'
    if (r.calls)
      html += `<h3>What it calls</h3><dl>${[...r.calls]
        .sort((a, b) => (precision(a) ?? '').localeCompare(precision(b) ?? ''))
        .map(
          (name) =>
            `<div><dt><small class="first">${precision(name) ?? 'Any'}</small></dt><dd>${link(name)}</dd></div>`,
        )
        .join('')}</dl>`
    const key =
      { dot: 'ddot', gemm: 'dgemm', gesv: 'dgesv' }[r.name] ??
      (r.pkg === 'math' ? r.name + '32' : null)
    const benches = key ? suites.filter((s) => s.publicAPI && s.data[key]) : []
    if (benches.length)
      html += `<h3>Benchmarks</h3>${benches.map((s) => `<a href="#benchmarks/${s.route}/${key}">${s.title.slice(6)} ↗</a>`).join(' · ')}`
    if (r.url)
      html += `<h3>Further reading</h3><a href="${r.url}">Netlib documentation ↗</a>`
    $('detail').innerHTML = html
    $('detail').querySelectorAll('pre').forEach(highlight)
    $('copy').onclick = () => copy($('copy'), importLine)
  }

  function reference() {
    const parts = location.hash.split('/').slice(1)
    chosen = Object.hasOwn(backends, parts[0]) ? parts.shift() : ''
    current = api.find((r) => r.name === parts[0])
    if (current) kind = kindOf(current)
    else kind = parts[0] === 'original' ? 'backend' : 'nperf'
    if (current && filter !== 'All' && filter !== area(current)) filter = 'All'
    drawTools()
    list()
    const selected = $('list').querySelector('.active')
    $('list').scrollTop = selected
      ? selected.offsetTop - $('list').offsetTop - 66
      : 0
    if (current) detail(current)
    else start()
  }
  $('backend').onchange = (e) => {
    location.hash = href(
      current?.name ?? (kind === 'backend' ? 'original' : ''),
      e.target.value,
    )
  }

  // Header search. It covers both kinds of function on every page.
  const box = $('search'),
    results = $('results')
  let picked = 0
  function find() {
    const query = box.value.toLowerCase().trim()
    const close = !query
    results.hidden = close
    box.setAttribute('aria-expanded', String(!close))
    if (close) return
    const words = query.split(/\s+/)
    const hits = []
    for (const r of api) {
      const name = r.name.toLowerCase()
      const text =
        `${name} ${r.group} ${plain[r.name] ?? ''} ${r.pkg === 'fft' ? 'fourier transform' : ''} ${r.summary} ${r.module ? backends[r.pkg].label : ''} ${searchable(plain[r.name])}`.toLowerCase()
      if (!words.every((w) => text.includes(w))) continue
      const rank =
        name === query
          ? 0
          : words.every((w) => searchable(plain[r.name]).includes(w))
            ? 1
            : name.startsWith(query)
              ? 2
              : name.includes(query)
                ? 3
                : 4
      hits.push([rank, r])
    }
    hits.sort(
      (a, b) =>
        a[0] - b[0] ||
        a[1].complex - b[1].complex ||
        a[1].name.length - b[1].name.length,
    )
    const section = (k, title) => {
      const own = hits.filter(([, r]) => kindOf(r) === k)
      const rows = own.slice(0, k === 'nperf' ? 6 : 4)
      return rows.length
        ? [
            hits.indexOf(own[0]),
            `<strong>${title}<span>${fmt(own.length)}</span></strong>` +
              rows
                .map(
                  ([, r]) =>
                    `<a role="option" href="${href(r.name, '')}"><code>${r.name}</code><small>${tag(plain[r.name] ?? r.summary)}</small></a>`,
                )
                .join(''),
          ]
        : null
    }
    // Show the kind with the best match first.
    const sections = [
      section('nperf', 'nperf functions'),
      section('backend', 'Backend functions'),
    ]
      .filter(Boolean)
      .sort((a, b) => a[0] - b[0])
    results.innerHTML =
      sections.map(([, html]) => html).join('') ||
      `<p>No function matches “${tag(box.value)}”</p>`
    picked = 0
    mark()
  }
  function mark() {
    results.querySelectorAll('a').forEach((a, i) => {
      a.classList.toggle('active', i === picked)
      a.setAttribute('aria-selected', String(i === picked))
      if (i === picked) a.scrollIntoView({ block: 'nearest' })
    })
  }
  function close() {
    results.hidden = true
    box.setAttribute('aria-expanded', 'false')
  }
  box.oninput = box.onfocus = () =>
    loadApi().then(find, (error) => {
      results.hidden = false
      results.innerHTML = '<p>' + error.message + '</p>'
    })
  box.onkeydown = (e) => {
    const rows = results.querySelectorAll('a')
    if (e.key === 'Escape') close()
    if (e.key === 'Enter' && !results.hidden) rows[picked]?.click()
    if (!['ArrowDown', 'ArrowUp'].includes(e.key) || !rows.length) return
    e.preventDefault()
    picked =
      (picked + (e.key === 'ArrowDown' ? 1 : -1) + rows.length) % rows.length
    mark()
  }
  results.onclick = (e) => {
    if (!e.target.closest('a')) return
    box.value = ''
    box.blur()
    close()
  }
  addEventListener('pointerdown', (e) => {
    if (!$('finder').contains(e.target)) close()
  })
  addEventListener('keydown', (e) => {
    if (
      e.key !== '/' ||
      /INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName)
    )
      return
    e.preventDefault()
    box.focus()
  })
  return { list, reference }
})()
