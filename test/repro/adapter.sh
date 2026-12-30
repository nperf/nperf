#!/usr/bin/env bash
# Independent adapter regression tests on every macOS CI runner.
set -euo pipefail
root=$(cd "$(dirname "$0")/../.." && pwd)
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
clang -std=c11 -O1 -DACCELERATE_NEW_LAPACK -DNP_TEST_ACCELERATE_RESTRICTED \
  -I"$root/packages/accelerate" \
  "$root/test/repro/adapter.c" "$root/packages/accelerate/lapack.c" \
  -framework Accelerate -o "$tmp/adapter"
"$tmp/adapter"
