// The hero draws a vibrating plate as a sum of modes. Each frame multiplies the
// mode amplitudes by the mode shapes with nperf, or in JavaScript until it loads.
;(() => {
  // Grid points, modes, and the plate's width in units of its depth.
  const NX = 220,
    NY = 64,
    KX = 64,
    KY = 24,
    ASPECT = 3
  const COUNT = KX * KY
  const STEP = 1 / 120
  const RADIUS = 0.075
  const smooth = (x) => {
    x = Math.min(1, Math.max(0, x))
    return x * x * (3 - 2 * x)
  }

  const shapes = (k, n) =>
    Float32Array.from({ length: k * n }, (_, i) =>
      Math.cos((Math.PI * Math.floor(i / n) * (i % n)) / (n - 1)),
    )
  const X = shapes(KX, NX) // KX × NX
  const columns = shapes(KY, NY)
  const Y = Float32Array.from(
    { length: NY * KY },
    (_, i) => columns[(i % KY) * NY + Math.floor(i / KY)],
  ) // NY × KY
  const partial = new Float32Array(KY * NX)

  // heights = Y · amplitudes · X
  let sgemm
  function withNperf(amplitudes, heights) {
    sgemm(101, 111, 111, KY, NX, KX, 1, amplitudes, KX, X, NX, 0, partial, NX)
    sgemm(101, 111, 111, NY, NX, KY, 1, Y, KY, partial, NX, 0, heights, NX)
  }
  function multiply(m, n, k, a, b, c) {
    c.fill(0)
    for (let i = 0; i < m; i++)
      for (let p = 0; p < k; p++) {
        const v = a[i * k + p],
          row = i * n,
          from = p * n
        for (let j = 0; j < n; j++) c[row + j] += v * b[from + j]
      }
  }
  function withJavaScript(amplitudes, heights) {
    multiply(KY, NX, KX, amplitudes, X, partial)
    multiply(NY, NX, KY, Y, partial, heights)
  }

  // Every mode is a damped oscillator, advanced by an exact rotation.
  const array = () => new Float32Array(COUNT)
  const wave = array(),
    speed = array(),
    pattern = array()
  const omega = array(),
    cos = array(),
    sin = array(),
    decay = array(),
    gain = array()
  for (let q = 0, i = 0; q < KY; q++)
    for (let p = 0; p < KX; p++, i++) {
      const k2 = ((Math.PI * p) / ASPECT) ** 2 + (Math.PI * q) ** 2
      omega[i] = Math.sqrt(8 + 1.9 * k2 + 0.00012 * k2 * k2)
      cos[i] = Math.cos(omega[i] * STEP)
      sin[i] = Math.sin(omega[i] * STEP)
      decay[i] = Math.exp(-(1 + 0.0007 * k2) * STEP)
      // Amplitudes of a Gaussian bump, which the pointer pushes with.
      gain[i] =
        (((p ? 2 : 1) * (q ? 2 : 1)) / ASPECT) *
        2 *
        Math.PI *
        RADIUS ** 2 *
        Math.exp((-k2 * RADIUS ** 2) / 2)
    }
  const cx = new Float32Array(KX),
    cy = new Float32Array(KY)
  function locate(u, v) {
    for (let p = 0; p < KX; p++) cx[p] = Math.cos(Math.PI * p * u)
    for (let q = 0; q < KY; q++) cy[q] = Math.cos(Math.PI * q * v)
  }
  function heightThere() {
    let sum = 0
    for (let q = 0, i = 0; q < KY; q++)
      for (let p = 0; p < KX; p++, i++) sum += wave[i] * cx[p] * cy[q]
    return sum
  }
  function push(amount) {
    for (let q = 0, i = 0; q < KY; q++)
      for (let p = 0; p < KX; p++, i++)
        speed[i] += amount * gain[i] * cx[p] * cy[q]
  }
  function advance() {
    for (let i = 0; i < COUNT; i++) {
      const x = wave[i],
        v = speed[i]
      wave[i] = decay[i] * (x * cos[i] + (v / omega[i]) * sin[i])
      speed[i] = decay[i] * (v * cos[i] - x * omega[i] * sin[i])
    }
  }

  // The resting pattern blends pairs of modes that share an eigenvalue.
  const pairs = [
    [9, 1, 3, 3],
    [12, 2, 6, 4],
    [9, 2, 6, 3],
    [12, 1, 3, 4],
  ]
  function rest(t) {
    const n = Math.floor(t / 8),
      k = smooth((t - n * 8 - 5.6) / 2.4),
      mix = 0.78 + 0.34 * Math.sin(t * 0.45)
    pattern.fill(0)
    for (const [index, weight] of [
      [n, 1 - k],
      [n + 1, k],
    ]) {
      const [a, b, c, d] = pairs[index % pairs.length]
      pattern[b * KX + a] += weight
      pattern[d * KX + c] += weight * mix
    }
  }

  const hero = document.querySelector('.hero')
  const canvas = hero.querySelector('canvas')
  const ctx = canvas.getContext('2d')
  const F = new Float32Array(NX * NY),
    H = new Float32Array(NX * NY)
  const FAR = 1 / 1.75,
    TOP = 0.17,
    DEPTH = 0.58
  const near = Float32Array.from(
    { length: NY },
    (_, j) => 1 / (1.75 - (0.75 * j) / (NY - 1)),
  )
  const left = (w) =>
    w < 680 ? w * 0.12 : Math.max(w * 0.46, Math.min(530, w * 0.55))
  const center = (w) => (left(w) + w) / 2 + 4
  const halfWidth = (w, scale) =>
    ((w - left(w)) / 2 - 6) * (0.42 + 0.58 * scale)

  let image, pixels
  function draw(sway) {
    const w = canvas.clientWidth,
      h = canvas.clientHeight,
      d = devicePixelRatio
    if (!w || !h) return
    const fullWidth = Math.round(w * d),
      height = Math.round(h * d)
    if (canvas.width !== fullWidth || canvas.height !== height) {
      canvas.width = fullWidth
      canvas.height = height
    }
    const x0 = Math.floor(left(w) * d),
      width = fullWidth - x0
    if (!image || image.width !== width || image.height !== height) {
      image = ctx.createImageData(width, height)
      pixels = new Uint32Array(image.data.buffer)
    }
    pixels.fill(0)
    for (let j = 0; j < NY; j++) {
      const scale = near[j],
        half = halfWidth(w, scale) * d,
        base = h * d * (TOP + (DEPTH * (scale - FAR)) / (1 - FAR))
      for (let i = 0; i < NX; i++) {
        const k = j * NX + i,
          f = F[k],
          v = H[k],
          u = (2 * i) / (NX - 1) - 1
        // Distance to a still line, from the value and slope of the pattern.
        const gx =
          ((F[k + (i < NX - 1 ? 1 : 0)] - F[k - (i ? 1 : 0)]) * (NX - 1)) /
          (2 * ASPECT)
        const gy =
          ((F[k + (j < NY - 1 ? NX : 0)] - F[k - (j ? NX : 0)]) * (NY - 1)) / 2
        const still = Math.exp(-(f * f) / (gx * gx + gy * gy + 6) / 0.00022)
        const stir = Math.min(1, Math.abs(v) * 1.1)
        const z = f * sway + v
        const lift = 2.1 * Math.tanh(z / 2.1) * h * d * 0.095 * scale
        const side = Math.max(
          1,
          Math.round(
            d * scale * (1.3 + 0.9 * still + 0.5 * stir * (1 - still)),
          ),
        )
        const px = Math.round(center(w) * d - x0 + u * half - side / 2),
          py = Math.round(base - lift - side / 2)
        if (px < 0 || py < 0 || px + side > width || py + side > height)
          continue
        const shade = 0.6 + 0.25 * f * sway + 0.5 * still + 0.5 * stir
        const alpha =
          255 *
          (0.3 + 0.7 * scale) *
          Math.min(1, Math.max(0.22, shade)) *
          smooth((u + 1) * 3)
        // Pixels are ABGR: #172e32, #00a881 and #007968.
        const color =
          still > 0.45 ? 0x322e17 : z > 0 || stir > 0.35 ? 0x81a800 : 0x687900
        const value = ((alpha << 24) | color) >>> 0
        for (let b = 0; b < side; b++)
          for (let a = 0; a < side; a++)
            pixels[(py + b) * width + px + a] = value
      }
    }
    ctx.clearRect(0, 0, fullWidth, height)
    ctx.putImageData(image, x0, 0)
  }

  let pointer = null,
    strike = false
  function follow(e) {
    // Undo the perspective to find the point on the plate.
    const box = hero.getBoundingClientRect(),
      w = box.width,
      y = (e.clientY - box.top) / box.height
    const scale = Math.max(0.3, FAR + ((y - TOP) / DEPTH) * (1 - FAR))
    const v = Math.min(1, Math.max(0, (1.75 - 1 / scale) / 0.75))
    const half = halfWidth(w, 1 / (1.75 - 0.75 * v))
    const u = ((e.clientX - box.left - center(w)) / half + 1) / 2
    pointer = u > -0.03 && u < 1.03 ? [u, v] : null
  }
  const release = () => (pointer = null)
  hero.addEventListener('pointermove', follow)
  hero.addEventListener('pointerdown', (e) => {
    follow(e)
    strike = pointer !== null
  })
  hero.addEventListener('pointerleave', release)
  hero.addEventListener('pointercancel', release)

  let time = 1,
    spare = 0,
    press = 0,
    at = [0.5, 0.5],
    taps = 0,
    nextTap = 1.6
  function simulate(dt) {
    time += dt
    if (pointer && press < 0.02) at = [...pointer]
    for (spare += dt; spare >= STEP; spare -= STEP) {
      press += ((pointer ? 1 : 0) - press) * 0.06
      if (pointer) {
        at[0] += (pointer[0] - at[0]) * 0.16
        at[1] += (pointer[1] - at[1]) * 0.16
      }
      if (press > 0.02) {
        locate(...at)
        push((-2.3 - heightThere()) * 700 * press * STEP)
        if (strike) push(-85)
        strike = false
      } else if (time > nextTap) {
        // Without a pointer, a light tap lands every few seconds.
        nextTap = time + 3.4
        taps++
        locate(
          0.15 + 0.7 * ((taps * 0.618) % 1),
          0.2 + 0.6 * ((taps * 0.414) % 1),
        )
        push(-42)
      }
      advance()
    }
  }

  // Averages over many frames hide the coarse clock that browsers expose.
  const live = $('live')
  const timing = { nperf: [0, 0], javascript: [0, 0] }
  function synthesize(run, total) {
    const start = performance.now()
    run(pattern, F)
    run(wave, H)
    if (!total) return
    total[0] += performance.now() - start
    total[1]++
  }
  function report() {
    const [a, b] = Object.values(timing).map(([sum, n]) => sum / n)
    if (!(a > 0 && b > 0)) return
    const ms = (x) => x.toFixed(x < 1 ? 2 : 1) + ' ms'
    live.innerHTML = `4 × sgemm per frame · <b>nperf ${ms(a)}</b> · JavaScript ${ms(b)} · <b>${(b / a).toFixed(1)}×</b>`
    for (const total of Object.values(timing)) {
      total[0] /= 2
      total[1] /= 2
    }
  }

  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)')
  let frames = 0,
    last = 0,
    request = 0,
    visible = false
  function render() {
    rest(time)
    if (sgemm) {
      // Time the plain loop on the same data now and then. CSS hides the
      // readout on small screens.
      if (live.offsetParent && !reducedMotion.matches && frames % 12 === 0)
        synthesize(withJavaScript, timing.javascript)
      synthesize(withNperf, timing.nperf)
      if (frames % 90 === 89) report()
      frames++
    } else synthesize(withJavaScript)
    draw(Math.cos(time * 2.4) * (1 - 0.65 * press))
  }
  function animate(now) {
    if (last) simulate(Math.min((now - last) / 1000, 0.05))
    last = now
    render()
    request = requestAnimationFrame(animate)
  }
  function updateMotion() {
    cancelAnimationFrame(request)
    last = 0
    if (!visible || document.hidden) return
    if (reducedMotion.matches) render()
    else request = requestAnimationFrame(animate)
  }
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    updateMotion()
  }).observe(canvas)
  new ResizeObserver(() => {
    if (visible && reducedMotion.matches) render()
  }).observe(canvas)
  document.addEventListener('visibilitychange', updateMotion)
  reducedMotion.addEventListener('change', updateMotion)
  addEventListener('nperf', (e) => {
    sgemm = e.detail.cblas_sgemm
    // Warm up before the first timed call.
    for (let i = 0; i < 5; i++) withNperf(pattern, F)
  })
})()
