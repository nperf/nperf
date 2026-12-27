#!/bin/sh
set -eu
cd "$(dirname "$0")"
if [ -z "${HIGHWAY:-}" ]; then
  HIGHWAY=$(mktemp -d)
  git clone --depth=1 --branch 1.3.0 https://github.com/google/highway.git "$HIGHWAY"
fi
test "$(git -C "$HIGHWAY" rev-parse HEAD)" = ac0d5d297b13ab1b89f48484fc7911082d76a93f
docker run --rm -v "$HIGHWAY:/highway:ro" -v "$PWD:/work" -w /work \
  emscripten/emsdk:4.0.23 em++ highway.cc -I/highway -O3 -std=c++17 \
  -msimd128 -DHWY_COMPILE_ONLY_STATIC -DNDEBUG --no-entry \
  -sSTANDALONE_WASM -sEXPORTED_FUNCTIONS=_malloc -sINITIAL_MEMORY=33554432 -o highway.wasm
