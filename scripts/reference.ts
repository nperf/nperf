import { readFileSync } from 'node:fs'

// Per-routine links from Netlib's Doxygen function index. Building docs is offline.
const links: Record<string, string> = JSON.parse(
  readFileSync(new URL('./netlib.json', import.meta.url), 'utf8'),
)

// Descriptions follow the typed-array API accepted by nperf.
const description: Record<string, string> = {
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
  gesdd:
    'Compute the thin singular value decomposition A = U diag(s) Vᵀ by divide and conquer.',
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
  syev: 'Compute the eigenvalues and orthonormal eigenvectors of a real symmetric matrix.',
  geev: 'Compute eigenvalues and left and right eigenvectors of a real square matrix.',
}

const common: Record<string, string> = {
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
    job: 'Pass S to compute the thin decomposition.',
    a: 'Input matrix, destroyed during factorization.',
    s: 'Singular values in descending order, length r = min(m, n).',
    u: 'Left singular vectors as columns of an m × r matrix.',
    vt: 'Right singular vectors as rows of an r × n matrix.',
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
    a: 'Selected triangle on input. Columns contain the eigenvectors on success.',
    job: 'Pass V to compute eigenvectors.',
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

export function routine(name: string, signature: string) {
  const lapack = name.startsWith('LAPACKE_')
  const id = name.split('_')[1]
  const complex = /^[cz]/.test(id)
  const op = /^i[sd]amax$/.test(id)
    ? 'iamax'
    : ['dsdot', 'sdsdot'].includes(id)
      ? id
      : id.slice(1)
  if (!description[op] || !links[id])
    throw Error('Missing reference for ' + name)
  const group = lapack
    ? 'LAPACK'
    : signature.includes('layout:')
      ? signature.includes('ldb:') || signature.includes('ldc:')
        ? 'BLAS 3'
        : 'BLAS 2'
      : 'BLAS 1'
  const fields = { ...common }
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
  const args = signature.split(', ').map((pair) => {
    const [arg, type] = pair.split(': ')
    let text = fields[arg]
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
    description[op] +
    (complex
      ? ' Store complex values as interleaved real and imaginary pairs.'
      : '')
  const returns = lapack
    ? (
        'Zero on success. A negative status indicates an argument or interface error. ' +
        (failure[op] ?? '')
      ).trim()
    : results[op]
  const url = 'https://netlib.org/lapack/explore-html/' + links[id]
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
