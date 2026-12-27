// Compiled once, then appended to the generated module by the plugin.
declare const nperf_fft_create: (
  kind: number,
  n: number,
  bits: number,
) => object
declare const nperf_fft_destroy: (handle: object) => void
type Samples = Float32Array | Float64Array
type Execute = (
  handle: object,
  ni: number,
  input: Samples,
  no: number,
  output: Samples,
) => number
declare const nperf_fft_f32: Execute, nperf_fft_f64: Execute
export type Transform = 'fft' | 'ifft' | 'rfft' | 'irfft'
export type Precision = 'float32' | 'float64'
export interface Plan<T extends Samples> {
  readonly kind: Transform
  readonly n: number
  readonly precision: Precision
  /** Run this plan into an optional matching output buffer. */
  execute(input: T, output?: T): T
  /** Release native resources. Safe to call more than once. */
  dispose(): void
}

/**
 * Create a reusable transform plan. Call execute for each input and dispose when finished.
 * @param kind - fft or ifft for complex data, rfft or irfft for real data.
 * @param n - Signal length in samples, from 1 to 2²⁶. Count complex pairs as one sample.
 * @param precision - Array precision. Defaults to float64.
 * @returns A plan with execute and dispose methods.
 */
export function plan(
  kind: Transform,
  n: number,
  precision: 'float32',
): Plan<Float32Array>
/**
 * Create a reusable transform plan. Call execute for each input and dispose when finished.
 * @param kind - fft or ifft for complex data, rfft or irfft for real data.
 * @param n - Signal length in samples, from 1 to 2²⁶. Count complex pairs as one sample.
 * @param precision - Array precision. Defaults to float64.
 * @returns A plan with execute and dispose methods.
 */
export function plan(
  kind: Transform,
  n: number,
  precision?: 'float64',
): Plan<Float64Array>
/**
 * Create a reusable transform plan. Call execute for each input and dispose when finished.
 * @param kind - fft or ifft for complex data, rfft or irfft for real data.
 * @param n - Signal length in samples, from 1 to 2²⁶. Count complex pairs as one sample.
 * @param precision - Array precision. Defaults to float64.
 * @returns A plan with execute and dispose methods.
 */
export function plan(
  kind: Transform,
  n: number,
  precision: Precision,
): Plan<Float32Array> | Plan<Float64Array>
export function plan(
  kind: Transform,
  n: number,
  precision: Precision = 'float64',
): Plan<Samples> {
  const code = ['fft', 'ifft', 'rfft', 'irfft'].indexOf(kind)
  if (code < 0 || (precision !== 'float32' && precision !== 'float64'))
    throw TypeError('Invalid FFT kind or precision')
  if (!Number.isInteger(n) || n < 1 || n > 2 ** 26)
    throw RangeError('FFT length must be an integer from 1 to 2^26')
  const single = precision === 'float32'
  const Type = single ? Float32Array : Float64Array
  const run = single ? nperf_fft_f32 : nperf_fft_f64
  const bins = 2 * (Math.floor(n / 2) + 1)
  const ni = kind === 'rfft' ? n : kind === 'irfft' ? bins : 2 * n
  const no = kind === 'irfft' ? n : kind === 'rfft' ? bins : 2 * n
  const handle = nperf_fft_create(code, n, single ? 32 : 64)
  let live = true
  return {
    kind,
    n,
    precision,
    execute(input, output) {
      if (!live) throw Error('FFT plan is disposed')
      if (
        !(input instanceof Type) ||
        (output !== undefined && !(output instanceof Type))
      )
        throw TypeError('Expected matching floating-point arrays')
      if (input.length !== ni || (output !== undefined && output.length !== no))
        throw RangeError(
          'Expected ' + ni + ' input and ' + no + ' output elements',
        )
      const out = output ?? new Type(no)
      if (run(handle, ni, input, no, out) !== 0)
        throw Error('Incompatible FFT plan')
      return out
    },
    dispose() {
      if (live) nperf_fft_destroy(handle)
      live = false
    },
  }
}

interface TransformFn {
  (input: Float32Array, output?: Float32Array): Float32Array
  (input: Float64Array, output?: Float64Array): Float64Array
}

// One cached plan per operation. Explicit plans never participate in this cache.
const cache = new Map<Transform, Plan<Samples>>()
/**
 * Free the cached plans used by the four transform functions. Explicit plans remain valid.
 */
export function clearCache() {
  for (const entry of cache.values()) entry.dispose()
  cache.clear()
}
function transform(kind: Transform): TransformFn {
  function apply(input: Float32Array, output?: Float32Array): Float32Array
  function apply(input: Float64Array, output?: Float64Array): Float64Array
  function apply(input: Samples, output?: Samples): Samples {
    if (!(input instanceof Float32Array || input instanceof Float64Array))
      throw TypeError('Expected floating-point input')
    const precision = input instanceof Float32Array ? 'float32' : 'float64'
    const n =
      kind === 'rfft'
        ? input.length
        : kind === 'irfft'
        ? output?.length ?? Math.max(1, input.length - 2)
        : input.length / 2
    if (
      kind === 'irfft' &&
      (input.length < 2 ||
        input.length % 2 ||
        2 * (Math.floor(n / 2) + 1) !== input.length)
    )
      throw RangeError('Invalid real spectrum length')
    let entry = cache.get(kind)
    if (!entry || entry.n !== n || entry.precision !== precision) {
      const next = plan(kind, n, precision)
      entry?.dispose()
      entry = next
      cache.set(kind, entry)
    }
    return entry.execute(input, output)
  }
  return apply
}

/**
 * Compute the forward complex discrete Fourier transform.
 * @param input - n complex samples as 2n interleaved real and imaginary values.
 * @param output - Optional destination of matching precision for 2n values in frequency order, starting at DC.
 * @returns The destination array, allocated if omitted.
 */
export const fft = transform('fft')

/**
 * Compute the inverse complex Fourier transform with 1/n normalization.
 * @param input - n interleaved complex frequency bins.
 * @param output - Optional destination of matching precision for 2n interleaved values in sample order.
 * @returns The destination array, allocated if omitted.
 */
export const ifft = transform('ifft')

/**
 * Transform a real signal into its nonredundant complex spectrum.
 * @param input - n real samples.
 * @param output - Optional destination of matching precision for 2 × (⌊n/2⌋ + 1) interleaved values starting at DC.
 * @returns The destination array, allocated if omitted.
 */
export const rfft = transform('rfft')

/**
 * Recover real samples from a half-spectrum with 1/n normalization.
 * @param input - Interleaved bins returned by rfft.
 * @param output - Optional destination of matching precision for n real samples. Supply an output of length n to recover an odd-length signal.
 * @returns The destination array, allocated if omitted.
 */
export const irfft = transform('irfft')
