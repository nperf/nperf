import type {
  Plugin,
  ParameterRule,
  Extent,
  Size,
  FunctionRule,
} from '@nperf/bindgen'

type Shape = Record<string, Extent>
type Checks = FunctionRule['comparisons']
const choose = (
  when: string,
  equals: string | number,
  then: Size,
  otherwise: Size,
): Size => ({ when, equals, then, otherwise })
const matrix = (rows: Size, cols: Size, stride = 'lda'): Extent => ({
  count: choose('layout', 101, rows, cols),
  width: choose('layout', 101, cols, rows),
  stride,
})
const vector = (count: Size): Extent => ({ count })
const rank: Size = { min: ['m', 'n'] }
const order = choose('side', 'L', 'm', 'n')
const a = matrix('m', 'n')
const square = { a: matrix('n', 'n') }
const b = matrix('n', 'nrhs', 'ldb')
const rhs = { ...square, b }
const ipiv = vector('n')
const pivots = { ...ipiv, values: { min: 1, max: 'n' } }
const eigen = { ...square, w: vector('n') }
const generalized = { ...square, b: matrix('n', 'n', 'ldb') }
const factor = { a, tau: vector(rank) }
const qr = { a, tau: vector('k') }
const least = { a, b: matrix({ max: ['m', 'n'] }, 'nrhs', 'ldb') }
const lsRank = { ...least, rank: vector(1), s: vector(rank) }
const diag = vector('n')
const packed = vector({ divide: [{ multiply: ['n', { add: ['n', 1] }] }, 2] })
const band = matrix({ add: ['kd', 1] }, 'n', 'ldab')
const pairs = { a, b: matrix('m', 'n', 'ldb') }
const flags: Record<string, string> = {
  balanc: 'NPSB',
  sense: 'NEVB',
  fact: 'N',
  vect: 'NV',
  order: 'EB',
  direct: 'FB',
  storev: 'CR',
  uplo: 'UL',
  side: 'LR',
  diag: 'NU',
  trans: 'NTC',
  job: 'VN',
  jobvl: 'VN',
  jobvr: 'VN',
  jobu: 'SAN',
  jobvt: 'SAN',
  norm: '1IFM',
  id: 'ID',
  range: 'AIV',
  compz: 'INV',
  compq: 'INV',
  type: 'GLUH',
}
// Flags whose meaning depends on the routine.
const jobs = { jobu1: 'YN', jobu2: 'YN', jobv1t: 'YN', jobv2t: 'YN' }
const special: Record<string, Record<string, string>> = {
  gees: { jobvs: 'VN', sort: 'NS' },
  geesx: { jobvs: 'VN', sort: 'NS' },
  gges: { jobvsl: 'VN', jobvsr: 'VN', sort: 'NS' },
  gges3: { jobvsl: 'VN', jobvsr: 'VN', sort: 'NS' },
  ggesx: { jobvsl: 'VN', jobvsr: 'VN', sort: 'NS' },
  // jobt T would need both U and V as workspace, which LAPACKE does not always pass.
  gejsv: {
    joba: 'CEFGAR',
    jobu: 'UFN',
    jobv: 'VJN',
    jobr: 'NR',
    jobt: 'N',
    jobp: 'NP',
  },
  gesvj: { joba: 'GUL', jobu: 'UCN', jobv: 'VAN' },
  gesvdq: { joba: 'HAME', jobp: 'NP', jobr: 'NT', jobu: 'SAURFN', jobv: 'VARN' },
  hsein: { job: 'RLB', eigsrc: 'QN', initv: 'NU' },
  tgsja: { jobu: 'UIN', jobv: 'VIN', jobq: 'QIN' },
  bbcsd: { ...jobs, trans: 'NT' },
  orbdb: { trans: 'NT', signs: 'DO' },
  unbdb: { trans: 'NT', signs: 'DO' },
  orcsd: { ...jobs, trans: 'NT', signs: 'DO' },
  uncsd: { ...jobs, trans: 'NT', signs: 'DO' },
  orcsd2by1: jobs,
  uncsd2by1: jobs,
  lamch: { cmach: 'ESBPNRMULO' },
  latms: { dist: 'USN', sym: 'NSHP', pack: 'NULCRBQZ' },
  gecxx: { fact: 'PCX', usesd: 'NRCA' },
  gesvdmr3: { jobu: 'VN', jobvt: 'VN' },
}
const families = new Map<
  string,
  { family: string; buffers: Shape; checks?: Checks }
>()
function add(
  names: string,
  buffers: Shape,
  prefixes = 'sdcz',
  checks?: Checks,
) {
  for (const family of names.split(' '))
    for (const p of prefixes) {
      const symbol = 'LAPACKE_' + p + family
      if (families.has(symbol)) throw Error('Duplicate rule for ' + symbol)
      families.set(symbol, { family, buffers, checks })
    }
}

