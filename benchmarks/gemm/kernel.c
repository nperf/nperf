// Square, row-major Float64 GEMM. Inputs have n <= 2048, n divisible by 4.
// Compile with clang --target=wasm32 -O3 -msimd128 -nostdlib -Wl,--no-entry
// -Wl,--export=gemm -Wl,--export=__heap_base -o kernel.wasm kernel.c
#include <wasm_simd128.h>
void gemm(int n, const double *a, const double *b, double *c) {
  // Pack four columns so the inner loop reads consecutive vectors.
  static double packed[2048 * 4];
  for (int j = 0; j < n; j += 4) {
    for (int k = 0; k < n; ++k) {
      wasm_v128_store(packed + k * 4, wasm_v128_load(b + k * n + j));
      wasm_v128_store(packed + k * 4 + 2, wasm_v128_load(b + k * n + j + 2));
    }
    for (int i = 0; i < n; i += 4) {
      v128_t lo[4] = {0}, hi[4] = {0};
      for (int k = 0; k < n; ++k) {
        const double *row = packed + k * 4;
        v128_t x = wasm_v128_load(row), y = wasm_v128_load(row + 2);
#pragma clang loop unroll(full)
        for (int r = 0; r < 4; ++r) {
          v128_t v = wasm_f64x2_splat(a[(i + r) * n + k]);
          lo[r] = wasm_f64x2_add(lo[r], wasm_f64x2_mul(v, x));
          hi[r] = wasm_f64x2_add(hi[r], wasm_f64x2_mul(v, y));
        }
      }
      for (int r = 0; r < 4; ++r) {
        wasm_v128_store(c + (i + r) * n + j, lo[r]);
        wasm_v128_store(c + (i + r) * n + j + 2, hi[r]);
      }
    }
  }
}
