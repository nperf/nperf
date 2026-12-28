import type { Backend } from '../shared/backend.ts'

// One platform-independent wrapper per provider. Keep this in sync with CI.
const linux = ['linux-arm64', 'linux-x64']
const portable = ['darwin-arm64', ...linux]
export const targets: Record<Backend, string[]> = {
  accelerate: ['darwin-arm64'],
  blis: portable,
  openblas: portable,
  netlib: portable,
  fftw: portable,
  mkl: ['linux-x64'],
  cuda: ['linux-x64'],
  aocl: ['linux-x64'],
  armpl: ['linux-arm64'],
  'openblas-wasm': [],
  'pocketfft-wasm': [],
}

export function binaries(name: string) {
  const platforms = targets[name.split('/')[1] as Backend]
  return platforms.map((platform) => name + '-' + platform)
}
