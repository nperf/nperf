/**
 * Solve AX = B by LU factorization with partial pivoting. Overwrites A with factors and B with X.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param n - Order of the square matrix.
 * @param nrhs - Number of right-hand sides, one per column of B.
 * @param a - Square coefficient matrix overwritten with the LU factors.
 * @param lda - Row or column stride of A in elements.
 * @param ipiv - Output pivot indices, one-based. Supply min(rows, columns) Int32 entries.
 * @param b - Right-hand sides, n × nrhs. Replaced with the solution on success.
 * @param ldb - Row or column stride of B in elements.
 * @returns Zero on success. A negative status indicates an argument or interface error. A positive index identifies a zero pivot in U.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/d8/da6/group__gesv_ga5ac9906b2a7bca68858dfe016552afde.html)
 */
export declare function LAPACKE_sgesv(layout: 101 | 102, n: number, nrhs: number, a: Float32Array, lda: number, ipiv: Int32Array, b: Float32Array, ldb: number): number;
/**
 * Solve AX = B by LU factorization with partial pivoting. Overwrites A with factors and B with X.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param n - Order of the square matrix.
 * @param nrhs - Number of right-hand sides, one per column of B.
 * @param a - Square coefficient matrix overwritten with the LU factors.
 * @param lda - Row or column stride of A in elements.
 * @param ipiv - Output pivot indices, one-based. Supply min(rows, columns) Int32 entries.
 * @param b - Right-hand sides, n × nrhs. Replaced with the solution on success.
 * @param ldb - Row or column stride of B in elements.
 * @returns Zero on success. A negative status indicates an argument or interface error. A positive index identifies a zero pivot in U.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/d8/da6/group__gesv_ga831ce6a40e7fd16295752d18aed2d541.html)
 */
export declare function LAPACKE_dgesv(layout: 101 | 102, n: number, nrhs: number, a: Float64Array, lda: number, ipiv: Int32Array, b: Float64Array, ldb: number): number;
/**
 * Compute the thin singular value decomposition A = U diag(s) Vᵀ by divide and conquer.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param job - Pass S to compute the thin decomposition.
 * @param m - Number of rows of A.
 * @param n - Number of columns of A.
 * @param a - Input matrix, destroyed during factorization.
 * @param lda - Row or column stride of A in elements.
 * @param s - Singular values in descending order, length r = min(m, n).
 * @param u - Left singular vectors as columns of an m × r matrix.
 * @param ldu - Row or column stride of U in elements.
 * @param vt - Right singular vectors as rows of an r × n matrix.
 * @param ldvt - Row or column stride of VT in elements.
 * @returns Zero on success. A negative status indicates an argument or interface error. A positive value means the SVD failed to converge.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/df/d22/group__gesdd_gab9ffdde22b38f0cc442e44cbea23818f.html)
 */
export declare function LAPACKE_sgesdd(layout: 101 | 102, job: "S", m: number, n: number, a: Float32Array, lda: number, s: Float32Array, u: Float32Array, ldu: number, vt: Float32Array, ldvt: number): number;
/**
 * Compute the thin singular value decomposition A = U diag(s) Vᵀ by divide and conquer.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param job - Pass S to compute the thin decomposition.
 * @param m - Number of rows of A.
 * @param n - Number of columns of A.
 * @param a - Input matrix, destroyed during factorization.
 * @param lda - Row or column stride of A in elements.
 * @param s - Singular values in descending order, length r = min(m, n).
 * @param u - Left singular vectors as columns of an m × r matrix.
 * @param ldu - Row or column stride of U in elements.
 * @param vt - Right singular vectors as rows of an r × n matrix.
 * @param ldvt - Row or column stride of VT in elements.
 * @returns Zero on success. A negative status indicates an argument or interface error. A positive value means the SVD failed to converge.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/df/d22/group__gesdd_ga8941e5ff50de36580dae8940015e9cb0.html)
 */
export declare function LAPACKE_dgesdd(layout: 101 | 102, job: "S", m: number, n: number, a: Float64Array, lda: number, s: Float64Array, u: Float64Array, ldu: number, vt: Float64Array, ldvt: number): number;
/**
 * Factor A = PLU with partial pivoting. Stores L and U together in A, omitting the unit diagonal of L.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param m - Number of rows of A.
 * @param n - Number of columns of A.
 * @param a - Matrix A.
 * @param lda - Row or column stride of A in elements.
 * @param ipiv - Output pivot indices, one-based. Supply min(rows, columns) Int32 entries.
 * @returns Zero on success. A negative status indicates an argument or interface error. A positive index identifies a zero pivot in U.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/db/d04/group__getrf_ga003389c854f0674c7955debd7610694c.html)
 */
