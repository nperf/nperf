// Each group lists the arrays whose contents LAPACKE makes observable.
export const solvers = new Map()
function group(names, writes) {
  for (const name of names.split(' ')) solvers.set(name, writes)
}
group('gelqf gelq2', 'a tau')
group('orglq unglq', 'a')
group('ormlq unmlq', 'c')
group('sgesv cgesv', 'a ipiv x iter')
group('hetrf', 'a ipiv')
group('hptrf', 'ap ipiv')
group('hetrs hetrs2 hptrs', 'b')
group('hesv', 'a ipiv b')
group('hpsv', 'ap ipiv b')
group('stedc steqr stev stevd sterf', 'd e z')

// Some toolkits ship only a subset of the generic dense drivers.
export function drivers(family) {
  switch (family) {
    case 'hetrf':
    case 'hptrf':
      return ['Xhetrf']
    case 'hetrs':
    case 'hetrs2':
    case 'hptrs':
      return ['Xhetrs']
    case 'hesv':
    case 'hpsv':
      return ['Xhetrf', 'Xhetrs']
    case 'stedc':
    case 'steqr':
    case 'stev':
    case 'stevd':
    case 'sterf':
      return ['Xstedc']
    default:
      return []
  }
}

group('gels', 'a b')
group('getrf getrf2 getf2 sytrf', 'a ipiv')
group('gesv sysv', 'a ipiv b')
group('posv', 'a b')
group('getrs potrs trtrs sytrs sytrs2', 'b')
group('getri potrf potrf2 potri lauum trtri sytri sytri2 laswp', 'a')
group('geqrf geqr2', 'a tau')
group('orgqr ungqr orgbr ungbr orgtr ungtr', 'a')
group('ormqr unmqr ormtr unmtr', 'c')
group('gebrd', 'a d e tauq taup')
group('sytrd hetrd', 'a d e tau')
group('gesvd', 'a s u vt superb')
group('geev', 'a wr wi w vr')
group('larft', 't')
group('gesdd', 'a s u vt')
group('trttp', 'ap')
group('tpttr', 'a')
group('ppsv', 'ap b')
group('pptrf pptri tptri sptri', 'ap')
group('pptrs tptrs sptrs pbtrs tbtrs', 'b')
group('pbsv', 'ab b')
group('pbtrf', 'ab')
group('spsv', 'ap ipiv b')
group('sptrf', 'ap ipiv')
group('sptrd hptrd', 'ap d e tau')
group('opgtr upgtr', 'q')
group('opmtr upmtr', 'c')
for (const p of ['s', 'h']) {
  group(`${p}pev ${p}pevd`, 'ap w z')
  group(`${p}pgv ${p}pgvd`, 'ap bp w z')
  group(`${p}bev ${p}bevd`, 'ab w z')
  group(p + 'pevx', 'ap w z m ifail')
  group(p + 'pgvx', 'ap bp w z m ifail')
}
for (const p of ['sy', 'he']) {
  group(`${p}evx ${p}evx_2stage`, 'a w z m ifail')
  group(`${p}evr ${p}evr_2stage`, 'a w z m isuppz')
  group(p + 'gvx', 'a b w z m ifail')
  group(
    [p + 'ev', p + 'evd', p + 'ev_2stage', p + 'evd_2stage'].join(' '),
    'a w',
  )
  group([p + 'gv', p + 'gvd', p + 'gv_2stage'].join(' '), 'a b w')
}