add('gesv', { ...rhs, ipiv })
add('getrf getrf2', { a, ipiv: vector(rank) })
add('getri', { ...square, ipiv: pivots })
add('getrs', { ...rhs, ipiv: pivots })
add('posv potrs trtrs', rhs)
add('potrf potrf2 potri trtri lauum', square)
add('sysv', { ...rhs, ipiv })
add('hesv', { ...rhs, ipiv }, 'cz')
add('sytrf', { ...square, ipiv })
add('hetrf', { ...square, ipiv }, 'cz')
add('gels', least)
add('gelss gelsd', lsRank)
add('gelsy', { ...least, rank: vector(1), jpvt: vector('n') })
add('geqrf geqlf gerqf gelqf', factor)
add('geqp3', { ...factor, jpvt: vector('n') })
add('lacpy', pairs)
add('lange lantr', { a })
add('lansy', square)
add('lanhe', square, 'cz')
add('gecon pocon trcon', { ...square, rcond: vector(1) })
add('geequ geequb', {
  a,
  r: vector('m'),
  c: diag,
  rowcnd: vector(1),
  colcnd: vector(1),
  amax: vector(1),
})
add('poequ poequb', { ...square, s: diag, scond: vector(1), amax: vector(1) })
add('gebrd', {
  a,
  d: vector(rank),
  e: vector(rank),
  tauq: vector(rank),
  taup: vector(rank),
})
add('syev syevd', eigen, 'sd')
add('heev heevd', eigen, 'cz')
add('sygv sygvd', { ...generalized, w: diag }, 'sd')
add('hegv hegvd', { ...generalized, w: diag }, 'cz')
add('sygst', generalized, 'sd')
add('hegst', generalized, 'cz')
add('sytrd', { ...square, d: diag, e: diag, tau: diag }, 'sd')
add('hetrd', { ...square, d: diag, e: diag, tau: diag }, 'cz')
add('sterf', { d: diag, e: diag }, 'sd')
add('gtsv', { dl: diag, d: diag, du: diag, b })
add('gttrf', { dl: diag, d: diag, du: diag, du2: diag, ipiv })
add('ptsv', { d: diag, e: diag, b })
add('pttrf', { d: diag, e: diag })
add('pttrs', { d: diag, e: diag, b })
add('ppsv pptrs tptrs', { ap: packed, b })
add('pptrf pptri tptri', { ap: packed })
add('trttp tpttr', { ...square, ap: packed })
add('pbsv pbtrs tbtrs', { ab: band, b })
add('pbtrf', { ab: band })
// Band, packed and tridiagonal formats use their physical storage dimensions.
const expanded = matrix(
  { add: [{ add: [{ multiply: [2, 'kl'] }, 'ku'] }, 1] },
  'n',
  'ldab',
)
const compact = matrix({ add: [{ add: ['kl', 'ku'] }, 1] }, 'n', 'ldab')
const tridiag = { dl: diag, d: diag, du: diag, du2: diag, ipiv: pivots }
const refine = {
  b,
  x: matrix('n', 'nrhs', 'ldx'),
  ferr: vector('nrhs'),
  berr: vector('nrhs'),
}
const condition = { rcond: vector(1) }
const scaling = { s: diag, scond: vector(1), amax: vector(1) }
add('gbsv', { ab: expanded, ipiv, b })
add('gbtrf', { ab: expanded, ipiv: vector(rank) })
add('gbtrs', { ab: expanded, ipiv: pivots, b })
add('gbcon', { ab: expanded, ipiv: pivots, ...condition })
add('gbequ gbequb', {
  ab: compact,
  r: vector('m'),
  c: diag,
  rowcnd: vector(1),
  colcnd: vector(1),
  amax: vector(1),
})
add('langb', { ab: compact })
add('gttrs', { ...tridiag, b })
add('gtcon', { ...tridiag, ...condition })
add('ptcon', { d: diag, e: diag, ...condition })
add('pbcon tbcon', { ab: band, ...condition })
add('pbequ', { ab: band, ...scaling })
add('ppcon tpcon', { ap: packed, ...condition })
add('ppequ', { ap: packed, ...scaling })
add('gerfs', {
  ...square,
  af: matrix('n', 'n', 'ldaf'),
  ipiv: pivots,
  ...refine,
})
add('porfs', { ...square, af: matrix('n', 'n', 'ldaf'), ...refine })
add('trrfs', { ...square, ...refine })
add('gtrfs', { ...tridiag, dlf: diag, df: diag, duf: diag, ...refine })
add('spsv', { ap: packed, ipiv, b })
add('hpsv', { ap: packed, ipiv, b }, 'cz')
add('sptrf', { ap: packed, ipiv })
add('hptrf', { ap: packed, ipiv }, 'cz')
add('pstrf', { ...square, piv: diag, rank: vector(1) })
add('getf2', { a, ipiv: vector(rank) })
add('geqr2', factor)
add('geqrt2 geqrt3', { a, t: matrix('n', 'n', 'ldt') }, 'sdcz', [
  ['n', '<=', 'm'],
])
add('tzrzf', factor, 'sdcz', [['m', '<=', 'n']])
add(
  'gglse',
  { a, b: matrix('p', 'n', 'ldb'), c: vector('m'), d: vector('p'), x: diag },
  'sdcz',
  [
    ['p', '<=', 'n'],
    ['n', '<=', { add: ['m', 'p'] }],
  ],
)
add(
  'ggglm',
  {
    a: matrix('n', 'm'),
    b: matrix('n', 'p', 'ldb'),
    d: diag,
    x: vector('m'),
    y: vector('p'),
  },
  'sdcz',
  [
    ['m', '<=', 'n'],
    ['n', '<=', { add: ['m', 'p'] }],
  ],
)
add('ggqrf', {
  a: matrix('n', 'm'),
  b: matrix('n', 'p', 'ldb'),
  taua: vector(rank),
  taub: vector({ min: ['n', 'p'] }),
})
add('ggrqf', {
  a,
  b: matrix('p', 'n', 'ldb'),
  taua: vector(rank),
  taub: vector({ min: ['n', 'p'] }),
})
add(
  'gghrd',
  { ...generalized, q: matrix('n', 'n', 'ldq'), z: matrix('n', 'n', 'ldz') },
  'sdcz',
  [
    ['ilo', '<=', 'ihi'],
    ['ihi', '<=', 'n'],
  ],
)
add('lasrt', { d: diag }, 'sd')
add('laset', { a })
add('lascl', { a })
const ev = { w: diag, z: matrix('n', 'n', 'ldz') }
const selection = { ...ev, m: vector(1) }
const support = vector({ multiply: [2, 'n'] })
const bounds: Checks = [
  ['il', '<=', 'iu'],
  ['iu', '<=', 'n'],
]
add('stev stevd', { d: diag, e: diag, z: ev.z }, 'sd')
add('steqr stedc', { d: diag, e: diag, z: ev.z })
add('stevr', { d: diag, e: diag, ...selection, isuppz: support }, 'sd', bounds)
for (const [p, s, h, g] of [
  ['sd', 'sy', 's', 'op'],
  ['cz', 'he', 'h', 'up'],
]) {
  add(s + 'evr', { ...square, ...selection, isuppz: support }, p, bounds)
  add(s + 'evx', { ...square, ...selection, ifail: diag }, p, bounds)
  add(h + 'pev ' + h + 'pevd', { ap: packed, ...ev }, p)
  add(h + 'ptrd', { ap: packed, d: diag, e: diag, tau: diag }, p)
  add(h + 'bev ' + h + 'bevd', { ab: band, ...ev }, p)
  add(
    h + 'bgv ' + h + 'bgvd',
    {
      ab: matrix({ add: ['ka', 1] }, 'n', 'ldab'),
      bb: matrix({ add: ['kb', 1] }, 'n', 'ldbb'),
      ...ev,
    },
    p,
    [['kb', '<=', 'ka']],
  )
  add(g + 'gtr', { ap: packed, tau: diag, q: matrix('n', 'n', 'ldq') }, p)
}
add('gebal', { ...square, ilo: vector(1), ihi: vector(1), scale: diag })
add('gehrd', { ...square, tau: diag }, 'sdcz', [
  ['ilo', '<=', 'ihi'],
  ['ihi', '<=', 'n'],
])
const vectors = (flag: string, stride: string) => {
  const size = choose(flag, 'V', 'n', 1)
  return matrix(size, size, stride)
}
for (const complex of [false, true]) {
  const p = complex ? 'cz' : 'sd'
  const form = complex ? 'ung' : 'org'
  const apply = complex ? 'unm' : 'orm'
  add(form + 'qr ' + form + 'ql', qr, p, [
    ['k', '<=', 'n'],
    ['n', '<=', 'm'],
  ])
  add(form + 'lq ' + form + 'rq', qr, p, [
    ['k', '<=', 'm'],
    ['m', '<=', 'n'],
  ])
  add(form + 'hr', { ...square, tau: diag }, p, [
    ['ilo', '<=', 'ihi'],
    ['ihi', '<=', 'n'],
  ])
  const transform = {
    a: matrix(order, order),
    tau: vector(order),
    c: matrix('m', 'n', 'ldc'),
  }
  add(apply + 'tr', transform, p)
  add(apply + 'hr', transform, p, [
    ['ilo', '<=', 'ihi'],
    ['ihi', '<=', order],
  ])
  add(form + 'tr', { ...square, tau: diag }, p)
  for (const op of ['qr', 'ql', 'rq', 'lq']) {
    const reflectors = op.startsWith('q')
      ? matrix(order, 'k')
      : matrix('k', order)
    add(
      apply + op,
      { a: reflectors, tau: vector('k'), c: matrix('m', 'n', 'ldc') },
      p,
      [['k', '<=', order]],
    )
  }
  const both = { vl: vectors('jobvl', 'ldvl'), vr: vectors('jobvr', 'ldvr') }
  add(
    'geev',
    complex
      ? { ...square, w: diag, ...both }
      : { ...square, wr: diag, wi: diag, ...both },
    p,
  )
  add(
    'ggev ggev3',
    complex
      ? { ...generalized, alpha: diag, beta: diag, ...both }
      : { ...generalized, alphar: diag, alphai: diag, beta: diag, ...both },
    p,
  )
}
for (const op of ['gesvd', 'gesdd']) {
  const u = op === 'gesvd' ? 'jobu' : 'job'
  const vt = op === 'gesvd' ? 'jobvt' : 'job'
  add(op, {
    a,
    s: vector(rank),
    u: matrix(
      choose(u, 'N', 1, 'm'),
      choose(u, 'N', 1, choose(u, 'A', 'm', rank)),
      'ldu',
    ),
    vt: matrix(
      choose(vt, 'N', 1, choose(vt, 'A', 'n', rank)),
      choose(vt, 'N', 1, 'n'),
      'ldvt',
    ),
    ...(op === 'gesvd' ? { superb: vector(rank) } : {}),
  })
}

