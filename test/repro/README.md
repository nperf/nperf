# Accelerate numerical diagnostics

The direct LP64 Fortran reproducer isolates the routines reported in [nperf issue #1](https://github.com/nperf/nperf/issues/1):
`zlassq`, `zgejsv`, `zgesvj`, `zhetri2x`, and the Hermitian two-stage Aasen factorization/solve drivers.
It does not include LAPACKE, Node, bindgen or nperf adapters. The same source compiles against
Accelerate's SDK declarations and OpenBLAS's Fortran declarations (including hidden character lengths).

On macOS with Xcode command line tools and Homebrew OpenBLAS:

```sh
bash test/repro/run.sh coverage-out/accelerate-repro
```

Each provider and routine family runs in its own process. The script tests both the workspace
lengths used by the Accelerate adapter and deliberately oversized workspace. It records
OS and SDK versions, creates separate logs, and exits nonzero on any failure. The `lassq`
case also checks whether two strided `dlassq` calls can produce the same correct complex
scaled sum of squares. It tests the mathematical basis of the production real-component adapter independently of the wrapper.

The inputs in `fixtures.h` were captured from the existing seeded JavaScript expert tests,
using a passing OpenBLAS provider. Row-major fixtures are converted to Fortran column-major
storage (as the adapter does). Column-major leading dimensions and sentinel padding are retained
for matrix inputs. The `lassq` input is supplied directly using the exact strided and
large-magnitude cases in the optional JS suite. For GESVJ job A, the initial isometry is
captured as well. Regenerate the fixture data only if the underlying expert tests change:

```sh
node test/repro/fixtures.mjs
```

The C checks include singular values, SVD reconstruction, orthogonality, inverse and solve
residuals with the existing double-precision tolerance of 1e-10. The full JavaScript
conformance suite remains necessary to assess row-major conversion, argument validation and
buffer preservation.

## Baseline and mitigation

On macOS 27.3 (build 26C62), the direct tests pass against Accelerate and Homebrew OpenBLAS in
both workspace modes. This does **not** reproduce the underlying direct-kernel defect on macOS 26.7.3. The [December 29 CI log](https://github.com/nperf/nperf/actions/runs/52518012416/job/162480025647) confirms that the public bindings returned incorrect numerical results on that OS.

Run the **Accelerate diagnostics** workflow using a runner with the affected OS. Hosted runner
labels can change OS versions; inspect the uploaded `host.txt` to confirm the exact build.
The workflow accepts a JSON list of runner labels, including an appropriate self-hosted runner.
It also runs the exact JavaScript conformance tests and uploads machine-readable coverage.

If the direct C call fails but OpenBLAS passes, compare workspace modes and the `dlassq`
experiment before modifying `scripts/accelerate.ts`. If both direct C calls pass but the JS
case fails, investigate the generated adapter or binding conversion rather than changing the
tolerance. The public adapter now computes `zlassq` through the real `dlassq` kernel. The other six affected entry points return -1010 before buffer modification on systems earlier than the observed-good macOS 27.3. This is a conservative availability restriction, not a claim that the underlying defect has been repaired. Confirm the direct-kernel cause on an affected runner before removing it.

Run the independent adapter regression test on any macOS version:

```sh
bash test/repro/adapter.sh
```

It forces the guarded branch at compile time, verifies all six routines leave buffers unchanged, and checks the real-component adapter at extreme scales and strides. The shared JavaScript conformance tests also verify guarded status and unchanged buffers on older macOS, while retaining full numerical tests on newer systems. In the regular CI test workflow, public adapter and numerical tests gate release; raw diagnostic failures are informational, because the defective raw kernels can remain unavailable even when the public adapter correctly rejects them.