export function solver({ op, prefix, type, real, complex, emit, args }) {
  const has = (id) => args.some((a) => a.id === id)
  const p = prefix.toUpperCase()
  const dn = 'cusolverDn' + p
  const dtype = `CUDA_${complex ? 'C' : 'R'}${real === 'float' ? '_32F' : '_64F'}`
  const u = "(uplo=='U'?CUBLAS_FILL_MODE_UPPER:CUBLAS_FILL_MODE_LOWER)"
  const side = "(side=='L'?CUBLAS_SIDE_LEFT:CUBLAS_SIDE_RIGHT)"
  const trans = `(trans=='N'?CUBLAS_OP_N:trans=='T'?CUBLAS_OP_T:${complex ? 'CUBLAS_OP_C' : 'CUBLAS_OP_T'})`
  const diag = "(diag=='N'?CUBLAS_DIAG_NON_UNIT:CUBLAS_DIAG_UNIT)"
  const vectors =
    "(job=='V'?CUSOLVER_EIG_MODE_VECTOR:CUSOLVER_EIG_MODE_NOVECTOR)"
  const packed = has('ap') && !has('a')
  const band = has('ab')
  const order = /pmtr$/.test(op) ? "(side=='L'?m:n)" : 'n'
  const matrix = packed ? 'dev_ap' : band ? 'dev_ab' : 'dev_a'
  const a = `${matrix},${packed || band ? order : 'ld_a'}`
  const b = has('bp') ? 'dev_bp,n' : 'dev_b,ld_b'
  const native = {
    ppsv: 'posv',
    pptrf: 'potrf',
    pptri: 'potri',
    pptrs: 'potrs',
    pbsv: 'posv',
    pbtrf: 'potrf',
    pbtrs: 'potrs',
    tptri: 'trtri',
    tptrs: 'trtrs',
    tbtrs: 'trtrs',
    hptrf: 'hetrf',
    hptrs: 'hetrs',
    hpsv: 'hesv',
    sptrf: 'sytrf',
    spsv: 'sysv',
    sptri: 'sytri',
    sptrs: 'sytrs',
    sptrd: 'sytrd',
    hptrd: 'hetrd',
    opmtr: 'ormtr',
    upmtr: 'unmtr',
  }
  op = native[op] ?? op
  emit('void *info;')
  emit('RUN(stage(&call,&info,NULL,sizeof(int),1,1,1,COLUMN,0,0));')
  function run(name, args, query = args, suffix = '') {
    const fn = dn + name
    if (query !== null) {
      emit('int lwork;')
      emit(`LIB(SOLVER,${fn}_bufferSize(ctx->solver,${query},&lwork));`)
      emit('if (lwork<0) { status=INVALID; goto done; }')
      emit(`RUN(workspace(&call,sizeof(${type})*(size_t)lwork,0));`)
      args += `,call.workspace.data${name === 'getrf' ? '' : ',lwork'}${suffix}`
    }
    emit(`LIB(SOLVER,${fn}(ctx->solver,${args},info));`)
    emit('INFO();')
  }
  function generic(name, args) {
    emit('size_t device_bytes,host_bytes;')
    emit(
      `LIB(SOLVER,cusolverDnX${name}_bufferSize(ctx->solver,${args},&device_bytes,&host_bytes));`,
    )
    emit('RUN(workspace(&call,device_bytes,host_bytes));')
    emit(
      `LIB(SOLVER,cusolverDnX${name}(ctx->solver,${args},call.workspace.data,device_bytes,call.host_work,host_bytes${name === 'larft' ? '' : ',info'}));`,
    )
    if (name !== 'larft') emit('INFO();')
  }
  if (/^(sy|he|sp|hp|sb|hb)(ev|gv)/.test(op)) {
    const generalized = op.slice(2, 4) === 'gv'
    const selected = has('range')
    const fn =
      (complex ? 'he' : 'sy') +
      (generalized ? 'gvd' : 'evd') +
      (selected ? 'x' : '')
    const call = []
    if (generalized) call.push('(cusolverEigType_t)itype')
    call.push(vectors)
    if (selected) {
      emit("if (range=='V' && !(vl<vu)) {status=INVALID; goto done;}")
      emit('int found=0;')
      call.push(
        "range=='I'?CUSOLVER_EIG_RANGE_I:range=='V'?CUSOLVER_EIG_RANGE_V:CUSOLVER_EIG_RANGE_ALL",
      )
    }
    call.push(u, 'n', a)
    if (generalized) call.push(b)
    if (selected) call.push('vl,vu,il,iu,&found')
    call.push('dev_w')
    run(fn, call.join(','))
    if (selected) {
      emit('if (found<0 || found>n) {status=INVALID; goto done;} *m=found;')
      if (has('ifail')) emit("if(job=='V') memset(ifail,0,sizeof(int)*found);")
      if (has('isuppz'))
        emit(
          "if(job=='V') for(int i=0;i<found;i++){isuppz[2*i]=1;isuppz[2*i+1]=n;}",
        )
    }
    if (has('z'))
      emit(
        `if(job=='V' && ${selected ? 'found' : 'n'}) RUN(transfer(ctx,dev_z,${matrix},sizeof(${type})*n*${selected ? 'found' : 'n'},1,0,cudaMemcpyDeviceToDevice));`,
      )
    return
  }
  if (op === 'geev' || op === 'larft')
    emit('LIB(SOLVER,cusolverDnCreateParams(&call.params));')
  switch (op) {
    case 'sgesv':
    case 'cgesv': {
      // The mixed precision API takes bytes and returns iterations on the host.
      const fn = dn + op[0].toUpperCase() + 'gesv'
      const inputs = `ctx->solver,n,nrhs,${a},dev_ipiv,${b},dev_x,ld_x`
      emit('size_t bytes;')
      emit(`LIB(SOLVER,${fn}_bufferSize(${inputs},NULL,&bytes));`)
      emit('RUN(workspace(&call,bytes,0));')
      emit(`LIB(SOLVER,${fn}(${inputs},call.workspace.data,bytes,iter,info));`)
      emit('INFO();')
      return
    }
    case 'stedc':
    case 'steqr':
    case 'stev':
    case 'stevd':
    case 'sterf': {
      const mode = has('compz')
        ? "compz=='V'?CUSOLVER_EIG_COMP_V:compz=='I'?CUSOLVER_EIG_COMP_I:CUSOLVER_EIG_COMP_N"
        : has('job')
          ? "job=='V'?CUSOLVER_EIG_COMP_I:CUSOLVER_EIG_COMP_N"
          : 'CUSOLVER_EIG_COMP_N'
      const z = has('z') ? 'dev_z,n' : 'NULL,1'
      emit('LIB(SOLVER,cusolverDnCreateParams(&call.params));')
      return generic(
        'stedc',
        `call.params,${mode},n,${dtype.replace('_C_', '_R_')},dev_d,dev_e,${dtype},${z},${dtype}`,
      )
    }
    case 'hetrf':
    case 'hetrs':
    case 'hetrs2':
    case 'hesv': {
      emit('LIB(SOLVER,cusolverDnCreateParams(&call.params));')
      emit('void *piv64;')
      if (op === 'hetrf' || op === 'hesv') {
        emit('RUN(stage(&call,&piv64,ipiv,sizeof(int64_t),n,1,n,NARROW,1,0));')
        emit('{')
        generic('hetrf', `call.params,${u},n,${dtype},${a},piv64,${dtype}`)
        emit('}')
        if (op === 'hetrf') return
        emit('release(ctx,call.workspace); call.workspace=(Block){0};')
        emit('free(call.host_work); call.host_work=NULL;')
      } else emit('RUN(widen_pivots(&call,&piv64,n,ipiv));')
      return generic(
        'hetrs',
        `call.params,${u},n,nrhs,${dtype},${a},piv64,${dtype},${b}`,
      )
    }
    case 'gelqf':
    case 'gelq2':
    case 'orglq':
    case 'unglq':
    case 'ormlq':
    case 'unmlq':
    case 'gels': {
      // Factor A^H = QR for LQ. The stored LAPACK reflectors are the
      // conjugate transpose of the QR reflectors, with the same tau.
      const least = op === 'gels'
      const apply = op.endsWith('mlq')
      const adj = complex ? 'CUBLAS_OP_C' : 'CUBLAS_OP_T'
      const multiply = complex ? 'unmqr' : 'ormqr'
      const transpose = (src, dst, rows, cols) =>
        emit(
          `LIB(BLAS,cublas${p}geam(ctx->blas,${adj},${adj},${cols},${rows},&one,${src},${rows},&zero,${src},${rows},${dst},${cols}));`,
        )
      emit(type + ' one={1},zero={0};')
      emit(`int rows=ld_a,cols=${apply ? "side=='L'?m:n" : 'n'};`)
      emit('void *qr=dev_a;')
      if (least) emit('if (m<n) {')
      emit(
        `RUN(stage(&call,&qr,NULL,sizeof(${type}),rows,cols,rows,COLUMN,0,0));`,
      )
      transpose('dev_a', 'qr', 'rows', 'cols')
      if (least) emit('}')
      if (apply)
        return run(
          multiply,
          `${side},trans=='N'?${adj}:CUBLAS_OP_N,m,n,k,qr,cols,dev_tau,dev_c,ld_c`,
        )
      if (!least) {
        if (op.endsWith('glq'))
          run(complex ? 'ungqr' : 'orgqr', 'n,m,k,qr,n,dev_tau')
        else run('geqrf', 'n,m,qr,n,dev_tau', 'n,m,qr,n')
        transpose('qr', 'dev_a', 'cols', 'rows')
        return
      }
      emit("int high=m>n?m:n,low=m<n?m:n,over=(m<n)==(trans!='N');")
      emit('void *tau;')
      emit(`RUN(stage(&call,&tau,NULL,sizeof(${type}),low,1,low,COLUMN,0,0));`)
      emit('{')
      run('geqrf', 'high,low,qr,high,tau', 'high,low,qr,high')
      // INFO synchronizes the previous factorization before workspace reuse.
      emit('release(ctx,call.workspace); call.workspace=(Block){0}; }')
      emit('if(m<n){')
      transpose('qr', 'dev_a', 'cols', 'rows')
      emit('}')
      emit(
        `RUN(check_diagonal(ctx,qr,high,low,sizeof(${type}),sizeof(${real})));`,
      )
      const triangular = (operation) =>
        emit(
          `LIB(BLAS,cublas${p}trsm(ctx->blas,CUBLAS_SIDE_LEFT,CUBLAS_FILL_MODE_UPPER,${operation},CUBLAS_DIAG_NON_UNIT,low,nrhs,&one,qr,high,dev_b,ld_b));`,
        )
      emit('if(!over){')
      triangular(adj)
      emit(
        `if(high>low) LIB(RUNTIME,cudaMemset2D((char *)dev_b+sizeof(${type})*low,sizeof(${type})*high,0,sizeof(${type})*(high-low),nrhs)); }`,
      )
      run(
        multiply,
        `CUBLAS_SIDE_LEFT,over?${adj}:CUBLAS_OP_N,high,nrhs,low,qr,high,tau,dev_b,ld_b`,
      )
      emit('if(over){')
      triangular('CUBLAS_OP_N')
      emit('}')
      return
    }
    case 'geev': {
      if (!complex) {
        emit('void *eigen;')
        emit(`RUN(stage(&call,&eigen,NULL,sizeof(${real}),n,2,n,COLUMN,0,0));`)
      }
      const mode =
        "jobvr=='V'?CUSOLVER_EIG_MODE_VECTOR:CUSOLVER_EIG_MODE_NOVECTOR"
      generic(
        'geev',
        [
          'call.params',
          'CUSOLVER_EIG_MODE_NOVECTOR',
          mode,
          'n',
          dtype,
          a,
          dtype,
          complex ? 'dev_w' : 'eigen',
          dtype,
          'dev_vl,1',
          dtype,
          'dev_vr,ld_vr',
          dtype,
        ].join(','),
      )
      if (!complex) {
        for (const [id, offset] of [
          ['wr', '0'],
          ['wi', 'n'],
        ])
          emit(
            `RUN(transfer(ctx,dev_${id},(${real} *)eigen+${offset},sizeof(${real})*n,1,0,cudaMemcpyDeviceToDevice));`,
          )
      }
      return
    }
    case 'larft': {
      emit("if(storev=='R'){")
      emit('void *columns;')
      emit(`RUN(stage(&call,&columns,NULL,sizeof(${type}),n,k,n,COLUMN,0,0));`)
      emit(type + ' one={1},zero={0};')
      const transpose = complex ? 'CUBLAS_OP_C' : 'CUBLAS_OP_T'
      emit(
        `LIB(BLAS,cublas${p}geam(ctx->blas,${transpose},${transpose},n,k,&one,dev_v,ld_v,&zero,dev_v,ld_v,columns,n));`,
      )
      emit('dev_v=columns; ld_v=n; }')
      return generic(
        'larft',
        [
          'call.params',
          "direct=='F'?CUBLAS_DIRECT_FORWARD:CUBLAS_DIRECT_BACKWARD",
          'CUBLAS_STOREV_COLUMNWISE',
          'n,k',
          dtype,
          'dev_v,ld_v',
          dtype,
          'dev_tau',
          dtype,
          'dev_t,ld_t',
          dtype,
        ].join(','),
      )
    }
    case 'tpttr':
    case 'trttp':
      emit(
        `LIB(BLAS,cublas${p}${op}(ctx->blas,${u},n,${op === 'tpttr' ? 'dev_ap,' + a : a + ',dev_ap'}));`,
      )
      return
    case 'opgtr':
    case 'upgtr':
      run(complex ? 'ungtr' : 'orgtr', `${u},n,${a},dev_tau`)
      emit(
        `RUN(transfer(ctx,dev_q,dev_ap,sizeof(${type})*n*n,1,0,cudaMemcpyDeviceToDevice));`,
      )
      return
    case 'getrf':
    case 'getrf2':
    case 'getf2':
    case 'gesv': {
      const args = `${op === 'gesv' ? 'n' : 'm'},n,${a}`
      run('getrf', args, args, ',dev_ipiv')
      if (op === 'gesv')
        run('getrs', `CUBLAS_OP_N,n,nrhs,${a},dev_ipiv,${b}`, null)
      return
    }
    case 'getri':
      emit('void *inverse;')
      emit(`RUN(identity(&call,&inverse,n,sizeof(${type}),sizeof(${real})));`)
      emit(
        `status = singular(a,n,lda,sizeof(${type}),sizeof(${real})); if(status) goto done;`,
      )
      run('getrs', `CUBLAS_OP_N,n,n,${a},dev_ipiv,inverse,n`, null)
      emit(
        `RUN(transfer(ctx,dev_a,inverse,sizeof(${type})*n*n,1,0,cudaMemcpyDeviceToDevice));`,
      )
      return
    case 'getrs':
      return run(op, `${trans},n,nrhs,${a},dev_ipiv,${b}`, null)
    case 'laswp':
      emit(`LIB(SOLVER,${dn}laswp(ctx->solver,n,${a},k1,k2,dev_ipiv,incx));`)
      return
    case 'trtri':
      return generic(op, `${u},${diag},n,${dtype},${a}`)
    case 'trtrs':
      if (packed || band)
        emit(
          `if(diag=='N'){ Operand *arg=&call.args[0]; status=singular(arg->packed,n,n,sizeof(${type}),sizeof(${real})); if(status) goto done; }`,
        )
      else
        emit(
          `if (diag=='N') { status=singular(a,n,lda,sizeof(${type}),sizeof(${real})); if(status) goto done; }`,
        )
      emit(type + ' one = {1};')
      emit(
        `LIB(BLAS,cublas${p}trsm(ctx->blas,CUBLAS_SIDE_LEFT,${u},${trans},${diag},n,nrhs,&one,${a},${b}));`,
      )
      return
    case 'potrs':
      return run(op, `${u},n,nrhs,${a},${b}`, null)
    case 'posv':
    case 'potrf':
    case 'potrf2':
    case 'potri':
    case 'lauum':
      run(op === 'posv' || op === 'potrf2' ? 'potrf' : op, `${u},n,${a}`)
      if (op === 'posv') run('potrs', `${u},n,nrhs,${a},${b}`, null)
      return
    case 'sytrf':
    case 'sysv':
    case 'sytrs':
    case 'sytrs2':
      if (op === 'sytrf' || op === 'sysv')
        run('sytrf', `${u},n,${a},dev_ipiv`, 'n,' + a)
      if (op === 'sytrf') return
      emit('void *piv64;')
      if (op === 'sysv') {
        emit(
          'RUN(transfer(ctx,ipiv,dev_ipiv,sizeof(int)*n,1,0,cudaMemcpyDeviceToHost));',
        )
        emit('release(ctx,call.workspace); call.workspace=(Block){0};')
      }
      emit('RUN(widen_pivots(&call,&piv64,n,ipiv));')
      return generic('sytrs', `${u},n,nrhs,${dtype},${a},piv64,${dtype},${b}`)
    case 'sytri':
    case 'sytri2':
      return run('sytri', `${u},n,${a},dev_ipiv`)
    case 'geqrf':
    case 'geqr2':
      return run('geqrf', `m,n,${a},dev_tau`, 'm,n,' + a)
    case 'orgqr':
    case 'ungqr':
      return run(op, `m,n,k,${a},dev_tau`)
    case 'orgbr':
    case 'ungbr':
      return run(
        op,
        `vect=='Q'?CUBLAS_SIDE_LEFT:CUBLAS_SIDE_RIGHT,m,n,k,${a},dev_tau`,
      )
    case 'ormqr':
    case 'unmqr':
      return run(op, `${side},${trans},m,n,k,${a},dev_tau,dev_c,ld_c`)
    case 'ormtr':
    case 'unmtr':
      return run(op, `${side},${u},${trans},m,n,${a},dev_tau,dev_c,ld_c`)
    case 'orgtr':
    case 'ungtr':
      return run(op, `${u},n,${a},dev_tau`)
    case 'gebrd':
      return run(op, `m,n,${a},dev_d,dev_e,dev_tauq,dev_taup`, 'm,n')
    case 'sytrd':
    case 'hetrd':
      return run(op, `${u},n,${a},dev_d,dev_e,dev_tau`)
    case 'gesvd':
    case 'gesdd': {
      // cuSOLVER requires rows >= columns. For a wide matrix use A^T
      // and transpose the two swapped factors back (also for complex A).
      const jobs = op === 'gesdd' ? 'job,job' : 'm<n?jobvt:jobu,m<n?jobu:jobvt'
      const dims = 'm<n?n:m,m<n?m:n'
      const out =
        'm<n?dev_vt:dev_u,m<n?ld_vt:ld_u,m<n?dev_u:dev_vt,m<n?ld_u:ld_vt'
      return run(
        'gesvd',
        `${jobs},${dims},${a},dev_s,${out}`,
        dims,
        op === 'gesvd' ? ',dev_superb' : ',NULL',
      )
    }
    default:
      throw Error(op)
  }
}
