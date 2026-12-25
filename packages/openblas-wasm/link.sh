#!/usr/bin/env bash
set -eu
flags=(-std=c11 -O3 -Werror=incompatible-pointer-types -msimd128)
if [ "$RELAX" = 1 ]; then flags+=(-mrelaxed-simd); fi
if [ "$T" -gt 1 ]; then
  flags+=(--pre-js /worker.js -pthread -sPTHREAD_POOL_SIZE=$((T-1)) -sPTHREAD_POOL_SIZE_STRICT=2
          -sDEFAULT_PTHREAD_STACK_SIZE=2097152)
fi
for dir in . lapack; do
  options=("${flags[@]}")
  # Larger threaded GESV calls trap on indirect calls without this.
  if [ "$dir" = lapack ] && [ "$T" -gt 1 ]; then
    options+=(-sEMULATE_FUNCTION_POINTER_CASTS)
  fi
  mkdir -p "/out/$dir"
  emcc "${options[@]}" "/bindings/$dir/bindings.c" -L/ob -lopenblas \
    --no-entry -sMODULARIZE -sEXPORT_ES6 -sSINGLE_FILE -sALLOW_MEMORY_GROWTH \
    -sSTACK_SIZE=2097152 -sEXPORTED_FUNCTIONS=_malloc,_free \
    -sEXPORTED_RUNTIME_METHODS=HEAPU8 -sENVIRONMENT=web,worker -o "/out/$dir/variant-$T-$RELAX.mjs"
done
