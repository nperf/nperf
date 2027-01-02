import { readFileSync } from 'node:fs'
import { pivotChecks } from '@nperf/lapack/bindgen'
import { defineLibrary, type FunctionRule, type Plugin } from '@nperf/bindgen'
import { fftLibrary } from '@nperf/fft/bindgen'

const root = process.env.CUDA_HOME ?? process.env.CUDA_PATH ?? '/usr/local/cuda'
const gpu: Plugin = {
  name: 'cuda',
  symbols: [
    'gpu_probe',
    'gpu_stats',
    'gpu_context',
    'gpu_close',
    'gpu_alloc',
    'gpu_free',
    'gpu_write',
    'gpu_read',
    'gpu_vector',
    'gpu_gemm',
    'gpu_gesv',
    'gpu_transform',
  ],
  describe({ name }): FunctionRule {
    if (name === 'gpu_write' || name === 'gpu_read')
      return { buffers: { bytes: { count: 'size' } } }
    if (name === 'gpu_stats') return { buffers: { values: { count: 10 } } }
    if (name === 'gpu_vector') return { buffers: { result: { count: 1 } } }
    if (name === 'gpu_gesv') return { buffers: { pivots: { count: 'n' } } }
    return {}
  },
}

interface Adapter {
  kind: 'blas' | 'lapack'
  name: string
  requires: string[]
  scalar: boolean
  rule: FunctionRule
}
const adapters: Record<string, Adapter> = JSON.parse(
  readFileSync(new URL('./build/adapters.json', import.meta.url), 'utf8'),
)
const symbols = Object.keys(adapters)
const numerical: Plugin = {
  name: 'cuda-numerical',
  symbols: symbols.filter((name) => !adapters[name].requires.length),
  optionalSymbols: symbols.filter((name) => adapters[name].requires.length),
  preamble: pivotChecks,
  describe: (fn) => adapters[fn.name].rule,
  facade: {
    factory: 'numerical',
    map(fn) {
      const { name, kind, scalar } = adapters[fn.name]
      return {
        name,
        group: kind,
        context: 'ctx',
        returns: scalar
          ? { out: 'answer' }
          : kind === 'lapack'
            ? 'result'
            : 'void',
        error: kind === 'lapack' ? { atMost: -1000 } : 'nonzero',
      }
    },
  },
}

export default defineLibrary({
  ...fftLibrary,
  name: 'gpu',
  headers: ['gpu.h', 'build/adapters.h'],
  sources: ['gpu.c'],
  includeDirs: [root + '/include'],
  libraryDirs: [root + '/lib64', root + '/lib'],
  link: ['cudart', 'cublas', 'cufft', 'cusolver'],
  plugins: [...fftLibrary.plugins!, gpu, numerical],
  handles: [
    ...fftLibrary.handles!,
    { type: 'GpuContext', create: 'gpu_context', destroy: 'gpu_close' },
    { type: 'GpuBuffer', create: 'gpu_alloc', destroy: 'gpu_free' },
  ],
})
