function ok(x, msg) {
  if (!x) throw Error(msg || 'assertion failed')
}
function equal(a, b, m) {
  ok(Object.is(a, b), m || a + ' != ' + b)
}
function deepEqual(a, b) {
  if (Object.is(a, b)) return
  ok(typeof a === 'object' && a && b && a.constructor === b.constructor)
  equal(Object.keys(a).length, Object.keys(b).length)
  for (const k of Object.keys(a)) deepEqual(a[k], b[k])
}
function notDeepEqual(a, b) {
  throws(() => deepEqual(a, b))
}
function throws(fn, type) {
  try {
    fn()
  } catch (e) {
    if (
      !type ||
      (type instanceof RegExp
        ? type.test(e.message)
        : type.prototype
          ? e instanceof type
          : type(e) === true)
    )
      return
    throw e
  }
  throw Error('expected exception')
}
export default { ok, equal, deepEqual, notDeepEqual, throws }
