FROM emscripten/emsdk:4.0.23 AS compiler
WORKDIR /tool
RUN git init -q && git fetch --depth=1 https://github.com/mreineck/pocketfft.git 2b80f5e8f323e5c5f5aa8f4f579265d9c364728d && git checkout --detach FETCH_HEAD
COPY fft.cpp .
RUN em++ -std=c++17 -O3 -msimd128 -c fft.cpp -o fft.o
COPY --from=generator / /tool/dist/
COPY --from=fftplugin / /tool/fft/dist/
COPY --from=fftapi /nperf_fft.h /tool/fft/
COPY fft.h generate.mjs ./
RUN node generate.mjs && sed -n '1,\|^\*/|p' pocketfft_hdronly.h > /out/PocketFFT-LICENSE
FROM scratch
COPY --from=compiler /out/ /
