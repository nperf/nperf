// Each example ends with console.log(value) // expected value. check.mjs runs them.
export const examples = {
  dot: `import { dot } from '@nperf/blas'

const x = new Float64Array([3, 4])
console.log(dot(2, x, 1, x, 1)) // 25`,
  nrm2: `import { nrm2 } from '@nperf/blas'

const x = new Float64Array([3, 4])
console.log(nrm2(2, x, 1)) // 5`,
  axpy: `import { axpy } from '@nperf/blas'

const x = new Float64Array([1, 2, 3])
const y = new Float64Array([10, 20, 30])
axpy(3, 2, x, 1, y, 1) // y = 2x + y
console.log(y) // [12, 24, 36]`,
  gemm: `import { gemm, RowMajor, NoTrans } from '@nperf/blas'

const a = new Float64Array([1, 2, 3, 4]) // 2 × 2
const b = new Float64Array([5, 6, 7, 8]) // 2 × 2
const c = new Float64Array(4)
gemm(RowMajor, NoTrans, NoTrans, 2, 2, 2, 1, a, 2, b, 2, 0, c, 2)
console.log(c) // [19, 22, 43, 50]`,
  gemv: `import { gemv, RowMajor, NoTrans } from '@nperf/blas'

const a = new Float64Array([1, 2, 3, 4]) // 2 × 2
const x = new Float64Array([5, 6])
const y = new Float64Array(2)
gemv(RowMajor, NoTrans, 2, 2, 1, a, 2, x, 1, 0, y, 1)
console.log(y) // [17, 39]`,
  gesv: `import { gesv, RowMajor } from '@nperf/lapack'

// 3x + y = 9 and x + 2y = 8
const a = new Float64Array([3, 1, 1, 2])
const b = new Float64Array([9, 8])
const status = gesv(RowMajor, 2, 1, a, 2, new Int32Array(2), b, 1)
if (status !== 0) throw Error('No unique solution')
console.log(b) // [2, 3]`,
  gels: `import { gels, RowMajor } from '@nperf/lapack'

// Fit y = p + qx through (0, 1), (1, 3) and (2, 5)
const a = new Float64Array([1, 0, 1, 1, 1, 2]) // 3 × 2
const y = new Float64Array([1, 3, 5])
gels(RowMajor, 'N', 3, 2, 1, a, 2, y, 1)
console.log(y.subarray(0, 2)) // [1, 2]`,
  potrf: `import { potrf, RowMajor } from '@nperf/lapack'

const a = new Float64Array([4, 0, 2, 5]) // Lower triangle
potrf(RowMajor, 'L', 2, a, 2)
console.log(a) // [2, 0, 1, 2]`,
  syev: `import { syev, RowMajor } from '@nperf/lapack'

const a = new Float64Array([2, 1, 1, 2]) // Symmetric
const values = new Float64Array(2)
syev(RowMajor, 'N', 'U', 2, a, 2, values)
console.log(values) // [1, 3]`,
  gesvd: `import { gesvd, RowMajor } from '@nperf/lapack'

const a = new Float64Array([3, 0, 0, 4]) // 2 × 2
const s = new Float64Array(2)
const u = new Float64Array(4)
const vt = new Float64Array(4)
gesvd(RowMajor, 'A', 'A', 2, 2, a, 2, s, u, 2, vt, 2, new Float64Array(2))
console.log(s) // [4, 3]`,
  rfft: `import { rfft } from '@nperf/fft'

const signal = new Float64Array([1, 0, -1, 0])
console.log(rfft(signal)) // [0, 0, 2, 0, 0, 0]
// Real and imaginary parts of 3 frequencies`,
  irfft: `import { irfft } from '@nperf/fft'

const spectrum = new Float64Array([0, 0, 2, 0, 0, 0])
console.log(irfft(spectrum)) // [1, 0, -1, 0]`,
  fft: `import { fft } from '@nperf/fft'

const z = new Float64Array([1, 0, 0, 1]) // 1 and i
console.log(fft(z)) // [1, 1, 1, -1]`,
  plan: `import { plan } from '@nperf/fft'

const p = plan('rfft', 4)
const bins = new Float64Array(6)
p.execute(new Float64Array([1, 0, -1, 0]), bins)
console.log(bins) // [0, 0, 2, 0, 0, 0]
p.dispose()`,
  sin: `import * as math from '@nperf/math'

const x = new Float64Array([0, Math.PI / 2])
console.log(math.sin(x)) // [0, 1]`,
  exp: `import * as math from '@nperf/math'

const x = new Float64Array([0, 1])
console.log(math.exp(x)) // [1, 2.7183]`,
  add: `import * as math from '@nperf/math'

const x = new Float64Array([1, 2])
const y = new Float64Array([10, 20])
console.log(math.add(x, y)) // [11, 22]`,
}
