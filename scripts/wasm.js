import { execFileSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const dist = (name) => dirname(fileURLToPath(import.meta.resolve(name)))
const generator = process.env.BINDGEN_DIST || dist('@nperf/bindgen')
if (!existsSync(generator + '/wasm.js'))
  throw Error(
    'Install a Wasm-capable @nperf/bindgen or set BINDGEN_DIST to its compiled dist directory',
  )

const args = ['build', '--build-context', 'generator=' + generator]
for (const kind of process.argv.slice(2)) {
  const plugin = dist('@nperf/' + kind + '/bindgen')
  args.push('--build-context', kind + 'plugin=' + plugin)
  if (kind === 'fft') args.push('--build-context', 'fftapi=' + dirname(plugin))
}
execFileSync('docker', [...args, '--output', 'type=local,dest=build', '.'], {
  stdio: 'inherit',
})