const one = vector(1)
const af = matrix('n', 'n', 'ldaf')
const afb = { ...band, stride: 'ldafb' }
const gb = { ab: compact, afb: { ...expanded, stride: 'ldafb' } }
const pt = { d: diag, e: diag, df: diag, ef: diag }
const expert = { ...refine, ...condition }
const equilibrate = { ...expert, equed: one, s: diag }
const equilibrateGeneral = {
  ...expert,
  ipiv,
  equed: one,
  r: diag,
  c: diag,
  rpivot: one,
}
add('gbrfs', { ...gb, ipiv: pivots, ...refine })
add('pbrfs', { ab: band, afb, ...refine })
add('tbrfs', { ab: band, ...refine })
add('pprfs', { ap: packed, afp: packed, ...refine })
add('tprfs', { ap: packed, ...refine })
add('ptrfs', { ...pt, ...refine })
add('pbstf', { bb: matrix({ add: ['kb', 1] }, 'n', 'ldbb') })
add('gtsvx', { ...tridiag, ipiv, dlf: diag, df: diag, duf: diag, ...expert })
add('ptsvx', { ...pt, ...expert })
add('posvx', { ...square, af, ...equilibrate })
add('ppsvx', { ap: packed, afp: packed, ...equilibrate })
add('pbsvx', { ab: band, afb, ...equilibrate })
add('gesvx', { ...square, af, ...equilibrateGeneral })
add('gbsvx', { ...gb, ...equilibrateGeneral })
for (const [p, s, h] of [
  ['sdcz', 'sy', 'sp'],
  ['cz', 'he', 'hp'],
]) {
  add(s + 'equb', { ...square, ...scaling }, p)
  add(s + 'trf_aa ' + s + 'trf_rook', { ...square, ipiv }, p)
  add(s + 'trf_rk', { ...square, ipiv, e: diag }, p)
  add(s + 'sv_aa', { ...rhs, ipiv }, p)
  add(s + 'sv_rk', { ...rhs, ipiv, e: diag }, p)
  add(s + 'trs_aa', { ...rhs, ipiv: pivots }, p)
  add(s + 'svx', { ...square, af, ipiv, ...expert }, p)
  add(h + 'svx', { ap: packed, afp: packed, ipiv, ...expert }, p)
  add(s + 'swapr', square, p, [
    ['i1', '<=', 'i2'],
    ['i2', '<=', 'n'],
  ])
}
add('sysv_rook', { ...rhs, ipiv })
add('geqrfp gelq2', factor)
add('getsls', least)
add('geqrt', { a, t: matrix('nb', 'n', 'ldt') }, 'sdcz', [['nb', '<=', rank]])
add('tpqrt', { ...pairs, ...square, t: matrix('nb', 'n', 'ldt') }, 'sdcz', [
  ['l', '<=', rank],
  ['nb', '<=', 'n'],
])
add('tpqrt2', { ...pairs, ...square, t: matrix('n', 'n', 'ldt') }, 'sdcz', [
  ['l', '<=', rank],
])
const c = matrix('m', 'n', 'ldc')
add(
  'gemqrt',
  { v: matrix(order, 'k', 'ldv'), t: matrix('nb', 'k', 'ldt'), c },
  'sdcz',
  // Some row-major wrappers reuse the row strides for the converted matrices.
  [
    ['nb', '<=', 'k'],
    ['k', '<=', order],
    [choose('layout', 101, order, 1), '<=', 'ldv'],
    [choose('layout', 101, 'm', 1), '<=', 'ldc'],
  ],
)
add('lacp2', pairs, 'cz')
add('lacrm', { a, b: generalized.b, c }, 'cz')
add('larcm', { a: matrix('m', 'm'), b: pairs.b, c }, 'cz')
add('lacgv', { x: { count: 'n', stride: 'incx' } }, 'cz')
add('larfg', { alpha: one, x: { count: 'n', stride: 'incx' }, tau: one })
add(
  'larft',
  {
    v: matrix(
      choose('storev', 'C', 'n', 'k'),
      choose('storev', 'C', 'k', 'n'),
      'ldv',
    ),
    tau: vector('k'),
    t: matrix('k', 'k', 'ldt'),
  },
  'sdcz',
  [['k', '<=', 'n']],
)
add('lartgp', { cs: one, sn: one, r: one }, 'sd')
add('lartgs', { cs: one, sn: one }, 'sd')
const sylvester = { a: matrix('m', 'm'), b: generalized.b, c, scale: one }
add('trsyl', sylvester)
add('tgsyl', {
  ...sylvester,
  d: matrix('m', 'm', 'ldd'),
  e: matrix('n', 'n', 'lde'),
  f: matrix('m', 'n', 'ldf'),
  dif: one,
})
add('bdsqr', {
  d: diag,
  e: diag,
  vt: matrix('n', 'ncvt', 'ldvt'),
  u: matrix('nru', 'n', 'ldu'),
  c: matrix('n', 'ncc', 'ldc'),
})
const q = matrix('n', 'n', 'ldq')
const indices: Checks = [
  ['ilo', '<=', 'ihi'],
  ['ihi', '<=', 'n'],
]
add('gghd3', { ...generalized, q, z: ev.z }, 'sdcz', indices)
const interval = { ilo: one, ihi: one }
const scales = { lscale: diag, rscale: diag }
add('ggbal', { ...generalized, ...interval, ...scales })
const selected = { ...selection, ifail: diag }
add('stevx', { d: diag, e: diag, ...selected }, 'sd', bounds)
add(
  'stegr',
  { d: diag, e: diag, ...selection, isuppz: support },
  'sdcz',
  bounds,
)
add(
  'stebz',
  {
    d: diag,
    e: diag,
    m: one,
    nsplit: one,
    w: diag,
    iblock: diag,
    isplit: diag,
  },
  'sd',
  bounds,
)
add('pteqr', { d: diag, e: diag, z: ev.z })
for (const [p, s, h, g] of [
  ['sd', 'sy', 's', 'op'],
  ['cz', 'he', 'h', 'up'],
]) {
  const triangle = { ap: packed, bp: packed }
  const bands = {
    ab: matrix({ add: ['ka', 1] }, 'n', 'ldab'),
    bb: matrix({ add: ['kb', 1] }, 'n', 'ldbb'),
  }
  const bandwidth: Checks = [['kb', '<=', 'ka']]
  add(s + 'gvx', { ...generalized, ...selected }, p, bounds)
  add(h + 'pevx', { ap: packed, ...selected }, p, bounds)
  add(h + 'pgst', triangle, p)
  add(h + 'pgv ' + h + 'pgvd', { ...triangle, ...ev }, p)
  add(h + 'pgvx', { ...triangle, ...selected }, p, bounds)
  add(h + 'bevx', { ab: band, q, ...selected }, p, bounds)
  add(h + 'bgvx', { ...bands, q, ...selected }, p, [...bandwidth, ...bounds])
  add(h + 'bgst', { ...bands, x: matrix('n', 'n', 'ldx') }, p, bandwidth)
  add(h + 'btrd', { ab: band, d: diag, e: diag, q }, p)
  add(
    g + 'mtr',
    {
      ap: vector({ divide: [{ multiply: [order, { add: [order, 1] }] }, 2] }),
      tau: vector(order),
      c,
    },
    p,
  )
  for (const op of [
    s + 'ev',
    s + 'evd',
    s + 'evr',
    s + 'evx',
    s + 'gv',
    h + 'bev',
    h + 'bevd',
  ]) {
    const rule = families.get('LAPACKE_' + p[0] + op)!
    add(op + '_2stage', rule.buffers, p, rule.checks)
  }
  const extra = { ...interval, abnrm: one, rconde: diag, rcondv: diag }
  for (const op of ['geev', 'ggev']) {
    const rule = families.get('LAPACKE_' + p[0] + op)!
    add(
      op + 'x',
      {
        ...rule.buffers,
        ...extra,
        ...(op === 'geev' ? { scale: diag } : { ...scales, bbnrm: one }),
      },
      p,
    )
  }
  const hess = { h: matrix('n', 'n', 'ldh'), z: ev.z }
  add(
    'hseqr',
    { ...hess, ...(p === 'sd' ? { wr: diag, wi: diag } : { w: diag }) },
    p,
    indices,
  )
  add(
    'hgeqz',
    {
      ...hess,
      q,
      t: matrix('n', 'n', 'ldt'),
      beta: diag,
      ...(p === 'sd' ? { alphar: diag, alphai: diag } : { alpha: diag }),
    },
    p,
    indices,
  )
  const apply = p === 'sd' ? 'orm' : 'unm'
  add(apply + 'rz', { a: matrix('k', order), tau: vector('k'), c }, p, [
    ['k', '<=', order],
    ['l', '<=', order],
  ])
  add(
    apply + 'br',
    {
      a: matrix(
        choose('vect', 'Q', order, { min: [order, 'k'] }),
        choose('vect', 'Q', { min: [order, 'k'] }, order),
      ),
      tau: vector({ min: [order, 'k'] }),
      c,
    },
    p,
  )
  add((p === 'sd' ? 'org' : 'ung') + 'br', { a, tau: vector(rank) }, p, [
    [choose('vect', 'Q', 'n', 'm'), '<=', choose('vect', 'Q', 'm', 'n')],
    [
      { min: [choose('vect', 'Q', 'm', 'n'), 'k'] },
      '<=',
      choose('vect', 'Q', 'n', 'm'),
    ],
  ])
}

const schur = { t: matrix('n', 'n', 'ldt') }
const mask = { ...diag, values: { min: 0, max: 1 } }
const schurVectors = {
  select: mask,
  vl: matrix('n', 'mm', 'ldvl'),
  vr: matrix('n', 'mm', 'ldvr'),
  m: one,
}
const capacity: Checks = [['n', '<=', 'mm']]
add('trevc', { ...schur, ...schurVectors }, 'sdcz', capacity)
add(
  'tgevc',
  { s: matrix('n', 'n', 'lds'), p: matrix('n', 'n', 'ldp'), ...schurVectors },
  'sdcz',
  capacity,
)
add(
  'trsna',
  { ...schur, ...schurVectors, s: vector('mm'), sep: vector('mm') },
  'sdcz',
  capacity,
)
add(
  'tgsna',
  { ...generalized, ...schurVectors, s: vector('mm'), dif: vector('mm') },
  'sdcz',
  capacity,
)
const position = { ...one, values: { min: 1, max: 'n' } }
for (const p of ['sd', 'cz']) {
  const real = p === 'sd'
  const moves: Shape = real ? { ifst: position, ilst: position } : {}
  const valid: Checks = real
    ? []
    : [
        ['ifst', '<=', 'n'],
        ['ilst', '<=', 'n'],
      ]
  add('trexc', { ...schur, q, ...moves }, p, valid)
  add('tgexc', { ...generalized, q, z: ev.z, ...moves }, p, valid)
  add(
    'trsen',
    {
      ...schur,
      q,
      select: mask,
      m: one,
      s: one,
      sep: one,
      ...(real ? { wr: diag, wi: diag } : { w: diag }),
    },
    p,
  )
  add(
    'tgsen',
    {
      ...generalized,
      q,
      z: ev.z,
      select: mask,
      m: one,
      pl: one,
      pr: one,
      dif: vector(2),
      beta: diag,
      ...(real ? { alphar: diag, alphai: diag } : { alpha: diag }),
    },
    p,
  )
}
add('getsqrhrt', { a, t: matrix('nb2', 'n', 'ldt') }, 'sdcz', [
  ['n', '<=', 'm'],
  ['n', '<', 'mb1'],
  ['nb1', '<=', 'n'],
  ['nb2', '<=', 'n'],
])
add(
  'stemr',
  {
    d: diag,
    e: diag,
    ...selection,
    isuppz: support,
    tryrac: { ...one, values: { min: 0, max: 1 } },
  },
  'sdcz',
  [...bounds, ['n', '<=', 'nzc'], ['nzc', '<=', 'n']],
)
add(
  'gesvdx',
  {
    a,
    ns: one,
    s: vector(rank),
    u: matrix('m', rank, 'ldu'),
    vt: matrix(rank, 'n', 'ldvt'),
    superb: vector({ multiply: [12, rank] }),
  },
  'sdcz',
  [
    ['il', '<=', 'iu'],
    ['iu', '<=', rank],
  ],
)
add(
  'bdsvdx',
  {
    d: diag,
    e: diag,
    ns: one,
    s: diag,
    z: matrix({ multiply: [2, 'n'] }, { add: ['n', 1] }, 'ldz'),
    superb: vector({ multiply: [12, 'n'] }),
  },
  'sd',
  bounds,
)

const validators = new Map<
  string,
  { name: string; args: string[]; typed?: boolean }[]
