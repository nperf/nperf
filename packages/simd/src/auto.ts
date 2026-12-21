import { Worker } from 'node:worker_threads'
import { source } from './source.js'
import { load, type Job } from './cache.js'
import { adaptive } from './adaptive.js'

// One compiler thread per isolate. Poll the shared flag so tight synchronous
// loops can upgrade even before the next turn of the Node event loop.
let worker: Worker | undefined
const pending = new Map<string, Int32Array>()
function schedule(task: Job) {
  const existing = pending.get(task.file)
  if (existing) return existing
  if (!worker) {
    const thread = new Worker(new URL('./worker.js', import.meta.url), {
      execArgv: [],
    })
    thread.on('message', (file: string) => pending.delete(file))
    thread.on('error', () => {}) // The exit handler releases all waiting kernels.
    thread.on('exit', () => {
      for (const state of pending.values())
        Atomics.compareExchange(state, 0, 0, -1)
      pending.clear()
      worker = undefined
    })
    thread.unref()
    worker = thread
  }
  const state = new Int32Array(new SharedArrayBuffer(4))
  worker.postMessage({ task, state })
  pending.set(task.file, state)
  return state
}

export const kernel = adaptive((...signature) => {
  const task = source(...signature)
  const cached = load(task.file)
  if (cached) return () => cached
  const state = schedule(task)
  return () => {
    const status = Atomics.load(state, 0)
    if (!status) return
    return status === 1 ? load(task.file) : null
  }
})
