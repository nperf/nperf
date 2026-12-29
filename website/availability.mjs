// LAPACK routines that a backend lacks, without the precision prefix. This is
// the table in packages/lapack/README.md.
import { existsSync, readFileSync } from 'node:fs'

const words = (text) => text.split(' ')
const extended = words(
  'gerfsx gbrfsx porfsx syrfsx herfsx gesvxx gbsvxx posvxx sysvxx hesvxx',
)
const recent = words('gecxx gesvdmr3 bdsvdmr3 stebr steds')
const generators = words('lagge lagsy laghe latms')
const old = words('geqpf ggsvd ggsvp')
export const lacks = {
  openblas: [...extended, ...recent],
  'openblas-wasm': extended,
  accelerate: [...extended, ...recent, ...generators],
  mkl: recent,
  netlib: [...extended, ...recent],
}
// These depend on the installed library or are not confirmed.
const unknown = [...extended, ...recent, ...generators, ...old]
export const depends = {
  netlib: [...old, ...generators],
  aocl: unknown,
  armpl: unknown,
}

// Compares the lists with the provider builds on this machine, if any.
export function checkAvailability(names) {
  for (const provider of [
    'openblas',
    'openblas-wasm',
    'accelerate',
    'netlib',
  ]) {
    const path = 'packages/' + provider + '/build/lapack/index.d.ts'
    if (!existsSync(path)) continue
    const built = new Set(
      Array.from(
        readFileSync(path, 'utf8').matchAll(/export declare function (\w+)\(/g),
        (m) => m[1],
      ),
    )
    for (const name of names) {
      const id = name.replace(/^LAPACKE_[sdcz]/, '')
      if (depends[provider]?.includes(id)) continue
      if (lacks[provider].includes(id) === built.has(name))
        throw Error('Check the availability of ' + name + ' in ' + provider)
    }
  }
}