>()
function addValidator(
  op: string,
  validator: { name: string; args: string[]; typed?: boolean },
) {
  validators.set(op, [...(validators.get(op) ?? []), validator])
}
function validate(names: string, name: string, ...args: string[]) {
  for (const op of names.split(' '))
    addValidator(op, { name: 'np_' + name, args })
}
// Predicates that read floating-point buffers have one variant per precision.
function validateTyped(op: string, name: string, ...args: string[]) {
  addValidator(op, { name: 'np_' + name + '_', args, typed: true })
}
for (const [p, s, h] of [
  ['sdcz', 'sy', 'sp'],
  ['cz', 'he', 'hp'],
]) {
  const triangular = { ...square, ipiv }
  const rp = { ap: packed, ipiv }
  add(s + 'con', { ...triangular, ...condition }, p)
  add(s + 'con_3', { ...triangular, e: diag, ...condition }, p)
  add(s + 'tri ' + s + 'tri2', triangular, p)
  add(s + 'tri_3', { ...triangular, e: diag }, p)
  add(s + 'trs ' + s + 'trs2 ' + s + 'trs_rook', { ...triangular, b }, p)
  add(s + 'trs_3', { ...triangular, e: diag, b }, p)
  add(s + 'rfs', { ...triangular, af, ...refine }, p)
  add(h + 'con', { ...rp, ...condition }, p)
  add(h + 'tri', rp, p)
  add(h + 'trs', { ...rp, b }, p)
  add(h + 'rfs', { ...rp, afp: packed, ...refine }, p)
  for (const op of ['con', 'tri', 'tri2', 'trs', 'trs2', 'rfs'])
    validate(s + op, 'pivots', 'uplo', 'n', 'ipiv')
  for (const op of ['con', 'tri', 'trs', 'rfs'])
    validate(h + op, 'pivots', 'uplo', 'n', 'ipiv')
  for (const op of ['con_3', 'tri_3', 'trs_3', 'trs_rook'])
    validate(s + op, 'rook', 'uplo', 'n', 'ipiv')
}
add('syconv', { ...square, ipiv, e: diag })
validate('syconv', 'pivots', 'uplo', 'n', 'ipiv')
add('lapmt', { x: matrix('m', 'n', 'ldx'), k: diag })
// Row permutations have one index per row.
add('lapmr', { x: matrix('m', 'n', 'ldx'), k: vector('m') })
validate('lapmr', 'permutation', 'm', 'k')
validate('lapmt', 'permutation', 'n', 'k')
add('larnv', { iseed: vector(4), x: diag })
validate('larnv', 'seed', 'iseed')
add('pftrf pftri tftri', { a: packed })
add('pftrs', { a: packed, b })
add('tfttp tpttf', { arf: packed, ap: packed })
add('tfttr trttf', { arf: packed, ...square })
const rfpRank = {
  a: matrix(choose('trans', 'N', 'n', 'k'), choose('trans', 'N', 'k', 'n')),
  c: packed,
}
add('sfrk', rfpRank, 'sd')
add('hfrk', rfpRank, 'cz')
// LAPACKE sizes A by n even when it has order m on the left. The NaN check then
// reads n(n + 1)/2 entries, and row-major conversion only works when m equals n.
const tfsmOrder: Size = { max: [order, 'n'] }
add(
  'tfsm',
  {
    a: vector({
      divide: [{ multiply: [tfsmOrder, { add: [tfsmOrder, 1] }] }, 2],
    }),
    b: pairs.b,
  },
  'sdcz',
  [
    [choose('layout', 101, order, 'n'), '<=', 'n'],
    [choose('layout', 101, 'n', order), '<=', order],
  ],
)
add('syr', { ...square, x: { count: 'n', stride: 'incx' } }, 'cz')
add('larfx', { v: vector(order), c, work: vector(choose('side', 'L', 'n', 'm')) })
add('gbbrd', {
  ab: compact,
  d: vector(rank),
  e: vector(rank),
  q: matrix('m', 'm', 'ldq'),
  pt: matrix('n', 'n', 'ldpt'),
  c: matrix('m', 'ncc', 'ldc'),
})
const v = matrix(
  choose('storev', 'C', order, 'k'),
  choose('storev', 'C', 'k', order),
  'ldv',
)
add('larfb', { v, t: matrix('k', 'k', 'ldt'), c }, 'sdcz', [['k', '<=', order]])
const pentagon = {
  a: matrix(choose('side', 'L', 'k', 'm'), choose('side', 'L', 'n', 'k')),
  b: pairs.b,
}
add(
  'tpmqrt',
  { ...pentagon, v: matrix(order, 'k', 'ldv'), t: matrix('nb', 'k', 'ldt') },
  'sdcz',
  [
    ['l', '<=', { min: [order, 'k'] }],
    ['nb', '<=', 'k'],
  ],
)
// Some LAPACKE releases inspect A with transposed dimensions during the NaN check.
const other = choose('side', 'L', 'n', 'm')
add('tprfb', { ...pentagon, v, t: matrix('k', 'k', 'ldt') }, 'sdcz', [
  ['l', '<=', { min: [order, 'k'] }],
  ['k', '<=', other],
  [other, '<=', 'k'],
])
const gsvd = {
  a,
  b: matrix('p', 'n', 'ldb'),
  k: one,
  l: one,
  u: matrix('m', 'm', 'ldu'),
  v: matrix('p', 'p', 'ldv'),
  q,
}
add('ggsvd3', { ...gsvd, alpha: diag, beta: diag, iwork: diag })
add('ggsvp3', gsvd)
add('geqr gelq', { a, t: vector('tsize') }, 'sdcz', [
  [{ add: [rank, 5] }, '<=', 'tsize'],
])
add(
  'bdsdc',
  {
    d: diag,
    e: diag,
    u: matrix('n', 'n', 'ldu'),
    vt: matrix('n', 'n', 'ldvt'),
    q: one,
    iq: one,
  },
  'sd',
)
add('disna', { d: vector(rank), sep: vector(rank) }, 'sd')
add('gebak', { scale: diag, v: matrix('n', 'm', 'ldv') }, 'sdcz', indices)
add('ggbak', { ...scales, v: matrix('n', 'm', 'ldv') }, 'sdcz', indices)
// Schur drivers. The selector chooses which eigenvalues to move to the front.
for (const complex of [false, true]) {
  const p = complex ? 'cz' : 'sd'
  const sdim = one
  const schurForm = {
    ...square,
    sdim,
    ...(complex ? { w: diag } : { wr: diag, wi: diag }),
    vs: vectors('jobvs', 'ldvs'),
  }
  const pair = {
    ...generalized,
    sdim,
    beta: diag,
    ...(complex ? { alpha: diag } : { alphar: diag, alphai: diag }),
    vsl: vectors('jobvsl', 'ldvsl'),
    vsr: vectors('jobvsr', 'ldvsr'),
  }
  add('gees', schurForm, p)
  add('geesx', { ...schurForm, rconde: one, rcondv: one }, p)
  add('gges gges3', pair, p)
  add('ggesx', { ...pair, rconde: vector(2), rcondv: vector(2) }, p)
}
validate('gees', 'selector', 'sort', 'select')
validate('geesx', 'cluster', 'sort', 'select', 'sense')
validate('gges gges3', 'selector', 'sort', 'selctg')
validate('ggesx', 'cluster', 'sort', 'selctg', 'sense')

const tall: Checks = [['n', '<=', 'm']]
add(
  'gejsv',
  {
    a,
    sva: diag,
    u: matrix(
      choose('jobu', 'N', 1, 'm'),
      choose('jobu', 'N', 1, choose('jobu', 'F', 'm', 'n')),
      'ldu',
    ),
    v: matrix(
      choose('jobv', 'N', 1, 'n'),
      choose('jobv', 'N', 1, 'n'),
      'ldv',
    ),
    stat: vector(7),
    istat: vector(3),
  },
  'sdcz',
  tall,
)
add(
  'gesvj',
  {
    a,
    sva: diag,
    v: matrix(
      choose('jobv', 'V', 'n', choose('jobv', 'A', 'mv', 1)),
      choose('jobv', 'N', 1, 'n'),
      'ldv',
    ),
    stat: vector(6),
  },
  'sdcz',
  tall,
)
validate('gejsv', 'jacobi', 'jobu', 'jobv')
validate('gesvdq', 'ranked', 'jobu', 'jobv')
// These kernels report infinite entries and overflowing column norms through
// XERBLA, which ends the process in some libraries.
for (const op of ['gejsv', 'gesvj', 'gesvdq'])
  validateTyped(op, 'bounded', 'layout', 'm', 'n', 'a', 'lda')
validateTyped('gesvj', 'threshold', 'jobu', 'stat')
// With joba E, V is workspace even when it is not requested.
const rightVectors = choose('joba', 'E', 'n', choose('jobv', 'N', 1, 'n'))
add(
  'gesvdq',
  {
    a,
    s: diag,
    u: matrix(
      choose('jobu', 'N', 1, choose('jobu', 'F', 'n', 'm')),
      choose('jobu', 'N', 1, choose('jobu', 'A', 'm', 'n')),
      'ldu',
    ),
    v: matrix(rightVectors, rightVectors, 'ldv'),
    numrank: one,
  },
  'sdcz',
  tall,
)

const tallSkinny = { t: vector('tsize'), c }
add('gemqr', { a: matrix(order, 'k'), ...tallSkinny }, 'sdcz', [
  ['k', '<=', order],
])
// Row-major LAPACKE converts A with m columns even when it has n.
const converted = choose('layout', 101, other, 'n')
add('gemlq', { a: matrix('k', order), ...tallSkinny }, 'sdcz', [
  ['k', '<=', order],
  [choose('side', 'R', converted, 'n'), '<=', 'n'],
  ['n', '<=', choose('side', 'R', converted, 'n')],
])
validateTyped('gemqr', 'qr', 'side', 'm', 'n', 'k', 't', 'tsize')
validateTyped('gemlq', 'lq', 'side', 'm', 'n', 'k', 't', 'tsize')
const span = { subtract: ['mb', 'n'] } satisfies Size
const blocks: Size = {
  max: [
    1,
    {
      divide: [
        { add: [{ subtract: ['m', 'n'] }, { subtract: [span, 1] }] },
        span,
      ],
    },
  ],
}
for (const [p, name] of [
  ['sd', 'orgtsqr_row'],
  ['cz', 'ungtsqr_row'],
])
  add(name, { a, t: matrix('nb', { multiply: ['n', blocks] }, 'ldt') }, p, [
    ['n', '<', 'mb'],
    ...tall,
  ])

for (const real of [true, false])
  add(
    'hsein',
    {
      h: matrix('n', 'n', 'ldh'),
      select: mask,
      ...(real ? { wr: diag, wi: diag } : { w: diag }),
      vl: matrix('n', 'mm', 'ldvl'),
      vr: matrix('n', 'mm', 'ldvr'),
      m: one,
      ifaill: vector('mm'),
      ifailr: vector('mm'),
    },
    real ? 'sd' : 'cz',
    // Row-major LAPACKE does not copy the supplied starting vectors.
    [[choose('initv', 'U', choose('layout', 101, 1, 0), 0), '<', 1]],
  )
validate('hsein', 'marked', 'n', 'mm', 'select')
for (const p of 'sd')
  validateTyped(
    'LAPACKE_' + p + 'hsein',
    'conjugates',
    'n',
    'mm',
    'select',
    'wi',
  )
add(
  'stein',
  {
    d: diag,
    e: diag,
    w: diag,
    iblock: diag,
    isplit: diag,
    z: matrix('n', 'm', 'ldz'),
    ifailv: vector('m'),
  },
  'sdcz',
  [['m', '<=', 'n']],
)
validateTyped('stein', 'split', 'n', 'm', 'w', 'iblock', 'isplit')
add(
  'tgsja',
  {
    a,
    b: matrix('p', 'n', 'ldb'),
    alpha: diag,
    beta: diag,
    u: matrix('m', 'm', 'ldu'),
    v: matrix('p', 'p', 'ldv'),
    q,
    ncycle: one,
  },
  'sdcz',
  [
    ['k', '<=', 'm'],
    ['l', '<=', 'p'],
    [{ add: ['k', 'l'] }, '<=', 'n'],
  ],
)

