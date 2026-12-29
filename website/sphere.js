// The hero draws a vibrating sphere as a sum of spherical harmonics. Each frame
// multiplies the mode amplitudes by the mode shapes with nperf, or in JavaScript
// until it loads.
;(() => {
  // Degrees up to L give (L + 1)² harmonics on a grid of NT × NP angles.
  const L = 28,
    NT = 72,
    NP = 144,
    ORDERS = 2 * L + 1
  const COUNT = 38000
  const STEP = 1 / 120
  const RADIUS = 0.17
  const TAU = 2 * Math.PI
  const smooth = (x) => {
    x = Math.min(1, Math.max(0, x))
    return x * x * (3 - 2 * x)
  }

  // Coefficients are stored by order m, then by degree l from m to L.
  const offset = Int32Array.from(
    { length: L + 2 },
    (_, m) => m * (L + 1) - (m * (m - 1)) / 2,
  )
  const SIZE = offset[L + 1]
  const up = new Float64Array(SIZE),
    back = new Float64Array(SIZE)
  for (let m = 0; m <= L; m++)
    for (let l = m + 2; l <= L; l++) {
      const i = offset[m] + l - m
      up[i] = Math.sqrt((4 * l * l - 1) / (l * l - m * m))
      back[i] = Math.sqrt(((l - 1) ** 2 - m * m) / (4 * (l - 1) ** 2 - 1))
    }
  // Orthonormal associated Legendre functions at c = cos θ.
  function legendre(c, out) {
    const s = Math.sqrt(Math.max(0, 1 - c * c))
    let top = Math.sqrt(1 / (4 * Math.PI))
    for (let m = 0; m <= L; m++) {
      if (m) top *= -Math.sqrt((2 * m + 1) / (2 * m)) * s
      const norm = m ? Math.SQRT2 : 1
      let before = 0,
        value = top
      out[offset[m]] = norm * value
      for (let l = m + 1; l <= L; l++) {
        const i = offset[m] + l - m
        const next =
          l === m + 1
            ? Math.sqrt(2 * m + 3) * c * value
            : up[i] * (c * value - back[i] * before)
        before = value
        value = next
        out[i] = norm * value
      }
    }
  }

  // Mode shapes: one Legendre matrix per order, then cosines and sines.
  const theta = Float64Array.from(
    { length: NT },
    (_, i) => (Math.PI * (i + 0.5)) / NT,
  )
  const shapes = Array.from(
    { length: L + 1 },
    (_, m) => new Float32Array(NT * (L + 1 - m)),
  )
  const basis = new Float64Array(SIZE)
  for (let i = 0; i < NT; i++) {
    legendre(Math.cos(theta[i]), basis)
    for (let m = 0; m <= L; m++)
      shapes[m].set(basis.subarray(offset[m], offset[m + 1]), i * (L + 1 - m))
  }
  const circle = new Float32Array(ORDERS * NP)
  for (let p = 0; p < NP; p++) {
    circle[p] = 1
    for (let m = 1; m <= L; m++) {
      circle[(2 * m - 1) * NP + p] = Math.cos((TAU * m * p) / NP)
      circle[2 * m * NP + p] = Math.sin((TAU * m * p) / NP)
    }
  }

  // c = a · b, where a is m × k and b is k × n.
  let sgemm
  function withNperf(m, n, k, a, b, c) {
    sgemm(101, 111, 111, m, n, k, 1, a, k, b, n, 0, c, n)
  }
  function withJavaScript(m, n, k, a, b, c) {
    c.fill(0)
    for (let i = 0; i < m; i++)
      for (let p = 0; p < k; p++) {
        const v = a[i * k + p],
          row = i * n,
          from = p * n
        for (let j = 0; j < n; j++) c[row + j] += v * b[from + j]
      }
  }

  // Amplitudes hold cosine and sine columns for the pattern F and the wave H.
  const amplitudes = new Float32Array(SIZE * 4)
  const F = new Float32Array(NT * NP),
    H = new Float32Array(NT * NP),
    slope = new Float32Array(NT * NP)
  const partial = new Float32Array(NT * 4),
    rowsF = new Float32Array(NT * ORDERS),
    rowsH = new Float32Array(NT * ORDERS)
  function synthesize(multiply) {
    for (let m = 0; m <= L; m++) {
      const block = amplitudes.subarray(offset[m] * 4, offset[m + 1] * 4)
      multiply(NT, 4, L + 1 - m, shapes[m], block, partial)
      const column = m ? 2 * m - 1 : 0
      for (let i = 0; i < NT; i++) {
        const to = i * ORDERS + column
        rowsF[to] = partial[i * 4]
        rowsH[to] = partial[i * 4 + 2]
        if (!m) continue
        rowsF[to + 1] = partial[i * 4 + 1]
        rowsH[to + 1] = partial[i * 4 + 3]
      }
    }
    multiply(NT, NP, ORDERS, rowsF, circle, F)
    multiply(NT, NP, ORDERS, rowsH, circle, H)
  }

  // Every mode is a damped oscillator, advanced by an exact rotation.
  const array = () => new Float32Array(SIZE)
  const omega = array(),
    cos = array(),
    sin = array(),
    decay = array(),
    gain = array()
  for (let m = 0; m <= L; m++)
    for (let l = m; l <= L; l++) {
      const i = offset[m] + l - m,
        k2 = l * (l + 1)
      omega[i] = Math.sqrt(7 + 0.75 * k2 + 0.0006 * k2 * k2)
      cos[i] = Math.cos(omega[i] * STEP)
      sin[i] = Math.sin(omega[i] * STEP)
      decay[i] = Math.exp(-(1 + 0.002 * k2) * STEP)
      // Amplitudes of a Gaussian bump, which the pointer pushes with.
      gain[i] = TAU * RADIUS ** 2 * Math.exp((-k2 * RADIUS ** 2) / 2)
    }
  // The cosine and sine parts of the wave, its speed and the pushed point.
  const wave = [array(), array()],
    speed = [array(), array()],
    there = [array(), array()]
  function locate([x, y, z]) {
    legendre(z, basis)
    const phi = Math.atan2(y, x)
    for (let m = 0; m <= L; m++) {
      const c = Math.cos(m * phi),
        s = Math.sin(m * phi)
      for (let i = offset[m]; i < offset[m + 1]; i++) {
        there[0][i] = basis[i] * c
        there[1][i] = basis[i] * s
      }
    }
  }
  function heightThere() {
    let sum = 0
    for (let i = 0; i < SIZE; i++)
      sum += wave[0][i] * there[0][i] + wave[1][i] * there[1][i]
    return sum
  }
  function push(amount) {
    for (let i = 0; i < SIZE; i++) {
      speed[0][i] += amount * gain[i] * there[0][i]
      speed[1][i] += amount * gain[i] * there[1][i]
    }
  }
  function advance() {
    for (const part of [0, 1]) {
      const w = wave[part],
        q = speed[part]
      for (let i = 0; i < SIZE; i++) {
        const x = w[i],
          v = q[i]
        w[i] = decay[i] * (x * cos[i] + (v / omega[i]) * sin[i])
        q[i] = decay[i] * (v * cos[i] - x * omega[i] * sin[i])
      }
    }
  }

  // Harmonics of one degree share an eigenvalue, so any mix of them is a mode.
  // Each entry is a degree followed by [order, amplitude] pairs.
  const rests = [
    [6, [0, 1], [5, 1.13]],
    [8, [0, 0.65], [4, 0.85]],
    [9, [3, 1], [6, 0.8]],
    [10, [0, 0.55], [5, -1], [10, 0.7]],
    [7, [2, 1], [6, 0.7]],
  ]
  function assemble(t) {
    const n = Math.floor(t / 8),
      k = smooth((t - n * 8 - 5.6) / 2.4)
    amplitudes.fill(0)
    for (const [index, weight] of [
      [n, 1 - k],
      [n + 1, k],
    ]) {
      const [l, ...orders] = rests[index % rests.length]
      const norm = 1.75 / Math.hypot(...orders.map(([, a]) => a))
      for (const [m, a] of orders)
        amplitudes[(offset[m] + l - m) * 4] += weight * norm * a
    }
    for (let i = 0; i < SIZE; i++) {
      amplitudes[i * 4 + 2] = wave[0][i]
      amplitudes[i * 4 + 3] = wave[1][i]
    }
  }

  // Evenly spread points, with the grid cell around each of them.
  const points = new Float32Array(COUNT * 3),
    cell = new Int32Array(COUNT * 4),
    weight = new Float32Array(COUNT * 2)
  for (let i = 0; i < COUNT; i++) {
    const z = 1 - (2 * i + 1) / COUNT,
      r = Math.sqrt(1 - z * z),
      phi = (i * Math.PI * (3 - Math.sqrt(5))) % TAU
    points.set([r * Math.cos(phi), r * Math.sin(phi), z], i * 3)
    const row = Math.min(
      NT - 1.001,
      Math.max(0, (Math.acos(z) / Math.PI) * NT - 0.5),
    )
    const column = (phi / TAU) * NP
    const a = Math.floor(row) * NP,
      j = Math.floor(column) % NP,
      next = (j + 1) % NP
    cell.set([a + j, a + next, a + NP + j, a + NP + next], i * 4)
    weight.set([row - Math.floor(row), column - Math.floor(column)], i * 2)
  }
  function interpolate(grid, i) {
    const k = i * 4,
      u = weight[i * 2],
      v = weight[i * 2 + 1]
    return (
      (grid[cell[k]] * (1 - v) + grid[cell[k + 1]] * v) * (1 - u) +
      (grid[cell[k + 2]] * (1 - v) + grid[cell[k + 3]] * v) * u
    )
  }

  const hero = document.querySelector('.hero')
  const canvas = hero.querySelector('canvas')
  const ctx = canvas.getContext('2d')
  const TILT = 0.42
  const ct = Math.cos(TILT),
    st = Math.sin(TILT)
  // Pixels are ABGR, so #172e32 becomes 0x322e17.
  const dark = matchMedia('(prefers-color-scheme: dark)')
  // Greens run from the dents to the bulges in small steps, so none switch.
  const STEPS = 32
  const ramp = (from, to) =>
    Uint32Array.from({ length: STEPS + 1 }, (_, i) =>
      [16, 8, 0].reduce((color, shift) => {
        const a = (from >> shift) & 255,
          b = (to >> shift) & 255
        return color | (Math.round(a + ((b - a) * i) / STEPS) << shift)
      }, 0),
    )
  const palette = {
    light: [0x322e17, ramp(0x687900, 0x4ba000)],
    dark: [0xecefe6, ramp(0x748a22, 0x90ff30)],
  }
  // The sphere rises from below the hero, beside the text on wide screens.
  function place(w, h) {
    const r = Math.min(h * 1.3, w * (w > 800 ? 0.255 : 0.36))
    return { x: w * (w > 800 ? 0.72 : 0.73), y: h * 0.15 + r, r }
  }

  // Glowing rings run over the sphere from the pointer, while the rest calms
  // down. Rings start as the pointer moves, and now and then while it rests.
  const CALM = 0.85
  const rings = []
  const angle = (a, x, y, z) =>
    Math.acos(Math.max(-1, Math.min(1, a[0] * x + a[1] * y + a[2] * z)))
  function startRing(from) {
    rings.push({ from, time })
    if (rings.length > 6) rings.shift()
  }
  function followRing(from) {
    const last = rings.at(-1)
    const age = last ? time - last.time : Infinity
    if (age > 0.9 || (age > 0.4 && angle(last.from, ...from) > 0.45))
      startRing(from)
  }
  function ringAt(x, y, z) {
    let sum = 0
    for (const { from, time: start } of rings) {
      const age = time - start,
        d = (angle(from, x, y, z) - age * 0.8) / 0.075
      if (d * d < 9)
        sum += 1.5 * Math.exp(-d * d - age * 0.9) * Math.min(1, age * 6)
    }
    return Math.min(1, sum)
  }

  // The light under the pointer fades out instead of switching off.
  const glow = new Float32Array(COUNT)
  let time = 1,
    drawn = 1,
    press = 0,
    image,
    pixels
  const spin = () => time * 0.16
  function draw() {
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
    const { x, y, r } = place(w, h)
    const x0 = Math.max(0, Math.floor((x - r * 1.2) * d)),
      width = fullWidth - x0
    if (!image || image.width !== width || image.height !== height) {
      image = ctx.createImageData(width, height)
      pixels = new Uint32Array(image.data.buffer)
    }
    pixels.fill(0)
    // The squared slope of the pattern gives still lines an even width.
    for (let i = 0; i < NT; i++) {
      const north = Math.max(0, i - 1) * NP,
        south = Math.min(NT - 1, i + 1) * NP,
        row = i * NP,
        s = Math.max(0.15, Math.sin(theta[i]))
      for (let j = 0; j < NP; j++) {
        const dt = ((F[south + j] - F[north + j]) * NT) / TAU
        const dp =
          ((F[row + ((j + 1) % NP)] - F[row + ((j + NP - 1) % NP)]) * NP) /
          (2 * TAU * s)
        slope[row + j] = dt * dt + dp * dp
      }
    }
    const [ink, greens] = dark.matches ? palette.dark : palette.light
    const fade = Math.exp((drawn - time) * 9)
    drawn = time
    const cp = Math.cos(spin()),
      sp = Math.sin(spin()),
      sway =
        Math.cos(time * 1.8) * (1 - 0.65 * press) * (1 - 0.6 * CALM * press)
    // Draw the far side first, so the near side covers it.
    for (const front of [false, true])
      for (let i = 0; i < COUNT; i++) {
        const px = points[i * 3],
          py = points[i * 3 + 1],
          pz = points[i * 3 + 2]
        const right = px * cp - py * sp,
          far = px * sp + py * cp
        const rise = pz * ct + far * st,
          near = pz * st - far * ct
        if (near > 0 !== front) continue
        const f = interpolate(F, i),
          v = interpolate(H, i),
          ring = rings.length ? ringAt(px, py, pz) : 0,
          z = f * sway + v + 1.1 * ring
        const still = Math.exp(
          -(f * f) / (interpolate(slope, i) + 1.5) / 0.0009,
        )
        const lift = Math.tanh(z / 2.1)
        const light = at
          ? 0.8 *
            press *
            Math.exp((px * at[0] + py * at[1] + pz * at[2] - 1) / 0.006)
          : 0
        glow[i] = Math.max(light, glow[i] * fade)
        const grow = r * d * (1 + 0.105 * lift)
        // Bulges glow and dents stay dim, with a smooth change in between.
        const bulge = Math.max(
          smooth(0.5 + 1.1 * lift) * (1 - CALM * press),
          glow[i],
          ring,
        )
        const size = front
          ? 1.15 + 0.85 * still + 0.95 * bulge * (1 - still)
          : 0.9 + 0.4 * still
        const side = Math.max(1, 1.15 * d * (1 + 0.12 * near) * size)
        const left = x * d - x0 + right * grow - side / 2,
          top = y * d - rise * grow - side / 2
        const end = left + side,
          bottom = top + side
        if (left < 0 || top < 0 || end > width || bottom > height) continue
        const shade = 0.32 + 0.68 * Math.max(bulge, still)
        const alpha =
          255 *
          (front ? shade * (0.55 + 0.45 * near) : 0.1 + 0.2 * still) *
          smooth((height - top) / (height * 0.3)) *
          smooth((5 * left) / width)
        const color = still > 0.45 ? ink : greens[Math.round(STEPS * bulge)]
        // Cover edge pixels in part, so dots glide instead of snapping to pixels.
        for (let b = Math.floor(top); b < bottom; b++) {
          const rows = Math.min(b + 1, bottom) - Math.max(b, top)
          for (let a = Math.floor(left); a < end; a++) {
            const columns = Math.min(a + 1, end) - Math.max(a, left)
            const opacity = (alpha * rows * columns) | 0,
              k = b * width + a
            if (opacity > pixels[k] >>> 24)
              pixels[k] = ((opacity << 24) | color) >>> 0
          }
        }
      }
    ctx.clearRect(0, 0, fullWidth, height)
    ctx.putImageData(image, x0, 0)
  }

  let pointer = null,
    strike = false
  // The point under the pointer, in the frame of the spinning sphere.
  function under() {
    if (!pointer) return null
    const { x, y, r } = place(canvas.clientWidth, canvas.clientHeight)
    const a = (pointer[0] - x) / r,
      b = (y - pointer[1]) / r,
      distance = Math.hypot(a, b)
    if (distance > 1.1) return null
    const scale = Math.min(1, 0.995 / distance)
    const right = a * scale,
      rise = b * scale,
      near = Math.sqrt(1 - right * right - rise * rise)
    const far = rise * st - near * ct,
      cp = Math.cos(spin()),
      sp = Math.sin(spin())
    return [right * cp + far * sp, far * cp - right * sp, rise * ct + near * st]
  }
  function follow(e) {
    const box = hero.getBoundingClientRect()
    pointer = [e.clientX - box.left, e.clientY - box.top]
    live.classList.toggle('shown', under() !== null)
  }
  function release() {
    pointer = null
    live.classList.remove('shown')
  }
  hero.addEventListener('pointermove', follow)
  hero.addEventListener('pointerdown', (e) => {
    follow(e)
    strike = under() !== null
  })
  hero.addEventListener('pointerleave', release)
  hero.addEventListener('pointercancel', release)

  let spare = 0,
    at = null
  function simulate(dt) {
    time += dt
    while (rings.length && time - rings[0].time > 5) rings.shift()
    const goal = under()
    if (goal && (press < 0.02 || !at)) at = goal
    for (spare += dt; spare >= STEP; spare -= STEP) {
      press += ((goal ? 1 : 0) - press) * 0.06
      if (goal) {
        at = at.map((v, i) => v + (goal[i] - v) * 0.16)
        const length = Math.hypot(...at) || 1
        at = at.map((v) => v / length)
      }
      if (press > 0.02) {
        locate(at)
        push((-0.7 - heightThere()) * 700 * press * STEP)
        if (strike) {
          push(-80)
          startRing(at)
        } else if (goal) followRing(at)
        strike = false
      }
      advance()
    }
  }

  // Averages over many frames hide the coarse clock that browsers expose.
  const live = $('live')
  const timing = { nperf: [0, 0], javascript: [0, 0] }
  function timed(multiply, total) {
    const start = performance.now()
    synthesize(multiply)
    total[0] += performance.now() - start
    total[1]++
  }
  function report() {
    const [a, b] = Object.values(timing).map(([sum, n]) => sum / n)
    if (!(a > 0 && b > 0)) return
    const ms = (x) => x.toFixed(x < 1 ? 2 : 1) + ' ms'
    live.innerHTML = `${L + 3} × sgemm per frame · <b>nperf ${ms(a)}</b> · JavaScript ${ms(b)} · <b>${(b / a).toFixed(1)}×</b>`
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
    assemble(time)
    if (sgemm) {
      // Time the plain loop on the same data now and then. CSS hides the
      // readout on small screens.
      if (live.offsetParent && !reducedMotion.matches && frames % 12 === 0)
        timed(withJavaScript, timing.javascript)
      timed(withNperf, timing.nperf)
      if (frames % 90 === 89) report()
      frames++
    } else synthesize(withJavaScript)
    draw()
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
  dark.addEventListener('change', updateMotion)
  addEventListener('nperf', (e) => {
    sgemm = e.detail.cblas_sgemm
    // Warm up before the first timed call.
    for (let i = 0; i < 5; i++) synthesize(withNperf)
  })
})()
