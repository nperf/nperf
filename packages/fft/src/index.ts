import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import type { Library, Plugin } from '@nperf/bindgen'
const create = 'nperf_fft_create',
  destroy = 'nperf_fft_destroy'
const plugin: Plugin = {
  name: 'fft',
  symbols: [create, destroy, 'nperf_fft_f32', 'nperf_fft_f64'],
  includeDirs: [fileURLToPath(new URL('../', import.meta.url))],
  describe(fn) {
    if (fn.name === create)
      return {
        parameters: {
          kind: { values: [0, 1, 2, 3] },
          bits: { values: [32, 64] },
          n: { min: 1 },
        },
      }
    if (fn.name === destroy) return {}
    return {
      buffers: {
        input: { count: 'ni' },
        output: { count: 'no', overwrite: 'onSuccess' as const },
      },
    }
  },
  emit(api) {
    if (api.length !== plugin.symbols.length)
      throw Error('FFT helpers require all plan functions')
    return {
      js: readFileSync(new URL('./runtime.js', import.meta.url), 'utf8'),
      types: readFileSync(new URL('./runtime.d.ts', import.meta.url), 'utf8'),
    }
  },
}
export const fftLibrary: Library = {
  name: 'fft',
  headers: ['fft.h'],
  plugins: [plugin],
  handles: [{ type: 'NperfPlan', create, destroy }],
}
