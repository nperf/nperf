import { bindings } from './bindings.js'
const requested = process.env.NPERF_MATH
export async function select() {
  const choices =
    process.platform === 'darwin'
      ? ['accelerate']
      : process.platform === 'linux' && process.arch === 'x64'
        ? ['mkl', 'aocl']
        : []
  for (const name of requested ? [requested] : choices) {
    if (name === 'javascript') return { backend: name }
    if (name === 'highway-wasm') break
    if (!Object.hasOwn(bindings, name))
      throw Error('Unknown NPERF_MATH backend ' + name)
    try {
      const provider = await import('@nperf/' + name)
      const native = bindings[name](provider)
      if (native.exp64) return { backend: name, native }
      if (requested) throw Error('Update @nperf/' + name + ' for vector math')
    } catch (e) {
      if (
        requested ||
        !['ERR_MODULE_NOT_FOUND', 'ERR_DLOPEN_FAILED'].includes(e.code)
      )
        throw e
    }
  }
  const { kernel, supported } = await import('@nperf/highway-wasm')
  return supported
    ? { backend: 'highway-wasm', kernel }
    : { backend: 'javascript' }
}
