import { job } from './cache.js'
import type { Compiler } from './index.js'

export function source(...[code, scalar, double]: Parameters<Compiler>) {
  const type = double ? 'double' : 'float'
  const params = scalar.map((s, i) =>
    s ? type + ' a' + i : 'const ' + type + ' *a' + i,
  )
  const signature = ['int n', type + ' *out', ...params].join(',')
  const args = ['n', 'out', ...scalar.map((_, i) => 'a' + i)].join(',')
  // All identifiers are generated here. Only validated numeric constants and
  // fixed operators reach the C source.
  function body(vector: boolean) {
    const lines: string[] = []
    const stack: string[] = []
    code.forEach((op, i) => {
      let value: string
      if (typeof op === 'number')
        value = '(T)(' + (Object.is(op, -0) ? '-0.0' : op.toExponential()) + ')'
      else if (typeof op === 'object') {
        const a = 'a' + op.input
        if (scalar[op.input]) value = a
        else if (vector) {
          lines.push(`V v${i}; __builtin_memcpy(&v${i}, ${a}+p, sizeof(V));`)
          stack.push('v' + i)
          return
        } else value = a + '[p]'
      } else {
        const x = stack.pop()!
        if (op === 'neg') value = '-' + x
        else if (op === 'abs' || op === 'sqrt') {
          const f =
            '__builtin_' +
            (op === 'abs' ? 'fabs' : 'sqrt') +
            (double ? '' : 'f')
          if (vector) {
            lines.push(
              `V v${i}; for(int j=0;j<lanes;j++) v${i}[j]=${f}(${x}[j]);`,
            )
            stack.push('v' + i)
            return
          }
          value = f + '(' + x + ')'
        } else value = stack.pop()! + op + x
      }
      lines.push((vector ? 'V' : 'T') + ' v' + i + ' = ' + value + ';')
      stack.push('v' + i)
    })
    lines.push(
      vector
        ? '__builtin_memcpy(out+p,&' + stack[0] + ',sizeof(V));'
        : 'out[p]=' + stack[0] + ';',
    )
    return lines.join('\n')
  }
  // Diagnostic caps never bypass runtime CPU checks. The generated header
  // is part of the cache key, including any loop tuning.
  const bits = Number(process.env.NPERF_SIMD_BITS ?? 512)
  const unroll = Number(process.env.NPERF_UNROLL ?? 0)
  if (![128, 256, 512].includes(bits) || ![0, 1, 2, 4, 8].includes(unroll))
    throw RangeError('Invalid SIMD width or unroll factor')
  const pragma = unroll ? '#pragma clang loop unroll_count(' + unroll + ')' : ''
  function loop(bits: number) {
    return `static inline void map${bits}(${signature}){
   enum { lanes=${bits / (double ? 64 : 32)} };
   typedef T V __attribute__((ext_vector_type(lanes)));
   unsigned p=0;
   ${pragma}
   for(;p+lanes<=(unsigned)n;p+=lanes){${body(true)}}
   for(;p<(unsigned)n;++p){${body(false)}}
   }`
  }
  const header = `typedef ${type} T;
 #pragma clang fp contract(off)
 ${loop(128)}
 #if defined(__x86_64__) && ${bits} >= 256
 __attribute__((target("avx2")))
 ${loop(256)}
 #endif
 #if defined(__x86_64__) && ${bits} >= 512
 __attribute__((target("avx512f")))
 ${loop(512)}
 #endif
 static inline void run(${signature}){
 #if defined(__x86_64__) && ${bits} >= 512
 if(__builtin_cpu_supports("avx512f")){map512(${args});return;}
 #endif
 #if defined(__x86_64__) && ${bits} >= 256
 if(__builtin_cpu_supports("avx2")){map256(${args});return;}
 #endif
 map128(${args});
 }`
  return job(header, [
    'run.out=n',
    ...scalar.flatMap((s, i) => (s ? [] : ['run.a' + i + '=n'])),
  ])
}
