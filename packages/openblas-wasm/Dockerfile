FROM emscripten/emsdk:4.0.23 AS compiler
WORKDIR /ob
RUN git init -q && git fetch --depth=1 https://github.com/OpenMathLib/OpenBLAS.git 4309a0b4440b84ffaa347f812c4eb998d85609a7 && git checkout --detach FETCH_HEAD
RUN make -j6 TARGET=WASM128_GENERIC HOSTCC=gcc CC=emcc AR=emar RANLIB=emranlib USE_THREAD=0 NOFORTRAN=1 NO_LAPACK=1 NO_SHARED=1 ONLY_CBLAS=1 libs
COPY build/exports.json /tmp/exports.json
RUN mkdir /out && cp LICENSE /out/OpenBLAS-LICENSE && \
  emcc libopenblas.a -O3 -msimd128 --no-entry -sMODULARIZE -sEXPORT_ES6 -sSINGLE_FILE \
  -sALLOW_MEMORY_GROWTH -sSTACK_SIZE=2097152 -sEXPORTED_FUNCTIONS=@/tmp/exports.json \
  -sEXPORTED_RUNTIME_METHODS=HEAPU8 -o /out/openblas.mjs
FROM scratch
COPY --from=compiler /out/ /