export declare function LAPACKE_sgetrf(layout: 101 | 102, m: number, n: number, a: Float32Array, lda: number, ipiv: Int32Array): number;
/**
 * Factor A = PLU with partial pivoting. Stores L and U together in A, omitting the unit diagonal of L.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param m - Number of rows of A.
 * @param n - Number of columns of A.
 * @param a - Matrix A.
 * @param lda - Row or column stride of A in elements.
 * @param ipiv - Output pivot indices, one-based. Supply min(rows, columns) Int32 entries.
 * @returns Zero on success. A negative status indicates an argument or interface error. A positive index identifies a zero pivot in U.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/db/d04/group__getrf_gaea332d65e208d833716b405ea2a1ab69.html)
 */
export declare function LAPACKE_dgetrf(layout: 101 | 102, m: number, n: number, a: Float64Array, lda: number, ipiv: Int32Array): number;
/**
 * Invert a square matrix in place from the LU factors and pivots produced by GETRF.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param n - Order of the square matrix.
 * @param a - LU factors overwritten with the inverse.
 * @param lda - Row or column stride of A in elements.
 * @param ipiv - One-based pivot indices from GETRF.
 * @returns Zero on success. A negative status indicates an argument or interface error. A positive index identifies a zero pivot in U.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/da/d28/group__getri_gaa3bf1bb1432917f0e5fdf4c48bd6998c.html)
 */
export declare function LAPACKE_sgetri(layout: 101 | 102, n: number, a: Float32Array, lda: number, ipiv: Int32Array): number;
/**
 * Invert a square matrix in place from the LU factors and pivots produced by GETRF.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param n - Order of the square matrix.
 * @param a - LU factors overwritten with the inverse.
 * @param lda - Row or column stride of A in elements.
 * @param ipiv - One-based pivot indices from GETRF.
 * @returns Zero on success. A negative status indicates an argument or interface error. A positive index identifies a zero pivot in U.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/da/d28/group__getri_ga8b6904853957cfb37eba1e72a3f372d2.html)
 */
export declare function LAPACKE_dgetri(layout: 101 | 102, n: number, a: Float64Array, lda: number, ipiv: Int32Array): number;
/**
 * Compute a Cholesky factor of a symmetric positive definite matrix. A = LLᵀ or UᵀU.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param uplo - Use U for the upper triangle or L for the lower triangle.
 * @param n - Order of the square matrix.
 * @param a - Selected triangle overwritten with the Cholesky factor.
 * @param lda - Row or column stride of A in elements.
 * @returns Zero on success. A negative status indicates an argument or interface error. A positive index identifies the first leading minor that is not positive definite.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/d2/d09/group__potrf_gafc806a229db445c723f8e1abc2ef4370.html)
 */
export declare function LAPACKE_spotrf(layout: 101 | 102, uplo: "U" | "L", n: number, a: Float32Array, lda: number): number;
/**
 * Compute a Cholesky factor of a symmetric positive definite matrix. A = LLᵀ or UᵀU.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param uplo - Use U for the upper triangle or L for the lower triangle.
 * @param n - Order of the square matrix.
 * @param a - Selected triangle overwritten with the Cholesky factor.
 * @param lda - Row or column stride of A in elements.
 * @returns Zero on success. A negative status indicates an argument or interface error. A positive index identifies the first leading minor that is not positive definite.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/d2/d09/group__potrf_ga84e90859b02139934b166e579dd211d4.html)
 */
export declare function LAPACKE_dpotrf(layout: 101 | 102, uplo: "U" | "L", n: number, a: Float64Array, lda: number): number;
/**
 * Solve AX = B using a Cholesky factor produced by POTRF. Overwrites B with X.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param uplo - Use U for the upper triangle or L for the lower triangle.
 * @param n - Order of the square matrix.
 * @param nrhs - Number of right-hand sides, one per column of B.
 * @param a - Triangular Cholesky factor from POTRF.
 * @param lda - Row or column stride of A in elements.
 * @param b - Right-hand sides, n × nrhs. Replaced with the solution on success.
 * @param ldb - Row or column stride of B in elements.
 * @returns Zero on success. A negative status indicates an argument or interface error.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/d3/dc8/group__potrs_gaa14667c816c78f9d1dcae9017e473746.html)
 */
export declare function LAPACKE_spotrs(layout: 101 | 102, uplo: "U" | "L", n: number, nrhs: number, a: Float32Array, lda: number, b: Float32Array, ldb: number): number;
/**
 * Solve AX = B using a Cholesky factor produced by POTRF. Overwrites B with X.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param uplo - Use U for the upper triangle or L for the lower triangle.
 * @param n - Order of the square matrix.
 * @param nrhs - Number of right-hand sides, one per column of B.
 * @param a - Triangular Cholesky factor from POTRF.
 * @param lda - Row or column stride of A in elements.
 * @param b - Right-hand sides, n × nrhs. Replaced with the solution on success.
 * @param ldb - Row or column stride of B in elements.
 * @returns Zero on success. A negative status indicates an argument or interface error.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/d3/dc8/group__potrs_ga70a04d13ff2123745a26b1e236212cf7.html)
 */
