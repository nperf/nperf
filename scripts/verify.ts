import { execFileSync } from 'node:child_process'
import { readFileSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { basename, join, resolve } from 'node:path'

import { createHash } from 'node:crypto'
import { candidates, providers, type Capability } from '../shared/backend.ts'
import { selected } from '../shared/native.ts'

const receipt = resolve(
  'release/verified-' + process.platform + '-' + process.arch + '.json',
)
rmSync(receipt, { force: true })
const names = selected()
const options = (kind: Capability) =>
  candidates(kind).filter((n) => names.includes(n))
const identifier = (name: string) => name.replaceAll('-', '_')
const archives = [
  ...['blas', 'lapack', 'fft', 'math', 'highway-wasm'],
  ...names,
].flatMap((name) => {
  const { version } = JSON.parse(
    readFileSync('packages/' + name + '/package.json', 'utf8'),
  )
  const files = [name]
  if (name in providers && !name.endsWith('-wasm'))
    files.push(name + '-' + process.platform + '-' + process.arch)
  return files.map((n) =>
    resolve('release/nperf-' + n + '-' + version + '.tgz'),
  )
})
for (const kind of ['blas', 'lapack', 'fft'] as const)
  if (!options(kind).length)
    throw Error('Package tests require a provider for ' + kind)
const cwd = mkdtempSync(join(tmpdir(), 'nperf-consumer-'))
try {
  writeFileSync(join(cwd, 'package.json'), '{"type":"module","private":true}')
  execFileSync(
    'npm',
    [
      'install',
      '--offline',
      '--cache',
      join(cwd, 'cache'),
      '--foreground-scripts',
      '--no-audit',
      '--no-fund',
      ...archives,
    ],
    { cwd, stdio: 'inherit' },
  )
  execFileSync(
    process.execPath,
    [
      '--conditions=browser',
      '--input-type=module',
      '-e',
      `
    import * as math from '@nperf/math'
    import assert from 'node:assert/strict'
    assert.equal(math.backend,'highway-wasm')
    assert.deepEqual([...math.sqrt(Float32Array.of(1,4,9))],[1,2,3])
  `,
    ],
    { cwd, stdio: 'inherit' },
  )
  if (names.includes('pocketfft-wasm'))
    execFileSync(
      process.execPath,
      [
        '--conditions=browser',
        '--input-type=module',
        '-e',
        `
        import assert from 'node:assert/strict'
        import { backend, rfft } from '@nperf/fft'
        assert.equal(backend, 'pocketfft-wasm')
        assert.equal(rfft(new Float32Array([1, 2, 3]))[0], 6)
      `,
      ],
      { cwd, stdio: 'inherit' },
    )
  if (names.includes('openblas-wasm'))
    execFileSync(
      process.execPath,
      [
        '--conditions=browser',
        '--input-type=module',
        '-e',
        `
        import assert from 'node:assert/strict'
        import { backend, cblas_ddot } from '@nperf/blas'
        import { backend as lapack, LAPACKE_dgesv } from '@nperf/lapack'
        assert.equal(lapack, 'openblas-wasm')
        const rhs = new Float64Array([6])
        assert.equal(LAPACKE_dgesv(101,1,1,new Float64Array([2]),1,new Int32Array(1),rhs,1),0)
        assert.equal(rhs[0],3)
        const x = new Float64Array([3, 4])
        assert.equal(backend, 'openblas-wasm')
        assert.equal(cblas_ddot(2,x,1,x,1), 25)
      `,
      ],
      { cwd, stdio: 'inherit' },
    )
  writeFileSync(
    join(cwd, 'verify.ts'),
    `
    import assert from 'node:assert/strict'
    import * as math from '@nperf/math'
    import {dot, cblas_ddot,backend as b} from '@nperf/blas'
    import {LAPACKE_dgesv,backend as l} from '@nperf/lapack'
    import {rfft,irfft,backend as f} from '@nperf/fft'
    ${names.map((n) => 'import * as ' + identifier(n) + " from '@nperf/" + n + "'").join('\n')}
    const installed = { ${names.map((n) => JSON.stringify(n) + ':' + identifier(n)).join(', ')} }
    const provider = (name: string) => installed[name as keyof typeof installed]
    const v=Float64Array.of(1,4,9)
    const result: Float64Array=math.sqrt(v)
    assert.deepEqual([...result],[1,2,3])
    assert.equal(dot(3,v,1,v,1),98)
    assert.equal(f,process.env.NPERF_FFT)
    assert.equal(rfft,(provider(f) as typeof ${identifier(options('fft')[0])}).fft.rfft)
    const signal=new Float64Array([2,4,8,1,3])
    const out=irfft(rfft(signal),new Float64Array(signal.length))
    assert.ok(out.every((v,i)=>Math.abs(v-signal[i])<1e-10))
    assert.equal(b,process.env.NPERF_BLAS)
    assert.equal(l,process.env.NPERF_LAPACK)
    assert.equal(cblas_ddot,(provider(b) as typeof ${identifier(options('blas')[0])}).blas.cblas_ddot)
    assert.equal(LAPACKE_dgesv,(provider(l) as typeof ${identifier(options('lapack')[0])}).lapack.LAPACKE_dgesv)
    const x=new Float64Array([3,4])
    assert.equal(cblas_ddot(2,x,1,x,1),25)
    const a=new Float64Array([1,2,3,5]),rhs=new Float64Array([5,13])
    assert.equal(LAPACKE_dgesv(101,2,1,a,2,new Int32Array(2),rhs,1),0)
    assert.ok(Math.abs(rhs[0]-1)<1e-10 && Math.abs(rhs[1]-2)<1e-10)
    ${
      names.includes('cuda')
        ? `
    if (b === 'cuda' && l === 'cuda' && f === 'cuda') {
      using matrix = cuda.upload(new Float64Array([3,1,1,2]))
      using vector = cuda.upload(new Float64Array([9,8]))
      using factors = cuda.upload(new Float64Array([3,1,1,2]))
      assert.equal(cuda.lapack.LAPACKE_dgesv(101,2,1,factors,2,new Int32Array(2),vector,1),0)
      using product = cuda.upload(new Float64Array(2))
      cuda.blas.cblas_dgemm(101,111,111,2,1,2,1,matrix,2,vector,1,0,product,1)
      using spectrum = cuda.fft.rfft(product)
      const bins: Float64Array = cuda.download(spectrum)
      assert.ok(Math.abs(bins[0] - 17) < 1e-10)
    }`
        : ''
    }
    console.log(b,l,f,'passed')
  `,
  )
  execFileSync(
    'tsc',
    [
      '--module',
      'nodenext',
      '--strict',
      '--noEmit',
      '--typeRoots',
      resolve('node_modules/@types'),
      '--types',
      'node',
      'verify.ts',
    ],
    { cwd, stdio: 'inherit' },
  )
  for (const blas of options('blas'))
    for (const lapack of options('lapack'))
      for (const fft of options('fft')) {
        execFileSync(process.execPath, ['verify.ts'], {
          cwd,
          stdio: 'inherit',
          env: {
            ...process.env,
            NPERF_BLAS: blas,
            NPERF_LAPACK: lapack,
            NPERF_FFT: fft,
          },
        })
      }
  const verified = Object.fromEntries(
    archives.map((file) => [
      basename(file),
      createHash('sha256').update(readFileSync(file)).digest('hex'),
    ]),
  )
  writeFileSync(receipt, JSON.stringify(verified, null, 2))
} finally {
  rmSync(cwd, { recursive: true, force: true })
}