// Mixed-precision solvers factor in single precision and refine in double.
const refined = { ...rhs, x: refine.x, iter: one }
add('sgesv', { ...refined, ipiv }, 'd')
add('cgesv', { ...refined, ipiv }, 'z')
add('sposv', refined, 'd')
add('cposv', refined, 'z')
const narrow = { a, sa: matrix('m', 'n', 'ldsa') }
add('lag2s', narrow, 'd')
add('lag2d', narrow, 's')
add('lag2c', narrow, 'z')
add('lag2z', narrow, 'c')

add('trsyl3', sylvester, 'sdz')
add('lamch lapy2 lapy3', {}, 'sd')
const estimate = { v: diag, x: diag, est: one, kase: one, isave: vector(3) }
add('lacn2', { ...estimate, isgn: diag }, 'sd')
add('lacn2', estimate, 'cz')
validate('lacn2', 'estimate', 'n', 'kase', 'isave')
// A has no row count. Its stride bounds the rows in column-major order. In
// row-major order every interchange must stay within the first k2 rows.
add(
  'laswp',
  {
    a: matrix(choose('layout', 101, 'k2', 'lda'), 'n'),
    ipiv: vector({
      add: ['k1', { multiply: [{ subtract: ['k2', 'k1'] }, 'incx'] }],
    }),
  },
  'sdcz',
  [['k1', '<=', 'k2']],
)
validate('laswp', 'swaps', 'layout', 'lda', 'k1', 'k2', 'ipiv', 'incx')

for (const [p, s, h] of [
  ['sdcz', 'sy', 's'],
  ['cz', 'he', 'h'],
]) {
  const aasen = { ...square, tb: vector('ltb'), ipiv, ipiv2: ipiv }
  const capacity: Checks = [[{ multiply: [4, 'n'] }, '<=', 'ltb']]
  add(s + 'trf_aa_2stage', aasen, p, capacity)
  add(s + 'sv_aa_2stage', { ...aasen, b }, p, capacity)
  add(
    s + 'trs_aa_2stage',
    { ...aasen, ipiv: pivots, ipiv2: pivots, b },
    p,
    capacity,
  )
  validateTyped(s + 'trs_aa_2stage', 'aasen', 'n', 'tb', 'ltb')
  add(s + 'tri2x', { ...square, ipiv }, p, [['nb', '<=', 'n']])
  validate(s + 'tri2x', 'pivots', 'uplo', 'n', 'ipiv')
  const expert = p === 'cz' ? 'c' : 's'
  const rule = families.get('LAPACKE_' + expert + h + 'bevx')!
  add(h + 'bevx_2stage', rule.buffers, p === 'cz' ? 'cz' : 'sd', rule.checks)
}

