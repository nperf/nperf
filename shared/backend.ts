export type Capability = 'blas' | 'lapack' | 'fft'

// In automatic mode prefer the native macOS framework, then the portable libraries.
export const providers = {
  accelerate: ['blas', 'lapack', 'fft'],
  openblas: ['blas', 'lapack'],
  fftw: ['fft'],
  mkl: ['blas', 'lapack', 'fft'],
  blis: ['blas'],
  cuda: ['blas', 'lapack', 'fft'],
  netlib: ['blas', 'lapack'],
  aocl: ['blas', 'lapack'],
  armpl: ['blas', 'lapack'],
  'openblas-wasm': ['blas', 'lapack'],
  'pocketfft-wasm': ['fft'],
} satisfies Record<string, Capability[]>
export type Backend = keyof typeof providers

export function candidates(kind: Capability): Backend[] {
  return (Object.keys(providers) as Backend[]).filter((name) =>
    (providers[name] as Capability[]).includes(kind),
  )
}

export function backend(
  kind: Capability,
  resolve: (id: string) => string,
): Backend {
  const name =
    process.env['NPERF_' + kind.toUpperCase()] ?? process.env.NPERF_BACKEND
  const options = candidates(kind)
  if (name !== undefined && !options.some((p) => p === name))
    throw Error('Unknown backend for ' + kind + ': ' + name)
  if (name === 'accelerate' && process.platform !== 'darwin')
    throw Error('Accelerate requires macOS')
  const available = options.filter(
    (p) =>
      (name === undefined ? p !== 'cuda' : name === p) &&
      (p !== 'accelerate' || process.platform === 'darwin'),
  )
  for (const p of available) {
    try {
      resolve('@nperf/' + p)
      return p
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== 'ERR_MODULE_NOT_FOUND')
        throw error
    }
  }
  throw Error(
    'Install ' +
      available.map((p) => '@nperf/' + p).join(' or ') +
      ' for ' +
      kind,
  )
}

// Resolve the public exports once, retaining direct function identities.
// A partial provider must never silently dispatch an unsupported call to another provider.
export function surface(name: Backend, kind: Capability, api: object) {
  if (name !== 'cuda') return api
  return new Proxy(api, {
    get(target, key) {
      return (
        Reflect.get(target, key) ??
        (() => {
          throw Error(name + ' does not implement ' + kind + '.' + String(key))
        })
      )
    },
  })
}
