import {
  cblas_ddot,
  dot,
  matmul,
  rawGemv,
  rawComplexDotcSub,
} from '@nperf/blas'
const x = new Float32Array(4),
  y = new Float64Array(4)
const z: number = dot(x, x)
// @ts-expect-error mixed precision
dot(x, y)
// @ts-expect-error wrong precision
cblas_ddot(4, x, 1, x, 1)
const result: Float32Array = matmul(x, x, 2)
rawComplexDotcSub(2, x, 1, x, 1, new Float32Array(2))
// @ts-expect-error incompatible matrix types
matmul(x, y, 2)
// @ts-expect-error column-major layout is unsupported
rawGemv(102, 111, 2, 2, 1, x, 2, x, 1, 0, x, 1)
