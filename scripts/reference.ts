import { readFileSync } from 'node:fs'

// Per-routine links from Netlib's Doxygen function index. Building docs is offline.
const links: Record<string, string> = JSON.parse(
  readFileSync(new URL('./netlib.json', import.meta.url), 'utf8'),
)

// Descriptions follow the typed-array API accepted by nperf.
const description: Record<string, string> = {
  gbtrf: 'Factor a rectangular band matrix using partial pivoting.',
  gbtrs: 'Solve a band system using the factors from GBTRF.',
  gbequ: 'Compute row and column scaling for a band matrix.',
  gbequb: 'Compute radix-power row and column scaling for a band matrix.',
  langb: 'Compute a norm of a square band matrix.',
  gttrs: 'Solve a tridiagonal system using the factors from GTTRF.',
  pbequ: 'Compute scaling for a positive definite band matrix.',
  ppequ: 'Compute scaling for a packed positive definite matrix.',
  spsv: 'Solve a packed symmetric indefinite system.',
  hpsv: 'Solve a packed Hermitian indefinite system.',
  sptrf: 'Factor a packed symmetric indefinite matrix.',
  hptrf: 'Factor a packed Hermitian indefinite matrix.',
  pstrf: 'Compute a Cholesky factorization with complete pivoting.',
  getf2: 'Compute an unblocked LU factorization with partial pivoting.',
  geqr2: 'Compute an unblocked QR factorization.',
  geqrt2: 'Compute a QR factorization in compact WY form.',
  geqrt3: 'Compute a recursive QR factorization in compact WY form.',
  tzrzf: 'Reduce an upper trapezoidal matrix to triangular form.',
  gglse: 'Solve a linear equality-constrained least-squares problem.',
  ggglm: 'Solve a general Gauss–Markov linear model.',
  ggqrf: 'Compute a generalized QR factorization of A and B.',
  ggrqf: 'Compute a generalized RQ factorization of A and B.',
  gghrd: 'Reduce a matrix pair to generalized upper Hessenberg form.',
  lasrt: 'Sort a real vector in increasing or decreasing order.',
  laset: 'Set the diagonal and off-diagonal entries of a matrix.',
  lascl: 'Scale a matrix by cto/cfrom while avoiding intermediate overflow.',
  stev: 'Compute eigenvalues and optional eigenvectors of a real symmetric tridiagonal matrix.',
  stevd: 'Solve the symmetric tridiagonal eigenproblem by divide and conquer.',
  steqr:
    'Compute eigenvalues and optional eigenvectors by implicit QL or QR iteration.',
  stedc: 'Solve a tridiagonal eigenproblem by divide and conquer.',
  stevr: 'Compute selected eigenpairs of a symmetric tridiagonal matrix.',
  opgtr: 'Form the orthogonal matrix from a packed tridiagonal reduction.',
  upgtr: 'Form the unitary matrix from a packed tridiagonal reduction.',
  ggev3:
    'Compute generalized eigenvalues and optional eigenvectors with a blocked algorithm.',
  cabs1: 'Sum the absolute values of the real and imaginary parts.',
  geru: 'Update A with an unconjugated outer product. A ← A + αxyᵀ.',
  gerc: 'Update A with a conjugated outer product. A ← A + αxyᴴ.',
  hemv: 'Multiply a Hermitian matrix by a vector. y ← αAx + βy.',
  hbmv: 'Multiply a Hermitian band matrix by a vector. y ← αAx + βy.',
  hpmv: 'Multiply a packed Hermitian matrix by a vector. y ← αAx + βy.',
  her: 'Update a Hermitian matrix. A ← A + αxxᴴ.',
  hpr: 'Update a packed Hermitian matrix. A ← A + αxxᴴ.',
  her2: 'Hermitian rank-two update. A ← A + αxyᴴ + conj(α)yxᴴ.',
  hpr2: 'Apply a Hermitian rank-two update in packed storage.',
  hemm: 'Multiply by a Hermitian matrix from the left or right.',
  herk: 'Hermitian rank-k update using A or its conjugate transpose.',
  her2k: 'Hermitian rank-2k update using A and B.',
  getrf2: 'Compute an LU factorization using recursive elimination.',
  getrs: 'Solve a system using the LU factors and pivots from GETRF.',
  trtrs: 'Solve a triangular system with one or more right-hand sides.',
  trtri: 'Invert a triangular matrix in place.',
  potrf2: 'Compute a recursive Cholesky factorization.',
  potri: 'Invert a positive definite matrix from its Cholesky factor.',
  lauum: 'Form the product of a triangular factor and its adjoint.',
  sysv: 'Solve a symmetric indefinite system with diagonal pivoting.',
  hesv: 'Solve a Hermitian indefinite system with diagonal pivoting.',
  sytrf: 'Factor a symmetric indefinite matrix using diagonal pivoting.',
  hetrf: 'Factor a Hermitian indefinite matrix using diagonal pivoting.',
  gels: 'Solve a full-rank least-squares or minimum-norm problem using QR or LQ.',
  gelss: 'Solve a least-squares problem using the SVD.',
  gelsd:
    'Compute a minimum-norm least-squares solution by divide-and-conquer SVD.',
  gelsy:
    'Compute a minimum-norm least-squares solution using a complete orthogonal factorization.',
  geqlf: 'Factor A = QL, storing L and the reflectors for Q.',
  gerqf: 'Factor A = RQ, storing R and the reflectors for Q.',
  gelqf: 'Factor A = LQ, storing L and the reflectors for Q.',
  geqp3: 'Factor a matrix using QR with column pivoting.',
  lacpy: 'Copy all or a selected triangle of a rectangular matrix.',
  lange: 'Compute a norm of a rectangular matrix.',
  lansy: 'Compute a norm of a symmetric matrix.',
  lanhe: 'Compute a norm of a Hermitian matrix.',
  lantr: 'Compute a norm of a triangular or trapezoidal matrix.',
  gecon: 'Estimate the reciprocal condition number using LU factors.',
  pocon: 'Estimate the reciprocal condition number using a Cholesky factor.',
  trcon: 'Estimate the reciprocal condition number of a triangular matrix.',
  geequ: 'Compute row and column scaling factors for A.',
  geequb: 'Compute radix-power row and column scaling factors.',
  poequ: 'Compute scaling factors for a positive definite matrix.',
  poequb: 'Compute radix-power scaling factors for a positive definite matrix.',
  gebrd: 'Reduce a general matrix to real bidiagonal form.',
  syevd:
    'Compute symmetric eigenvalues and optionally eigenvectors using divide and conquer.',
  heev: 'Compute Hermitian eigenvalues and optionally eigenvectors.',
  heevd:
    'Compute Hermitian eigenvalues and optionally eigenvectors using divide and conquer.',
  sygv: 'Solve a real symmetric definite generalized eigenproblem.',
  sygvd:
    'Solve a real symmetric definite generalized eigenproblem using divide and conquer.',
  hegv: 'Solve a Hermitian definite generalized eigenproblem.',
  hegvd:
    'Solve a Hermitian definite generalized eigenproblem using divide and conquer.',
  sygst: 'Reduce a symmetric definite eigenproblem to standard form.',
  hegst: 'Reduce a Hermitian definite eigenproblem to standard form.',
  sytrd: 'Reduce a symmetric matrix to real tridiagonal form.',
  hetrd: 'Reduce a Hermitian matrix to real tridiagonal form.',
  sterf: 'Compute eigenvalues of a real symmetric tridiagonal matrix.',
  gtsv: 'Solve a tridiagonal system with partial pivoting.',
  gttrf: 'Compute the LU factorization of a tridiagonal matrix.',
  ptsv: 'Solve a positive definite tridiagonal system.',
  pttrf: 'Factor a positive definite tridiagonal matrix.',
  pttrs: 'Solve a positive definite tridiagonal system using PTTRF factors.',
  ppsv: 'Solve a positive definite system in packed storage.',
  pptrs: 'Solve a packed system using a Cholesky factor.',
  tptrs: 'Solve a triangular system in packed storage.',
  pptrf: 'Compute a Cholesky factorization in packed storage.',
  pptri: 'Invert a packed positive definite matrix from its Cholesky factor.',
  tptri: 'Invert a triangular matrix in packed storage.',
  trttp: 'Convert a triangular matrix from full to packed storage.',
  tpttr: 'Convert a triangular matrix from packed to full storage.',
  pbsv: 'Solve a positive definite band system.',
  pbtrs: 'Solve a band system using a Cholesky factor.',
  tbtrs: 'Solve a triangular band system.',
  pbtrf:
    'Compute the Cholesky factorization of a positive definite band matrix.',
  gbsv: 'Solve a general band system using LU factorization.',
  gebal: 'Balance a matrix before computing eigenvalues.',
  gehrd: 'Reduce a general matrix to upper Hessenberg form.',
  ggev: 'Compute generalized eigenvalues as alpha/beta and optionally left and right eigenvectors.',
  gesvd:
    'Compute a singular value decomposition with optional left and right singular vectors.',
  asum: 'Sum the absolute values of the selected elements of x.',
  nrm2: 'Compute the Euclidean length of x.',
  scal: 'Scale x in place by α.',
  iamax: 'Find the first element of x with the largest absolute value.',
  copy: 'Copy the selected elements of x into y.',
  swap: 'Exchange the selected elements of x and y in place.',
  dot: 'Compute the dot product of x and y.',
  dsdot:
    'Multiply two single-precision vectors and accumulate their dot product in double precision.',
  sdsdot:
    'Add α to the dot product of x and y using double-precision accumulation.',
  dotu: 'Write the complex dot product of x and y without conjugation.',
  dotc: 'Write the complex dot product of conjugated x and y.',
  axpy: 'Add a scaled vector to y in place. y ← αx + y.',
  rot: 'Apply a plane rotation to x and y in place. Each pair becomes (cx + sy, cy − sx).',
  rotm: 'Apply a modified Givens rotation to x and y in place using the parameters in p.',
  rotg: 'Construct a Givens rotation that eliminates the second component of (a, b).',
  rotmg:
    'Construct a modified Givens rotation for use with ROTM. Updates d1, d2, b1 and p.',
  gemv: 'Multiply a dense matrix by a vector. y ← α op(A)x + βy.',
  gbmv: 'Multiply a band matrix by a vector. y ← α op(A)x + βy.',
  ger: 'Apply a rank-one update to a dense matrix. A ← A + αxyᵀ.',
  symv: 'Multiply a symmetric matrix by a vector. y ← αAx + βy.',
  syr: 'Update one triangle of a symmetric matrix. A ← A + αxxᵀ.',
  syr2: 'Apply a symmetric rank-two update. A ← A + α(xyᵀ + yxᵀ).',
  sbmv: 'Multiply a symmetric band matrix by a vector. y ← αAx + βy.',
  spmv: 'Multiply a packed symmetric matrix by a vector. y ← αAx + βy.',
  spr: 'Apply a packed symmetric rank-one update. A ← A + αxxᵀ.',
  spr2: 'Apply a packed symmetric rank-two update. A ← A + α(xyᵀ + yxᵀ).',
  trmv: 'Multiply x by a triangular matrix in place. x ← op(A)x.',
  trsv: 'Solve a triangular system op(A)z = x. Overwrites x with z.',
  tbmv: 'Multiply x by a triangular band matrix in place. x ← op(A)x.',
  tbsv: 'Solve a triangular band system op(A)z = x. Overwrites x with z.',
  tpmv: 'Multiply x by a packed triangular matrix in place. x ← op(A)x.',
  tpsv: 'Solve a packed triangular system op(A)z = x. Overwrites x with z.',
  gemm: 'Multiply two dense matrices and update C. C ← α op(A) op(B) + βC.',
  symm: 'Multiply by a symmetric matrix. C ← αAB + βC or αBA + βC.',
  trmm: 'Multiply B in place by a triangular matrix. B ← α op(A)B or αB op(A).',
  trsm: 'Solve op(A)X = αB or X op(A) = αB for triangular A. Overwrites B with X.',
  syrk: 'Update one triangle of C. C ← α op(A) op(A)ᵀ + βC.',
  syr2k: 'Update one triangle of C. C ← α(op(A) op(B)ᵀ + op(B) op(A)ᵀ) + βC.',
  gesv: 'Solve AX = B by LU factorization with partial pivoting. Overwrites A with factors and B with X.',
  gesdd: 'Compute the singular value decomposition by divide and conquer.',
  getrf:
    'Factor A = PLU with partial pivoting. Stores L and U together in A, omitting the unit diagonal of L.',
  getri:
    'Invert a square matrix in place from the LU factors and pivots produced by GETRF.',
  potrf:
    'Compute a Cholesky factor of a symmetric positive definite matrix. A = LLᵀ or UᵀU.',
  potrs:
    'Solve AX = B using a Cholesky factor produced by POTRF. Overwrites B with X.',
  posv: 'Solve AX = B for symmetric positive definite A. Overwrites A with its Cholesky factor and B with X.',
  geqrf:
    'Factor A = QR. Returns R in the upper trapezoid of A and stores the reflectors for Q below it.',
  orgqr:
    'Form the first n columns of the orthogonal matrix Q from k reflectors produced by GEQRF.',
  syev: 'Compute the eigenvalues and optional orthonormal eigenvectors of a real symmetric matrix.',
  geev: 'Compute eigenvalues and optional left and right eigenvectors of a real square matrix.',
}

