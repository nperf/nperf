import * as gpu from '../build/gpu/index.js'

type Host = Float32Array | Float64Array
type Precision = 'float32' | 'float64'
type Input = Host | DeviceBuffer
type Width<T> = T extends Float32Array ? Float32Array : Float64Array
type Kind = 'fft' | 'ifft' | 'rfft' | 'irfft'

export interface DeviceBuffer<T extends Host = Host> {
  readonly length: number
  readonly precision: T extends Float32Array ? 'float32' : 'float64'
  dispose(): void
  [Symbol.dispose](): void
}

// Never expose native pointers or accept a handle supplied by the caller.
const handles = new WeakMap<DeviceBuffer, gpu.Bindgen_GpuBuffer>()
let ctx: gpu.Bindgen_GpuContext | undefined
const context = () => (ctx ??= gpu.gpu_context())
function check(code: number) {
  if (!code) return
  if (code === -1)
    throw TypeError('Invalid CUDA buffer dimensions, strides or overlap')
  if (code > 0) throw Error('singular matrix at pivot ' + code)
  const lib = ['cuSOLVER info', 'CUDA runtime', 'cuBLAS', 'cuSOLVER', 'cuFFT'][
    Math.floor(-code / 1000)
  ]
  throw Error(lib + ' error ' + (-code % 1000))
}
const generated = gpu.numerical(context, check)
let ready = false
function requireDevice() {
  if (ready) return
  const status = gpu.gpu_probe()
  if (status)
    throw Error(
      'CUDA device unavailable (runtime status ' +
        (-status - 1000) +
        '). Check the NVIDIA driver and CUDA_VISIBLE_DEVICES.',
    )
  ready = true
}
function ptr(x: DeviceBuffer) {
  const h = handles.get(x)
  if (!h) throw TypeError('Invalid or disposed CUDA buffer')
  return h
}
function allocate(length: number, precision: Precision): DeviceBuffer {
  if (
    !Number.isSafeInteger(length) ||
    length < 1 ||
    length > (precision === 'float32' ? 536870911 : 268435455)
  )
    throw RangeError('Invalid CUDA allocation length')
  requireDevice()
  const h = gpu.gpu_alloc(context(), length, precision === 'float32' ? 32 : 64)
  const dispose = () => {
    if (handles.delete(buf)) gpu.gpu_free(h)
  }
  const buf = Object.freeze({
    length,
    precision,
    dispose,
    [Symbol.dispose]: dispose,
  })
  handles.set(buf, h)
  return buf
}
function host(x: unknown): x is Host {
  return x instanceof Float32Array || x instanceof Float64Array
}
function precision(x: Input): Precision {
  if (!host(x)) {
    ptr(x)
    return x.precision
  }
  if (!(x.buffer instanceof ArrayBuffer) || !x.length)
    throw TypeError('Expected a nonempty unshared float array')
  return x instanceof Float32Array ? 'float32' : 'float64'
}
function matching(x: Input, ...xs: Input[]) {
  const type = precision(x)
  for (const other of xs)
    if (precision(other) !== type || host(x) !== host(other))
      throw TypeError('Expected matching precision and memory location')
  return type
}
function distinct(a: Input | Int32Array, b: Input | Int32Array) {
  if (
    a === b ||
    (ArrayBuffer.isView(a) &&
      ArrayBuffer.isView(b) &&
      a.buffer === b.buffer &&
      a.byteOffset < b.byteOffset + b.byteLength &&
      b.byteOffset < a.byteOffset + a.byteLength)
  )
    throw TypeError('Overlapping buffers')
}
function output(
  n: number,
  type: Precision,
  run: (buffer: DeviceBuffer) => void,
) {
  const out = allocate(n, type)
  try {
    run(out)
    return out
  } catch (error) {
    out.dispose()
    throw error
  }
}
function bytes(x: Host) {
  return new Uint8Array(x.buffer, x.byteOffset, x.byteLength)
}
export function upload<T extends Host>(x: T): DeviceBuffer<Width<T>> {
  if (!host(x)) throw TypeError('Expected Float32Array or Float64Array')
  return output(x.length, precision(x), (buf) =>
    check(
      gpu.gpu_write(
        ptr(buf),
        x.byteLength,
        x.byteLength,
        x.byteLength,
        bytes(x),
      ),
    ),
  ) as DeviceBuffer<Width<T>>
}
function read(x: DeviceBuffer, out: Host) {
  check(
    gpu.gpu_read(
      ptr(x),
      out.byteLength,
      out.byteLength,
      out.byteLength,
      bytes(out),
    ),
  )
}
export function download<T extends Host>(x: DeviceBuffer<T>): T {
  ptr(x)
  const out =
    x.precision === 'float32'
      ? new Float32Array(x.length)
      : new Float64Array(x.length)
  read(x, out)
  return out as T
}
// Host calls own their temporary allocations. Device calls borrow the inputs.
function borrow<R>(
  x: Input,
  run: (b: DeviceBuffer, writeBack: () => void) => R,
  rows = 1,
  cols = x.length,
  stride = cols,
  overwrite = false,
): R {
  if (!host(x)) return run(x, () => {})
  const length = (rows - 1) * stride + cols
  if (
    ![rows, cols, stride].every(Number.isSafeInteger) ||
    rows < 1 ||
    cols < 1 ||
    stride < cols ||
    length > x.length
  )
    throw TypeError('Invalid CUDA buffer dimensions or stride')
  const width = cols * x.BYTES_PER_ELEMENT
  const pitch = rows === 1 ? width : stride * x.BYTES_PER_ELEMENT
  const view = new Uint8Array(
    x.buffer,
    x.byteOffset,
    length * x.BYTES_PER_ELEMENT,
  )
  const buf = allocate(length, precision(x))
  try {
    const h = ptr(buf)
    if (!overwrite) check(gpu.gpu_write(h, view.length, width, pitch, view))
    return run(buf, () =>
      check(gpu.gpu_read(h, view.length, width, pitch, view)),
    )
  } finally {
    buf.dispose()
  }
}
function result(x: Input, n: number, run: (out: DeviceBuffer) => void): Input {
  const out = output(n, precision(x), run)
  if (!host(x)) return out
  try {
    return download(out)
  } finally {
    out.dispose()
  }
}
function vector(
  op: number,
  n: number,
  x: Input,
  ix: number,
  y: Input,
  iy: number,
  alpha = 0,
) {
  matching(x, y)
  if (op >= 4) distinct(x, y)
  const scalar = new Float64Array(1)
  return borrow(
    x,
    (a, writeX) =>
      borrow(
        x === y && ix === iy ? a : y,
        (b, writeY) => {
          check(
            gpu.gpu_vector(
              context(),
              op,
              n,
              alpha,
              ptr(a),
              ix,
              ptr(b),
              iy,
              scalar,
            ),
          )
          if (op === 3 || op === 6) writeX()
          if (op >= 4) writeY()
          return scalar[0]
        },
        n,
        1,
        iy,
        op === 5,
      ),
    n,
    1,
    ix,
  )
}
function dot<T extends Input>(x: T, y: NoInfer<T>) {
  if (x.length !== y.length) throw RangeError('dot: unequal lengths')
  return vector(0, x.length, x, 1, y, 1)
}
function axpy<T extends Input>(alpha: number, x: T, y: NoInfer<T>): T {
  if (x.length !== y.length) throw RangeError('axpy: unequal lengths')
  vector(4, x.length, x, 1, y, 1, alpha)
  return y
}
function scale<T extends Input>(alpha: number, x: T): T {
  vector(3, x.length, x, 1, x, 1, alpha)
  return x
}
function norm(x: Input) {
  return vector(1, x.length, x, 1, x, 1)
}
function rawGemm(
  layout: number,
  ta: number,
  tb: number,
  m: number,
  n: number,
  k: number,
  alpha: number,
  a: Input,
  lda: number,
  b: Input,
  ldb: number,
  beta: number,
  c: Input,
  ldc: number,
) {
  if (layout === 102 && host(a) && host(b) && host(c)) {
    if ((ta !== 111 && ta !== 112) || (tb !== 111 && tb !== 112))
      throw TypeError('Invalid transpose')
    if (
      a instanceof Float32Array &&
      b instanceof Float32Array &&
      c instanceof Float32Array
    )
      return generated.blas.cblas_sgemm(
        layout,
        ta,
        tb,
        m,
        n,
        k,
        alpha,
        a,
        lda,
        b,
        ldb,
        beta,
        c,
        ldc,
      )
    if (
      a instanceof Float64Array &&
      b instanceof Float64Array &&
      c instanceof Float64Array
    )
      return generated.blas.cblas_dgemm(
        layout,
        ta,
        tb,
        m,
        n,
        k,
        alpha,
        a,
        lda,
        b,
        ldb,
        beta,
        c,
        ldc,
      )
    throw TypeError('Expected matching precision')
  }
  if (layout !== 101) throw TypeError('Expected row-major layout')
  matching(a, b, c)
  distinct(a, c)
  distinct(b, c)
  borrow(
    a,
    (x) =>
      borrow(
        b,
        (y) =>
          borrow(
            c,
            (z, writeC) => {
              check(
                gpu.gpu_gemm(
                  context(),
                  ta,
                  tb,
                  m,
                  n,
                  k,
                  alpha,
                  ptr(x),
                  lda,
                  ptr(y),
                  ldb,
                  beta,
                  ptr(z),
                  ldc,
                ),
              )
              writeC()
            },
            m,
            n,
            ldc,
            beta === 0,
          ),
        tb === 112 ? n : k,
        tb === 112 ? k : n,
        ldb,
      ),
    ta === 112 ? k : m,
    ta === 112 ? m : k,
    lda,
  )
}
function matmul<T extends Input>(a: T, b: NoInfer<T>, k: number): T {
  matching(a, b)
  const m = a.length / k,
    n = b.length / k
  if (![m, n, k].every((x) => Number.isSafeInteger(x) && x > 0))
    throw RangeError('matmul: invalid shape')
  return result(a, m * n, (c) =>
    borrow(a, (x) =>
      borrow(b, (y) => {
        check(
          gpu.gpu_gemm(
            context(),
            111,
            111,
            m,
            n,
            k,
            1,
            ptr(x),
            k,
            ptr(y),
            n,
            0,
            ptr(c),
            n,
          ),
        )
      }),
    ),
  ) as T
}

