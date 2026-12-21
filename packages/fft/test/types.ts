import { fft, ifft, rfft, irfft, plan } from '@nperf/fft'
const x = new Float32Array(16),
  y = new Float64Array(16)
const single: Float32Array = ifft(fft(x))
const double: Float64Array = irfft(rfft(y))
const p = plan('fft', 8, 'float32')
const out: Float32Array = p.execute(x)
// @ts-expect-error input and output precision must agree
fft(x, y)
// @ts-expect-error plan precision must match
p.execute(y)
// @ts-expect-error integer arrays aren't FFT inputs
fft(new Uint32Array(8))
// @ts-expect-error no unknown kinds
plan('dct', 8)