export declare function LAPACKE_dpotrs(layout: 101 | 102, uplo: "U" | "L", n: number, nrhs: number, a: Float64Array, lda: number, b: Float64Array, ldb: number): number;
/**
 * Solve AX = B for symmetric positive definite A. Overwrites A with its Cholesky factor and B with X.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param uplo - Use U for the upper triangle or L for the lower triangle.
 * @param n - Order of the square matrix.
 * @param nrhs - Number of right-hand sides, one per column of B.
 * @param a - Coefficient matrix overwritten with its Cholesky factor in the selected triangle.
 * @param lda - Row or column stride of A in elements.
 * @param b - Right-hand sides, n × nrhs. Replaced with the solution on success.
 * @param ldb - Row or column stride of B in elements.
 * @returns Zero on success. A negative status indicates an argument or interface error. A positive index identifies the first leading minor that is not positive definite.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/de/d6c/group__posv_ga8144cc88f110c2ff237ad1d45b72fd17.html)
 */
export declare function LAPACKE_sposv(layout: 101 | 102, uplo: "U" | "L", n: number, nrhs: number, a: Float32Array, lda: number, b: Float32Array, ldb: number): number;
/**
 * Solve AX = B for symmetric positive definite A. Overwrites A with its Cholesky factor and B with X.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param uplo - Use U for the upper triangle or L for the lower triangle.
 * @param n - Order of the square matrix.
 * @param nrhs - Number of right-hand sides, one per column of B.
 * @param a - Coefficient matrix overwritten with its Cholesky factor in the selected triangle.
 * @param lda - Row or column stride of A in elements.
 * @param b - Right-hand sides, n × nrhs. Replaced with the solution on success.
 * @param ldb - Row or column stride of B in elements.
 * @returns Zero on success. A negative status indicates an argument or interface error. A positive index identifies the first leading minor that is not positive definite.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/de/d6c/group__posv_ga4844053bd30fe88a17a7e08d93bbae4b.html)
 */
export declare function LAPACKE_dposv(layout: 101 | 102, uplo: "U" | "L", n: number, nrhs: number, a: Float64Array, lda: number, b: Float64Array, ldb: number): number;
/**
 * Factor A = QR. Returns R in the upper trapezoid of A and stores the reflectors for Q below it.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param m - Number of rows of A.
 * @param n - Number of columns of A.
 * @param a - Matrix A.
 * @param lda - Row or column stride of A in elements.
 * @param tau - Output reflector coefficients, length min(m, n).
 * @returns Zero on success. A negative status indicates an argument or interface error.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/d0/da1/group__geqrf_ga01418ec8a343078109cde4febb6cda7d.html)
 */
export declare function LAPACKE_sgeqrf(layout: 101 | 102, m: number, n: number, a: Float32Array, lda: number, tau: Float32Array): number;
/**
 * Factor A = QR. Returns R in the upper trapezoid of A and stores the reflectors for Q below it.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param m - Number of rows of A.
 * @param n - Number of columns of A.
 * @param a - Matrix A.
 * @param lda - Row or column stride of A in elements.
 * @param tau - Output reflector coefficients, length min(m, n).
 * @returns Zero on success. A negative status indicates an argument or interface error.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/d0/da1/group__geqrf_gade26961283814bb4e62183d9133d8bf5.html)
 */
export declare function LAPACKE_dgeqrf(layout: 101 | 102, m: number, n: number, a: Float64Array, lda: number, tau: Float64Array): number;
/**
 * Form the first n columns of the orthogonal matrix Q from k reflectors produced by GEQRF.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param m - Number of rows of A.
 * @param n - Number of columns of A.
 * @param k - Number of reflectors, with k ≤ n ≤ m.
 * @param a - Reflectors from GEQRF overwritten with the m × n matrix Q.
 * @param lda - Row or column stride of A in elements.
 * @param tau - First k reflector coefficients from GEQRF.
 * @returns Zero on success. A negative status indicates an argument or interface error.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/d4/dfc/group__ungqr_gacb2375e4540a08ea3c59dcfea6701ca2.html)
 */
