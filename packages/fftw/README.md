# @nperf/fftw

Install with `npm install @nperf/fftw`. The provider can be used directly without installing any API packages. Shared specifications and bindgen are development dependencies.

FFTW3 provider for the typed-array API in `@nperf/fft`. Call `import { fft } from '@nperf/fftw'` and `fft.rfft(samples)` for a fixed provider. Use `NPERF_FFT=fftw` with `@nperf/fft` to select it in an application.

Install single- and double-precision FFTW3 libraries with headers (`brew install fftw` on macOS, `libfftw3-dev` on Debian). Set `FFTW_PREFIX` for custom locations. Run `npm test` from the [workspace root](../../README.md). After building, use `npm test -w @nperf/fftw` for this provider. The addon dynamically links libfftw3 and libfftw3f. The archives do not include FFTW. Review [FFTW licensing](https://www.fftw.org/faq/section1.html) before redistribution.

Each plan owns aligned input and output buffers. Execution copies data to preserve inputs and support arbitrary typed-array offsets. FFTW_ESTIMATE controls planning. A mutex serializes plan creation and destruction among workers sharing a loaded addon. Independent copies of the addon or other FFTW consumers need external planner coordination.