// CS decomposition of an m by m unitary matrix split after row p and column q.
// Row-major and transposed column-major inputs share the same storage.
const block = (rows: Size, cols: Size, stride: string): Extent => ({
  count: choose('layout', 101, rows, choose('trans', 'T', rows, cols)),
  width: choose('layout', 101, cols, choose('trans', 'T', cols, rows)),
  stride,
})
const p2: Size = { subtract: ['m', 'p'] }
const q2: Size = { subtract: ['m', 'q'] }
const partition = {
  x11: block('p', 'q', 'ldx11'),
  x12: block('p', q2, 'ldx12'),
  x21: block(p2, 'q', 'ldx21'),
  x22: block(p2, q2, 'ldx22'),
}
const wanted = (flag: string, size: Size, stride: string) => {
  const active = choose(flag, 'Y', size, 1)
  return matrix(active, active, stride)
}
const factors = {
  u1: wanted('jobu1', 'p', 'ldu1'),
  u2: wanted('jobu2', p2, 'ldu2'),
  v1t: wanted('jobv1t', 'q', 'ldv1t'),
}
const allFactors = { ...factors, v2t: wanted('jobv2t', q2, 'ldv2t') }
const angles = vector({ min: [{ min: ['p', p2] }, { min: ['q', q2] }] })
const leading: Checks = [
  ['q', '<=', 'p'],
  ['q', '<=', p2],
  ['q', '<=', q2],
]
const bidiagonal = Object.fromEntries(
  ['11', '12', '21', '22'].flatMap((id) =>
    ['d', 'e'].map((part) => ['b' + id + part, vector('q')]),
  ),
)
validate('LAPACKE_zuncsd2by1', 'reducible', 'm', 'p', 'q')
const cosines = { theta: vector('q'), phi: vector('q') }
add('bbcsd', { ...cosines, ...allFactors, ...bidiagonal }, 'sdcz', leading)
for (const [p, form] of [
  ['sd', 'or'],
  ['cz', 'un'],
]) {
  add(
    form + 'bdb',
    {
      ...partition,
      ...cosines,
      taup1: vector('p'),
      taup2: vector(p2),
      tauq1: vector('q'),
      tauq2: vector(q2),
    },
    p,
    leading,
  )
  add(form + 'csd', { ...partition, theta: angles, ...allFactors }, p)
  add(
    form + 'csd2by1',
    {
      x11: matrix('p', 'q', 'ldx11'),
      x21: matrix(p2, 'q', 'ldx21'),
      theta: angles,
      ...factors,
    },
    p,
  )
}
// The Fortran kernels dereference these indices directly. Check them after
// bindgen has verified every input length, on both native and Wasm.
export const pivotChecks = String.raw`
static int np_blocks(char uplo,int n,const int *p,int rook){
    int step=uplo=='U'?-1:1;
    for(int i=step<0?n-1:0; i>=0 && i<n; i+=step){
        int a=p[i];
        if(a>0 && a<=n && (step<0?a<=i+1:a>=i+1)) continue;
        if(a>=0 || a < -n || i+step<0 || i+step>=n) return 0;
        int b=p[i+step];
        if(b>=0 || b < -n || (!rook && a!=b)) return 0;
        if(step<0 ? (-a>i+1 || -b>i) : (-a<i+1 || -b<i+2)) return 0;
        i+=step;
    }
    return 1;
}
static int np_pivots(char u,int n,const int *p){return np_blocks(u,n,p,0);}
static int np_rook(char u,int n,const int *p){return np_blocks(u,n,p,1);}
static int np_swaps(int layout,int lda,int k1,int k2,const int *p,int inc){
    int rows=layout==101?k2:lda;
    if(k2>rows) return 0;
    for(int i=k1;i<=k2;i++){
        int row=p[k1-1+(size_t)(i-k1)*inc];
        if(row<1 || row>rows) return 0;
    }
    return 1;
}
`
const preamble = String.raw`
#include <float.h>
#include <limits.h>
#include <string.h>
#include <stdlib.h>
${pivotChecks}
static int np_permutation(int n,const int *k){
    unsigned char *seen=calloc(n,1);
    if(!seen) return 0;
    for(int i=0;i<n;i++){
        if(k[i]<1 || k[i]>n || seen[k[i]-1]){free(seen);return 0;}
        seen[k[i]-1]=1;
    }
    free(seen);
    return 1;
}
static int np_seed(const int *s){
    for(int i=0;i<4;i++) if(s[i]<0 || s[i]>4095) return 0;
    return s[3]&1;
}
static int np_selector(char sort,int supplied){return sort!='S' || supplied;}
// Condition estimates describe the selected cluster, so they need ordering.
static int np_cluster(char sort,int supplied,char sense){
    return sort=='S'?supplied:sense=='N';
}
static int np_jacobi(char jobu,char jobv){return jobv!='J' || jobu!='N';}
static int np_ranked(char jobu,char jobv){return jobu!='R' || jobv=='R' || jobv=='N';}
// LAPACK 3.12.1 ZUNBDB3 omits a conjugation and returns wrong factors with
// status 0. It runs only when M-P is the strict minimum.
static int np_reducible(int m,int p,int q){
    int rest=m-p;
    return rest>=p || rest>=q || rest>=m-q;
}
static int np_interval(char range,double vl,double vu){
    return range!='V' || (vl>=0 && vu>vl);
}
static int np_increasing(int m,int n,const int *isel){
    for(int i=0;i<m;i++)
        if(isel[i]<1 || isel[i]>n || (i && isel[i]<=isel[i-1])) return 0;
    return 1;
}
// Preselected columns must fit in the rows that remain after deselection.
static int np_columns(char usesd,int m,int n,const int *rows,const int *cols,double abstol,double reltol){
    int left=m, chosen=0;
    if(usesd=='R' || usesd=='A') for(int i=0;i<m;i++) left-=rows[i]==-1;
    if(usesd=='C' || usesd=='A') for(int i=0;i<n;i++) chosen+=cols[i]==1;
    return left>0 && chosen<=left && abstol==abstol && reltol==reltol;
}
// The xLATMS kernels stop on these combinations. Compact storage follows
// column-major positions, which the row-major wrapper would scramble.
static int np_generator(int layout,int m,int n,char sym,int mode,double cond,int kl,int ku,char pack,int lda){
    int general=sym=='N', lower=kl<m-1?kl:m-1, upper=ku<n-1?ku:n-1;
    if(!general && (m!=n || kl!=ku)) return 0;
    // Narrow general bands use rotations that write past the end of A.
    if(general && lower+upper>0){
        int rows=m<n+lower?m:n+lower, cols=n<m+upper?n:m+upper;
        if(10LL*(lower+upper)<=3LL*(rows+cols)) return 0;
    }
    if(mode && mode!=6 && mode!=-6 && !(cond>=1)) return 0;
    if(pack!='N' && m!=n) return 0;
    if((pack=='U' || pack=='L') && general) return 0;
    if((pack=='C' || pack=='Q') && general && kl) return 0;
    if((pack=='R' || pack=='B') && general && ku) return 0;
    if(layout==101) return pack=='N' || pack=='U' || pack=='L';
    return pack!='Z' || lda>lower+upper;
}
static int np_marked(int n,int capacity,const int *select){
    int count=0;
    for(int i=0;i<n;i++) count+=select[i]!=0;
    return count<=capacity;
}
static int np_estimate(int n,const int *kase,const int *save){
    if(!*kase) return 1;
    if(save[0]<1 || save[0]>5) return 0;
    return save[0]!=4 || (save[1]>=1 && save[1]<=n);
}
// T starts with five entries, including both block sizes.
static int np_reflectors(char side,int m,int n,int k,double panel,double width,int size){
    int order=side=='L'?m:n;
    if(!(panel>=1 && panel<=order && width>=1 && width<=k)) return 0;
    int step=(int)panel-k;
    long long blocks=step>0 && order>k ? (order-k+step-1)/step : 1;
    return 5+blocks*k*(int)width<=size;
}
#define NP_TYPED(p,real,step,limit) \
static inline int np_qr_##p(char side,int m,int n,int k,const void *data,int size){ \
    const real *t=(const real *)data; \
    return np_reflectors(side,m,n,k,t[step],t[2*step],size); \
} \
static inline int np_lq_##p(char side,int m,int n,int k,const void *data,int size){ \
    const real *t=(const real *)data; \
    return np_reflectors(side,m,n,k,t[2*step],t[step],size); \
} \
static inline int np_aasen_##p(int n,const void *data,int size){ \
    double width=*(const real *)data; \
    return width>=1 && 3*width+1<=size/n; \
} \
static inline int np_conjugates_##p(int n,int capacity,const int *select,const void *data){ \
    const real *imag=(const real *)data; \
    int count=0; \
    for(int i=0;i<n;i++){ \
        if(imag[i]==0){count+=select[i]!=0; continue;} \
        if(++i==n) return 0; \
        if(select[i-1] || select[i]) count+=2; \
    } \
    return count<=capacity; \
} \
static inline int np_bounded_##p(int layout,int m,int n,const void *data,int stride){ \
    int rows=layout==101?m:n,cols=(layout==101?n:m)*step; \
    for(int i=0;i<rows;i++){ \
        const real *x=(const real *)data+(size_t)i*stride*step; \
        for(int j=0;j<cols;j++) if(!(x[j]>=-limit/m && x[j]<=limit/m)) return 0; \
    } \
    return 1; \
} \
static inline int np_threshold_##p(char jobu,const void *data){ \
    return jobu!='C' || *(const real *)data>1; \
} \
static inline int np_split_##p(int n,int m,const void *data,const int *block,const int *split){ \
    const real *w=(const real *)data; \
    for(int j=0;j<m;j++){ \
        if(block[j]<(j?block[j-1]:1) || block[j]>n) return 0; \
        if(j && block[j]==block[j-1] && !(w[j]>=w[j-1])) return 0; \
    } \
    for(int i=0;i<block[m-1];i++) \
        if(split[i]<=(i?split[i-1]:0) || split[i]>n) return 0; \
    return 1; \
}
NP_TYPED(s,float,1,FLT_MAX)
NP_TYPED(d,double,1,DBL_MAX)
NP_TYPED(c,float,2,FLT_MAX)
NP_TYPED(z,double,2,DBL_MAX)
static inline void np_move(size_t bytes,int rows,int cols,const void *src,int from,int ldsrc,
    void *dst,int to,int lddst){
    for(size_t i=0;i<(size_t)rows;i++) for(size_t j=0;j<(size_t)cols;j++)
        memcpy((char *)dst+bytes*(to==101?i*lddst+j:j*lddst+i),
            (const char *)src+bytes*(from==101?i*ldsrc+j:j*ldsrc+i),bytes);
}
// Released *orbdb3 mixes up the two leading dimensions and writes out of bounds
// when they differ. Stack both blocks in one matrix with a single stride.
#define NP_CSD2BY1(name,real,parts) \
static inline int np_##name(int layout,char jobu1,char jobu2,char jobv1t,int m,int p,int q, \
    const void *x11,int ldx11,const void *x21,int ldx21,real *theta, \
    void *u1,int ldu1,void *u2,int ldu2,void *v1t,int ldv1t){ \
    size_t bytes=(parts)*sizeof(real); \
    int n1=jobu1=='Y'?p:1,n2=jobu2=='Y'?m-p:1,n3=jobv1t=='Y'?q:1; \
    char *x=malloc(bytes*m*q),*f1=calloc((size_t)n1*n1,bytes); \
    char *f2=calloc((size_t)n2*n2,bytes),*f3=calloc((size_t)n3*n3,bytes); \
    int info=-1010; \
    if(x && f1 && f2 && f3){ \
        np_move(bytes,p,q,x11,layout,ldx11,x,102,m); \
        np_move(bytes,m-p,q,x21,layout,ldx21,x+bytes*p,102,m); \
        info=LAPACKE_##name(102,jobu1,jobu2,jobv1t,m,p,q,(void *)x,m,(void *)(x+bytes*p),m, \
            theta,(void *)f1,n1,(void *)f2,n2,(void *)f3,n3); \
        if(jobu1=='Y') np_move(bytes,n1,n1,f1,102,n1,u1,layout,ldu1); \
        if(jobu2=='Y') np_move(bytes,n2,n2,f2,102,n2,u2,layout,ldu2); \
        if(jobv1t=='Y') np_move(bytes,n3,n3,f3,102,n3,v1t,layout,ldv1t); \
    } \
    free(x); free(f1); free(f2); free(f3); \
    return info; \
}
NP_CSD2BY1(sorcsd2by1,float,1)
NP_CSD2BY1(dorcsd2by1,double,1)
NP_CSD2BY1(cuncsd2by1,float,2)
NP_CSD2BY1(zuncsd2by1,double,2)
#define LAPACKE_sorcsd2by1 np_sorcsd2by1
#define LAPACKE_dorcsd2by1 np_dorcsd2by1
#define LAPACKE_cuncsd2by1 np_cuncsd2by1
#define LAPACKE_zuncsd2by1 np_zuncsd2by1
#ifndef NP_ADAPTERS
// Released LAPACKE_*tri2x allocates n+nb+1 entries for a workspace of
// (n+nb+1)(nb+3) entries. Released *bevx_2stage queries return too little for
// the bisection fallback, and MKL crashes in the query itself. *gesvdq queries
// write two entries where LAPACKE provides one. Complex *gejsv wrappers pass a
// workspace that the kernel rejects. Call the workspace variants with
// sufficient memory. Row-major *hetri2x and *syconv transpose LDA rows, so pass
// them matrices without padding.
#define NP_TRI2X(name,bytes) \
static inline int np_##name(int layout,char uplo,int n,void *a,int lda,const int *ipiv,int nb){ \
    void *work=malloc(((size_t)n+nb+1)*((size_t)nb+3)*(bytes)); \
    void *dense=malloc((size_t)n*n*(bytes)); \
    int info=-1010; \
    if(work && dense){ \
        np_move(bytes,n,n,a,layout,lda,dense,layout,n); \
        info=LAPACKE_##name##_work(layout,uplo,n,dense,n,ipiv,work,nb); \
        np_move(bytes,n,n,dense,layout,n,a,layout,lda); \
    } \
    free(dense); \
    free(work); \
    return info; \
}
#define NP_SYCONV(name,bytes) \
static inline int np_##name(int layout,char uplo,char way,int n,void *a,int lda,const int *ipiv,void *e){ \
    if(layout!=101 || lda==n) return LAPACKE_##name(layout,uplo,way,n,a,lda,ipiv,e); \
    void *dense=malloc((size_t)n*n*(bytes)); \
    if(!dense) return -1010; \
    np_move(bytes,n,n,a,layout,lda,dense,layout,n); \
    int info=LAPACKE_##name(layout,uplo,way,n,dense,n,ipiv,e); \
    np_move(bytes,n,n,dense,layout,n,a,layout,lda); \
    free(dense); \
    return info; \
}
NP_SYCONV(ssyconv,sizeof(float))
NP_SYCONV(dsyconv,sizeof(double))
NP_SYCONV(csyconv,2*sizeof(float))
NP_SYCONV(zsyconv,2*sizeof(double))
#define LAPACKE_ssyconv np_ssyconv
#define LAPACKE_dsyconv np_dsyconv
#define LAPACKE_csyconv np_csyconv
#define LAPACKE_zsyconv np_zsyconv
// Row-major MKL wrappers of *hr_col return without writing T.
#define NP_HRCOL(name,bytes) \
static inline int np_##name(int layout,int m,int n,int nb,void *a,int lda,void *t,int ldt,void *d){ \
    if(layout!=101) return LAPACKE_##name(layout,m,n,nb,a,lda,t,ldt,d); \
    void *x=malloc((size_t)m*n*(bytes)), *y=calloc((size_t)nb*n,bytes); \
    int info=-1011; \
    if(x && y){ \
        np_move(bytes,m,n,a,101,lda,x,102,m); \
        info=LAPACKE_##name(102,m,n,nb,x,m,y,nb,d); \
        if(!info){ \
            np_move(bytes,m,n,x,102,m,a,101,lda); \
            np_move(bytes,nb,n,y,102,nb,t,101,ldt); \
        } \
    } \
    free(y); \
    free(x); \
    return info; \
}
NP_HRCOL(sorhr_col,sizeof(float))
NP_HRCOL(dorhr_col,sizeof(double))
NP_HRCOL(cunhr_col,2*sizeof(float))
NP_HRCOL(zunhr_col,2*sizeof(double))
#define LAPACKE_sorhr_col np_sorhr_col
#define LAPACKE_dorhr_col np_dorhr_col
#define LAPACKE_cunhr_col np_cunhr_col
#define LAPACKE_zunhr_col np_zunhr_col
#ifdef NP_LAGGE
// Released kernels clear entries outside A when one dimension exceeds the other
// by more than the bandwidth. Generate A inside a square matrix.
#define NP_GENERATE(name,real,bytes) \
static inline int np_##name(int layout,int m,int n,int kl,int ku,const real *d,void *a,int lda,int *iseed){ \
    int k=m>n?m:n; \
    void *x=calloc((size_t)k*k,bytes); \
    if(!x) return -1011; \
    int info=LAPACKE_##name(102,m,n,kl,ku,d,x,k,iseed); \
    if(!info) np_move(bytes,m,n,x,102,k,a,layout,lda); \
    free(x); \
    return info; \
}
NP_GENERATE(slagge,float,sizeof(float))
NP_GENERATE(dlagge,double,sizeof(double))
NP_GENERATE(clagge,float,2*sizeof(float))
NP_GENERATE(zlagge,double,2*sizeof(double))
#define LAPACKE_slagge np_slagge
#define LAPACKE_dlagge np_dlagge
#define LAPACKE_clagge np_clagge
#define LAPACKE_zlagge np_zlagge
#endif
#define NP_NOTHING
#define NP_RWORK rwork,
#define NP_BEVX(name,real,parts,extra) \
static inline int np_##name(int layout,char job,char range,char uplo,int n,int kd, \
    void *ab,int ldab,void *q,int ldq,real vl,real vu,int il,int iu,real abstol, \
    int *m,real *w,void *z,int ldz,int *ifail){ \
    real query[2]={0}; \
    int info=-1010,*iwork=malloc(5*(size_t)n*sizeof(int)); \
    real *rwork=malloc(7*(size_t)n*sizeof(real)); \
    void *work=NULL; \
    if(iwork && rwork) \
        info=LAPACKE_##name##_work(layout,job,range,uplo,n,kd,ab,ldab,q,ldq,vl,vu,il,iu, \
            abstol,m,w,z,ldz,(void *)query,-1,extra iwork,ifail); \
    if(!info){ \
        double size=query[0]+7.0*n; \
        info=-1010; \
        if(size<=INT_MAX && (work=malloc((size_t)size*(parts)*sizeof(real)))) \
            info=LAPACKE_##name##_work(layout,job,range,uplo,n,kd,ab,ldab,q,ldq,vl,vu,il,iu, \
                abstol,m,w,z,ldz,work,(int)size,extra iwork,ifail); \
    } \
    free(work); \
    free(rwork); \
    free(iwork); \
    return info; \
}
#define NP_REAL_WORK work,(int)lwork,iwork
#define NP_COMPLEX_WORK work,(int)lwork,rwork,(int)lrwork,iwork
#define NP_GEJSV(name,real,parts,buffers,output) \
static inline int np_##name(int layout,char joba,char jobu,char jobv,char jobr,char jobt,char jobp, \
    int m,int n,void *a,int lda,real *sva,void *u,int ldu,void *v,int ldv,real *stat,int *istat){ \
    double lwork=2.0*m+2.0*n*n+7.0*n+7,lrwork=2.0*m+3.0*n+7,liwork=m+3.0*n+4; \
    if(lwork>INT_MAX || lrwork>INT_MAX) return -1010; \
    int info=-1010,*iwork=calloc((size_t)liwork,sizeof(int)); \
    void *work=calloc((size_t)lwork*(parts),sizeof(real)); \
    real *rwork=calloc((size_t)lrwork,sizeof(real)); \
    if(iwork && work && rwork){ \
        info=LAPACKE_##name##_work(layout,joba,jobu,jobv,jobr,jobt,jobp,m,n,a,lda,sva, \
            u,ldu,v,ldv,buffers); \
        memcpy(stat,output,7*sizeof(real)); \
        memcpy(istat,iwork,3*sizeof(int)); \
    } \
    free(rwork); \
    free(work); \
    free(iwork); \
    return info; \
}
NP_GEJSV(sgejsv,float,1,NP_REAL_WORK,work)
NP_GEJSV(dgejsv,double,1,NP_REAL_WORK,work)
NP_GEJSV(cgejsv,float,2,NP_COMPLEX_WORK,rwork)
NP_GEJSV(zgejsv,double,2,NP_COMPLEX_WORK,rwork)
#define LAPACKE_sgejsv np_sgejsv
#define LAPACKE_dgejsv np_dgejsv
#define LAPACKE_cgejsv np_cgejsv
#define LAPACKE_zgejsv np_zgejsv
#define NP_GESVDQ(name,real,parts) \
static inline int np_##name(int layout,char joba,char jobp,char jobr,char jobu,char jobv, \
    int m,int n,void *a,int lda,real *s,void *u,int ldu,void *v,int ldv,int *rank){ \
    real query[4]={0},rquery[2]={0}; \
    int iquery=0; \
    int info=LAPACKE_##name##_work(layout,joba,jobp,jobr,jobu,jobv,m,n,a,lda,s,u,ldu,v,ldv, \
        rank,&iquery,-1,(void *)query,-1,rquery,-1); \
    if(info) return info; \
    double lwork=query[0]>query[parts]?query[0]:query[parts]; \
    double lrwork=rquery[0]>2?rquery[0]:2; \
    int liwork=iquery>1?iquery:1; \
    if(!(lwork>=1 && lwork<=INT_MAX && lrwork<=INT_MAX)) return -1010; \
    int *iwork=malloc((size_t)liwork*sizeof(int)); \
    void *work=malloc((size_t)lwork*(parts)*sizeof(real)); \
    real *rwork=malloc((size_t)lrwork*sizeof(real)); \
    info=-1010; \
    if(iwork && work && rwork) \
        info=LAPACKE_##name##_work(layout,joba,jobp,jobr,jobu,jobv,m,n,a,lda,s,u,ldu,v,ldv, \
            rank,iwork,liwork,work,(int)lwork,rwork,(int)lrwork); \
    free(rwork); \
    free(work); \
    free(iwork); \
    return info; \
}
NP_GESVDQ(sgesvdq,float,1)
NP_GESVDQ(dgesvdq,double,1)
NP_GESVDQ(cgesvdq,float,2)
NP_GESVDQ(zgesvdq,double,2)
#define LAPACKE_sgesvdq np_sgesvdq
#define LAPACKE_dgesvdq np_dgesvdq
#define LAPACKE_cgesvdq np_cgesvdq
#define LAPACKE_zgesvdq np_zgesvdq
NP_TRI2X(ssytri2x,sizeof(float))
NP_TRI2X(dsytri2x,sizeof(double))
NP_TRI2X(csytri2x,2*sizeof(float))
NP_TRI2X(zsytri2x,2*sizeof(double))
NP_TRI2X(chetri2x,2*sizeof(float))
NP_TRI2X(zhetri2x,2*sizeof(double))
NP_BEVX(ssbevx_2stage,float,1,NP_NOTHING)
NP_BEVX(dsbevx_2stage,double,1,NP_NOTHING)
NP_BEVX(chbevx_2stage,float,2,NP_RWORK)
NP_BEVX(zhbevx_2stage,double,2,NP_RWORK)
#define LAPACKE_ssytri2x np_ssytri2x
#define LAPACKE_dsytri2x np_dsytri2x
#define LAPACKE_csytri2x np_csytri2x
#define LAPACKE_zsytri2x np_zsytri2x
#define LAPACKE_chetri2x np_chetri2x
#define LAPACKE_zhetri2x np_zhetri2x
#define LAPACKE_ssbevx_2stage np_ssbevx_2stage
#define LAPACKE_dsbevx_2stage np_dsbevx_2stage
#define LAPACKE_chbevx_2stage np_chbevx_2stage
#define LAPACKE_zhbevx_2stage np_zhbevx_2stage
#endif
`

