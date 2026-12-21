# @nperf/simd

A low-level compiler for element-wise Float32 and Float64 kernels. For TypeScript expressions use [@nperf/perfunc](../perfunc).

```ts
import { kernel } from '@nperf/simd/wasm'

const square = kernel(1, [{ input: 0 }, { input: 0 }, '*'])
square(new Float64Array([2, 3, 4])) // [4, 9, 16]
```

Pass the arity and a postfix program. A number pushes a constant and an input index pushes the current element or broadcast scalar. Binary instructions are +, -, * and /. Unary instructions are neg, abs and sqrt. Programs must leave one result. Kernels accept up to 32 arguments and 512 instructions. Use `op.into(out, ...args)` for a preallocated, disjoint destination.

- `@nperf/simd/auto` chooses generated JavaScript or Wasm and promotes hot Node signatures in a worker. See [execution and caching](../perfunc#automatic-execution).
- `@nperf/simd/native` generates C with 128-bit Clang vectors, optional runtime AVX2 and AVX-512F dispatch on x64, and scalar tails. Node bindings are built on a cache miss with @nperf/bindgen.
- `@nperf/simd/wasm` emits a SIMD128 module with a padded final vector. Use `wasmArrays(Type, length, count)` to allocate inputs and outputs in the same Wasm memory.
- `@nperf/simd` exports the shared validation, specialization cache factory and compiler types for other backends.

This package no longer registers a BLAS provider. Remove `NPERF_BLAS=simd` and use an installed BLAS implementation for matrix operations.

## Native vector width

On x86-64, Clang builds 128-bit, AVX2 and AVX-512F kernels. Runtime CPU checks select the widest supported variant. ARM64 keeps its 128-bit path. Unaligned views and final scalar elements work at every width.

For controlled benchmarks, set `NPERF_SIMD_BITS` to 128, 256 or 512 to cap the width and `NPERF_UNROLL` to 1, 2, 4 or 8 to request a loop unroll count. Zero or an unset count leaves the choice to Clang. Set these before the first call for a signature. The settings change the generated source and native cache key. Neither setting bypasses CPU checks.
