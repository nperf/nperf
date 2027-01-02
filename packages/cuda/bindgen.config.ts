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
    'gpu_solve',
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

export default defineLibrary({
  ...fftLibrary,
  name: 'gpu',
  headers: ['gpu.h'],
  sources: ['gpu.c'],
  includeDirs: [root + '/include'],
  libraryDirs: [root + '/lib64', root + '/lib'],
  link: ['cudart', 'cublas', 'cufft', 'cusolver'],
  plugins: [...fftLibrary.plugins!, gpu],
  handles: [
    ...fftLibrary.handles!,
    { type: 'GpuContext', create: 'gpu_context', destroy: 'gpu_close' },
    { type: 'GpuBuffer', create: 'gpu_alloc', destroy: 'gpu_free' },
  ],
})
