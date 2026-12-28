import type { Size, Extent, FunctionRule } from '@nperf/bindgen'

type Buffers = Record<string, Extent>
const x = { count: 'n', stride: 'incx' },
  y = { count: 'n', stride: 'incy' }
const pair = { x, y }
const copy = { x, y: { ...y, overwrite: true as const } }
const betaZero = { overwrite: { zero: 'beta' } }
const symmetricMV = { x, y: { ...y, ...betaZero } }
const output = { count: 1, overwrite: true as const }
const one = { count: 1 }
const dense = (count: Size, width: Size, stride: string): Extent => ({
  count: { when: 'layout', equals: 101, then: count, otherwise: width },
  width: { when: 'layout', equals: 101, then: width, otherwise: count },
  stride,
})
const choose = (when: string, then: Size, otherwise: Size): Size => ({
  when,
  equals: 111,
  then,
  otherwise,
})
const transposed = (letter: string, m: string, n: string, flag = 'transA') =>
  dense(choose(flag, m, n), choose(flag, n, m), 'ld' + letter)
const dim: Size = { when: 'side', equals: 141, then: 'm', otherwise: 'n' }
const square = dense('n', 'n', 'lda')
const packed: Extent = {
  count: { divide: [{ multiply: ['n', { add: ['n', 1] }] }, 2] },
}
const band = {
  count: 'n',
  width: { add: ['k', 1] },
  stride: 'lda',
} satisfies Extent
const mv = {
  x: { count: choose('transA', 'n', 'm'), stride: 'incx' },
  y: { count: choose('transA', 'm', 'n'), stride: 'incy', ...betaZero },
}
const triangular = { a: dense(dim, dim, 'lda'), b: dense('m', 'n', 'ldb') }
const rankK = { a: transposed('a', 'n', 'k'), c: dense('n', 'n', 'ldc') }
const gemm = {
  a: transposed('a', 'm', 'k'),
  b: transposed('b', 'k', 'n', 'transB'),
  c: dense('m', 'n', 'ldc'),
}
function complex(buffers: Buffers): Buffers {
  return Object.fromEntries(
    Object.entries(buffers).map(([name, extent]) => [
      name,
      { ...extent, components: 2 },
    ]),
  )
}

export const buffers: Record<string, Buffers> = {
  asum: { x },
  nrm2: { x },
  scal: { x },
  iamax: { x },
  copy,
  swap: pair,
  dot: pair,
  axpy: pair,
  dsdot: pair,
  sdsdot: pair,
  rot: pair,
  rotm: { ...pair, p: { count: 5 } },
  rotg: { a: one, b: one, c: output, s: output },
  rotmg: { d1: one, d2: one, b1: one, p: { count: 5 } },
  gemv: { ...mv, a: dense('m', 'n', 'lda') },
  gbmv: {
    ...mv,
    a: {
      count: { when: 'layout', equals: 101, then: 'm', otherwise: 'n' },
      width: { add: [{ add: ['kl', 'ku'] }, 1] },
      stride: 'lda',
    },
  },
  ger: { x: { count: 'm', stride: 'incx' }, y, a: dense('m', 'n', 'lda') },
  symv: { a: square, ...symmetricMV },
  syr: { a: square, x },
  syr2: { a: square, ...pair },
  sbmv: { a: band, ...symmetricMV },
  spmv: { ap: packed, ...symmetricMV },
  spr: { ap: packed, x },
  spr2: { ap: packed, ...pair },
  trmv: { a: square, x },
  trsv: { a: square, x },
  tbmv: { a: band, x },
  tbsv: { a: band, x },
  tpmv: { ap: packed, x },
  tpsv: { ap: packed, x },
  gemm: { ...gemm, c: { ...gemm.c, ...betaZero } },
  symm: { ...triangular, c: { ...gemm.c, ...betaZero } },
  trmm: triangular,
  trsm: triangular,
  syrk: rankK,
  syr2k: { ...rankK, b: transposed('b', 'n', 'k') },
  complex_dotu_sub: complex({ ...pair, output }),
  complex_dotc_sub: complex({ ...pair, output }),
  complex_axpy: complex({ ...pair, alpha: one }),
  complex_scal: complex({ x, alpha: one }),
  complex_copy: complex(copy),
  complex_swap: complex(pair),
  complex_gemm: complex({ ...gemm, alpha: one, beta: one }),
}
export function comparisons(op: string): FunctionRule['comparisons'] {
  if (op === 'gbmv')
    return [
      ['kl', '<', 'm'],
      ['ku', '<', 'n'],
    ]
  if (['sbmv', 'tbmv', 'tbsv'].includes(op)) return [['k', '<', 'n']]
}

// Complex and real operations share the same logical dimensions. Scalar
// factors are pointers only when the C interface takes a complex value.
const shapes: Record<string, string> = {
  asum: 'asum',
  nrm2: 'nrm2',
  iamax: 'iamax',
  real_scal: 'scal',
  gemv: 'gemv',
  gbmv: 'gbmv',
  geru: 'ger',
  gerc: 'ger',
  hemv: 'symv',
  hbmv: 'sbmv',
  hpmv: 'spmv',
  her: 'syr',
  hpr: 'spr',
  her2: 'syr2',
  hpr2: 'spr2',
  trmv: 'trmv',
  trsv: 'trsv',
  tbmv: 'tbmv',
  tbsv: 'tbsv',
  tpmv: 'tpmv',
  tpsv: 'tpsv',
  trmm: 'trmm',
  trsm: 'trsm',
  symm: 'symm',
  hemm: 'symm',
  syrk: 'syrk',
  herk: 'syrk',
  syr2k: 'syr2k',
  her2k: 'syr2k',
}
for (const [op, base] of Object.entries(shapes)) {
  const shape = complex(buffers[base])
  // A complex beta is a pointer. Keep the destination readable on Wasm.
  for (const extent of Object.values(shape)) delete extent.overwrite
  buffers['complex_' + op] = shape
}
