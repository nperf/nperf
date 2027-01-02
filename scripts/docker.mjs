import { execFileSync } from 'node:child_process'

// Set NPERF_DOCKER_CACHE to an image repository to reuse compiled layers.
// Each tag holds the layers of one build. NPERF_DOCKER_CACHE_PUSH=1 updates it.
const cache = process.env.NPERF_DOCKER_CACHE
const push = process.env.NPERF_DOCKER_CACHE_PUSH === '1'

export function cacheArgs(tag) {
  if (!cache) return []
  const ref = `type=registry,ref=${cache}:${tag}`
  const args = ['--cache-from', ref]
  // A failed upload only costs time in the next build.
  if (push) args.push('--cache-to', ref + ',mode=max,ignore-error=true')
  return args
}

// Write the final stage to build/.
export function dockerBuild(tag, args) {
  execFileSync(
    'docker',
    [
      'buildx',
      'build',
      ...args,
      ...cacheArgs(tag),
      '--output',
      'type=local,dest=build',
      '.',
    ],
    { stdio: 'inherit' },
  )
}