for (const [id, kind] of Object.entries({
  gb: 'general band',
  gt: 'general tridiagonal',
  pt: 'positive definite tridiagonal',
  pb: 'positive definite band',
  tb: 'triangular band',
  pp: 'packed positive definite',
  tp: 'packed triangular',
})) {
  description[id + 'con'] =
    'Estimate the reciprocal condition number of a ' + kind + ' matrix.'
}
for (const [id, kind] of Object.entries({
  ge: 'general',
  po: 'positive definite',
  tr: 'triangular',
  gt: 'tridiagonal',
})) {
  description[id + 'rfs'] =
    'Estimate forward and backward errors for a ' + kind + ' system.'
}
for (const [prefix, kind] of [
  ['s', 'symmetric'],
  ['h', 'Hermitian'],
]) {
  for (const suffix of ['evr', 'evx'])
    description[(prefix === 's' ? 'sy' : 'he') + suffix] =
      'Compute selected eigenpairs of a ' + kind + ' matrix.'
  for (const mode of ['', 'd']) {
    description[prefix + 'pev' + mode] =
      'Solve a packed ' + kind + ' eigenproblem.'
    description[prefix + 'bev' + mode] =
      'Solve a ' + kind + ' band eigenproblem.'
    description[prefix + 'bgv' + mode] =
      'Solve a generalized ' + kind + ' definite band eigenproblem.'
  }
  description[prefix + 'ptrd'] =
    'Reduce a packed ' + kind + ' matrix to tridiagonal form.'
}
for (const [form, apply, kind] of [
  ['org', 'orm', 'orthogonal'],
  ['ung', 'unm', 'unitary'],
]) {
  for (const suffix of ['qr', 'ql', 'rq', 'lq', 'tr', 'hr']) {
    const source =
      suffix === 'hr'
        ? 'Hessenberg reduction'
        : suffix === 'tr'
          ? 'tridiagonal reduction'
          : suffix.toUpperCase() + ' factorization'
    description[form + suffix] =
      'Form the ' + kind + ' matrix Q from a ' + source + '.'
    description[apply + suffix] =
      'Apply Q from a ' + source + ' to C from the left or right.'
  }
}

