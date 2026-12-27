import * as math from '@nperf/math'
import { suite } from '../vector/suite.mjs'
export function vectors() {
  return suite(({ op, x, y, z }) => {
    const fn = math[op]
    return {
      ['math · ' + math.backend]:
        op === 'add' ? () => fn(x, y, z) : () => fn(x, z),
    }
  })
}
