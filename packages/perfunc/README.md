# @nperf/perfunc

Compile an element-wise TypeScript expression into one SIMD loop. Use a single function for arrays of different lengths and pass changing parameters as numbers.

```ts
import { perfunc } from '@nperf/perfunc'

const normalize = perfunc((x, mean, std) => (x - mean) / std)
const x = new Float32Array([1, 3, 5, 7, 9])
const y = normalize(x, 5, 2) // Float32Array [-2, -1, 0, 1, 2]

const lerp = perfunc((a, b, t) => a + t * (b - a))
const out = new Float32Array(x.length)
lerp.into(out, x, y, 0.25) // writes to out and returns it
```

All arrays must have matching precision and length. At least one input must be an array. Numbers broadcast across all elements. Output must be disjoint from the inputs. Shared or detached buffers are unsupported. Float32 operations round at each step, so results can differ from a JavaScript loop using double intermediates.

## Expressions

Use an arrow expression or a function with one return statement. The compiler parses the JavaScript left after TypeScript removes types. It accepts named parameters, finite numeric literals, parentheses, unary minus, addition, subtraction, multiplication, division, Math.abs and Math.sqrt. It never invokes the callback. Closures, other calls, branches and side effects are unsupported. Pass captured values as parameters. Keep expressions intact when transforming or minifying code.

## Automatic execution

Use the default import in Node and browsers. Create each function once. Compiled loops are reused across lengths and scalar values. Precision and the positions of scalar arguments determine the signature.

- Below 256 elements, the validated instructions become a JavaScript loop. Float32 operations use Math.fround. Browsers that disallow dynamic functions use Wasm instead.
- Longer arrays start in WebAssembly SIMD128. Node checks for a native kernel after eight such calls and at least 65,536 total elements for that signature. It loads a cache hit or compiles in a background worker while calls continue in Wasm. Promotion takes effect on a subsequent call. A missing compiler or unusable cache leaves the function in Wasm.
- For a fixed backend, import `perfunc` from `@nperf/perfunc/wasm` or `@nperf/perfunc/native`. Forced native calls synchronously compile on a cache miss. Building requires Clang and Node headers. Browser code must permit Wasm compilation.

The native cache defaults to `~/.cache/nperf/kernels`. Set `NPERF_CACHE` to a private directory owned by the current user to relocate it. It stores executable addons and has no automatic eviction. Remove old files when they are no longer needed. The key includes the generated source, binding rules, bindgen version, platform, architecture, Node module ABI and compiler path settings. Clear the cache if replacing the compiler in place.

## Zero-copy Wasm

```ts
import { perfunc, wasmArrays } from '@nperf/perfunc/wasm'

const [x, out] = wasmArrays(Float32Array, 65536)
x.fill(3)
const square = perfunc(x => x * x)
square.into(out, x)
```

The optional third argument sets the number of views, defaulting to two. Use the original views from one allocation for all array inputs and the output. Each view has its own padded region. Scalar inputs are passed by value. Ordinary arrays, mixed allocations and subarrays still work through a reusable copy buffer. Automatic mode also exports `wasmArrays`. The views work in every tier.

To run the example from the workspace root, build @nperf/simd followed by @nperf/perfunc. Serve the root over HTTP and open [browser.html](./browser.html). Bundlers can resolve the package exports directly.

## Benchmark

After building both workspaces, run `npm run bench -w @nperf/perfunc` from the repository root to compare native, Wasm and handwritten JavaScript loops.

On Linux x64 with AVX2 and AVX-512F, or macOS arm64, use `npm run bench:width -w @nperf/perfunc` to compare native loop unrolling and effective data throughput. The benchmark checks emitted instructions with objdump on Linux and otool on macOS. It reuses outputs and tests array lengths up to 16,777,216. Divide the bytes column by nanoseconds for effective decimal GB/s. The copy reference uses TypedArray.set. Cache hits count as useful data, and hardware memory traffic can differ.
