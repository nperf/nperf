import { execFileSync } from 'node:child_process'
import { copyFileSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { gzipSync } from 'node:zlib'

// Embed the binary so that bundlers need no asset configuration. Compression
// keeps the installed package small.
function embed(path) {
  const wasm = path + '.wasm'
  const name = wasm.slice(wasm.lastIndexOf('/') + 1)
  // Bundlers would try to resolve this unused default location.
  const location = `new URL("${name}",import.meta.url).href`
  const parts = readFileSync(path + '.mjs', 'utf8').split(location)
  if (parts.length !== 2) throw Error('Check the Emscripten glue in ' + path)
  const binary = gzipSync(readFileSync(wasm), { level: 9 }).toString('base64')
  writeFileSync(
    path + '.mjs',
    parts.join('""') + `\nexport const binary = "${binary}"\n`,
  )
  rmSync(wasm)
}

// Bindgen supplies the same C wrappers for every variant.
for (const [threads, relaxed] of [
  [1, 0],
  [1, 1],
  [4, 0],
  [4, 1],
]) {
  execFileSync(
    'docker',
    [
      'build',
      '-f',
      'Dockerfile.variant',
      '--build-context',
      'bindings=build',
      '--build-arg',
      'T=' + threads,
      '--build-arg',
      'RELAX=' + relaxed,
      '--output',
      'type=local,dest=build',
      '.',
    ],
    { stdio: 'inherit' },
  )
  for (const dir of ['build', 'build/lapack'])
    embed(`${dir}/variant-${threads}-${relaxed}`)
}
for (const dir of ['build', 'build/lapack'])
  copyFileSync('select.mjs', dir + '/module.mjs')