const common: Record<string, string> = {
  af: 'Factorized matrix A.',
  ferr: 'Forward error bounds, one per right-hand side.',
  berr: 'Backward error estimates, one per right-hand side.',
  dlf: 'Factored lower diagonal padded to n entries.',
  df: 'Factored diagonal.',
  duf: 'Factored upper diagonal padded to n entries.',
  piv: 'One-based permutation indices.',
  tol: 'Pivot tolerance. A negative value selects the default.',
  t: 'Triangular factor of the block reflector.',
  taua: 'Reflector coefficients for A.',
  taub: 'Reflector coefficients for B.',
  compq: 'I to initialize Q, V to update Q or N to skip.',
  compz: 'I to initialize Z, V to update Z or N to skip.',
  q: 'Matrix Q.',
  id: 'I for increasing order or D for decreasing order.',
  type: 'G for full, L for lower, U for upper or H for Hessenberg storage.',
  cfrom: 'Nonzero denominator of the scaling ratio.',
  cto: 'Numerator of the scaling ratio.',
  range:
    'A for all eigenvalues, I for an index interval or V for a value interval.',
  vu: 'Upper endpoint of the value interval.',
  il: 'First index, one-based. Supply valid indices even for the full range.',
  iu: 'Last index, one-based.',
  abstol: 'Absolute convergence tolerance.',
  isuppz: 'Support intervals of the eigenvectors, 2n integer entries.',
  ifail: 'Indices of eigenvectors that failed to converge.',
  ka: 'Number of stored off-diagonals of A.',
  kb: 'Number of stored off-diagonals of B.',
  bb: 'Band storage for B.',
  z: 'One complex number as a real and imaginary pair.',
  trans:
    'N for no transpose, T for transpose or C for conjugate transpose where supported.',
  norm: '1 for the one-norm, I for infinity, F for Frobenius or M for maximum magnitude where supported.',
  anorm: 'Norm of the original matrix before factorization.',
  rcond: 'Reciprocal condition estimate or relative rank threshold.',
  rank: 'One-element output for the numerical rank.',
  jpvt: 'Column pivot indices. Set all entries to zero for free columns.',
  tau: 'Elementary reflector coefficients.',
  tauq: 'Coefficients of the left reflectors.',
  taup: 'Coefficients of the right reflectors.',
  itype: '1 for Ax = λBx, 2 for ABx = λx or 3 for BAx = λx.',
  job: 'V for eigenvectors or N for eigenvalues only.',
  jobu: 'S for thin left vectors, A for all or N to skip.',
  jobvt: 'S for thin right vectors, A for all or N to skip.',
  jobvl: 'V for left eigenvectors or N to skip.',
  jobvr: 'V for right eigenvectors or N to skip.',
  w: 'Output eigenvalues.',
  vl: 'Left eigenvectors in columns when requested.',
  vr: 'Right eigenvectors in columns when requested.',
  alphar: 'Real parts of the generalized eigenvalue numerators.',
  alphai: 'Imaginary parts of the generalized eigenvalue numerators.',
  ilo: 'First active index, one-based.',
  ihi: 'Last active index, one-based.',
  scale: 'Scaling and permutation information.',
  kd: 'Number of stored off-diagonals.',
  ab: 'Band storage. Use kd + 1 rows, or 2kl + ku + 1 rows for GBSV.',
  dl: 'Subdiagonal padded to n entries.',
  du: 'Superdiagonal padded to n entries.',
  du2: 'Second superdiagonal padded to n entries.',
  d: 'Diagonal entries.',
  e: 'Off-diagonal entries padded to the diagonal length.',
  r: 'Row scale factors.',
  rowcnd: 'Ratio of the smallest to largest row scale factor.',
  colcnd: 'Ratio of the smallest to largest column scale factor.',
  scond: 'Ratio of the smallest to largest scale factor.',
  amax: 'Maximum absolute entry used for scaling.',
  s: 'Singular values in descending order.',
  u: 'Left singular vectors in columns when requested.',
  vt: 'Transposed or conjugate-transposed right singular vectors when requested.',
  superb: 'Superdiagonal workspace with min(m,n) entries.',
  layout: 'RowMajor (101) or ColMajor (102).',
  transA: 'Use 111 for A or 112 for Aᵀ.',
  transB: 'Use 111 for B or 112 for Bᵀ.',
  side: 'Place A on the left (141) or right (142).',
  uplo: 'Use the upper (121) or lower (122) triangle.',
  diag: 'Read the diagonal (131) or assume unit diagonal (132).',
  m: 'Number of rows of A.',
  n: 'Order of the square matrix.',
  k: 'Number of off-diagonals in the stored triangle.',
  kl: 'Number of subdiagonals.',
  ku: 'Number of superdiagonals.',
  alpha: 'Multiplier α for the new term.',
  beta: 'Multiplier β for the previous output. Use zero to replace it.',
  a: 'Matrix A.',
  b: 'Matrix B.',
  c: 'Matrix C, updated in place.',
  ap: 'Selected triangle packed in the selected storage order in n(n + 1)/2 elements.',
  x: 'Vector x.',
  y: 'Vector y.',
  incx: 'Positive stride between elements of x.',
  incy: 'Positive stride between elements of y.',
  nrhs: 'Number of right-hand sides, one per column of B.',
  ipiv: 'Output pivot indices, one-based. Supply min(rows, columns) Int32 entries.',
  output: 'Destination for the real and imaginary parts, in that order.',
}
const params: Record<string, Record<string, string>> = {
  rot: { c: 'Cosine of the rotation angle.', s: 'Sine of the rotation angle.' },
  rotg: {
    a: 'Scalar input overwritten with the radius.',
    b: 'Scalar input overwritten with the auxiliary value z.',
    c: 'One-element output for the cosine.',
    s: 'One-element output for the sine.',
  },
  rotmg: {
    d1: 'First scale factor, updated in place.',
    d2: 'Second scale factor, updated in place.',
    b1: 'First component, updated in place.',
    b2: 'Second component.',
    p: 'Five output entries for the flag and rotation coefficients.',
  },
  rotm: { p: 'Five entries from ROTMG in flag, h11, h21, h12, h22 order.' },
  sdsdot: {
    alpha: 'Scalar added to the dot product.',
    sb: 'Scalar added to the dot product.', // MKL header spelling
  },
  gemm: {
    m: 'Rows of op(A) and C.',
    n: 'Columns of op(B) and C.',
    k: 'Columns of op(A) and rows of op(B).',
    a: 'Left operand. op(A) has shape m × k.',
    b: 'Right operand. op(B) has shape k × n.',
    c: 'Destination matrix with m rows and n columns.',
  },
  gesv: { a: 'Square coefficient matrix overwritten with the LU factors.' },
  getri: {
    a: 'LU factors overwritten with the inverse.',
    ipiv: 'One-based pivot indices from GETRF.',
  },
  gesdd: {
    job: 'S for thin vectors, A for full vectors or N for singular values only.',
    a: 'Input matrix, destroyed during factorization.',
    s: 'Singular values in descending order, length r = min(m, n).',
    u: 'Left singular vectors in columns when requested.',
    vt: 'Transposed or conjugate-transposed right singular vectors when requested.',
  },
  potrf: { a: 'Selected triangle overwritten with the Cholesky factor.' },
  potrs: { a: 'Triangular Cholesky factor from POTRF.' },
  posv: {
    a: 'Coefficient matrix overwritten with its Cholesky factor in the selected triangle.',
  },
  geqrf: { tau: 'Output reflector coefficients, length min(m, n).' },
  orgqr: {
    a: 'Reflectors from GEQRF overwritten with the m × n matrix Q.',
    k: 'Number of reflectors, with k ≤ n ≤ m.',
    tau: 'First k reflector coefficients from GEQRF.',
  },
  syev: {
    a: 'Selected triangle on input. Columns contain eigenvectors when requested.',
    job: 'V for eigenvectors or N for eigenvalues only.',
    w: 'Output eigenvalues in ascending order, length n.',
  },
  geev: {
    a: 'Input matrix, overwritten during the computation.',
    jobvl: 'Pass V for left eigenvectors.',
    jobvr: 'Pass V for right eigenvectors.',
    wr: 'Real parts of the n eigenvalues.',
    wi: 'Imaginary parts. Conjugate pairs are adjacent, positive part first.',
    vl: 'Left eigenvectors in columns. A conjugate pair uses adjacent real and imaginary columns.',
    vr: 'Right eigenvectors in columns, encoded as for vl.',
  },
}
const results: Record<string, string> = {
  dot: 'The scalar dot product.',
  dsdot: 'The double-precision dot product.',
  sdsdot: 'The sum rounded to single precision.',
  asum: 'The sum of magnitudes.',
  nrm2: 'The Euclidean norm.',
  iamax: 'Zero-based logical index, before multiplying by incx.',
}
const failure: Record<string, string> = {
  gesv: 'A positive index identifies a zero pivot in U.',
  getrf: 'A positive index identifies a zero pivot in U.',
  getri: 'A positive index identifies a zero pivot in U.',
  potrf:
    'A positive index identifies the first leading minor that is not positive definite.',
  posv: 'A positive index identifies the first leading minor that is not positive definite.',
  gesdd: 'A positive value means the SVD failed to converge.',
  geev: 'A positive value means the QR iteration failed to converge.',
  syev: 'A positive value means the eigenvalue iteration failed to converge.',
}

