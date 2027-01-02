// The public declarations give argument order and precision. Reuse the CPU
// plugins for validated extents, flag domains, comparisons and pivot checks.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { cblas } from '@nperf/blas/bindgen'
import { lapacke } from '@nperf/lapack/bindgen'
import { drivers, solver, solvers } from './solver.mjs'

const types = { s: 'float', d: 'double', c: 'cuComplex', z: 'cuDoubleComplex' }
const scalars = new Set(['alpha', 'beta', 's', 'c', 'b2', 'vl', 'vu', 'abstol'])
const flags = {
  transA: 'transA==111?CUBLAS_OP_N:transA==112?CUBLAS_OP_T:CUBLAS_OP_C',
  transB: 'transB==111?CUBLAS_OP_N:transB==112?CUBLAS_OP_T:CUBLAS_OP_C',
  uplo: 'uplo==121?CUBLAS_FILL_MODE_UPPER:CUBLAS_FILL_MODE_LOWER',
  side: 'side==141?CUBLAS_SIDE_LEFT:CUBLAS_SIDE_RIGHT',
  diag: 'diag==132?CUBLAS_DIAG_UNIT:CUBLAS_DIAG_NON_UNIT',
}
function size(x) {
  if (typeof x !== 'object') return String(x)
  if (x.when) {
    const value = typeof x.equals === 'string' ? `'${x.equals}'` : x.equals
    return `(${x.when}==${value}?${size(x.then)}:${size(x.otherwise)})`
  }
  const [[op, [left, right]]] = Object.entries(x)
  const a = size(left),
    b = size(right)
  if (op === 'min' || op === 'max')
    return `(${a}${op === 'min' ? '<' : '>'}${b}?${a}:${b})`
  const sign = { multiply: '*', add: '+', divide: '/', subtract: '-' }[op]
  if (!sign) throw Error(op)
  return `((size_t)${a}${sign}${b})`
}
function matrix(shape) {
  if (shape.count.when !== 'layout' || shape.width.when !== 'layout')
    throw Error(JSON.stringify(shape))
  return [
    size(shape.count.then),
    size(shape.width.then),
    shape.stride,
    'layout',
  ]
}

const output = {
  axpy: 'y',
  copy: 'y',
  scal: 'x',
  real_scal: 'x',
  swap: 'x y',
  rot: 'x y',
  rotm: 'x y',
  rotg: 'a b c s',
  rotmg: 'd1 d2 b1 p',
  dotu_sub: 'output',
  dotc_sub: 'output',
  gemv: 'y',
  gbmv: 'y',
  symv: 'y',
  hemv: 'y',
  sbmv: 'y',
  hbmv: 'y',
  spmv: 'y',
  hpmv: 'y',
  trmv: 'x',
  trsv: 'x',
  tbmv: 'x',
  tbsv: 'x',
  tpmv: 'x',
  tpsv: 'x',
  ger: 'a',
  geru: 'a',
  gerc: 'a',
  syr: 'a',
  her: 'a',
  syr2: 'a',
  her2: 'a',
  spr: 'ap',
  spr2: 'ap',
  hpr: 'ap',
  hpr2: 'ap',
  trmm: 'b',
  trsm: 'b',
  gemm: 'c',
  symm: 'c',
  hemm: 'c',
  syrk: 'c',
  syr2k: 'c',
  herk: 'c',
  her2k: 'c',
}
function blas({ short, op, args, type, real, scalar, emit, device, mixed }) {
  const name = mixed
    ? 'Ddot'
    : short.replace('_sub', '').replace(/^./, (c) => c.toUpperCase())
  const call = []
  for (const { id, array } of args) {
    if (id === 'layout') continue
    if (flags[id]) call.push(flags[id])
    else if (id.startsWith('ld')) call.push('ld_' + id.slice(2))
    else if (id === 'incx' || id === 'incy') call.push('1')
    else if (op === 'rotmg' || op === 'rotg' || id === 'p')
      call.push(array ? id : '&' + id)
    else if (id === 'output') {
      emit(type + ' dot_result;')
      call.push('&dot_result')
    } else if (id === 'alpha' || id === 'beta') {
      if (mixed) continue
      if (array) {
        emit(`${type} h_${id}; memcpy(&h_${id},${id},sizeof h_${id});`)
        call.push('&h_' + id)
      } else call.push('&' + id)
    } else if (array) call.push(device(id))
    else call.push(scalars.has(id) ? '&' + id : id)
  }
  if (op === 'trmm') call.push('dev_b', 'ld_b')
  if (scalar) {
    emit((op === 'iamax' ? 'int' : mixed ? 'double' : real) + ' result;')
    call.push('&result')
  }
  emit(`LIB(BLAS,cublas${name}(ctx->blas,${call.join(',')}));`)
  if (scalar) {
    emit('ctx->downloads += sizeof result;')
    emit(
      `*answer = ${
        op === 'iamax'
          ? 'result-1'
          : op === 'sdsdot'
            ? '(float)(result+alpha)'
            : 'result'
      };`,
    )
  }
  if (op.endsWith('_sub'))
    emit(
      'memcpy(output,&dot_result,sizeof dot_result); ctx->downloads+=sizeof dot_result;',
    )
}