export declare function LAPACKE_sorgqr(layout: 101 | 102, m: number, n: number, k: number, a: Float32Array, lda: number, tau: Float32Array): number;
/**
 * Form the first n columns of the orthogonal matrix Q from k reflectors produced by GEQRF.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param m - Number of rows of A.
 * @param n - Number of columns of A.
 * @param k - Number of reflectors, with k ≤ n ≤ m.
 * @param a - Reflectors from GEQRF overwritten with the m × n matrix Q.
 * @param lda - Row or column stride of A in elements.
 * @param tau - First k reflector coefficients from GEQRF.
 * @returns Zero on success. A negative status indicates an argument or interface error.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/d4/dfc/group__ungqr_ga9f4abcfe1543a5d6d90fcd4dd21f12f0.html)
 */
export declare function LAPACKE_dorgqr(layout: 101 | 102, m: number, n: number, k: number, a: Float64Array, lda: number, tau: Float64Array): number;
/**
 * Compute the eigenvalues and orthonormal eigenvectors of a real symmetric matrix.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param job - Pass V to compute eigenvectors.
 * @param uplo - Use U for the upper triangle or L for the lower triangle.
 * @param n - Order of the square matrix.
 * @param a - Selected triangle on input. Columns contain the eigenvectors on success.
 * @param lda - Row or column stride of A in elements.
 * @param w - Output eigenvalues in ascending order, length n.
 * @returns Zero on success. A negative status indicates an argument or interface error. A positive value means the eigenvalue iteration failed to converge.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/d8/d1c/group__heev_gab3474da7a9f45653c4b7bc7d523ebc61.html)
 */
export declare function LAPACKE_ssyev(layout: 101 | 102, job: "V", uplo: "U" | "L", n: number, a: Float32Array, lda: number, w: Float32Array): number;
/**
 * Compute the eigenvalues and orthonormal eigenvectors of a real symmetric matrix.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param job - Pass V to compute eigenvectors.
 * @param uplo - Use U for the upper triangle or L for the lower triangle.
 * @param n - Order of the square matrix.
 * @param a - Selected triangle on input. Columns contain the eigenvectors on success.
 * @param lda - Row or column stride of A in elements.
 * @param w - Output eigenvalues in ascending order, length n.
 * @returns Zero on success. A negative status indicates an argument or interface error. A positive value means the eigenvalue iteration failed to converge.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/d8/d1c/group__heev_ga8995c47a7578fef733189df3490258ff.html)
 */
export declare function LAPACKE_dsyev(layout: 101 | 102, job: "V", uplo: "U" | "L", n: number, a: Float64Array, lda: number, w: Float64Array): number;
/**
 * Compute eigenvalues and left and right eigenvectors of a real square matrix.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param jobvl - Pass V for left eigenvectors.
 * @param jobvr - Pass V for right eigenvectors.
 * @param n - Order of the square matrix.
 * @param a - Input matrix, overwritten during the computation.
 * @param lda - Row or column stride of A in elements.
 * @param wr - Real parts of the n eigenvalues.
 * @param wi - Imaginary parts. Conjugate pairs are adjacent, positive part first.
 * @param vl - Left eigenvectors in columns. A conjugate pair uses adjacent real and imaginary columns.
 * @param ldvl - Row or column stride of VL in elements.
 * @param vr - Right eigenvectors in columns, encoded as for vl.
 * @param ldvr - Row or column stride of VR in elements.
 * @returns Zero on success. A negative status indicates an argument or interface error. A positive value means the QR iteration failed to converge.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/d4/d68/group__geev_ga1d9c6b2eb8759321385d5d8e1420b89a.html)
 */
export declare function LAPACKE_sgeev(layout: 101 | 102, jobvl: "V", jobvr: "V", n: number, a: Float32Array, lda: number, wr: Float32Array, wi: Float32Array, vl: Float32Array, ldvl: number, vr: Float32Array, ldvr: number): number;
/**
 * Compute eigenvalues and left and right eigenvectors of a real square matrix.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param jobvl - Pass V for left eigenvectors.
 * @param jobvr - Pass V for right eigenvectors.
 * @param n - Order of the square matrix.
 * @param a - Input matrix, overwritten during the computation.
 * @param lda - Row or column stride of A in elements.
 * @param wr - Real parts of the n eigenvalues.
 * @param wi - Imaginary parts. Conjugate pairs are adjacent, positive part first.
 * @param vl - Left eigenvectors in columns. A conjugate pair uses adjacent real and imaginary columns.
 * @param ldvl - Row or column stride of VL in elements.
 * @param vr - Right eigenvectors in columns, encoded as for vl.
 * @param ldvr - Row or column stride of VR in elements.
 * @returns Zero on success. A negative status indicates an argument or interface error. A positive value means the QR iteration failed to converge.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/d4/d68/group__geev_ga7d8afe93d23c5862e238626905ee145e.html)
 */
