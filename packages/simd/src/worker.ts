import { parentPort } from 'node:worker_threads'
import { buildJob, type Job } from './cache.js'

parentPort!.on(
  'message',
  ({ task, state }: { task: Job; state: Int32Array }) => {
    try {
      buildJob(task)
      Atomics.store(state, 0, 1)
    } catch {
      Atomics.store(state, 0, -1)
    } finally {
      parentPort!.postMessage(task.file)
    }
  },
)
