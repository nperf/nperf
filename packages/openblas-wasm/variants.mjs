import { execFileSync } from 'node:child_process'
import { copyFileSync, renameSync } from 'node:fs'

// Bindgen supplies the standard build and the same C wrappers for every variant.
for (const dir of ['build', 'build/lapack']) {
  renameSync(dir + '/module.mjs', dir + '/variant-1-0.mjs')
}
for (const [threads, relaxed] of [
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
}
for (const dir of ['build', 'build/lapack'])
  copyFileSync('select.mjs', dir + '/module.mjs')