export declare function LAPACKE_dgeev(layout: 101 | 102, jobvl: "V", jobvr: "V", n: number, a: Float64Array, lda: number, wr: Float64Array, wi: Float64Array, vl: Float64Array, ldvl: number, vr: Float64Array, ldvr: number): number;
// Precision-independent API
export declare const RowMajor: 101
export declare const ColMajor: 102
/**
 * Solve AX = B by LU factorization with partial pivoting. Overwrites A with factors and B with X.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param n - Order of the square matrix.
 * @param nrhs - Number of right-hand sides, one per column of B.
 * @param a - Square coefficient matrix overwritten with the LU factors.
 * @param lda - Row or column stride of A in elements.
 * @param ipiv - Output pivot indices, one-based. Supply min(rows, columns) Int32 entries.
 * @param b - Right-hand sides, n × nrhs. Replaced with the solution on success.
 * @param ldb - Row or column stride of B in elements.
 * @returns Zero on success. A negative status indicates an argument or interface error. A positive index identifies a zero pivot in U.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/d8/da6/group__gesv_ga5ac9906b2a7bca68858dfe016552afde.html)
 */
export declare function gesv(layout: 101 | 102, n: number, nrhs: number, a: Float32Array, lda: number, ipiv: Int32Array, b: Float32Array, ldb: number): number;
/**
 * Solve AX = B by LU factorization with partial pivoting. Overwrites A with factors and B with X.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param n - Order of the square matrix.
 * @param nrhs - Number of right-hand sides, one per column of B.
 * @param a - Square coefficient matrix overwritten with the LU factors.
 * @param lda - Row or column stride of A in elements.
 * @param ipiv - Output pivot indices, one-based. Supply min(rows, columns) Int32 entries.
 * @param b - Right-hand sides, n × nrhs. Replaced with the solution on success.
 * @param ldb - Row or column stride of B in elements.
 * @returns Zero on success. A negative status indicates an argument or interface error. A positive index identifies a zero pivot in U.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/d8/da6/group__gesv_ga831ce6a40e7fd16295752d18aed2d541.html)
 */
export declare function gesv(layout: 101 | 102, n: number, nrhs: number, a: Float64Array, lda: number, ipiv: Int32Array, b: Float64Array, ldb: number): number;
/**
 * Compute the thin singular value decomposition A = U diag(s) Vᵀ by divide and conquer.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param job - Pass S to compute the thin decomposition.
 * @param m - Number of rows of A.
 * @param n - Number of columns of A.
 * @param a - Input matrix, destroyed during factorization.
 * @param lda - Row or column stride of A in elements.
 * @param s - Singular values in descending order, length r = min(m, n).
 * @param u - Left singular vectors as columns of an m × r matrix.
 * @param ldu - Row or column stride of U in elements.
 * @param vt - Right singular vectors as rows of an r × n matrix.
 * @param ldvt - Row or column stride of VT in elements.
 * @returns Zero on success. A negative status indicates an argument or interface error. A positive value means the SVD failed to converge.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/df/d22/group__gesdd_gab9ffdde22b38f0cc442e44cbea23818f.html)
 */
export declare function gesdd(layout: 101 | 102, job: "S", m: number, n: number, a: Float32Array, lda: number, s: Float32Array, u: Float32Array, ldu: number, vt: Float32Array, ldvt: number): number;
/**
 * Compute the thin singular value decomposition A = U diag(s) Vᵀ by divide and conquer.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param job - Pass S to compute the thin decomposition.
 * @param m - Number of rows of A.
 * @param n - Number of columns of A.
 * @param a - Input matrix, destroyed during factorization.
 * @param lda - Row or column stride of A in elements.
 * @param s - Singular values in descending order, length r = min(m, n).
 * @param u - Left singular vectors as columns of an m × r matrix.
 * @param ldu - Row or column stride of U in elements.
 * @param vt - Right singular vectors as rows of an r × n matrix.
 * @param ldvt - Row or column stride of VT in elements.
 * @returns Zero on success. A negative status indicates an argument or interface error. A positive value means the SVD failed to converge.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/df/d22/group__gesdd_ga8941e5ff50de36580dae8940015e9cb0.html)
 */
export declare function gesdd(layout: 101 | 102, job: "S", m: number, n: number, a: Float64Array, lda: number, s: Float64Array, u: Float64Array, ldu: number, vt: Float64Array, ldvt: number): number;
/**
 * Factor A = PLU with partial pivoting. Stores L and U together in A, omitting the unit diagonal of L.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param m - Number of rows of A.
 * @param n - Number of columns of A.
 * @param a - Matrix A.
 * @param lda - Row or column stride of A in elements.
 * @param ipiv - Output pivot indices, one-based. Supply min(rows, columns) Int32 entries.
 * @returns Zero on success. A negative status indicates an argument or interface error. A positive index identifies a zero pivot in U.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/db/d04/group__getrf_ga003389c854f0674c7955debd7610694c.html)
 */
