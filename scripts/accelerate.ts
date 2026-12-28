// Run on macOS after generating the OpenBLAS ABI. Use the same checked
// shapes for row-major conversion and the SDK signatures for workspace order.
import { readFileSync, writeFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import type { Binding, Size } from '@nperf/bindgen'

const sdk = execFileSync('xcrun', ['--show-sdk-path'], {
  encoding: 'utf8',
}).trim()
const header = readFileSync(
  sdk +
    '/System/Library/Frameworks/Accelerate.framework/Frameworks/vecLib.framework/Headers/lapack.h',
  'utf8',
)
const abi: Binding[] = JSON.parse(
  readFileSync('packages/openblas/build/lapack/abi.json', 'utf8'),
)
function size(s: Size): string {
  if (typeof s !== 'object') return String(s)
  if ('when' in s) {
    if (s.when === 'layout') return size(s.then)
    const value = typeof s.equals === 'string' ? "'" + s.equals + "'" : s.equals
    return (
      '(' +
      s.when +
      '==' +
      value +
      '?' +
      size(s.then) +
      ':' +
      size(s.otherwise) +
      ')'
    )
  }
  if ('min' in s) return 'MINIMUM(' + s.min.map(size) + ')'
  if ('max' in s) return 'MAXIMUM(' + s.max.map(size) + ')'
  if ('add' in s) return '(' + s.add.map(size).join('+') + ')'
  if ('multiply' in s) return '(' + s.multiply.map(size).join('*') + ')'
  throw Error('Unsupported matrix shape')
}
function generate(fn: Binding) {
  const name = fn.name.slice(8),
    op = name.slice(1)
  const real = 'sc'.includes(name[0]) ? 'float' : 'double'
  const complex = 'cz'.includes(name[0])
  const scalar = complex ? '__LAPACK_' + real + '_complex' : real
  const match = header.match(new RegExp('\\n' + name + '_\\(([^)]*)\\)'))
  if (!match) throw Error('Missing SDK routine ' + name)
  const params = match[1].split(',').map((p) => p.trim().split(/\s+/).at(-1)!)
  const norm = fn.result !== 'Int32'
  const body: string[] = [],
    restore: string[] = [],
    alloc: string[] = []
  const signature = fn.args.map((a) => {
    const type = a.c
      .replace(/_Complex (double|float)/g, '__LAPACK_$1_complex')
      .replace('int32_t', 'int')
    const element = type.replace('const ', '').replace('*', '').trim()
    const e = a.extent
    if (e?.width && typeof e.stride === 'string') {
      body.push(
        'DENSE(' +
          [element, a.id, e.stride, size(e.count), size(e.width)] +
          ');',
      )
      if (a.role === 'w') restore.push('RESTORE(' + a.id + ');')
    }
    const dim = /^(opmtr|upmtr|tfsm)$/.test(op) ? "(side=='L'?m:n)" : 'n'
    if (['ap', 'bp', 'afp'].includes(a.id)) {
      body.push('PACKED(' + [element, a.id, dim] + ');')
      if (a.role === 'w') restore.push('UNPACK(' + [a.id, dim] + ');')
    }
    if (
      a.id === 'arf' ||
      (a.id === 'a' && /^(pftr[ifs]|tftri|tfsm)$/.test(op)) ||
      (a.id === 'c' && /^[sh]frk$/.test(op))
    ) {
      body.push('int dim=' + dim + ', tall=dim|1, shortSide=(dim+1)/2;')
      body.push(
        "int rows=transr=='N'?tall:shortSide, cols=transr=='N'?shortSide:tall, stride=cols;",
      )
      body.push('DENSE(' + [element, a.id, 'stride', 'rows', 'cols'] + ');')
      if (a.role === 'w') restore.push('RESTORE(' + a.id + ');')
    }
    return type + ' ' + a.id
  })
  if (!norm) body.push('int info=0;')
  const call = (query: boolean) =>
    name +
    '_(' +
    params.map((p) => {
      if (op === 'pbstf')
        p =
          ({ kd: 'kb', ab: 'bb', ldab: 'ldbb' } as Record<string, string>)[p] ??
          p
      if (p === 'ldwork') return '&ldwork'
      if (p === 'jobz') p = 'job'
      const a = fn.args.find((a) => a.id === p)
      if (
        a?.c.includes('const') &&
        a.array &&
        !match![1].split(',')[params.indexOf(p)].includes('const')
      )
        return (
          '(' +
          a.c
            .replace('const ', '')
            .replace(/_Complex (double|float)/g, '__LAPACK_$1_complex') +
          ')' +
          p
        )
      if (a) return (a.array ? '' : '&') + p
      if (p === 'info') return '&info'
      if (!/^(l?[irb]?work|tau)$/.test(p)) throw Error(name + ': ' + p)
      if (p.startsWith('l')) return '&' + p
      return query ? '&q' + p : p
    }) +
    ');'
  const query = params.includes('lwork')
  if (params.includes('ldwork'))
    body.push(
      op === 'trsna'
        ? 'int ldwork=n;'
        : op === 'tprfb'
          ? "int ldwork=side=='L'?k:m;"
          : 'int ldwork=MAXIMUM(m,n);',
    )
  for (const key of ['work', 'rwork', 'iwork', 'bwork', 'tau']) {
    if (fn.args.some((a) => a.id === key)) continue
    if (!params.includes(key)) continue
    const declaration = match[1].split(',')[params.indexOf(key)]
    const type =
      declaration.includes('__LAPACK_int') ||
      declaration.includes('__LAPACK_bool')
        ? 'int'
        : declaration.includes('_complex')
          ? scalar
          : real
    const hasLength = params.includes('l' + key)
    if (query) body.push(type + ' q' + key + '={0};')
    if (hasLength) body.push('int l' + key + '=-1;')
    let length: string
    if (hasLength || op === 'gelsd') {
      const val = 'n' + key
      const first = type === scalar && complex ? real : type
      alloc.push(
        first +
          ' ' +
          val +
          '; memcpy(&' +
          val +
          ',&q' +
          key +
          ',sizeof(' +
          val +
          '));',
      )
      alloc.push(
        'if(!(' + val + '>=1 && (double)' + val + '<=INT_MAX)) return -1010;',
      )
      if (hasLength) alloc.push('l' + key + '=(int)' + val + ';')
      length = hasLength ? 'l' + key : '(size_t)' + val
    } else if (norm)
      length = fn.args.some((a) => a.id === 'm') ? 'MAXIMUM(m,n)' : 'n'
    else if (op === 'gesdd') {
      length =
        key === 'iwork'
          ? '8ULL*MINIMUM(m,n)'
          : '(size_t)MINIMUM(m,n)*(7ULL*MAXIMUM(m,n)+8)'
    } else if (op === 'gesvd' || op === 'gelss') length = '5ULL*MINIMUM(m,n)'
    else if (
      [
        'gbcon',
        'gtcon',
        'ptcon',
        'pbcon',
        'ppcon',
        'tpcon',
        'tbcon',
        'gerfs',
        'porfs',
        'trrfs',
        'gtrfs',
        'pstrf',
        'geqr2',
        'stev',
        'steqr',
        'syevx',
        'heevx',
        'spev',
        'hpev',
        'sbev',
        'hbev',
        'sbgv',
        'hbgv',
        'opgtr',
        'upgtr',
        'ggev3',
      ].includes(op)
    )
      length = '8ULL*n'
    else if (
      [
        'gecon',
        'pocon',
        'trcon',
        'gelsy',
        'geqp3',
        'heev',
        'hegv',
        'geev',
        'ggev',
      ].includes(op)
    )
      length = '8ULL*n'
    else if (/^(geqrt|tpqrt)$/.test(op)) length = '(size_t)nb*n'
    else if (/^(tpmqrt|gemqrt)$/.test(op)) length = '(size_t)nb*MAXIMUM(m,n)'
    else if (op === 'trsna')
      length = key === 'work' ? '(size_t)n*(n+6ULL)' : '2ULL*n'
    else if (/^(trexc|tgevc|trevc|tgsna)$/.test(op)) length = '8ULL*n+8'
    else if (op === 'gesvdx')
      length =
        key === 'iwork'
          ? '12ULL*MINIMUM(m,n)'
          : '17ULL*MINIMUM(m,n)*MINIMUM(m,n)'
    else if (op === 'bdsvdx') length = '14ULL*n'
    else if (op === 'tprfb') length = "(size_t)ldwork*(side=='L'?n:k)"
    else if (op === 'larfb') length = '(size_t)k*ldwork'
    else if (/^(larcm|lacrm)$/.test(op)) length = '2ULL*m*n'
    else if (op === 'bdsdc')
      length = key === 'work' ? '3ULL*n*n+4ULL*n' : '8ULL*n'
    else if (op === 'tgsyl') length = '6ULL+m+n'
    else if (/^(gelq2|[ou]pmtr|gbbrd)$/.test(op)) length = '2ULL*MAXIMUM(m,n)'
    else if (
      /^(.*rfs|.*svx|.*equb|.*con(_3)?|.*tri|.*trs2|.*evx(_2stage)?|.*gvx|.*bgst|.*btrd|.*pgv|.*ev_2stage|.*gv_2stage|stegr|stebz|pteqr|bdsqr|ggbal|ggsvd3|ggsvp3|hgeqz)$/.test(
        op,
      )
    )
      length = '8ULL*n+8'
    else throw Error('Unknown workspace ' + name + ' ' + key)
    alloc.push('TEMP(' + type + ',' + key + ',' + length + ');')
  }
  if (query) body.push(call(true), 'if(info) return info;')
  body.push(...alloc, (norm ? 'return ' : '') + call(false))
  if (op === 'gesvx' || op === 'gbsvx')
    body.push('*rpivot=' + (complex ? 'rwork' : 'work') + '[0];')
  if (op === 'gesvdx' || op === 'bdsvdx')
    body.push(
      'for(size_t i=1;i<12ULL*' +
        (op === 'gesvdx' ? 'MINIMUM(m,n)' : 'n') +
        ';i++) superb[i-1]=iwork[i];',
    )
  if (op === 'gesvd')
    body.push(
      'for(int i=1;i<MINIMUM(m,n);i++) superb[i-1]=' +
        (complex ? 'rwork[i-1]' : 'work[i]') +
        ';',
    )
  body.push(...restore)
  if (!norm) body.push('return info;')
  return (
    (norm ? real : 'int') +
    ' ' +
    fn.name +
    '(' +
    signature.join(', ') +
    '){\n    ' +
    body.join('\n    ') +
    '\n}\n'
  )
}
const note = '// Generated by node scripts/accelerate.ts\n'
const source = abi.map(generate)
writeFileSync('packages/accelerate/lapack.inc', note + source.join('\n'))
writeFileSync(
  'packages/accelerate/lapack.h',
  note +
    '#pragma once\n#include <vecLib/lapack.h>\n' +
    source.map((s) => s.split('{')[0] + ';\n').join(''),
)
