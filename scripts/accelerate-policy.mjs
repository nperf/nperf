// Minimum observed-good runtime for the routines that silently returned
// incorrect results on macOS 26.7.3 (nperf issue #1). Older versions stay
// disabled until independently verified. zlassq has a separate real adapter.
export const accelerateMinimumOS = '27.3'
export const unavailableStatus = -1010
export const guardedAccelerate = new Set([
  'LAPACKE_zgejsv',
  'LAPACKE_zgesvj',
  'LAPACKE_zhetri2x',
  'LAPACKE_zhetrf_aa_2stage',
  'LAPACKE_zhetrs_aa_2stage',
  'LAPACKE_zhesv_aa_2stage',
])

export function accelerateUnavailable(provider, version) {
  if (provider !== 'accelerate') return {}
  const [major, minor = 0] = String(version).split('.').map(Number)
  const [minMajor, minMinor] = accelerateMinimumOS.split('.').map(Number)
  if (Number.isFinite(major) && Number.isFinite(minor) &&
      (major > minMajor || (major === minMajor && minor >= minMinor))) return {}
  return Object.fromEntries([...guardedAccelerate].map((name) => [name, unavailableStatus]))
}
export const accelerateRestriction = 'Requires macOS ' + accelerateMinimumOS +
  ' or later; earlier versions return ' + unavailableStatus + ' before modifying buffers (nperf issue #1)'