// Reconstruct Householder vectors from a matrix with orthonormal columns.
for (const [p, form] of [
  ['sd', 'or'],
  ['cz', 'un'],
])
  add(
    form + 'hr_col',
    { a, t: matrix('nb', 'n', 'ldt'), d: diag },
    p,
    // Some kernels clear nb rows of T even when nb is greater than n.
    [
      ['n', '<=', 'm'],
      ['nb', '<=', 'n'],
    ],
  )
add('lassq', { x: { count: 'n', stride: 'incx' }, scale: one, sumsq: one })
add('geqpf', { ...factor, jpvt: diag })
add('ggsvd', { ...gsvd, alpha: diag, beta: diag, iwork: diag })
// The row-major wrapper allocates and copies V with m columns.
add(
  'ggsvp',
  { ...gsvd, v: matrix('p', choose('layout', 101, { max: ['m', 'p'] }, 'p'), 'ldv') },
  'sdcz',
  [[choose('layout', 101, choose('jobv', 'V', 'p', 1), 1), '<=', 'm']],
)
const seeded = { iseed: vector(4) }
add('lagge', { a, d: vector(rank), ...seeded }, 'sdcz', [
  ['kl', '<', 'm'],
  ['ku', '<', 'n'],
])
// The kernels pass a negative size to BLAS when they reduce the band to k = 0.
const bandwidth: Checks = [
  ['k', '<', 'n'],
  [{ min: [1, { subtract: ['n', 1] }] }, '<=', 'k'],
]
add('lagsy', { ...square, d: diag, ...seeded }, 'sdcz', bandwidth)
add('laghe', { ...square, d: diag, ...seeded }, 'cz', bandwidth)
// The kernel clears all lda rows, including the padding of the last column.
add(
  'latms',
  {
    a: matrix(choose('layout', 101, 'm', 'lda'), 'n'),
    d: vector(rank),
    ...seeded,
  },
  'sdcz',
  [[choose('layout', 101, 1, 'm'), '<=', 'lda']],
)
validate('lagge lagsy laghe latms', 'seed', 'iseed')
validate(
  'latms', 'generator', 'layout', 'm', 'n', 'sym', 'mode', 'cond', 'kl', 'ku', 'pack', 'lda',
)

// Extra-precise iterative refinement.
const errorBounds = vector({ multiply: ['nrhs', 'n_err_bnds'] })
const extra = {
  b,
  x: refine.x,
  rcond: one,
  berr: vector('nrhs'),
  err_bnds_norm: errorBounds,
  err_bnds_comp: errorBounds,
  params: vector({ max: ['nparams', 1] }),
}
const solved = { ...extra, equed: one, rpvgrw: one }
const rowsAndColumns = { r: diag, c: diag }
add('gerfsx', { ...square, af, ipiv: pivots, ...rowsAndColumns, ...extra })
add('gbrfsx', { ...gb, ipiv: pivots, ...rowsAndColumns, ...extra })
add('porfsx', { ...square, af, s: diag, ...extra })
add('gesvxx', { ...square, af, ipiv, ...rowsAndColumns, ...solved })
// Transposed condition estimates use kl and ku the wrong way around. They read
// unused band entries, which the row-major wrapper leaves uninitialized.
const transposed = (x: string) =>
  choose('layout', 101, choose('trans', 'N', 0, x), 0)
