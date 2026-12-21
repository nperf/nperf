import { kernel } from '@nperf/simd/native'
import { compiler } from './expression.js'
export type { Perfunc } from './expression.js'
export const perfunc = compiler(kernel)
