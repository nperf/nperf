import { existsSync } from 'node:fs'
import { defineLibrary } from '@nperf/bindgen'
import { fftLibrary } from '@nperf/fft/bindgen'
const root =
  process.env.FFTW_PREFIX ??
  ['/opt/homebrew/opt/fftw', '/usr/local/opt/fftw', '/usr/local', '/usr'].find(
    (d) => existsSync(d + '/include/fftw3.h'),
  )
export default defineLibrary({
  ...fftLibrary,
  includeDirs: root ? [root + '/include'] : [],
  libraryDirs: root ? [root + '/lib'] : [],
  link: ['fftw3', 'fftw3f'],
})
