#!/usr/bin/env bash
# Run both providers even when a particular kernel fails or crashes.
set -euo pipefail
out=${1:-coverage-out/accelerate-repro}
mkdir -p "$out"
root=$(cd "$(dirname "$0")" && pwd)
openblas=${OPENBLAS_PREFIX:-$(brew --prefix openblas)}
{
  sw_vers
  uname -m
  clang --version
  xcrun --show-sdk-path
  brew list --versions openblas || true
} > "$out/host.txt"
clang -std=c11 -O2 -Wall -Wextra -framework Accelerate "$root/accelerate.c" -o "$out/accelerate"
clang -std=c11 -O2 -Wall -Wextra -DNP_REFERENCE -I"$openblas/include" \
  -L"$openblas/lib" -lopenblas "$root/accelerate.c" -o "$out/openblas"
status=0
for provider in accelerate openblas; do
  for workspace in generous adapter; do
    for family in lassq jacobi inverse aasen; do
      log="$out/$provider-$workspace-$family.txt"
      if [[ "$workspace" == adapter ]]; then
        export NP_REPRO_WORKSPACE=adapter
      else
        unset NP_REPRO_WORKSPACE
      fi
      if OPENBLAS_NUM_THREADS=1 "$out/$provider" "$family" > "$log" 2>&1; then
        echo "$provider $workspace $family PASS"
      else
        echo "$provider $workspace $family FAIL ($?)"
        status=1
      fi
      cat "$log"
    done
  done
done
rm "$out/accelerate" "$out/openblas"
exit "$status"