Object.assign(description, {
  trevc: 'Compute eigenvectors of a matrix in Schur form.',
  tgevc: 'Compute eigenvectors of a matrix pair in generalized Schur form.',
  trsna:
    'Estimate reciprocal condition numbers for eigenvalues or eigenvectors of a Schur form.',
  tgsna: 'Estimate reciprocal condition numbers for a generalized Schur form.',
  trexc: 'Move a diagonal block in a Schur form.',
  tgexc: 'Move a diagonal block in a generalized Schur form.',
  trsen:
    'Reorder selected eigenvalues in a Schur form and optionally estimate conditioning.',
  tgsen:
    'Reorder selected generalized eigenvalues and optionally estimate conditioning.',
  getsqrhrt:
    'Compute a tall-skinny QR factorization and reconstruct Householder vectors.',
  stemr: 'Find selected eigenpairs of a symmetric tridiagonal matrix.',
  gesvdx:
    'Compute a selected range of singular values and optional singular vectors.',
  bdsvdx:
    'Compute selected singular values and optional singular vectors of a bidiagonal matrix.',
  pbstf:
    'Compute a split Cholesky factorization of a positive definite band matrix.',
  geqrfp: 'Compute QR with nonnegative diagonal entries of R.',
  gelq2: 'Compute an unblocked LQ factorization.',
  getsls:
    'Solve a full-rank least squares or minimum norm problem using QR or LQ.',
  geqrt: 'Compute a blocked QR factorization in compact WY form.',
  tpqrt:
    'Factor a triangular matrix stacked above a pentagonal matrix using blocked QR.',
  tpqrt2: 'Compute an unblocked triangular-pentagonal QR factorization.',
  gemqrt: 'Apply Q from a compact WY factorization to C.',
  lacp2: 'Copy a selected region of a real matrix into a complex matrix.',
  lacrm: 'Multiply a complex matrix by a real square matrix.',
  larcm: 'Multiply a real square matrix by a complex matrix.',
  lacgv: 'Conjugate a strided vector in place.',
  larfg: 'Generate an elementary reflector that zeros the tail of a vector.',
  larft: 'Build the triangular factor of a block reflector.',
  lartgp: 'Generate a plane rotation with a nonnegative resulting diagonal.',
  lartgs: 'Generate a plane rotation for a shifted bidiagonal QR step.',
  trsyl: 'Solve a scaled Sylvester equation, overwriting C with the solution.',
  tgsyl:
    'Solve a generalized Sylvester system and optionally estimate separation.',
  bdsqr: 'Compute the singular values of a bidiagonal matrix by QR iteration.',
  gghd3:
    'Reduce a matrix pair to generalized Hessenberg form using blocked transformations.',
  ggbal: 'Balance a matrix pair for the generalized eigenvalue problem.',
  stevx: 'Compute selected eigenpairs of a real symmetric tridiagonal matrix.',
  stegr:
    'Compute selected eigenpairs of a real symmetric tridiagonal matrix using relatively robust representations.',
  stebz: 'Find selected tridiagonal eigenvalues by bisection.',
  pteqr:
    'Compute eigenpairs of a positive definite tridiagonal matrix using its Cholesky factor.',
  geevx:
    'Compute eigenvalues and optional eigenvectors and condition estimates of a general matrix.',
  ggevx:
    'Compute generalized eigenvalues with optional eigenvectors and condition estimates.',
  hseqr:
    'Compute eigenvalues and optionally the Schur form of a Hessenberg matrix.',
  hgeqz: 'Run QZ iteration on a Hessenberg-triangular matrix pair.',
  syconv: 'Convert between symmetric indefinite factor storage formats.',
  lapmt: 'Permute matrix columns in place.',
  lapmr: 'Permute matrix rows in place.',
  larnv: 'Generate pseudorandom numbers and update the four-integer seed.',
  pftrf: 'Compute a Cholesky factorization in rectangular full packed storage.',
  pftri: 'Invert a matrix from its rectangular full packed Cholesky factor.',
  pftrs: 'Solve a system from a rectangular full packed Cholesky factor.',
  tftri: 'Invert a triangular matrix in rectangular full packed storage.',
  tfsm: 'Solve a triangular system with rectangular full packed coefficients.',
  sfrk: 'Update a symmetric matrix in rectangular full packed storage by a rank-k product.',
  hfrk: 'Update a Hermitian matrix in rectangular full packed storage by a rank-k product.',
  gbbrd: 'Reduce a general band matrix to bidiagonal form.',
  larfb: 'Apply a block reflector to a rectangular matrix.',
  tpmqrt: 'Apply the Q factor of a triangular-pentagonal QR factorization.',
  tprfb: 'Apply a triangular-pentagonal block reflector.',
  ggsvd3:
    'Compute the generalized singular value decomposition of a matrix pair.',
  ggsvp3:
    'Preprocess a matrix pair for the generalized singular value decomposition.',
  geqr: 'Compute QR and store the representation of Q in A and T.',
  gelq: 'Compute LQ and store the representation of Q in A and T.',
  bdsdc: 'Compute the SVD of a real bidiagonal matrix by divide and conquer.',
  disna: 'Estimate reciprocal condition numbers for singular vectors.',
  gebak: 'Back-transform eigenvectors after matrix balancing.',
  ggbak: 'Back-transform eigenvectors of a balanced matrix pair.',
})
for (const [id, kind] of Object.entries({
  ge: 'general',
  gb: 'general band',
  gt: 'general tridiagonal',
  pt: 'positive definite tridiagonal',
  po: 'positive definite',
  pb: 'positive definite band',
  pp: 'positive definite packed',
  tb: 'triangular band',
  tp: 'triangular packed',
  sy: 'symmetric indefinite',
  he: 'Hermitian indefinite',
  sp: 'packed symmetric indefinite',
  hp: 'packed Hermitian indefinite',
})) {
  description[id + 'rfs'] ??=
    'Estimate solution errors for a ' + kind + ' system.'
  description[id + 'svx'] =
    'Solve a ' + kind + ' system and estimate conditioning and solution errors.'
}
for (const [s, h, g, o, kind] of [
  ['sy', 's', 'op', 'or', 'symmetric'],
  ['he', 'h', 'up', 'un', 'Hermitian'],
]) {
  const packed = h + 'p'
  for (const [suffix, method] of [
    ['_aa', 'Aasen'],
    ['_rook', 'rook pivoting'],
    ['_rk', 'bounded Bunch-Kaufman'],
  ]) {
    description[s + 'trf' + suffix] =
      'Factor a ' +
      kind +
      ' indefinite matrix using the ' +
      method +
      ' algorithm.'
    description[s + 'sv' + suffix] =
      'Solve a ' +
      kind +
      ' indefinite system using the ' +
      method +
      ' algorithm.'
  }
  description[s + 'equb'] =
    'Compute diagonal scaling factors for a ' + kind + ' matrix.'
  description[s + 'swapr'] =
    'Interchange two rows and the corresponding columns of a ' +
    kind +
    ' matrix.'
  for (const id of [s, packed]) {
    for (const suffix of ['', '2', '_3', '_aa', '_rook']) {
      description[id + 'trs' + suffix] =
        'Solve a ' + kind + ' indefinite system from its pivoted factors.'
      description[id + 'tri' + suffix] =
        'Invert a ' + kind + ' indefinite matrix from its pivoted factors.'
      description[id + 'con' + suffix] =
        'Estimate the reciprocal condition number of a ' +
        kind +
        ' indefinite matrix.'
    }
  }
  description[s + 'gvx'] =
    'Compute selected generalized eigenpairs of a ' +
    kind +
    ' definite matrix pair.'
  for (const fmt of ['p', 'b']) {
    const storage = fmt === 'p' ? 'packed' : 'band'
    const id = h + fmt
    description[id + 'evx'] =
      'Compute selected eigenpairs of a ' + kind + ' ' + storage + ' matrix.'
    description[id + 'gst'] =
      'Reduce a generalized ' +
      kind +
      ' definite eigenproblem in ' +
      storage +
      ' storage to standard form.'
    for (const mode of ['', 'd', 'x'])
      description[id + 'gv' + mode] ??=
        'Compute generalized eigenpairs in ' + storage + ' storage.'
  }
  description[h + 'btrd'] =
    'Reduce a ' + kind + ' band matrix to tridiagonal form.'
  description[g + 'mtr'] =
    'Apply the transformation from packed tridiagonal reduction.'
  description[o + 'mrz'] = 'Apply the transformation from an RZ factorization.'
  description[o + 'mbr'] =
    'Apply the left or right transformation from bidiagonal reduction.'
  description[o + 'gbr'] =
    'Generate a matrix of transformations from bidiagonal reduction.'
  for (const id of [
    s + 'ev',
    s + 'evd',
    s + 'evr',
    s + 'evx',
    s + 'gv',
    h + 'bev',
    h + 'bevd',
    h + 'bevx',
  ])
    description[id + '_2stage'] =
      'Compute ' +
      (id.includes('gv') ? 'generalized ' : '') +
      'eigenvalues of a ' +
      kind +
      (id.includes('b') ? ' band' : '') +
      ' matrix using two-stage reduction. Only job N is supported.'
}
const formats: Record<string, string> = {
  tf: 'rectangular full packed',
  tp: 'packed',
  tr: 'full triangular',
}
for (const [from, label] of Object.entries(formats))
  for (const [to, output] of Object.entries(formats))
    description[from + 't' + to] =
      'Convert from ' + label + ' storage to ' + output + ' storage.'

