import { test } from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import {
  mkdtempSync,
  writeFileSync,
  rmSync,
  readdirSync,
  unlinkSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

test('promotion is asynchronous and a second process needs no compiler', (t) => {
  const root = mkdtempSync(join(tmpdir(), 'perfunc-test-'))
  t.after(() => rmSync(root, { recursive: true, force: true }))
  const cache = join(root, 'cache')
  const compiler = join(root, 'compiler')
  writeFileSync(compiler, '#!/bin/sh\nexec clang "$@"\n', { mode: 0o700 })
  const run = (source) =>
    execFileSync(process.execPath, ['--input-type=module', '-e', source], {
      env: { ...process.env, NPERF_CACHE: cache, CLANG: compiler },
      timeout: 30000,
    })
  const program = `
 import {createRequire} from 'node:module'
 import assert from 'node:assert/strict'
 const loaded=()=>Object.keys(createRequire(import.meta.url).cache).some(p=>p.endsWith('.node') && p.includes('perfunc-test-'))
 const x=new Float32Array(8192).fill(5)
 const f=perfunc(x=>x*x+1)
 `
  run(`import {perfunc} from '@nperf/perfunc'
 ${program}
 for(let i=0;i<8;i++)assert.equal(f(x)[0],26)
 assert.equal(loaded(),false)
 const until=Date.now()+15000
 // No event-loop yield. The compiler must run off-thread.
 while(!loaded()&&Date.now()<until){
   assert.equal(f(x)[0],26)
   Atomics.wait(new Int32Array(new SharedArrayBuffer(4)),0,0,10)
 }
 assert.ok(loaded())
 assert.equal(f(x)[0],26)
 `)
  assert.equal(readdirSync(cache).filter((x) => x.endsWith('.node')).length, 1)
  unlinkSync(compiler)
  run(`import {perfunc} from '@nperf/perfunc/native'
 ${program}
 assert.equal(f(x)[0],26)
 assert.ok(loaded())`)
  // An unavailable cache must leave automatic execution usable.
  writeFileSync(compiler, 'unavailable')
  execFileSync(
    process.execPath,
    [
      '--input-type=module',
      '-e',
      `import {perfunc} from '@nperf/perfunc'
 ${program}
 for(let i=0;i<16;i++)assert.equal(f(x)[0],26)
 assert.ok(!loaded())`,
    ],
    { env: { ...process.env, NPERF_CACHE: compiler } },
  )
})