export declare function getrf(layout: 101 | 102, m: number, n: number, a: Float32Array, lda: number, ipiv: Int32Array): number;
/**
 * Factor A = PLU with partial pivoting. Stores L and U together in A, omitting the unit diagonal of L.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param m - Number of rows of A.
 * @param n - Number of columns of A.
 * @param a - Matrix A.
 * @param lda - Row or column stride of A in elements.
 * @param ipiv - Output pivot indices, one-based. Supply min(rows, columns) Int32 entries.
 * @returns Zero on success. A negative status indicates an argument or interface error. A positive index identifies a zero pivot in U.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/db/d04/group__getrf_gaea332d65e208d833716b405ea2a1ab69.html)
 */
export declare function getrf(layout: 101 | 102, m: number, n: number, a: Float64Array, lda: number, ipiv: Int32Array): number;
/**
 * Invert a square matrix in place from the LU factors and pivots produced by GETRF.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param n - Order of the square matrix.
 * @param a - LU factors overwritten with the inverse.
 * @param lda - Row or column stride of A in elements.
 * @param ipiv - One-based pivot indices from GETRF.
 * @returns Zero on success. A negative status indicates an argument or interface error. A positive index identifies a zero pivot in U.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/da/d28/group__getri_gaa3bf1bb1432917f0e5fdf4c48bd6998c.html)
 */
export declare function getri(layout: 101 | 102, n: number, a: Float32Array, lda: number, ipiv: Int32Array): number;
/**
 * Invert a square matrix in place from the LU factors and pivots produced by GETRF.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param n - Order of the square matrix.
 * @param a - LU factors overwritten with the inverse.
 * @param lda - Row or column stride of A in elements.
 * @param ipiv - One-based pivot indices from GETRF.
 * @returns Zero on success. A negative status indicates an argument or interface error. A positive index identifies a zero pivot in U.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/da/d28/group__getri_ga8b6904853957cfb37eba1e72a3f372d2.html)
 */
export declare function getri(layout: 101 | 102, n: number, a: Float64Array, lda: number, ipiv: Int32Array): number;
/**
 * Compute a Cholesky factor of a symmetric positive definite matrix. A = LLᵀ or UᵀU.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param uplo - Use U for the upper triangle or L for the lower triangle.
 * @param n - Order of the square matrix.
 * @param a - Selected triangle overwritten with the Cholesky factor.
 * @param lda - Row or column stride of A in elements.
 * @returns Zero on success. A negative status indicates an argument or interface error. A positive index identifies the first leading minor that is not positive definite.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/d2/d09/group__potrf_gafc806a229db445c723f8e1abc2ef4370.html)
 */
export declare function potrf(layout: 101 | 102, uplo: "U" | "L", n: number, a: Float32Array, lda: number): number;
/**
 * Compute a Cholesky factor of a symmetric positive definite matrix. A = LLᵀ or UᵀU.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param uplo - Use U for the upper triangle or L for the lower triangle.
 * @param n - Order of the square matrix.
 * @param a - Selected triangle overwritten with the Cholesky factor.
 * @param lda - Row or column stride of A in elements.
 * @returns Zero on success. A negative status indicates an argument or interface error. A positive index identifies the first leading minor that is not positive definite.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/d2/d09/group__potrf_ga84e90859b02139934b166e579dd211d4.html)
 */
export declare function potrf(layout: 101 | 102, uplo: "U" | "L", n: number, a: Float64Array, lda: number): number;
/**
 * Solve AX = B using a Cholesky factor produced by POTRF. Overwrites B with X.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param uplo - Use U for the upper triangle or L for the lower triangle.
 * @param n - Order of the square matrix.
 * @param nrhs - Number of right-hand sides, one per column of B.
 * @param a - Triangular Cholesky factor from POTRF.
 * @param lda - Row or column stride of A in elements.
 * @param b - Right-hand sides, n × nrhs. Replaced with the solution on success.
 * @param ldb - Row or column stride of B in elements.
 * @returns Zero on success. A negative status indicates an argument or interface error.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/d3/dc8/group__potrs_gaa14667c816c78f9d1dcae9017e473746.html)
 */
export declare function potrs(layout: 101 | 102, uplo: "U" | "L", n: number, nrhs: number, a: Float32Array, lda: number, b: Float32Array, ldb: number): number;
/**
 * Solve AX = B using a Cholesky factor produced by POTRF. Overwrites B with X.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param uplo - Use U for the upper triangle or L for the lower triangle.
 * @param n - Order of the square matrix.
 * @param nrhs - Number of right-hand sides, one per column of B.
 * @param a - Triangular Cholesky factor from POTRF.
 * @param lda - Row or column stride of A in elements.
 * @param b - Right-hand sides, n × nrhs. Replaced with the solution on success.
 * @param ldb - Row or column stride of B in elements.
 * @returns Zero on success. A negative status indicates an argument or interface error.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/d3/dc8/group__potrs_ga70a04d13ff2123745a26b1e236212cf7.html)
 */