export function routine(name: string, signature: string) {
  const lapack = name.startsWith('LAPACKE_')
  const id = name.slice(name.indexOf('_') + 1).replace(/_sub$/, '')
  const complex =
    /^[cz]/.test(id) || /^(sc|dz)(asum|nrm2)$|^i[cz]amax$|^[sd]cabs1$/.test(id)
  const op = /^(sc|dz)(asum|nrm2)$/.test(id)
    ? id.slice(2)
    : /^(csscal|zdscal)$/.test(id)
      ? 'scal'
      : /^i[sdcz]amax$/.test(id)
        ? 'iamax'
        : ['dsdot', 'sdsdot'].includes(id)
          ? id
          : id.slice(1)
  if (!description[op]) throw Error('Missing reference for ' + name)
  const group = lapack
    ? 'LAPACK'
    : signature.includes('layout:')
      ? signature.includes('ldb:') || signature.includes('ldc:')
        ? 'BLAS 3'
        : 'BLAS 2'
      : 'BLAS 1'
  const fields: Record<string, string> = {
    nzc: 'Number of columns available in Z. Supply n.',
    tryrac: 'Set to 1 to request high relative accuracy.',
    ns: 'Number of singular values found.',
    howmny:
      'Choose all vectors, selected vectors or a back-transformation when supported.',
    mm: 'Column capacity for vectors. Reserve at least n.',
    select: 'Selection mask with one 0 or 1 per eigenvalue.',
    wantq: 'Set to 1 to update Q.',
    wantz: 'Set to 1 to update Z.',
    ifst: 'Initial one-based block position.',
    ilst: 'Destination one-based block position.',
    pl: 'Reciprocal left projection norm.',
    pr: 'Reciprocal right projection norm.',
    mb1: 'Row block size, greater than n.',
    nb1: 'Column block size for QR.',
    nb2: 'Column block size for reconstruction.',
    wr: 'Real parts of eigenvalues.',
    wi: 'Imaginary parts of eigenvalues.',
    afb: 'Band factors of A.',
    afp: 'Packed factors of A.',
    ef: 'Off-diagonal entries of the factored matrix.',
    fact: 'N computes factors. E also allows equilibration where supported.',
    equed: 'Output ASCII code identifying the equilibration applied.',
    rpivot: 'Reciprocal pivot growth factor.',
    i1: 'First one-based index.',
    i2: 'Second one-based index.',
    nb: 'Block size.',
    l: 'Size of the trapezoidal part.',
    v: 'Matrix V.',
    direct: 'F for forward or B for backward reflector order.',
    storev: 'C stores reflectors in columns and R in rows.',
    f: 'Operand F.',
    g: 'Operand G.',
    cs: 'Cosine of the rotation.',
    sn: 'Sine of the rotation.',
    sigma: 'Shift.',
    trana: 'Operation on A.',
    tranb: 'Operation on B.',
    isgn: 'Sign of the second term, 1 or −1.',
    ijob: 'Select the solution and separation estimate to compute.',
    dif: 'Estimated separation.',
    ncvt: 'Column count of VT.',
    nru: 'Row count of U.',
    ncc: 'Column count of C.',
    lscale: 'Left balancing factors.',
    rscale: 'Right balancing factors.',
    order: 'E for eigenvalue order or B to group by block.',
    nsplit: 'Number of diagonal blocks.',
    iblock: 'Block of each eigenvalue.',
    isplit: 'Last index of each diagonal block.',
    bp: 'Second packed matrix.',
    vect: 'Select the transformation matrices to generate or apply.',
    balanc: 'N skips balancing, P permutes, S scales and B does both.',
    sense: 'Select reciprocal condition estimates.',
    abnrm: 'One-norm of balanced A.',
    bbnrm: 'One-norm of balanced B.',
    rconde: 'Reciprocal condition estimates for eigenvalues.',
    rcondv: 'Reciprocal condition estimates for eigenvectors.',
    h: 'Upper Hessenberg matrix.',
    way: 'C converts and R reverts the factor storage.',
    forwrd: '1 applies the forward permutation and 0 its inverse.',
    idist: 'Random distribution code.',
    iseed: 'Four integers in [0,4095]. The last must be odd.',
    transr: 'Orientation of rectangular full packed storage.',
    arf: 'Rectangular full packed matrix.',
    pt: 'Right transformation matrix.',
    jobv: 'Select whether to generate V.',
    jobq: 'Select whether to generate Q.',
    iwork: 'Integer workspace.',
    tola: 'Rank threshold for A.',
    tolb: 'Rank threshold for B.',
    tsize: 'Number of elements in T.',
    iq: 'Integer vector for compact singular vectors.',
    sep: 'Reciprocal condition estimates.',
    ...common,
  }
  if (group === 'BLAS 1') fields.n = 'Number of vector elements.'
  if (signature.includes('m:')) fields.n = 'Number of columns of A.'
  if (['symm', 'trmm', 'trsm'].includes(op))
    Object.assign(fields, {
      m: 'Number of rows of B.',
      n: 'Number of columns of B.',
      a: 'Square matrix of order m for left multiplication or n for right multiplication.',
    })
  if (['syrk', 'syr2k'].includes(op))
    Object.assign(fields, {
      transA: 'Use 111 for untransposed operands or 112 to transpose them.',
      k: 'Columns of op(A).',
      n: 'Order of C and rows of op(A).',
    })
  if (['gemv', 'gbmv'].includes(op))
    Object.assign(fields, {
      x: 'Input of length n, or m when transposed.',
      y: 'Output of length m, or n when transposed.',
    })
  if (['gbmv', 'sbmv', 'tbmv', 'tbsv'].includes(op))
    fields.a = 'Band storage with one compact block per storage row or column.'
  if (op === 'gemm')
    Object.assign(fields, {
      lda: 'Stride of A. Minimum k (row) or m (column) for NoTrans. Swap for Trans.',
      ldb: 'Stride of B. Minimum n (row) or k (column) for NoTrans. Swap for Trans.',
      ldc: 'Stride of C. Minimum n (row) or m (column).',
    })
  if (lapack)
    Object.assign(fields, {
      uplo: 'Use U for the upper triangle or L for the lower triangle.',
      b: 'Right-hand sides, n × nrhs. Replaced with the solution on success.',
    })
  if (complex)
    Object.assign(fields, {
      alpha: 'Complex multiplier α as a real and imaginary pair.',
      beta: 'Complex multiplier β for the previous output, as a real and imaginary pair.',
    })
  Object.assign(fields, params[op])
  if (lapack) {
    fields.p = 'Additional problem dimension.'
    if (op.endsWith('bgvd')) fields.n = 'Order of the matrices, at least 2.'
    if (
      op === 'getrs' ||
      op === 'gbtrs' ||
      op === 'gttrs' ||
      op === 'gerfs' ||
      op === 'gtrfs' ||
      op === 'gbcon' ||
      op === 'gtcon'
    )
      fields.ipiv =
        'One-based pivot indices from the corresponding factorization.'
    if (op === 'gbtrf' || op === 'gbtrs' || op === 'gbcon' || op === 'gbsv')
      fields.ab = 'Band storage with 2kl + ku + 1 rows.'
    if (op === 'gbequ' || op === 'gbequb' || op === 'langb')
      fields.ab = 'Compact band storage with kl + ku + 1 rows.'
    if (op.startsWith('sbg') || op.startsWith('hbg'))
      fields.ab = 'Band storage with ka + 1 rows.'
    if (op === 'ptcon') fields.n = 'Order of the tridiagonal matrix.'
    if (op === 'stevr' || op === 'stevd' || op === 'stev')
      fields.n = 'Order of the tridiagonal matrix.'
    if (op === 'lasrt') fields.d = 'Values to sort in place.'
    if (op === 'ptcon' || op === 'gtcon')
      fields.anorm = 'One-norm of the original matrix.'
    if (op === 'laset') {
      fields.alpha = 'Off-diagonal value.'
      fields.beta = 'Diagonal value.'
    }
    if (/^(trsna|tgsna|trsen)$/.test(op))
      fields.job = 'Select condition estimates using the supported flags.'
    if (/^(gesvdx|bdsvdx)$/.test(op))
      fields.superb =
        'Integer workspace output. Reserve 12 entries per singular value of the full problem.'
    if (op === 'ggglm' || op === 'gglse') {
      fields.d = 'Right-hand side vector.'
      fields.b = 'Matrix B.'
      fields.c = 'Target vector.'
    }
    if (op.endsWith('rfs'))
      fields.x = 'Solution estimates, one column per right-hand side.'
    if (op.startsWith('gg')) fields.b = 'Second matrix B.'
    fields.diag = 'U for a unit diagonal or N for a stored diagonal.'
    fields.side = 'L to apply from the left or R from the right.'
    if (/^(trevc|tgevc)$/.test(op))
      fields.side = 'L for left eigenvectors, R for right or B for both.'
    fields.k = 'Number of reflectors.'
    if (op.startsWith('gels'))
      fields.b = 'Right-hand sides and solution, with max(m,n) rows.'

    if (/^(sy|he|sp|hp)(trs|tri|con|rfs)/.test(op))
      fields.ipiv =
        'Signed pivot indices from the matching factorization. Negative pairs denote two-by-two blocks.'
    if (/^lapm[rt]$/.test(op))
      fields.k = 'One-based permutation of the selected rows or columns.'
    if (op === 'hseqr' || op === 'hgeqz')
      fields.job = 'E for eigenvalues or S for Schur form.'
    if (op === 'disna')
      fields.job =
        'L for left singular vectors or R for right singular vectors.'
    if (op === 'ggbal' || op === 'gebal' || op.endsWith('bak'))
      fields.job = 'N for none, P to permute, S to scale or B for both.'
    if (op === 'lacpy' || op === 'laset')
      fields.uplo = 'U for upper, L for lower or A for all entries.'
    if (op === 'lacpy' || /^(syg|heg|ggev)/.test(op))
      fields.b = 'Second matrix B.'
    if (signature.includes('z:'))
      fields.z =
        'Eigenvector or transformation matrix Z. Reserve n × n entries.'
    if (signature.includes('range:')) {
      fields.vl = 'Lower endpoint of the value interval.'
      fields.m = 'One-element output for the number of eigenvalues found.'
    }
    if (/^(ggev3?|ggevx|tgsen|hgeqz)$/.test(op)) {
      fields.alpha = 'Generalized eigenvalue numerators.'
      fields.beta = 'Generalized eigenvalue denominators.'
    }
    if (op === 'geev' || op === 'geevx') {
      fields.vl = 'Left eigenvectors in columns.'
      fields.vr = 'Right eigenvectors in columns.'
    }
    if (/^p[obp]equ/.test(op)) fields.s = 'Diagonal scaling factors.'
    if (/^(ge|gb)equ/.test(op)) fields.c = 'Column scaling factors.'
  }
  const args = signature.split(', ').map((pair) => {
    const [arg, type] = pair.split(': ')
    let text = fields[arg]
    if (
      complex &&
      !lapack &&
      type === 'number' &&
      ['alpha', 'beta'].includes(arg)
    )
      text = 'Real scalar multiplier.'
    if (type.includes('113'))
      text =
        '111 for no transpose, 113 for conjugate transpose.' +
        (type.includes('112') ? ' 112 for transpose.' : '')
    if (arg.startsWith('ld') && !text)
      text =
        'Row or column stride of ' +
        arg.slice(2).toUpperCase() +
        ' in ' +
        (complex ? 'complex ' : '') +
        'elements.'
    if (complex && arg.startsWith('ld') && op === 'gemm')
      text += ' Count complex pairs as one element.'
    if (!text) throw Error('Undocumented argument ' + name + '.' + arg)
    return { arg, type, text }
  })
  const summary =
    (complex && ['potrf', 'potri', 'posv', 'potrs'].includes(op)
      ? description[op].replace('symmetric', 'Hermitian').replaceAll('ᵀ', 'ᴴ')
      : description[op]) +
    (complex
      ? ' Store complex values as interleaved real and imaginary pairs.'
      : '')
  const returns =
    op === 'cabs1'
      ? 'The sum of the two absolute values.'
      : lapack && op.startsWith('lan')
        ? 'The selected norm.'
        : lapack
          ? (
              'Zero on success. A negative status indicates an argument or interface error. ' +
              (failure[op] ?? '')
            ).trim()
          : results[op]
  const url = links[id]
    ? 'https://netlib.org/lapack/explore-html/' + links[id]
    : 'https://github.com/OpenMathLib/OpenBLAS/blob/4309a0b4440b84ffaa347f812c4eb998d85609a7/lapack-netlib/' +
      (lapack ? 'SRC/' : 'BLAS/SRC/') +
      id +
      '.f'
  return { name, group, args, summary, returns, url }
}

export function documentBindings(types: string) {
  return types
    .replace(
      /\/\*\*[\s\S]*?\*\/\r?\n(?=export declare function (?:cblas_|LAPACKE_))/g,
      '',
    )
    .replace(
      /^export declare function ((?:cblas_|LAPACKE_)\w+)\(([^)]*)\).*$/gm,
      (line, name, args) => {
        const r = routine(name, args)
        const doc = [
          r.summary,
          ...r.args.map((p) => '@param ' + p.arg + ' - ' + p.text),
        ]
        if (r.returns) doc.push('@returns ' + r.returns)
        doc.push('@see [Netlib reference](' + r.url + ')')
        return '/**\n' + doc.map((s) => ' * ' + s).join('\n') + '\n */\n' + line
      },
    )
}
