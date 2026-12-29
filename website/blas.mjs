// Returns the single-threaded OpenBLAS Wasm build as one inline module script.
// It exposes only cblas_sgemm, which sphere.js uses.
import { existsSync, readFileSync } from 'node:fs'

const build = 'packages/openblas-wasm/build/'
const read = (name) => readFileSync(build + name, 'utf8')
function swap(text, from, to) {
  if (text.split(from).length !== 2) throw Error('Expected one match: ' + from)
  return text.replace(from, () => to)
}

export function inlineBlas() {
  if (!existsSync(build + 'variant-1-0.mjs'))
    throw Error(
      'The website embeds OpenBLAS Wasm. Build packages/openblas-wasm first.',
    )
  const factory = swap(read('variant-1-0.mjs'), 'export default Module;', '')
  const runtime = swap(read('runtime.js'), 'export function bind', 'function $bind')
  const binding = read('index.js')
    .split('\n')
    .find((line) => line.startsWith('export const cblas_sgemm='))
  if (!binding) throw Error('Missing cblas_sgemm binding')
  return (
    `/*\n${read('OpenBLAS-LICENSE').replaceAll('*/', '* /')}*/
const $wasm = await (async () => {
${factory}
return Module()
})()
${runtime}
${binding.replace('export ', '')}
dispatchEvent(new CustomEvent('nperf', { detail: { cblas_sgemm } }))`
      // The HTML parser rewrites these sequences inside a script element.
      .replaceAll('\0', '\\x00')
      .replaceAll('\r', '\\r')
      .replaceAll('</script', '<\\/script')
      .replaceAll('<!--', '<\\!--')
  )
}
