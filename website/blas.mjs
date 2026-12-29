// Returns the single-threaded OpenBLAS Wasm build as one inline module script.
// It exposes cblas_sgemm for sphere.js and cblas_dgemm for app.js.
import { existsSync, readFileSync } from 'node:fs'

const build = 'packages/openblas-wasm/build/'
const read = (name) => readFileSync(build + name, 'utf8')
function swap(text, from, to) {
  if (text.split(from).length !== 2) throw Error('Expected one match: ' + from)
  return text.replace(from, () => to)
}

export function inlineBlas() {
  // Without a build, as in CI, keep the copy that the page already embeds.
  if (!existsSync(build + 'variant-1-0.mjs')) {
    const page = readFileSync('docs/index.html', 'utf8')
    const embedded = page.split('<script type="module">')[1]?.split('</script>')[0]
    if (!embedded?.includes('cblas_dgemm'))
      throw Error('Build packages/openblas-wasm to embed it in the website.')
    return embedded
  }
  const factory = swap(
    swap(read('variant-1-0.mjs'), 'export default Module;', ''),
    'export const binary',
    'const binary',
  )
  const runtime = swap(read('runtime.js'), 'export function bind', 'function $bind')
  const lines = read('index.js').split('\n')
  const bindings = ['cblas_sgemm', 'cblas_dgemm'].map((name) => {
    const line = lines.find((l) => l.startsWith('export const ' + name + '='))
    if (!line) throw Error('Missing binding: ' + name)
    return line.replace('export ', '')
  })
  return (
    `/*\n${read('OpenBLAS-LICENSE').replaceAll('*/', '* /')}*/
const $wasm = await (async () => {
${factory}
const bytes = Uint8Array.from(atob(binary), (c) => c.charCodeAt(0))
const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))
return Module({ wasmBinary: await new Response(stream).arrayBuffer() })
})()
${runtime}
${bindings.join('\n')}
dispatchEvent(new CustomEvent('nperf', { detail: { cblas_sgemm, cblas_dgemm } }))`
      // The HTML parser rewrites these sequences inside a script element.
      .replaceAll('\0', '\\x00')
      .replaceAll('\r', '\\r')
      .replaceAll('</script', '<\\/script')
      .replaceAll('<!--', '<\\!--')
  )
}
