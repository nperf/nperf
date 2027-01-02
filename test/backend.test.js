import { test } from 'node:test'
import assert from 'node:assert/strict'
import { backend, surface } from '../shared/backend.ts'
test('explicit selection, unavailable provider and automatic fallback', (t) => {
  for (const key of ['NPERF_BLAS', 'NPERF_LAPACK', 'NPERF_BACKEND'])
    delete process.env[key]
  const resolve = (id) => {
    if (id === '@nperf/openblas') return id
    throw Object.assign(Error(id), { code: 'ERR_MODULE_NOT_FOUND' })
  }
  assert.equal(backend('blas', resolve), 'openblas')
  process.env.NPERF_BACKEND = 'unknown'
  assert.throws(() => backend('blas', resolve), /Unknown backend/)
  process.env.NPERF_BLAS = 'openblas'
  assert.equal(backend('blas', resolve), 'openblas')
  process.env.NPERF_BLAS = 'accelerate'
  assert.throws(() => backend('blas', resolve), /Install|requires macOS/)
})
test('FFT providers can be selected independently of linear algebra', () => {
  delete process.env.NPERF_BACKEND
  delete process.env.NPERF_FFT
  const resolve = (id) => {
    if (id === '@nperf/fftw') return id
    throw Object.assign(Error(id), { code: 'ERR_MODULE_NOT_FOUND' })
  }
  assert.equal(backend('fft', resolve), 'fftw')
  process.env.NPERF_BACKEND = 'openblas'
  assert.throws(() => backend('fft', resolve), /Unknown backend/)
  process.env.NPERF_FFT = 'fftw'
  assert.equal(backend('fft', resolve), 'fftw')
})
test('providers are only selectable for their supported APIs', () => {
  delete process.env.NPERF_BLAS
  delete process.env.NPERF_FFT
  delete process.env.NPERF_LAPACK
  const resolve = (id) => id
  for (const [provider, kinds] of Object.entries({
    mkl: ['blas', 'lapack', 'fft'],
    blis: ['blas'],
    aocl: ['blas', 'lapack'],
    armpl: ['blas', 'lapack'],
    'openblas-wasm': ['blas', 'lapack'],
    'pocketfft-wasm': ['fft'],
    netlib: ['blas', 'lapack'],
  })) {
    process.env.NPERF_BACKEND = provider
    for (const kind of ['blas', 'lapack', 'fft']) {
      if (kinds.includes(kind)) assert.equal(backend(kind, resolve), provider)
      else assert.throws(() => backend(kind, resolve), /Unknown backend/)
    }
  }
})

test('CUDA is opt-in even when installed', () => {
  delete process.env.NPERF_BACKEND
  const resolve = (id) => {
    if (id === '@nperf/cuda') return id
    throw Object.assign(Error(id), { code: 'ERR_MODULE_NOT_FOUND' })
  }
  for (const kind of ['blas', 'lapack', 'fft']) {
    assert.throws(() => backend(kind, resolve), /Install/)
    process.env.NPERF_BACKEND = 'cuda'
    assert.equal(backend(kind, resolve), 'cuda')
    delete process.env.NPERF_BACKEND
  }
})

test('missing routines name the provider and the routine', () => {
  const gesv = () => 0
  const api = surface('netlib', 'lapack', { gesv })
  assert.equal(api.gesv, gesv)
  assert.throws(() => api.gesvxx(), /netlib does not implement lapack.gesvxx/)
})
