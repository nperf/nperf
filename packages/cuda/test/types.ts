import { upload, download, blas, lapack, fft } from '@nperf/cuda'
const a = upload(new Float32Array(4))
const b = upload(new Float64Array(4))
using out = upload(new Float32Array(4))
blas.cblas_sgemm(101, 111, 111, 2, 2, 2, 1, a, 2, a, 2, 0, out, 2)
const x: Float32Array = download(out)
using rhs = upload(new Float64Array(4))
const status: number = lapack.LAPACKE_dgesv(
  101,
  2,
  2,
  b,
  2,
  new Int32Array(2),
  rhs,
  2,
)
// @ts-expect-error resident solves are row-major
lapack.LAPACKE_dgesv(102, 2, 2, b, 2, new Int32Array(2), rhs, 2)
const z: Float32Array = download(fft.rfft(a))
// @ts-expect-error mixed precision
blas.cblas_sgemm(101, 111, 111, 2, 2, 2, 1, a, 2, b, 2, 0, out, 2)
// @ts-expect-error mixed memory locations
blas.cblas_sdot(4, a, 1, x, 1)
// @ts-expect-error integer arrays aren't supported
upload(new Int32Array(4))
a.dispose()
b.dispose()
const c = new Float32Array(2)
blas.cblas_cgemm(102, 113, 111, 1, 1, 1, c, c, 1, c, 1, c, c, 1)
const info: number = lapack.LAPACKE_zpotrf(101, 'U', 2, new Float64Array(8), 2)
// @ts-expect-error complex scalar arguments are interleaved pairs
blas.cblas_caxpy(1, 1, c, 1, c, 1)
// @ts-expect-error single precision needs Float32Array
lapack.LAPACKE_spotrf(101, 'L', 1, new Float64Array(1), 1)

// Compare provider calls with the shared C signatures, independently of
// the extra overloads for device buffers. GEEV only accepts jobvl = N.
type CpuBlas = typeof import('@nperf/blas')
type CpuLapack = typeof import('@nperf/lapack')
type RightOnly<F> = F extends (
  layout: infer L,
  jobvl: infer J,
  ...args: infer A
) => infer R
  ? (layout: L, jobvl: 'N', ...args: A) => R
  : never
blas satisfies Pick<CpuBlas, Extract<keyof CpuBlas, `cblas_${string}`>>
lapack satisfies {
  [K in keyof typeof lapack]: K extends `LAPACKE_${string}geev`
    ? RightOnly<CpuLapack[K]>
    : CpuLapack[K]
}