function rawGesv(
  layout: number,
  n: number,
  nrhs: number,
  a: Host,
  lda: number,
  pivots: Int32Array,
  b: Host,
  ldb: number,
) {
  if (layout === 102) {
    if (a instanceof Float32Array && b instanceof Float32Array)
      return generated.lapack.LAPACKE_sgesv(
        layout,
        n,
        nrhs,
        a,
        lda,
        pivots,
        b,
        ldb,
      )
    if (a instanceof Float64Array && b instanceof Float64Array)
      return generated.lapack.LAPACKE_dgesv(
        layout,
        n,
        nrhs,
        a,
        lda,
        pivots,
        b,
        ldb,
      )
  }
  if (layout !== 101 || !host(a) || !host(b) || !(pivots instanceof Int32Array))
    throw TypeError('Expected row-major host arrays')
  matching(a, b)
  distinct(a, b)
  distinct(pivots, a)
  distinct(pivots, b)
  return borrow(
    a,
    (x, writeA) =>
      borrow(
        b,
        (y, writeB) => {
          const info = gpu.gpu_gesv(
            context(),
            n,
            nrhs,
            ptr(x),
            lda,
            pivots,
            ptr(y),
            ldb,
          )
          if (info < 0) check(info)
          writeA()
          if (!info) writeB()
          return info
        },
        n,
        nrhs,
        ldb,
      ),
    n,
    n,
    lda,
  )
}
function solve<T extends Input>(a: T, b: NoInfer<T>): T {
  matching(a, b)
  const n = Math.sqrt(a.length),
    nrhs = b.length / n
  if (!Number.isInteger(n) || !Number.isInteger(nrhs))
    throw RangeError('solve: invalid shape')
  return result(b, b.length, (out) =>
    borrow(a, (x) =>
      borrow(b, (y) => {
        check(gpu.gpu_solve(context(), n, nrhs, ptr(x), ptr(y), ptr(out)))
      }),
    ),
  ) as T
}

