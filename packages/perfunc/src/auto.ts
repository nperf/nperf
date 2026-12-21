import { kernel } from '@nperf/simd/auto'
import { compiler } from './expression.js'
export type { Perfunc } from './expression.js'
export const perfunc = compiler(kernel)
export { wasmArrays } from '@nperf/simd/wasm'
