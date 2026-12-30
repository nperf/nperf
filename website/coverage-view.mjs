// Also inlined in the static API reference; no Node or browser dependencies.
const indexed = new WeakMap()
function lookup(record) {
  if (!indexed.has(record))
    indexed.set(record, new Map(Object.entries(record.states).flatMap(
      ([state, names]) => names.map((name) => [name, state]),
    )))
  return indexed.get(record)
}
function combine(states) {
  if (states.every((s) => s === 'missing')) return 'missing'
  if (states.includes('restricted') || states.includes('missing')) return 'restricted'
  if (states.includes('unknown')) return 'unknown'
  if (states.every((s) => s === 'verified')) return 'verified'
  return 'available'
}
export function providerStatus(data, pkg, ids, provider) {
  const environments = (data.coverage[provider] ?? []).flatMap((report) => {
    const record = report.interfaces[pkg]
    if (!record) return []
    const states = ids.map((name) => lookup(record).get(name) ?? 'unknown')
    const reasons = ids.flatMap((name) => record.limitations[name] ?? [])
    if (states.includes('missing') && !states.every((s) => s === 'missing'))
      reasons.push('Missing variants: ' + ids.filter((_, i) => states[i] === 'missing').join(', '))
    const { environment: e } = report
    return [{
      label: [e.platform === 'darwin' ? 'macOS' : e.platform, e.osVersion, e.arch, e.runtime, e.variant, e.source, e.revision && e.revision.slice(0, 7) + (e.dirty ? ' + local changes' : '')]
        .filter(Boolean).join(' · '),
      state: combine(states),
      reasons: [...new Set(reasons)],
    }]
  })
  const reported = ids.flatMap((name) => data.reported[provider]?.[name] ?? [])
  if (environments.length) {
    const state = combine(environments.map((e) => e.state))
    return {
      state: reported.length && state !== 'missing' ? 'restricted' : state,
      environments, reported: [...new Set(reported)],
    }
  }

  // Historical inventories are useful for unmeasured providers, but should
  // never masquerade as conformance data or prove support on a new version.
  if (pkg === 'lapack') {
    const ops = ids.map((name) => name.replace(/^LAPACKE_[sdcz]/, ''))
    if (ops.every((op) => data.lacks[provider]?.includes(op)))
      return { state: 'unknown', environments, reported: ['Historical inventory marked these routines missing; no measured report'] }
  }
  return { state: reported.length ? 'restricted' : 'unknown', environments, reported }
}