const root = process.env.CUDA_HOME ?? process.env.CUDA_PATH ?? '/usr/local/cuda'
// Importing the catalog for coverage must not change an installed build.
const report = !import.meta.main
export function declarations(header) {
  return new Set(
    Array.from(header.matchAll(/\bcusolverDn(\w+)\s*\(/g), (m) => m[1]),
  )
}
const sdk = report
  ? null
  : declarations(readFileSync(root + '/include/cusolverDn.h', 'utf8'))
export const metadata = {}
const header = ['#pragma once', '#include "../gpu.h"']
const source = []
for (const [kind, plugin] of [
  ['blas', cblas],
  ['lapack', lapacke],
]) {
  const lap = kind === 'lapack'
  const api = readFileSync(`../${kind}/api.d.ts`, 'utf8')
  for (const [, name, params, returns] of api.matchAll(
    /^export declare function ((?:cblas_|LAPACKE_)\w+)\((.*)\): (number|void);/gm,
  )) {
    if (!plugin.symbols.includes(name)) continue
    const short = name.slice(lap ? 8 : 6)
    const mixed = ['sdsdot', 'dsdot'].includes(short)
    // Index reductions and complex norms encode the result type first.
    const prefix =
      !lap && /^(i[sdcz]amax|[sd][cz](asum|nrm2))$/.test(short)
        ? short[1]
        : short[0]
    const type = types[prefix],
      complex = 'cz'.includes(prefix)
    const real = mixed || 'sc'.includes(prefix) ? 'float' : 'double'
    const family = short.slice(1)
    if (lap && !solvers.has(family)) continue
    const requires = lap ? drivers(family) : []
    if (!report && requires.some((fn) => !sdk.has(fn))) continue
    const scalar = !lap && returns === 'number'
    const args = params.split(', ').map((pair) => {
      const [id, ts] = pair.split(': ')
      const array = ts.endsWith('Array')
      const base = ts === 'Int32Array' ? 'int' : real
      const c = array
        ? base + ' *'
        : ts.startsWith('"')
          ? 'char'
          : scalars.has(id)
            ? real
            : 'int'
      return { id, ts, array, c }
    })
    const rule = plugin.describe({
      name,
      parameters: args.map(({ id, c }) => ({ name: id, type: c })),
    })
    if (lap && family === 'geev') {
      rule.parameters.jobvl.values = ['N']
      rule.buffers.vl = { count: 1 }
    }
    const op = rule.family.replace(/^complex_/, '')
    const writes = (lap ? solvers.get(family) : (output[op] ?? '')).split(' ')
    const body = []
    const emit = (line) => body.push('    ' + line)
    const decl = ['GpuContext *ctx']
    const stage = []
    const device = (id) => 'dev_' + id
    for (const { id, c, array, ts } of args) {
      const writable = writes.includes(id)
      decl.push(`${array && !writable ? 'const ' : ''}${c} ${id}`)
      if (!array) continue
      const shape = rule.buffers[id]
      if (!shape) throw Error(`${name} ${id}`)
      if (lap) rule.buffers[id] = { ...shape }
      if (
        lap &&
        complex &&
        ts !== 'Int32Array' &&
        (!['w', 'd', 'e', 's', 'superb'].includes(id) || family === 'geev')
      )
        rule.buffers[id].components = 2
      // cuSOLVER writes eigenvalue counts on the host. The adapter supplies
      // LAPACK's auxiliary support/failure indices after successful execution.
      if (lap && ['m', 'isuppz', 'ifail', 'iter'].includes(id)) continue
      if (id === 'ipiv' && requires.length) continue
      if (
        !lap &&
        (['alpha', 'beta', 'p', 'output'].includes(id) ||
          ['rotmg', 'rotg'].includes(op))
      )
        continue
      const bytes = `sizeof(${
        mixed
          ? 'double'
          : rule.buffers[id].components === 2
            ? type
            : c.slice(0, -2)
      })`
      emit(`void *dev_${id};`)
      if (
        lap &&
        ['ap', 'ab', 'bp'].includes(id) &&
        !['tpttr', 'trttp'].includes(op)
      ) {
        const order = /pmtr$/.test(op) ? "(side=='L'?m:n)" : 'n'
        const band = id === 'ab' ? 'ldab,kd' : '0,' + order
        stage.push(
          `RUN(triangle(&call,&dev_${id},${id},${bytes},layout,uplo,${order},${band},${Number(writable)}));`,
        )
        continue
      }
      if (!lap && id === 'a' && /^(gbmv|hbmv|sbmv|tbmv|tbsv)$/.test(op)) {
        const dims =
          op === 'gbmv' ? 'm,n,kl,ku' : 'n,n,uplo==121?0:k,uplo==121?k:0'
        emit(`int ld_a = ${size(shape.width)};`)
        stage.push(`RUN(band(&call,&dev_a,a,${bytes},layout,${dims},lda));`)
        continue
      }
      let dims
      if (id === 'a' && requires.includes('Xhetrf')) {
        emit('int ld_a = n;')
        stage.push(
          `RUN(stage(&call,&dev_a,a,${bytes},n,n,lda,layout==ROW?DENSE_ROW:DENSE_COLUMN,1,1));`,
        )
        stage.push("call.args[call.count-1].upper = uplo=='U';")
        continue
      }
      if (shape.width) {
        dims = matrix(shape)
        if (lap && ['gesvd', 'gesdd'].includes(op)) {
          const [rows, cols, ld] = dims
          dims = [
            `m<n?${cols}:${rows}`,
            `m<n?${rows}:${cols}`,
            ld,
            'm<n?(layout==ROW?COLUMN:ROW):layout',
          ]
        }
        if (!['z', 'q'].includes(id)) emit(`int ld_${id} = ${dims[0]};`)
      } else if (id === 'ap')
        dims = [
          size(shape.count),
          1,
          'n',
          lap
            ? "layout==101?(uplo=='U'?PACK_UPPER:PACK_LOWER):COLUMN"
            : 'layout==101?uplo:COLUMN',
        ]
      else if (mixed) dims = ['n', 1, shape.stride, 'WIDEN']
      else dims = [1, size(shape.count), shape.stride ?? 1, 'COLUMN']
      let upload = '1'
      if (!lap && op === 'copy' && id === 'y') upload = '0'
      if (
        !lap &&
        writable &&
        /^(gemm|symm|hemm|gemv|gbmv|symv|hemv|sbmv|hbmv|spmv|hpmv)$/.test(op)
      )
        upload = complex ? 'beta[0]!=0 || beta[1]!=0' : 'beta!=0'
      stage.push(
        `RUN(stage(&call,&dev_${id},${id},${bytes},${dims.join(',')},${Number(writable)},${upload}));`,
      )
    }
    if (scalar) {
      decl.push('double *answer')
      rule.buffers.answer = { count: 1 }
    }
    const signature = `int nv_${name}(${decl.join(', ')})`
    header.push(signature + ';')
    metadata['nv_' + name] = {
      kind,
      requires,
      name,
      params:
        family === 'geev'
          ? params.replace('jobvl: "V" | "N"', 'jobvl: "N"')
          : params,
      returns,
      scalar,
      rule,
    }
    emit('if (!current(ctx)) return INVALID;')
    if (lap)
      emit('if (!ctx->solver) CHECK(SOLVER,cusolverDnCreate(&ctx->solver));')
    emit('Call call = {.ctx=ctx};')
    emit('int status = 0;')
    stage.forEach(emit)
    const options = {
      op,
      short,
      args,
      type,
      prefix,
      real,
      scalar,
      emit,
      device,
      mixed,
      complex,
    }
    if (lap) solver(options)
    else blas(options)
    source.push(
      signature + ' {',
      ...body,
      'done:',
      '    return complete(&call,status);',
      '}',
    )
  }
}
if (!report) {
  mkdirSync('build', { recursive: true })
  writeFileSync('build/adapters.h', header.join('\n') + '\n')
  writeFileSync('build/adapters.inc', source.join('\n') + '\n')
  writeFileSync('build/adapters.json', JSON.stringify(metadata))
}
