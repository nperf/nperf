import { accelerateUnavailable, accelerateRestriction, guardedAccelerate } from './accelerate-policy.mjs'

// Known restrictions beyond ordinary argument/shape validation. Keep aligned
// with packages/lapack/README.md and the adapter/plugin checks. Missing exports
// always take precedence. These are restrictions of the public nperf bindings.
export function restrictions(symbol, provider, osVersion = '') {
  if (!symbol.startsWith('LAPACKE_')) return []
  const name = symbol.slice(8), op = name.slice(1)
  const reasons = []
  if (provider === 'cuda' && op === 'geev')
    reasons.push('Eigenvalues and right eigenvectors only')
  if (provider === 'cuda' && /^(sy|he|sp|hp)(evr|evx|gvx)/.test(op))
    reasons.push('cuSOLVER chooses the eigenvalue tolerance')
  if (/^(gesvdq|(or|un)gtsqr_row|.*_aa_2stage|.*rfsx|tpmqrt|tprfb|trsen|tgsen)$/.test(op))
    reasons.push('Column-major storage only')
  if (/^(ormrz|unmrz)$/.test(op)) reasons.push('Left application only')
  if (op === 'tprfb') reasons.push('A must be square')
  if (op === 'tgsen') reasons.push('Jobs 1–5 only')
  if ((op === 'trsen' && /^[sd]/.test(name)) || op === 'tgsna')
    reasons.push('Jobs B and V only')
  if (/ev.*_2stage$/.test(op)) reasons.push('Eigenvalues only')
  if (op === 'gemlq') reasons.push('Row-major right application requires m = n')
  if (op === 'hsein') reasons.push('Row-major starting vectors are unsupported')
  if (op === 'tfsm') reasons.push('Row-major left application requires m = n; see LAPACK buffer requirements')
  if (/^(gejsv|gesvj|gesvdq)$/.test(op))
    reasons.push('Requires m ≥ n and finite, bounded matrix entries')
  if (op === 'gejsv') reasons.push('Jobt N only')
  if (name === 'zuncsd2by1') reasons.push('Restricted block dimensions (see LAPACK README)')
  if (name === 'sbgvd' || name === 'chbgvd')
    reasons.push('Requires n ≥ 2')
  if (op === 'latms') reasons.push('Narrow general band matrices are unsupported')
  if (/^(lagsy|laghe)$/.test(op)) reasons.push('Requires k ≥ 1 for n > 1')
  if (op === 'ggsvp') reasons.push('Row-major jobv V requires p ≤ m')
  if (/svxx$/.test(op)) reasons.push('Fact N and E only')
  if (/^(gbsvxx|gbrfsx)$/.test(op))
    reasons.push('Transposed asymmetric band systems have extra buffer restrictions')
  if (provider === 'accelerate' && op === 'trsyl3')
    reasons.push('Requires macOS 15 or later')
  if (Object.hasOwn(accelerateUnavailable(provider, osVersion), symbol))
    reasons.push(accelerateRestriction)
  return reasons
}

// The API reference advertises the runtime restriction even when the only
// measured snapshot is from a newer OS.
export function reportedRestriction(symbol, provider) {
  return provider === 'accelerate' && guardedAccelerate.has(symbol)
    ? accelerateRestriction : undefined
}
