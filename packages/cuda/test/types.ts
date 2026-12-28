import { upload, download, blas, lapack, fft } from '@nperf/cuda'
const a = upload(new Float32Array(4))
const b = upload(new Float64Array(4))
const x: Float32Array = download(blas.matmul(a, a, 2))
const y: Float64Array = download(lapack.solve(b, b))
const z: Float32Array = download(fft.rfft(a))
// @ts-expect-error mixed precision
blas.matmul(a, b, 2)
// @ts-expect-error mixed memory locations
blas.dot(a, x)
// @ts-expect-error integer arrays aren't supported
upload(new Int32Array(4))
a.dispose()
b.dispose()
