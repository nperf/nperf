import { backend } from './index.js'
import { source } from './source.js'
import { buildJob, load } from './cache.js'

export const kernel = backend((...signature) => {
  const task = source(...signature)
  const cached = load(task.file)
  if (cached) return cached
  buildJob(task)
  return load(task.file)!
})