add('gbsvxx', { ...gb, ipiv, ...rowsAndColumns, ...solved }, 'sdcz', [
  [transposed('kl'), '<=', 'ku'],
  [transposed('ku'), '<=', 'kl'],
])
add('posvxx', { ...square, af, s: diag, ...solved })
for (const [p, s] of [
  ['sdcz', 'sy'],
  ['cz', 'he'],
]) {
  add(s + 'rfsx', { ...square, af, ipiv, s: diag, ...extra }, p)
  validate(s + 'rfsx', 'pivots', 'uplo', 'n', 'ipiv')
  add(s + 'svxx', { ...square, af, ipiv, s: diag, ...solved }, p)
}

// Newer drivers that only recent LAPACK sources contain.
const formed = (flag: string, equals: string, rows: Size, cols: Size, stride: string) =>
  matrix(choose(flag, equals, rows, 1), choose(flag, equals, cols, 1), stride)
const unused = choose('fact', 'P', 1, 'm')
add(
  'gecxx',
  {
    a,
    desel_rows: vector('m'),
    sel_desel_cols: diag,
    k: one,
    maxc2nrmk: one,
    relmaxc2nrmk: one,
    fnrmk: one,
    ipiv: vector('m'),
    jpiv: diag,
    tau: vector(rank),
    c: matrix(unused, choose('fact', 'P', 1, 'n'), 'ldc'),
    qrc: formed('fact', 'X', 'm', rank, 'ldqrc'),
    x: formed('fact', 'X', 'm', 'n', 'ldx'),
  },
  'sdcz',
  // The row-major wrapper checks every stride, even for unused factors.
  [
    [choose('layout', 101, 'n', 1), '<=', 'ldc'],
    [choose('layout', 101, rank, 1), '<=', 'ldqrc'],
    [choose('layout', 101, 'n', 1), '<=', 'ldx'],
  ],
)
validate(
  'gecxx', 'columns', 'usesd', 'm', 'n', 'desel_rows', 'sel_desel_cols', 'abstol', 'reltol',
)
for (const [name, p] of [
  ['gesvd', 'sdcz'],
  ['bdsvd', 'sd'],
]) {
  const { buffers, checks } = families.get('LAPACKE_s' + name + 'x')!
  const { superb, ...shared } = buffers
  add(name + 'mr3', name === 'gesvd' ? { ...shared, superb } : shared, p, checks)
  validate(name + 'mr3 ' + name + 'x', 'interval', 'range', 'vl', 'vu')
}
add('stebr', { d: diag, e: diag }, 'sd')
add(
  'steds',
  { d: diag, e: diag, isel: vector('m'), z: matrix('n', 'm', 'ldz') },
  'sd',
  [['m', '<=', 'n']],
)
validate('steds', 'increasing', 'm', 'n', 'isel')

// Row-major LAPACKE passes unconverted matrices to gesvdq, fills T from A in
// *gtsqr_row, discards TB in the two-stage Aasen routines and writes the error
// bounds of *rfsx with the wrong stride.
const columnMajor = /^(gesvdq|(or|un)gtsqr_row|.*_aa_2stage|.*rfsx)$/

// Some libraries leave these out. Providers bind the ones that they export.
export const extraPrecise = /^LAPACKE_[sdcz]\w+(rfsx|svxx)$/
export const recent = /^LAPACKE_[sdcz](gecxx|(ge|bd)svdmr3|ste(br|ds))$/
export const optional =
  /^LAPACKE_[sdcz](lassq|geqpf|ggsv[dp]|lag(ge|sy|he)|latms|gecxx|(ge|bd)svdmr3|ste(br|ds)|\w+(rfsx|svxx))$/

export const lapacke: Plugin = {
  name: 'lapack',
  preamble,
  symbols: [...families.keys()],
  describe(fn) {
    const { family, buffers: base, checks } = families.get(fn.name)!
    const prefix = fn.name[8]
    const complex = 'cz'.includes(prefix)
    const buffers = { ...base }
    const parameters: Record<string, ParameterRule> = {}
    for (const p of fn.parameters) {
      const id =
        p.name === 'matrix_layout'
          ? 'layout'
          : p.name === 'jobz'
            ? 'job'
            : p.name.toLowerCase()
      const rule: ParameterRule = {
        name: id,
        min: ['kl', 'ku', 'kd', 'ka', 'kb'].includes(id) ? 0 : 1,
      }
      // Older LAPACKE builds underallocate workspace for these 1x1 drivers.
      if (id === 'n' && /^[sh]bgvd$/.test(family)) rule.min = 2
      if (id === (family === 'tgsja' ? 'k' : family === 'tpqrt' ? 'l' : ''))
        rule.min = 0
      if (id === 'selctg' || (id === 'select' && /^gees/.test(family)))
        rule.callback = {
          scalars: id === 'select' ? (complex ? [0] : [0, 1]) : complex ? [0, 1] : [0, 1, 2],
          logical: true,
          nullable: true,
          abort: 0,
        }
      if (id === 'idist') rule.values = complex ? [1, 2, 3, 4, 5] : [1, 2, 3]
      if (id === 'forwrd') {
        rule.min = 0
        rule.values = [1, 0]
      }
      if (id === 'equed' && p.type.includes('*')) rule.element = 'Uint8'
      if (id === 'kmaxfree' || id === 'nparams') rule.min = 0
      if (id === 'k' && /^lag(sy|he)$/.test(family)) rule.min = 0
      if (id === 'nparams') rule.values = [3, 2, 1, 0]
      // The kernels write the second column even when only one is requested.
      if (id === 'n_err_bnds') rule.values = [3, 2]
      if (id === 'mode') {
        rule.min = -6
        rule.values = [0, 1, 2, 3, 4, 5, 6, -1, -2, -3, -4, -5, -6]
      }
      if (id === 'isgn' && !p.type.includes('*')) {
        rule.min = -1
        rule.values = [1, -1]
      }
      if (id === 'ijob') {
        rule.min = 0
        rule.values = family === 'tgsen' ? [1, 2, 3, 4, 5] : [0, 1, 2, 3, 4]
      }
      if (id === 'layout')
        rule.values =
          ['tpmqrt', 'tprfb', 'trsen', 'tgsen'].includes(family) ||
          columnMajor.test(family)
            ? [102]
            : [101, 102]
      if (id === 'tsize') rule.min = 5
      if (id === 'wantq' || id === 'wantz') {
        rule.min = 0
        rule.values = [1, 0]
      }
      if (id === 'itype') rule.values = [1, 2, 3]
      if (p.type === 'char') {
        let options = flags[id]
        if (id === 'side' && /^(ormrz|unmrz)$/.test(family)) options = 'L'
        if (id === 'side' && /^(trevc|tgevc)$/.test(family)) options = 'BLR'
        if (id === 'howmny') options = family.endsWith('evc') ? 'ABS' : 'AS'
        if (id === 'compq' && /^(trexc|trsen)$/.test(family)) options = 'VN'
        // Several LAPACKE builds pass NULL for IWORK for real N/E jobs.
        if (id === 'job' && family === 'trsen')
          options = complex ? 'NEVB' : 'BV'
        if (id === 'job' && family === 'trsna') options = 'EVB'
        if (id === 'job' && family === 'tgsna') options = 'BV'
        if ((id === 'jobu' || id === 'jobvt') && family === 'gesvdx')
          options = 'VN'
        if (id === 'job' && family.endsWith('bak')) options = 'NS'
        if (id === 'job' && family === 'disna') options = 'LR'
        if (id === 'vect' && family === 'gbbrd') options = 'NQPB'
        if (id === 'way') options = 'CR'
        if (id === 'compq' && family === 'bdsdc') options = 'IN'
        if (
          id === 'transr' ||
          (id === 'trans' && /^(sfrk|hfrk|tfsm|larfb|tpmqrt|tprfb)$/.test(family))
        )
          options = complex ? 'NC' : 'NT'
        if (/^ggs/.test(family) && /^job[uvq]$/.test(id))
          options = id[3].toUpperCase() + 'N'
        if (id === 'fact' && /^(ge|gb|pp|po|pb)svx$/.test(family))
          options = 'NE'
        if (id === 'job' && family.endsWith('_2stage')) options = 'N'
        if (id === 'job' && family === 'ggbal') options = 'NPSB'
        if (id === 'job' && /^h(seqr|geqz)$/.test(family)) options = 'ES'
        if (id === 'vect' && family.endsWith('br')) options = 'QP'
        if (id === 'vect' && family.endsWith('btrd')) options = 'NVU'
        if (
          ['trana', 'tranb'].includes(id) ||
          (id === 'trans' && /^(getsls|gemqrt|tgsyl|[ou]pmtr)$/.test(family))
        )
          options = complex ? 'NC' : 'NT'
        if (id === 'job' && family === 'gesdd') options = 'SAN'
        if (id === 'job' && family === 'gebal') options = 'NPSB'
        if (id === 'norm' && family.endsWith('con')) options = '1I'
        if (id === 'trans' && (family === 'gels' || /^(orm|unm)/.test(family)))
          options = complex ? 'NC' : 'NT'
        if (id === 'uplo' && ['lacpy', 'laset'].includes(family))
          options = 'ULA'
        if (id === 'fact' && family.endsWith('svxx')) options = 'NE'
        if (id === 'equed') options = /^g/.test(family) ? 'NRCB' : 'NY'
        options = special[family]?.[id] ?? options
        if (!options) throw Error('Missing flag rule ' + fn.name + '.' + id)
        rule.values = [...options]
      }
      if (!rule.callback && p.type.includes('*') && /complex/i.test(p.type)) {
        rule.element = /float|Complex8/.test(p.type) ? 'Float32' : 'Float64'
        buffers[id] = { ...base[id], components: 2 }
      }
      parameters[p.name] = rule
    }
    const validator = validators.get(fn.name) ?? validators.get(family)
    return {
      family,
      predicates: validator?.map(({ name, args, typed }) => ({
        name: name + (typed ? prefix : ''),
        args,
      })),
      parameters,
      buffers,
      comparisons: checks,
    }
  },
}
