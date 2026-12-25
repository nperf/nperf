export declare function LAPACKE_sgesv(layout: 101, n: number, nrhs: number, a: Float32Array, lda: number, ipiv: Int32Array, b: Float32Array, ldb: number): number;
export declare function LAPACKE_dgesv(layout: 101, n: number, nrhs: number, a: Float64Array, lda: number, ipiv: Int32Array, b: Float64Array, ldb: number): number;
export declare function LAPACKE_sgesdd(layout: 101, job: "S", m: number, n: number, a: Float32Array, lda: number, s: Float32Array, u: Float32Array, ldu: number, vt: Float32Array, ldvt: number): number;
export declare function LAPACKE_dgesdd(layout: 101, job: "S", m: number, n: number, a: Float64Array, lda: number, s: Float64Array, u: Float64Array, ldu: number, vt: Float64Array, ldvt: number): number;
export declare function LAPACKE_sgetrf(layout: 101, m: number, n: number, a: Float32Array, lda: number, ipiv: Int32Array): number;
export declare function LAPACKE_dgetrf(layout: 101, m: number, n: number, a: Float64Array, lda: number, ipiv: Int32Array): number;
export declare function LAPACKE_sgetri(layout: 101, n: number, a: Float32Array, lda: number, ipiv: Int32Array): number;
export declare function LAPACKE_dgetri(layout: 101, n: number, a: Float64Array, lda: number, ipiv: Int32Array): number;
export declare function LAPACKE_spotrf(layout: 101, uplo: "U" | "L", n: number, a: Float32Array, lda: number): number;
export declare function LAPACKE_dpotrf(layout: 101, uplo: "U" | "L", n: number, a: Float64Array, lda: number): number;
export declare function LAPACKE_spotrs(layout: 101, uplo: "U" | "L", n: number, nrhs: number, a: Float32Array, lda: number, b: Float32Array, ldb: number): number;
export declare function LAPACKE_dpotrs(layout: 101, uplo: "U" | "L", n: number, nrhs: number, a: Float64Array, lda: number, b: Float64Array, ldb: number): number;
export declare function LAPACKE_sposv(layout: 101, uplo: "U" | "L", n: number, nrhs: number, a: Float32Array, lda: number, b: Float32Array, ldb: number): number;
export declare function LAPACKE_dposv(layout: 101, uplo: "U" | "L", n: number, nrhs: number, a: Float64Array, lda: number, b: Float64Array, ldb: number): number;
export declare function LAPACKE_sgeqrf(layout: 101, m: number, n: number, a: Float32Array, lda: number, tau: Float32Array): number;
export declare function LAPACKE_dgeqrf(layout: 101, m: number, n: number, a: Float64Array, lda: number, tau: Float64Array): number;
export declare function LAPACKE_sorgqr(layout: 101, m: number, n: number, k: number, a: Float32Array, lda: number, tau: Float32Array): number;
export declare function LAPACKE_dorgqr(layout: 101, m: number, n: number, k: number, a: Float64Array, lda: number, tau: Float64Array): number;
export declare function LAPACKE_ssyev(layout: 101, job: "V", uplo: "U" | "L", n: number, a: Float32Array, lda: number, w: Float32Array): number;
export declare function LAPACKE_dsyev(layout: 101, job: "V", uplo: "U" | "L", n: number, a: Float64Array, lda: number, w: Float64Array): number;
export declare function LAPACKE_sgeev(layout: 101, jobvl: "V", jobvr: "V", n: number, a: Float32Array, lda: number, wr: Float32Array, wi: Float32Array, vl: Float32Array, ldvl: number, vr: Float32Array, ldvr: number): number;
export declare function LAPACKE_dgeev(layout: 101, jobvl: "V", jobvr: "V", n: number, a: Float64Array, lda: number, wr: Float64Array, wi: Float64Array, vl: Float64Array, ldvl: number, vr: Float64Array, ldvr: number): number;

export declare const backend: "accelerate" | "openblas" | "mkl" | "netlib" | "aocl" | "armpl" | "openblas-wasm"
