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
# The translation defines Fortran HUGE as an infinite double. Converting it to an
# integer is undefined, and the overflow checks below then reject valid sizes.
for file in slaes0 dlaes0 ssteds dsteds; do
  grep -Fq "static integer myhuge_(integer *w) {return(HUGE_VAL);}" $file.c
  sed -i "s|^static integer myhuge_(integer \*w) {return(HUGE_VAL);}|static integer myhuge_(integer *w) {return(__INT_MAX__);}|" $file.c
done
# Infinite ratios must fail the comparison with HUGE when a pivot is zero.
for pair in s:FLT c:FLT d:DBL z:DBL; do
  file=${pair%:*}tgsja.c
  grep -Fq "#define myhuge_(w) {HUGE_VAL}" $file
  sed -i "s|^#define myhuge_(w) {HUGE_VAL}|#define myhuge_(w) {__${pair#*:}_MAX__}|" $file
done
# The complex translations omit MAXC2NRM = RWORK(KP1).
for pair in c:isamax z:idamax; do
  file=${pair%:*}geqp3rk.c
  line="    kp1 = ${pair#*:}_(n, &rwork[1], &c__1);"
  grep -Fq "$line" $file
  ! grep -Fq "    maxc2nrm = rwork[kp1];" $file
  sed -i "/^    kp1 = ${pair#*:}_(n, /a\\    maxc2nrm = rwork[kp1];" $file
done