export declare function potrs(layout: 101 | 102, uplo: "U" | "L", n: number, nrhs: number, a: Float64Array, lda: number, b: Float64Array, ldb: number): number;
/**
 * Solve AX = B for symmetric positive definite A. Overwrites A with its Cholesky factor and B with X.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param uplo - Use U for the upper triangle or L for the lower triangle.
 * @param n - Order of the square matrix.
 * @param nrhs - Number of right-hand sides, one per column of B.
 * @param a - Coefficient matrix overwritten with its Cholesky factor in the selected triangle.
 * @param lda - Row or column stride of A in elements.
 * @param b - Right-hand sides, n × nrhs. Replaced with the solution on success.
 * @param ldb - Row or column stride of B in elements.
 * @returns Zero on success. A negative status indicates an argument or interface error. A positive index identifies the first leading minor that is not positive definite.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/de/d6c/group__posv_ga8144cc88f110c2ff237ad1d45b72fd17.html)
 */
export declare function posv(layout: 101 | 102, uplo: "U" | "L", n: number, nrhs: number, a: Float32Array, lda: number, b: Float32Array, ldb: number): number;
/**
 * Solve AX = B for symmetric positive definite A. Overwrites A with its Cholesky factor and B with X.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param uplo - Use U for the upper triangle or L for the lower triangle.
 * @param n - Order of the square matrix.
 * @param nrhs - Number of right-hand sides, one per column of B.
 * @param a - Coefficient matrix overwritten with its Cholesky factor in the selected triangle.
 * @param lda - Row or column stride of A in elements.
 * @param b - Right-hand sides, n × nrhs. Replaced with the solution on success.
 * @param ldb - Row or column stride of B in elements.
 * @returns Zero on success. A negative status indicates an argument or interface error. A positive index identifies the first leading minor that is not positive definite.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/de/d6c/group__posv_ga4844053bd30fe88a17a7e08d93bbae4b.html)
 */
export declare function posv(layout: 101 | 102, uplo: "U" | "L", n: number, nrhs: number, a: Float64Array, lda: number, b: Float64Array, ldb: number): number;
/**
 * Factor A = QR. Returns R in the upper trapezoid of A and stores the reflectors for Q below it.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param m - Number of rows of A.
 * @param n - Number of columns of A.
 * @param a - Matrix A.
 * @param lda - Row or column stride of A in elements.
 * @param tau - Output reflector coefficients, length min(m, n).
 * @returns Zero on success. A negative status indicates an argument or interface error.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/d0/da1/group__geqrf_ga01418ec8a343078109cde4febb6cda7d.html)
 */
export declare function geqrf(layout: 101 | 102, m: number, n: number, a: Float32Array, lda: number, tau: Float32Array): number;
/**
 * Factor A = QR. Returns R in the upper trapezoid of A and stores the reflectors for Q below it.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param m - Number of rows of A.
 * @param n - Number of columns of A.
 * @param a - Matrix A.
 * @param lda - Row or column stride of A in elements.
 * @param tau - Output reflector coefficients, length min(m, n).
 * @returns Zero on success. A negative status indicates an argument or interface error.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/d0/da1/group__geqrf_gade26961283814bb4e62183d9133d8bf5.html)
 */
export declare function geqrf(layout: 101 | 102, m: number, n: number, a: Float64Array, lda: number, tau: Float64Array): number;
/**
 * Form the first n columns of the orthogonal matrix Q from k reflectors produced by GEQRF.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param m - Number of rows of A.
 * @param n - Number of columns of A.
 * @param k - Number of reflectors, with k ≤ n ≤ m.
 * @param a - Reflectors from GEQRF overwritten with the m × n matrix Q.
 * @param lda - Row or column stride of A in elements.
 * @param tau - First k reflector coefficients from GEQRF.
 * @returns Zero on success. A negative status indicates an argument or interface error.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/d4/dfc/group__ungqr_gacb2375e4540a08ea3c59dcfea6701ca2.html)
 */
export declare function orgqr(layout: 101 | 102, m: number, n: number, k: number, a: Float32Array, lda: number, tau: Float32Array): number;
/**
 * Form the first n columns of the orthogonal matrix Q from k reflectors produced by GEQRF.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param m - Number of rows of A.
 * @param n - Number of columns of A.
 * @param k - Number of reflectors, with k ≤ n ≤ m.
 * @param a - Reflectors from GEQRF overwritten with the m × n matrix Q.
 * @param lda - Row or column stride of A in elements.
 * @param tau - First k reflector coefficients from GEQRF.
 * @returns Zero on success. A negative status indicates an argument or interface error.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/d4/dfc/group__ungqr_ga9f4abcfe1543a5d6d90fcd4dd21f12f0.html)
 */