function rawDot(n: number, x: Input, ix: number, y: Input, iy: number) {
  return vector(0, n, x, ix, y, iy)
}
function rawNrm2(n: number, x: Input, ix: number) {
  return vector(1, n, x, ix, x, ix)
}
function rawAsum(n: number, x: Input, ix: number) {
  return vector(2, n, x, ix, x, ix)
}
function rawScal(n: number, alpha: number, x: Input, ix: number) {
  vector(3, n, x, ix, x, ix, alpha)
}
function rawAxpy(
  n: number,
  alpha: number,
  x: Input,
  ix: number,
  y: Input,
  iy: number,
) {
  vector(4, n, x, ix, y, iy, alpha)
}
function rawCopy(n: number, x: Input, ix: number, y: Input, iy: number) {
  vector(5, n, x, ix, y, iy)
}
function rawSwap(n: number, x: Input, ix: number, y: Input, iy: number) {
  vector(6, n, x, ix, y, iy)
}
function typed<A extends unknown[], R>(fn: (...args: A) => R, type: Precision) {
  return (...args: A) => {
    if (args.length !== fn.length) throw TypeError('Wrong arity')
    for (const arg of args)
      if (
        (host(arg) || handles.has(arg as DeviceBuffer)) &&
        precision(arg as Input) !== type
      )
        throw TypeError('Expected ' + type)
    return fn(...args)
  }
}
function aliases<P extends string, N extends string, A extends unknown[], R>(
  prefix: P,
  name: N,
  fn: (...args: A) => R,
) {
  const s = typed(fn, 'float32'),
    d = typed(fn, 'float64')
  return {
    ['s' + name]: s,
    ['d' + name]: d,
    [prefix + 's' + name]: s,
    [prefix + 'd' + name]: d,
  } as Record<`${P | ''}${'s' | 'd'}${N}`, typeof fn>
}
export const blas = {
  ...generated.blas,
  cblas_scabs1: (z: Float32Array) => generated.blas.cblas_scasum(1, z, 1),
  cblas_dcabs1: (z: Float64Array) => generated.blas.cblas_dzasum(1, z, 1),
  dot,
  norm,
  scale,
  axpy,
  matmul,
  rawGemm,
  rawDot,
  rawNrm2,
  rawAsum,
  rawScal,
  rawAxpy,
  rawCopy,
  rawSwap,
  ...aliases('cblas_', 'dot', rawDot),
  ...aliases('cblas_', 'nrm2', rawNrm2),
  ...aliases('cblas_', 'asum', rawAsum),
  ...aliases('cblas_', 'scal', rawScal),
  ...aliases('cblas_', 'axpy', rawAxpy),
  ...aliases('cblas_', 'copy', rawCopy),
  ...aliases('cblas_', 'swap', rawSwap),
  ...aliases('cblas_', 'gemm', rawGemm),
}
export const lapack = {
  ...generated.lapack,
  solve,
  rawGesv,
  ...aliases('LAPACKE_', 'gesv', rawGesv),
}

