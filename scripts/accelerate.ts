// Run on macOS after generating the OpenBLAS ABI. Use the same checked
// shapes for row-major conversion and the SDK signatures for workspace order.
import { readFileSync, writeFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import type { Binding, Size } from '@nperf/bindgen'
import { optional } from '../packages/lapack/src/index.ts'
import { accelerateMinimumOS, guardedAccelerate, unavailableStatus } from './accelerate-policy.mjs'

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
).filter(
  // Accelerate has no matrix generators.
  ({ name }: Binding) =>
    !optional.test(name) || header.includes('\n' + name.slice(8) + '_('),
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
  if ('subtract' in s) return '(' + s.subtract.map(size).join('-') + ')'
  if ('divide' in s) return '(' + s.divide.map(size).join('/') + ')'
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
  // Fortran reads row-major partitions directly when TRANS is T.
  if (/^((or|un)bdb|(or|un)csd|bbcsd)$/.test(op))
    body.push("if(layout==101){trans='T'; layout=102;}")
  const signature = fn.args.map((a) => {
    if (a.callback)
      return (
        'int (*' + a.id + ')(' +
        a.callback.types +
        ')'
      )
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
  const guarded = guardedAccelerate.has(fn.name)
  const minimum = guarded ? accelerateMinimumOS : op === 'trsyl3' ? '15.0' : undefined
  if (minimum)
    body.unshift('if(__builtin_available(macOS ' + minimum + ',*)) {')
  // Only test builds may force the guarded branch on a new OS.
  if (guarded)
    body.unshift('#ifdef NP_TEST_ACCELERATE_RESTRICTED', 'return ' + unavailableStatus + ';', '#endif')
  if (!norm) body.push('int info=0;')
  const twoQueries = /^(gesvdq|trsyl3)$/.test(op)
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
      if (p === 'ifail' && op === 'stein') p = 'ifailv'
      if (p === 'side' && op === 'hsein') p = 'job'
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
      if (a?.callback) return '(void *)' + p
      // Fortran takes complex scalars by address, like every other scalar.
      if (a) return (a.array && !a.complex ? '' : '&') + p
      if (p === 'info') return '&info'
      if (!/^(l?[ircb]?work|(ld)?swork|tau|phi)$/.test(p)) throw Error(name + ': ' + p)
      if (p.startsWith('l')) return '&' + p
      return query ? (twoQueries ? 'q' : '&q') + p : p
    }) +
    ');'
  // GEJSV and GESVJ have fixed workspace formulas. Older versions reject queries.
  const fixed = /^(gejsv|gesvj)$/.test(op)
  const query =
    !fixed && ['lwork', 'lrwork', 'liwork'].some((p) => params.includes(p)) ||
    op === 'trsyl3'
  if (params.includes('ldwork'))
    body.push(
      op === 'trsna'
        ? 'int ldwork=n;'
        : op === 'tprfb'
          ? "int ldwork=side=='L'?k:m;"
          : 'int ldwork=MAXIMUM(m,n);',
    )
  for (const key of ['work', 'cwork', 'rwork', 'iwork', 'bwork', 'swork', 'tau']) {
    if (fn.args.some((a) => a.id === key)) continue
    if (!params.includes(key)) continue
    const declaration = match[1].split(',')[params.indexOf(key)]
    const type =
      declaration.includes('__LAPACK_int') ||
      declaration.includes('__LAPACK_bool')
        ? 'int'
        : declaration.includes('_complex')
          ? declaration.includes('float')
            ? '__LAPACK_float_complex'
            : '__LAPACK_double_complex'
          : declaration.includes('float')
            ? 'float'
            : 'double'
    if (key === 'swork' && op === 'trsyl3') {
      body.push(type + ' qswork[2]={0};', 'int ldswork=-1;')
      alloc.push('ldswork=(int)qswork[0];', 'if(ldswork<1) ldswork=1;')
      alloc.push(
        'TEMP(' + type + ',swork,(size_t)ldswork*MAXIMUM(1,(size_t)qswork[1]));',
      )
      continue
    }
    if (fixed) {
      const length =
        key === 'iwork'
          ? 'm+3ULL*n+4'
          : op === 'gesvj' || (complex && key === 'rwork')
            ? '2ULL*m+3ULL*n+7'
            : '2ULL*m+2ULL*n*n+7ULL*n+7'
      const lkey = key === 'cwork' ? 'lwork' : 'l' + key
      if (params.includes(lkey)) {
        body.push('if(' + length + '>INT_MAX) return -1010;')
        body.push('int ' + lkey + '=(int)(' + length + ');')
      }
      alloc.push('TEMP(' + type + ',' + key + ',' + length + ');')
      continue
    }
    const lkey = key === 'cwork' && !params.includes('lcwork') ? 'lwork' : 'l' + key
    const hasLength = params.includes(lkey)
    if (query)
      body.push(type + ' q' + key + (twoQueries ? '[2]' : '') + '={0};')
    if (hasLength) body.push('int ' + lkey + '=-1;')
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
          (twoQueries ? ',q' : ',&q') +
          key +
          ',sizeof(' +
          val +
          '));',
      )
      alloc.push(
        'if(!(' + val + '>=1 && (double)' + val + '<=INT_MAX)) return -1010;',
      )
      if (hasLength) alloc.push(lkey + '=(int)' + val + ';')
      if (op === 'gesvdq' && key === 'rwork')
        alloc.push('lrwork=MAXIMUM(2,lrwork);')
      // The query omits workspace for the bisection fallback.
      if (/bevx_2stage$/.test(op) && key === 'work')
        alloc.push(
          'if(lwork>INT_MAX-7LL*n) return -1010;',
          'lwork+=7*n;',
        )
      length = hasLength ? lkey : '(size_t)' + val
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
    else if (/^(sy|he)tri2x$/.test(op))
      length = '((size_t)n+nb+1)*((size_t)nb+3)'
    else if (/^[sc](gesv|posv)$/.test(op))
      length =
        key === 'swork' ? '(size_t)n*((size_t)n+nrhs)' : '(size_t)n*nrhs'
    else if (/^(gees|gges)(3|x)?$/.test(op)) length = '8ULL*n'
    else if (op === 'hsein')
      length = key === 'work' ? '(size_t)n*(n+2ULL)' : 'n'
    else if (op === 'stein') length = '5ULL*n'
    else if (op === 'tgsja') length = '2ULL*n'
    else if (op === 'geqpf') length = '3ULL*n'
    else if (/^ggsv[dp]$/.test(op)) length = '4ULL*MAXIMUM(MAXIMUM(m,n),p)'
    else if (/^(orbdb|unbdb|bbcsd)$/.test(op)) length = 'q'
    else if (/^(or|un)csd(2by1)?$/.test(op)) length = 'm'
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
  if (op === 'gesvj')
    alloc.push((complex ? 'rwork' : 'work') + '[0]=stat[0];')
  if (query) body.push(call(true), 'if(info) return info;')
  body.push(...alloc, (norm ? 'return ' : '') + call(false))
  if (op === 'gejsv' || op === 'gesvj')
    body.push(
      'memcpy(stat,' +
        (complex ? 'rwork' : 'work') +
        ',' +
        (op === 'gejsv' ? 7 : 6) +
        '*sizeof(*stat));',
    )
  if (op === 'gejsv') body.push('memcpy(istat,iwork,3*sizeof(int));')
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
  if (minimum) body.push('}', 'return ' + unavailableStatus + ';')
  if (name === 'zlassq') {
    // LAPACK's scaled sum of squares is identical over the real and imaginary
    // components. Do not enter the problematic Accelerate complex routine.
    body.splice(0, body.length, 'return np_zlassq(n,x,incx,scale,sumsq);')
  }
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
    '#pragma once\n#define NP_ADAPTERS\n#include <vecLib/lapack.h>\n' +
    source.map((s) => s.split('{')[0] + ';\n').join(''),
)