export declare function orgqr(layout: 101 | 102, m: number, n: number, k: number, a: Float64Array, lda: number, tau: Float64Array): number;
/**
 * Compute the eigenvalues and orthonormal eigenvectors of a real symmetric matrix.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param job - Pass V to compute eigenvectors.
 * @param uplo - Use U for the upper triangle or L for the lower triangle.
 * @param n - Order of the square matrix.
 * @param a - Selected triangle on input. Columns contain the eigenvectors on success.
 * @param lda - Row or column stride of A in elements.
 * @param w - Output eigenvalues in ascending order, length n.
 * @returns Zero on success. A negative status indicates an argument or interface error. A positive value means the eigenvalue iteration failed to converge.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/d8/d1c/group__heev_gab3474da7a9f45653c4b7bc7d523ebc61.html)
 */
export declare function syev(layout: 101 | 102, job: "V", uplo: "U" | "L", n: number, a: Float32Array, lda: number, w: Float32Array): number;
/**
 * Compute the eigenvalues and orthonormal eigenvectors of a real symmetric matrix.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param job - Pass V to compute eigenvectors.
 * @param uplo - Use U for the upper triangle or L for the lower triangle.
 * @param n - Order of the square matrix.
 * @param a - Selected triangle on input. Columns contain the eigenvectors on success.
 * @param lda - Row or column stride of A in elements.
 * @param w - Output eigenvalues in ascending order, length n.
 * @returns Zero on success. A negative status indicates an argument or interface error. A positive value means the eigenvalue iteration failed to converge.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/d8/d1c/group__heev_ga8995c47a7578fef733189df3490258ff.html)
 */
export declare function syev(layout: 101 | 102, job: "V", uplo: "U" | "L", n: number, a: Float64Array, lda: number, w: Float64Array): number;
/**
 * Compute eigenvalues and left and right eigenvectors of a real square matrix.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param jobvl - Pass V for left eigenvectors.
 * @param jobvr - Pass V for right eigenvectors.
 * @param n - Order of the square matrix.
 * @param a - Input matrix, overwritten during the computation.
 * @param lda - Row or column stride of A in elements.
 * @param wr - Real parts of the n eigenvalues.
 * @param wi - Imaginary parts. Conjugate pairs are adjacent, positive part first.
 * @param vl - Left eigenvectors in columns. A conjugate pair uses adjacent real and imaginary columns.
 * @param ldvl - Row or column stride of VL in elements.
 * @param vr - Right eigenvectors in columns, encoded as for vl.
 * @param ldvr - Row or column stride of VR in elements.
 * @returns Zero on success. A negative status indicates an argument or interface error. A positive value means the QR iteration failed to converge.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/d4/d68/group__geev_ga1d9c6b2eb8759321385d5d8e1420b89a.html)
 */
export declare function geev(layout: 101 | 102, jobvl: "V", jobvr: "V", n: number, a: Float32Array, lda: number, wr: Float32Array, wi: Float32Array, vl: Float32Array, ldvl: number, vr: Float32Array, ldvr: number): number;
/**
 * Compute eigenvalues and left and right eigenvectors of a real square matrix.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param jobvl - Pass V for left eigenvectors.
 * @param jobvr - Pass V for right eigenvectors.
 * @param n - Order of the square matrix.
 * @param a - Input matrix, overwritten during the computation.
 * @param lda - Row or column stride of A in elements.
 * @param wr - Real parts of the n eigenvalues.
 * @param wi - Imaginary parts. Conjugate pairs are adjacent, positive part first.
 * @param vl - Left eigenvectors in columns. A conjugate pair uses adjacent real and imaginary columns.
 * @param ldvl - Row or column stride of VL in elements.
 * @param vr - Right eigenvectors in columns, encoded as for vl.
 * @param ldvr - Row or column stride of VR in elements.
 * @returns Zero on success. A negative status indicates an argument or interface error. A positive value means the QR iteration failed to converge.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/d4/d68/group__geev_ga7d8afe93d23c5862e238626905ee145e.html)
 */
export declare function geev(layout: 101 | 102, jobvl: "V", jobvr: "V", n: number, a: Float64Array, lda: number, wr: Float64Array, wi: Float64Array, vl: Float64Array, ldvl: number, vr: Float64Array, ldvr: number): number;


export declare const backend: "accelerate" | "openblas" | "mkl" | "netlib" | "aocl" | "armpl" | "openblas-wasm"
