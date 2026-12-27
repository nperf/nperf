import { defineLibrary } from '@nperf/bindgen'
import { vector } from '../../shared/vector.ts'
import { vendor } from '../../shared/vendor.ts'

const root = process.env.AOCL_ROOT
export default [
  ...vendor('aocl'),
  defineLibrary({
    includeDirs: [root + '/include_LP64'],
    libraryDirs: [root + '/lib_LP64'],
    link: ['alm'],
    name: 'libm',
    headers: ['libm.h'],
    plugins: [vector('libm')],
  }),
]
