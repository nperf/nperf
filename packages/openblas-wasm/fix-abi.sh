#!/bin/sh
set -eu
# In the pinned C translation these calls discard an int, but the actual
# subroutines return void. The resulting extra drop invalidates the Wasm.
cd lapack-netlib/SRC
for pair in slatbs:sscal claqz0:claset; do
  file=${pair%:*}.c
  symbol=${pair#*:}_
  grep -Fq "extern /* Subroutine */ int $symbol(" "$file"
  sed -i "s|extern /\\* Subroutine \\*/ int $symbol(|extern /* Subroutine */ void $symbol(|" "$file"
done
