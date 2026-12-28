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
add('laset', { a }, 'sd')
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
  [
    ['nb', '<=', 'k'],
    ['k', '<=', order],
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

const validators = new Map<string, { name: string; args: string[] }>()
function validate(names: string, name: string, ...args: string[]) {
  for (const op of names.split(' '))
    validators.set(op, { name: 'np_' + name, args })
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
add(
  'tfsm',
  {
    a: vector({ divide: [{ multiply: [order, { add: [order, 1] }] }, 2] }),
    b: pairs.b,
  },
  'sd',
)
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
// The Fortran kernels dereference these indices directly. Check them after
// bindgen has verified every input length, on both native and Wasm.
const preamble = `
#include <stdlib.h>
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
`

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
      if (id === 'idist') rule.values = complex ? [1, 2, 3, 4, 5] : [1, 2, 3]
      if (id === 'forwrd') {
        rule.min = 0
        rule.values = [1, 0]
      }
      if (id === 'equed') rule.element = 'Uint8'
      if (id === 'isgn') {
        rule.min = -1
        rule.values = [1, -1]
      }
      if (id === 'ijob') {
        rule.min = 0
        rule.values = family === 'tgsen' ? [1, 2, 3, 4, 5] : [0, 1, 2, 3, 4]
      }
      if (id === 'layout')
        rule.values = ['tpmqrt', 'tprfb', 'trsen', 'tgsen'].includes(family)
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
          (id === 'trans' && /^(sfrk|hfrk|larfb|tpmqrt|tprfb)$/.test(family))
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
        if (!options) throw Error('Missing flag rule ' + fn.name + '.' + id)
        rule.values = [...options]
      }
      if (p.type.includes('*') && /complex/i.test(p.type)) {
        rule.element = prefix === 'c' ? 'Float32' : 'Float64'
        buffers[id] = { ...base[id], components: 2 }
      }
      parameters[p.name] = rule
    }
    const validator = validators.get(family)
    return {
      family,
      predicates: validator ? [validator] : undefined,
      parameters,
      buffers,
      comparisons: checks,
    }
  },
}
