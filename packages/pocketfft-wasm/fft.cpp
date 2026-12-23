#define POCKETFFT_NO_MULTITHREADING
#include "pocketfft_hdronly.h"
#include <cstring>

using namespace pocketfft::detail;

template<typename T> static void *create(int n, bool real) {
    if (real) return new pocketfft_r<T>(n);
    return new pocketfft_c<T>(n);
}
template<typename T> static void destroy(void *state, bool real) {
    if (real) delete static_cast<pocketfft_r<T> *>(state);
    else delete static_cast<pocketfft_c<T> *>(state);
}
template<typename T> static void run(void *state, int kind, int n, const void *input, void *output) {
    auto x = static_cast<const T *>(input);
    auto y = static_cast<T *>(output);
    // PocketFFT packs a real spectrum as DC, Re1, Im1, ..., with no DC or Nyquist imaginary part.
    if (kind == 2) {
        std::copy_n(x, n, y + 1);
        static_cast<pocketfft_r<T> *>(state)->exec(y + 1, T(1), true);
        y[0] = y[1];
        y[1] = 0;
        if (n % 2 == 0) y[n + 1] = 0;
    } else if (kind == 3) {
        y[0] = x[0];
        std::copy_n(x + 2, n - 1, y + 1);
        static_cast<pocketfft_r<T> *>(state)->exec(y, T(1)/n, false);
    } else {
        std::copy_n(x, 2*n, y);
        static_cast<pocketfft_c<T> *>(state)->exec(static_cast<cmplx<T> *>(output),
                                                  kind ? T(1)/n : T(1), kind == 0);
    }
}

extern "C" void *pocket_create(int n, int bits, int real) {
    return bits == 32 ? create<float>(n, real) : create<double>(n, real);
}
extern "C" void pocket_destroy(void *state, int bits, int real) {
    if (bits == 32) destroy<float>(state, real);
    else destroy<double>(state, real);
}
extern "C" void pocket_run(void *state, int kind, int n, int bits, const void *input, void *output) {
    if (bits == 32) run<float>(state, kind, n, input, output);
    else run<double>(state, kind, n, input, output);
}
