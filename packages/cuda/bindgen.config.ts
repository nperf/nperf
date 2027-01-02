import { readFileSync, writeFileSync } from 'node:fs'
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

interface Adapter {
  kind: 'blas' | 'lapack'
  name: string
  params: string
  returns: string
  scalar: boolean
  rule: FunctionRule
}
const adapters: Record<string, Adapter> = JSON.parse(
  readFileSync(new URL('./build/adapters.json', import.meta.url), 'utf8'),
)
const numerical: Plugin = {
  name: 'cuda-numerical',
  symbols: Object.keys(adapters),
  preamble: pivotChecks,
  describe: (fn) => adapters[fn.name].rule,
  emit(selected) {
    const js = ['export function numerical(context,check) { return {']
    const types = [
      'export declare function numerical(context: () => Bindgen_GpuContext, check: (status: number) => void): {',
    ]
    for (const kind of ['blas', 'lapack']) {
      // Project the internal status/handle ABI onto the public host calls.
      const abi = selected
        .filter((fn) => adapters[fn.name].kind === kind)
        .map((fn) => {
          const { name, scalar, returns } = adapters[fn.name]
          return {
            ...fn,
            name,
            args: fn.args.filter((a) => a.id !== 'ctx' && a.id !== 'answer'),
            result: scalar
              ? 'Float64'
              : returns === 'void'
                ? 'void'
                : fn.result,
          }
        })
      writeFileSync(
        new URL('./build/' + kind + '.json', import.meta.url),
        JSON.stringify(abi),
      )
      js.push(kind + ':{')
      types.push(kind + ':{')
      for (const fn of selected) {
        const a = adapters[fn.name]
        if (a.kind !== kind) continue
        js.push(a.name + '(...args) {')
        if (a.scalar) js.push('const result = new Float64Array(1)')
        js.push(
          'const rc = ' +
            fn.name +
            '(context(), ...args' +
            (a.scalar ? ', result' : '') +
            ')',
        )
        if (kind === 'lapack') js.push('if(rc <= -1000) check(rc); return rc')
        else js.push('check(rc);' + (a.scalar ? 'return result[0]' : ''))
        js.push('},')
        types.push(a.name + '(' + a.params + '): ' + a.returns + ';')
      }
      js.push('},')
      types.push('};')
    }
    js.push('} }')
    types.push('}')
    return { js: js.join('\n'), types: types.join('\n') }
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