const plans = new Map<
  Kind,
  { n: number; type: Precision; handle: gpu.Bindgen_NperfPlan }
>()
function transform(kind: Kind) {
  return <T extends Input>(input: T, out?: NoInfer<T>): T => {
    if (host(input)) {
      if (out !== undefined && !host(out))
        throw TypeError('Expected host output')
      requireDevice()
      return (gpu[kind] as (x: Host, y?: Host) => Host)(
        input,
        out as Host | undefined,
      ) as T
    }
    const type = precision(input)
    const n =
      kind === 'rfft'
        ? input.length
        : kind === 'irfft'
          ? (out?.length ?? Math.max(1, input.length - 2))
          : input.length / 2
    const length =
      kind === 'rfft'
        ? 2 * (Math.floor(n / 2) + 1)
        : kind === 'irfft'
          ? n
          : 2 * n
    if (
      !Number.isInteger(n) ||
      n < 1 ||
      n > 2 ** 26 ||
      (kind === 'irfft' && input.length !== 2 * (Math.floor(n / 2) + 1))
    )
      throw RangeError('Invalid transform length')
    if (out !== undefined) {
      matching(input, out)
      distinct(input, out)
      if (out.length !== length) throw RangeError('Invalid output length')
    }
    let plan = plans.get(kind)
    if (!plan || plan.type !== type || plan.n !== n) {
      const code = { fft: 0, ifft: 1, rfft: 2, irfft: 3 } as const
      const handle = gpu.nperf_fft_create(
        code[kind],
        n,
        type === 'float32' ? 32 : 64,
      )
      if (plan) gpu.nperf_fft_destroy(plan.handle)
      plan = { n, type, handle }
      plans.set(kind, plan)
    }
    const { handle } = plan
    const run = (y: DeviceBuffer) =>
      check(gpu.gpu_transform(handle, ptr(input as DeviceBuffer), ptr(y)))
    if (out !== undefined) {
      run(out as DeviceBuffer)
      return out
    }
    return output(length, type, run) as T
  }
}
export const fft = {
  fft: transform('fft'),
  ifft: transform('ifft'),
  rfft: transform('rfft'),
  irfft: transform('irfft'),
  plan: gpu.plan,
  clearCache() {
    gpu.clearCache()
    for (const plan of plans.values()) gpu.nperf_fft_destroy(plan.handle)
    plans.clear()
  },
}
