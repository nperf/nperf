// Internal to tests and benchmarks. Holding this reference keeps the same
// manager alive across plan eviction and explicit buffer disposal.
import { gpu_context, gpu_stats } from './build/gpu/index.js'
const context = gpu_context()
export function metrics(reset = false) {
  const values = new Float64Array(10)
  if (gpu_stats(context, Number(reset), values))
    throw Error('CUDA stats failed')
  const [
    allocations,
    hits,
    h2d,
    d2h,
    peak,
    reserved,
    cached,
    syncs,
    d2d,
    blocks,
  ] = values
  return {
    allocations,
    hits,
    h2d,
    d2h,
    peak,
    reserved,
    cached,
    syncs,
    d2d,
    blocks,
  }
}
