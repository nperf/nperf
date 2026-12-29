// Runs every example in the API reference with the built packages.
import { execFile } from 'node:child_process'
import { examples } from './examples.mjs'

// Prints arrays the way the examples show them.
const prelude = `const real = console.log
console.log = (v) => real(JSON.stringify(ArrayBuffer.isView(v) ? Array.from(v, (x) => Math.round(x * 1e4) / 1e4 + 0) : v).replaceAll(',', ', '))
`
function run([name, code]) {
  const expected = code.match(/console\.log\(.*\) \/\/ (.*)/)[1]
  const [head, ...body] = code.split('\n')
  const script = head + '\n' + prelude + body.join('\n')
  return new Promise((resolve) =>
    execFile(
      'node',
      ['--input-type=module', '-e', script],
      { cwd: new URL('..', import.meta.url) },
      (error, out) => {
        const ok = !error && out.trim() === expected
        console.log(
          ok ? 'ok  ' : 'FAIL',
          name,
          ok ? '' : `${out.trim()} instead of ${expected} ${error ?? ''}`,
        )
        resolve(ok)
      },
    ),
  )
}
const results = await Promise.all(Object.entries(examples).map(run))
process.exitCode = results.every(Boolean) ? 0 : 1
