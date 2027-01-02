FROM emscripten/emsdk:4.0.23@sha256:86537645c51e44899812d29820ee3b64b96c321ebb2aba4416a04ceeb1bcde62 AS upstream
WORKDIR /ob
RUN git init -q && git fetch --depth=1 https://github.com/OpenMathLib/OpenBLAS.git 4309a0b4440b84ffaa347f812c4eb998d85609a7 && git checkout --detach FETCH_HEAD

FROM upstream AS lapack
COPY fix-abi.sh /fix-abi.sh
RUN sh /fix-abi.sh
RUN make -j8 TARGET=WASM128_GENERIC HOSTCC=gcc CC=emcc AR=emar RANLIB=emranlib USE_THREAD=0 NOFORTRAN=1 NO_SHARED=1 libs netlib
COPY --from=generator / /tool/dist/
COPY --from=lapackplugin / /tool/lapack/
COPY lapack.mjs /tool/
RUN node /tool/lapack.mjs && cp lapack-netlib/LICENSE /out/LAPACK-LICENSE

FROM upstream AS compiler
RUN make -j6 TARGET=WASM128_GENERIC HOSTCC=gcc CC=emcc AR=emar RANLIB=emranlib USE_THREAD=0 NOFORTRAN=1 NO_LAPACK=1 NO_SHARED=1 ONLY_CBLAS=1 libs
COPY --from=generator / /tool/dist/
COPY --from=blasplugin / /tool/blas/
COPY generate.mjs /tool/
RUN node /tool/generate.mjs && cp LICENSE /out/OpenBLAS-LICENSE
FROM scratch
COPY --from=compiler /out/ /
COPY --from=lapack /out/ /lapack/
