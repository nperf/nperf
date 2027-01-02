import { restrictions } from './coverage-rules.mjs'

// Shared by Node and the browser variant runner. Run the existing tests in
// registration order, preserving their seeded input sequence. Smoke checks
// exercise ABI/validation but are deliberately excluded from verified evidence.
export async function collectCoverage({ api, abi, symbols, suite, provider, osVersion, unavailable = {} }) {
  const cases = [], evidence = []
  let calls, attempted, lastAttempted
  const tracked = Object.fromEntries(Object.entries(api).map(([name, fn]) => [
    name,
    typeof fn !== 'function' ? fn : (...args) => {
      // Expected TypeErrors from input-validation tests are not evidence.
      if (attempted) { attempted.add(name); lastAttempted = name }
      const result = fn(...args)
      calls?.add(name)
      return result
    },
  ]))
  const register = (numerical) => (name, fn) => cases.push({ name, fn, numerical })
  suite(tracked, abi, register(true), register(false), unavailable)
  const passed = new Set(), failed = new Set(), smokeFailed = new Set()
  for (const { name, fn, numerical } of cases) {
    calls = new Set()
    attempted = new Set()
    lastAttempted = undefined
    let failure
    try {
      await fn()
    } catch (e) {
      failure = String(e?.stack ?? e)
    }
    const symbols = [...(failure ? attempted : calls)].sort()
    if (numerical)
      for (const symbol of symbols) (failure ? failed : passed).add(symbol)
    else if (failure && lastAttempted)
      smokeFailed.add(lastAttempted)
    const guarded = symbols.filter((symbol) => Object.hasOwn(unavailable, symbol))
    evidence.push({
      name, numerical, passed: !failure,
      ...(numerical ? { symbols } : failure && lastAttempted ? { symbols: [lastAttempted] } : guarded.length ? { symbols: guarded } : {}),
      ...(failure ? { error: failure } : {}),
    })
  }
  calls = attempted = undefined
  const states = { verified: [], available: [], restricted: [], missing: [] }
  const limitations = {}
  for (const symbol of [...symbols].sort()) {
    if (typeof api[symbol] !== 'function') { states.missing.push(symbol); continue }
    const reasons = restrictions(symbol, provider, osVersion)
    if (failed.has(symbol))
      reasons.push('Participated in a failed numerical test; see test evidence for attribution')
    if (smokeFailed.has(symbol))
      reasons.push('Last routine attempted before a failed smoke test; attribution is not isolated')
    if (reasons.length) {
      limitations[symbol] = reasons
      states.restricted.push(symbol)
    } else states[passed.has(symbol) ? 'verified' : 'available'].push(symbol)
  }
  return { states, limitations, evidence }
}
