import { existsSync, realpathSync } from 'node:fs'
import { homedir } from 'node:os'
import { providers, type Backend } from './backend.ts'

function prefix(env: string, header: string, ...paths: string[]) {
  return (
    process.env[env] || paths.find((p) => existsSync(p + '/include/' + header))
  )
}

const brew = process.arch === 'arm64' ? '/opt/homebrew/opt/' : '/usr/local/opt/'
export const netlib = prefix(
  'NETLIB_PREFIX',
  'lapacke.h',
  homedir() + '/.local/opt/nperf-netlib',
  '/usr/local',
  '/usr',
)
export const blis = prefix(
  'BLIS_PREFIX',
  'blis.h',
  brew + 'blis',
  '/usr/local',
  '/usr',
)
export const mkl = prefix(
  'MKLROOT',
  'mkl.h',
  '/opt/intel/oneapi/mkl/latest',
  '/usr/local',
)

export function enabled(name: Backend) {
  switch (name) {
    case 'aocl':
      return (
        process.platform === 'linux' &&
        process.arch === 'x64' &&
        !!process.env.AOCL_ROOT
      )
    case 'armpl':
      return (
        process.platform === 'linux' &&
        process.arch === 'arm64' &&
        !!process.env.ARMPL_DIR
      )
    case 'openblas-wasm':
    case 'pocketfft-wasm':
      return false
    case 'cuda':
      // Compilation and testing require different hardware. Opt in explicitly.
      return false
    case 'accelerate':
      return process.platform === 'darwin'
    case 'mkl':
      return process.platform === 'linux' && process.arch === 'x64' && !!mkl
    case 'blis':
      return !!blis || existsSync('/usr/include/' + triplet + '/blis.h')
    case 'netlib': {
      if (!netlib || netlib !== '/usr') return !!netlib
      // A distribution LAPACKE header may be backed by OpenBLAS or BLIS.
      return ['blas', 'lapack'].every((lib) => {
        const path = '/usr/lib/' + triplet + '/lib' + lib + '.so.3'
        return (
          existsSync(path) && !/openblas|blis|mkl/i.test(realpathSync(path))
        )
      })
    }
    default:
      return true
  }
}
export const triplet =
  (process.arch === 'arm64' ? 'aarch64' : 'x86_64') + '-linux-gnu'

export function selected(): Backend[] {
  const names = Object.keys(providers) as Backend[]
  const filter = process.env.NPERF_PROVIDERS?.split(',')
  if (!filter) return names.filter(enabled)
  for (const name of filter)
    if (!names.some((n) => n === name)) throw Error('Unknown provider: ' + name)
  return names.filter((name) => filter.includes(name))
}
