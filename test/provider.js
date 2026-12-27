import './vector.js'
import { execFileSync } from 'node:child_process'
import { realpathSync } from 'node:fs'
import { basename } from 'node:path'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { providers } from '../shared/backend.ts'
import { testNativeFFT } from '@nperf/fft/testing'

const name = basename(process.cwd())
const mac = process.platform === 'darwin'
const libraries = {
  accelerate: /Accelerate\.framework/,
  openblas: /libopenblas/,
  fftw: /libfftw3\./,
  blis: /libblis/,
  aocl: /lib(blis|flame)\.so/,
  armpl: /libarmpl_lp64\.so/,
  netlib: /lib(c?blas|lapacke)\./,
  mkl: /libmkl_intel_lp64\./,
}
for (const kind of providers[name]) {
  test(name + ' ' + kind + ' native linkage', () => {
    const deps = execFileSync(
      mac ? 'otool' : 'ldd',
      [...(mac ? ['-L'] : []), 'build/' + kind + '/bindings.node'],
      { encoding: 'utf8' },
    )
    assert.match(deps, libraries[name])
    assert.doesNotMatch(deps, /not found/)
    if (name === 'fftw') assert.match(deps, /libfftw3f\./)
    if (name === 'netlib') {
      const paths = Array.from(deps.matchAll(/=> (\/\S+)/g), (m) =>
        realpathSync(m[1]),
      )
      assert.doesNotMatch(
        [deps, ...paths].join('\n'),
        /libopenblas|libblis|Accelerate\.framework|libmkl/i,
      )
    }
    if (name === 'aocl')
      assert.match(deps, kind === 'blas' ? /libblis\.so/ : /libflame\.so/)
    if (name === 'mkl') {
      assert.match(deps, /libmkl_sequential/)
      assert.match(deps, /libmkl_core/)
      assert.doesNotMatch(deps, /libmkl_rt/)
    }
    if (name !== 'accelerate')
      assert.doesNotMatch(deps, /Accelerate\.framework/)
    else assert.doesNotMatch(deps, /libopenblas|libfftw/)
  })
}
if (providers[name].includes('fft'))
  testNativeFFT((await import('@nperf/' + name)).fft)
