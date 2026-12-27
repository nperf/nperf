import { execFileSync } from 'node:child_process'
import { providers } from '../shared/backend.ts'
import { selected } from '../shared/native.ts'

const task = process.argv[2]
const backends = selected()
const apis = ['blas', 'lapack', 'fft']
const run = (command: string, args: string[], cwd = '.', env = process.env) =>
  execFileSync(command, args, { stdio: 'inherit', cwd, env })

console.log(task, backends.join(', '))
if (task === 'build') {
  const builds = new Set(apis)
  for (const name of backends) builds.add(name)
  for (const name of builds) run('npm', ['run', 'build'], 'packages/' + name)
} else if (task === 'package') {
  for (const name of [...apis, 'math', 'highway-wasm', ...backends])
    run(process.execPath, ['../../scripts/pack.ts'], 'packages/' + name)
} else if (task === 'test' || task === 'bench') {
  if (task === 'test') {
    run('npm', ['run', 'typecheck'])
    run(process.execPath, ['--test', 'test/backend.test.js'])
    for (const name of [
      'javascript',
      'highway-wasm',
      ...backends.filter((n) => ['accelerate', 'mkl', 'aocl'].includes(n)),
    ])
      run(process.execPath, ['--test', 'packages/math/test.js'], '.', {
        ...process.env,
        NPERF_MATH: name,
      })
    run(
      process.execPath,
      ['--conditions=browser', '--test', 'packages/math/test.js'],
      '.',
      { ...process.env, NPERF_MATH: 'highway-wasm' },
    )
  }
  for (const name of backends) {
    if (task === 'test') run('npm', ['test'], 'packages/' + name)
    for (const kind of providers[name]) {
      console.log(name, kind)
      run('npm', ['run', task], 'packages/' + kind, {
        ...process.env,
        ['NPERF_' + kind.toUpperCase()]: name,
      })
    }
  }
  if (task === 'test') {
    const ffts = backends.filter((name) =>
      providers[name].some((k) => k === 'fft'),
    )
    for (const first of ffts)
      for (const second of ffts)
        if (first !== second)
          run(
            process.execPath,
            ['--test', 'packages/fft/test/compare.js'],
            '.',
            {
              ...process.env,
              FIRST: first,
              SECOND: second,
            },
          )
  }
} else throw Error('Unknown task: ' + task)
