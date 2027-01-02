/**
 * Sum the absolute values of the selected elements of x.
 * @param n - Number of vector elements.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @returns The sum of magnitudes.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/d5/d72/group__asum_ga5fb1932fad7d47868a711867e4f2c804.html)
 */
export declare function cblas_sasum(n: number, x: Float32Array, incx: number): number;
/**
 * Sum the absolute values of the selected elements of x.
 * @param n - Number of vector elements.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @returns The sum of magnitudes.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/d5/d72/group__asum_ga829029987b14b622f355aacf54a8e4b9.html)
 */
export declare function cblas_dasum(n: number, x: Float64Array, incx: number): number;
/**
 * Compute the Euclidean length of x.
 * @param n - Number of vector elements.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @returns The Euclidean norm.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/d1/d2a/group__nrm2_gad179c1611098b5881f147d39afb009b8.html)
 */
export declare function cblas_snrm2(n: number, x: Float32Array, incx: number): number;
/**
 * Compute the Euclidean length of x.
 * @param n - Number of vector elements.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @returns The Euclidean norm.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/d1/d2a/group__nrm2_gab5393665c8f0e7d5de9bd1dd2ff0d9d0.html)
 */
export declare function cblas_dnrm2(n: number, x: Float64Array, incx: number): number;
/**
 * Scale x in place by α.
 * @param n - Number of vector elements.
 * @param alpha - Multiplier α for the new term.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/d2/de8/group__scal_ga3b80044a9dbfcbdcb06e48352ee8d64e.html)
 */
export declare function cblas_sscal(n: number, alpha: number, x: Float32Array, incx: number): void;
/**
 * Scale x in place by α.
 * @param n - Number of vector elements.
 * @param alpha - Multiplier α for the new term.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/d2/de8/group__scal_ga0590f8db475e11dc2c9137bb13887acf.html)
 */
export declare function cblas_dscal(n: number, alpha: number, x: Float64Array, incx: number): void;
/**
 * Find the first element of x with the largest absolute value.
 * @param n - Number of vector elements.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @returns Zero-based logical index, before multiplying by incx.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/dd/d52/group__iamax_ga68e936c3ea980ed3916cc159f969b440.html)
 */
export declare function cblas_isamax(n: number, x: Float32Array, incx: number): number;
/**
 * Find the first element of x with the largest absolute value.
 * @param n - Number of vector elements.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @returns Zero-based logical index, before multiplying by incx.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/dd/d52/group__iamax_gacec03c5109f531c06b4fb301cf1a2d7a.html)
 */
export declare function cblas_idamax(n: number, x: Float64Array, incx: number): number;
/**
 * Copy the selected elements of x into y.
 * @param n - Number of vector elements.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @param y - Vector y.
 * @param incy - Positive stride between elements of y.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/d5/d2b/group__copy_ga7082b747d31963a7c4bcc9a6e488f6cc.html)
 */
export declare function cblas_scopy(n: number, x: Float32Array, incx: number, y: Float32Array, incy: number): void;
/**
 * Copy the selected elements of x into y.
 * @param n - Number of vector elements.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @param y - Vector y.
 * @param incy - Positive stride between elements of y.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/d5/d2b/group__copy_gafc29c83942509cba5f3764115f0471d5.html)
 */
export declare function cblas_dcopy(n: number, x: Float64Array, incx: number, y: Float64Array, incy: number): void;
/**
 * Exchange the selected elements of x and y in place.
 * @param n - Number of vector elements.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @param y - Vector y.
 * @param incy - Positive stride between elements of y.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/d7/d51/group__swap_ga9aa6d829e36b30c1f4c0e8f5346defa5.html)
 */
export declare function cblas_sswap(n: number, x: Float32Array, incx: number, y: Float32Array, incy: number): void;
/**
 * Exchange the selected elements of x and y in place.
 * @param n - Number of vector elements.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @param y - Vector y.
 * @param incy - Positive stride between elements of y.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/d7/d51/group__swap_ga780475990528dce288cf4f7bba36c90f.html)
 */
export declare function cblas_dswap(n: number, x: Float64Array, incx: number, y: Float64Array, incy: number): void;
/**
 * Compute the dot product of x and y.
 * @param n - Number of vector elements.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @param y - Vector y.
 * @param incy - Positive stride between elements of y.
 * @returns The scalar dot product.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/d1/dcc/group__dot_gaa145c21fd5f5b672ac0b4560154682dd.html)
 */
export declare function cblas_sdot(n: number, x: Float32Array, incx: number, y: Float32Array, incy: number): number;
/**
 * Compute the dot product of x and y.
 * @param n - Number of vector elements.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @param y - Vector y.
 * @param incy - Positive stride between elements of y.
 * @returns The scalar dot product.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/d1/dcc/group__dot_ga2a42ecc597403b22ad786715c739196b.html)
 */
export declare function cblas_ddot(n: number, x: Float64Array, incx: number, y: Float64Array, incy: number): number;
/**
 * Add a scaled vector to y in place. y ← αx + y.
 * @param n - Number of vector elements.
 * @param alpha - Multiplier α for the new term.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @param y - Vector y.
 * @param incy - Positive stride between elements of y.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/d5/d4b/group__axpy_gabe0745849954ad2106e633fd2ebfc920.html)
 */
export declare function cblas_saxpy(n: number, alpha: number, x: Float32Array, incx: number, y: Float32Array, incy: number): void;
/**
 * Add a scaled vector to y in place. y ← αx + y.
 * @param n - Number of vector elements.
 * @param alpha - Multiplier α for the new term.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @param y - Vector y.
 * @param incy - Positive stride between elements of y.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/d5/d4b/group__axpy_gadb136e14634fe4b772a0b034f52f3939.html)
 */
export declare function cblas_daxpy(n: number, alpha: number, x: Float64Array, incx: number, y: Float64Array, incy: number): void;
/**
 * Multiply two single-precision vectors and accumulate their dot product in double precision.
 * @param n - Number of vector elements.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @param y - Vector y.
 * @param incy - Positive stride between elements of y.
 * @returns The double-precision dot product.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/d1/dcc/group__dot_ga17a1bc70455f422325f92943b48c7240.html)
 */
export declare function cblas_dsdot(n: number, x: Float32Array, incx: number, y: Float32Array, incy: number): number;
/**
 * Add α to the dot product of x and y using double-precision accumulation.
 * @param n - Number of vector elements.
 * @param alpha - Scalar added to the dot product.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @param y - Vector y.
 * @param incy - Positive stride between elements of y.
 * @returns The sum rounded to single precision.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/d1/dcc/group__dot_ga5e09e98ca27006a197d7c5fa49a9da4b.html)
 */
export declare function cblas_sdsdot(n: number, alpha: number, x: Float32Array, incx: number, y: Float32Array, incy: number): number;
/**
 * Apply a plane rotation to x and y in place. Each pair becomes (cx + sy, cy − sx).
 * @param n - Number of vector elements.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @param y - Vector y.
 * @param incy - Positive stride between elements of y.
 * @param c - Cosine of the rotation angle.
 * @param s - Sine of the rotation angle.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/d1/d45/group__rot_ga432ce08bbcda714c82c7a31552f96937.html)
 */
export declare function cblas_srot(n: number, x: Float32Array, incx: number, y: Float32Array, incy: number, c: number, s: number): void;
/**
 * Apply a plane rotation to x and y in place. Each pair becomes (cx + sy, cy − sx).
 * @param n - Number of vector elements.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @param y - Vector y.
 * @param incy - Positive stride between elements of y.
 * @param c - Cosine of the rotation angle.
 * @param s - Sine of the rotation angle.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/d1/d45/group__rot_gae48ef017306866ac2d5a8c5a52617858.html)
 */
export declare function cblas_drot(n: number, x: Float64Array, incx: number, y: Float64Array, incy: number, c: number, s: number): void;
/**
 * Apply a modified Givens rotation to x and y in place using the parameters in p.
 * @param n - Number of vector elements.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @param y - Vector y.
 * @param incy - Positive stride between elements of y.
 * @param p - Five entries from ROTMG in flag, h11, h21, h12, h22 order.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/dc/d23/group__rotm_ga9b95e7fbcee2aab54d571e3986484808.html)
 */
export declare function cblas_srotm(n: number, x: Float32Array, incx: number, y: Float32Array, incy: number, p: Float32Array): void;
/**
 * Apply a modified Givens rotation to x and y in place using the parameters in p.
 * @param n - Number of vector elements.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @param y - Vector y.
 * @param incy - Positive stride between elements of y.
 * @param p - Five entries from ROTMG in flag, h11, h21, h12, h22 order.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/dc/d23/group__rotm_ga4ffe410ec9e3ba6d5632fd16500c45c2.html)
 */
export declare function cblas_drotm(n: number, x: Float64Array, incx: number, y: Float64Array, incy: number, p: Float64Array): void;
/**
 * Construct a Givens rotation that eliminates the second component of (a, b).
 * @param a - Scalar input overwritten with the radius.
 * @param b - Scalar input overwritten with the auxiliary value z.
 * @param c - One-element output for the cosine.
 * @param s - One-element output for the sine.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/d7/dc5/group__rotg_ga55d839ab27a662d848390a2bbe3ee9d3.html)
 */
export declare function cblas_srotg(a: Float32Array, b: Float32Array, c: Float32Array, s: Float32Array): void;
/**
 * Construct a Givens rotation that eliminates the second component of (a, b).
 * @param a - Scalar input overwritten with the radius.
 * @param b - Scalar input overwritten with the auxiliary value z.
 * @param c - One-element output for the cosine.
 * @param s - One-element output for the sine.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/d7/dc5/group__rotg_gaafa91c51f75df6c3f2182032a221c2db.html)
 */
export declare function cblas_drotg(a: Float64Array, b: Float64Array, c: Float64Array, s: Float64Array): void;
/**
 * Construct a modified Givens rotation for use with ROTM. Updates d1, d2, b1 and p.
 * @param d1 - First scale factor, updated in place.
 * @param d2 - Second scale factor, updated in place.
 * @param b1 - First component, updated in place.
 * @param b2 - Second component.
 * @param p - Five output entries for the flag and rotation coefficients.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/d3/dd5/group__rotmg_ga4e2582ebf7f445a7628954183c4cce30.html)
 */
export declare function cblas_srotmg(d1: Float32Array, d2: Float32Array, b1: Float32Array, b2: number, p: Float32Array): void;
/**
 * Construct a modified Givens rotation for use with ROTM. Updates d1, d2, b1 and p.
 * @param d1 - First scale factor, updated in place.
 * @param d2 - Second scale factor, updated in place.
 * @param b1 - First component, updated in place.
 * @param b2 - Second component.
 * @param p - Five output entries for the flag and rotation coefficients.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/d3/dd5/group__rotmg_gaebf62f1c90f0829a0a762a7f8918213f.html)
 */
export declare function cblas_drotmg(d1: Float64Array, d2: Float64Array, b1: Float64Array, b2: number, p: Float64Array): void;
/**
 * Multiply a dense matrix by a vector. y ← α op(A)x + βy.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param transA - Use 111 for A or 112 for Aᵀ.
 * @param m - Number of rows of A.
 * @param n - Number of columns of A.
 * @param alpha - Multiplier α for the new term.
 * @param a - Matrix A.
 * @param lda - Row or column stride of A in elements.
 * @param x - Input of length n, or m when transposed.
 * @param incx - Positive stride between elements of x.
 * @param beta - Multiplier β for the previous output. Use zero to replace it.
 * @param y - Output of length m, or n when transposed.
 * @param incy - Positive stride between elements of y.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/d7/dda/group__gemv_ga0d35d880b663ad18204bb23bd186e380.html)
 */
export declare function cblas_sgemv(layout: 101 | 102, transA: 111 | 112, m: number, n: number, alpha: number, a: Float32Array, lda: number, x: Float32Array, incx: number, beta: number, y: Float32Array, incy: number): void;
/**
 * Multiply a dense matrix by a vector. y ← α op(A)x + βy.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param transA - Use 111 for A or 112 for Aᵀ.
 * @param m - Number of rows of A.
 * @param n - Number of columns of A.
 * @param alpha - Multiplier α for the new term.
 * @param a - Matrix A.
 * @param lda - Row or column stride of A in elements.
 * @param x - Input of length n, or m when transposed.
 * @param incx - Positive stride between elements of x.
 * @param beta - Multiplier β for the previous output. Use zero to replace it.
 * @param y - Output of length m, or n when transposed.
 * @param incy - Positive stride between elements of y.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/d7/dda/group__gemv_ga4ac1b675072d18f902db8a310784d802.html)
 */
export declare function cblas_dgemv(layout: 101 | 102, transA: 111 | 112, m: number, n: number, alpha: number, a: Float64Array, lda: number, x: Float64Array, incx: number, beta: number, y: Float64Array, incy: number): void;
/**
 * Multiply a band matrix by a vector. y ← α op(A)x + βy.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param transA - Use 111 for A or 112 for Aᵀ.
 * @param m - Number of rows of A.
 * @param n - Number of columns of A.
 * @param kl - Number of subdiagonals.
 * @param ku - Number of superdiagonals.
 * @param alpha - Multiplier α for the new term.
 * @param a - Band storage with one compact block per storage row or column.
 * @param lda - Row or column stride of A in elements.
 * @param x - Input of length n, or m when transposed.
 * @param incx - Positive stride between elements of x.
 * @param beta - Multiplier β for the previous output. Use zero to replace it.
 * @param y - Output of length m, or n when transposed.
 * @param incy - Positive stride between elements of y.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/dd/df4/group__gbmv_ga1ebbea4b808df065391784a1ac125b51.html)
 */
export declare function cblas_sgbmv(layout: 101 | 102, transA: 111 | 112, m: number, n: number, kl: number, ku: number, alpha: number, a: Float32Array, lda: number, x: Float32Array, incx: number, beta: number, y: Float32Array, incy: number): void;
/**
 * Multiply a band matrix by a vector. y ← α op(A)x + βy.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param transA - Use 111 for A or 112 for Aᵀ.
 * @param m - Number of rows of A.
 * @param n - Number of columns of A.
 * @param kl - Number of subdiagonals.
 * @param ku - Number of superdiagonals.
 * @param alpha - Multiplier α for the new term.
 * @param a - Band storage with one compact block per storage row or column.
 * @param lda - Row or column stride of A in elements.
 * @param x - Input of length n, or m when transposed.
 * @param incx - Positive stride between elements of x.
 * @param beta - Multiplier β for the previous output. Use zero to replace it.
 * @param y - Output of length m, or n when transposed.
 * @param incy - Positive stride between elements of y.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/dd/df4/group__gbmv_ga7001c2a185bcc8a3b6731f5d1ea7093e.html)
 */
export declare function cblas_dgbmv(layout: 101 | 102, transA: 111 | 112, m: number, n: number, kl: number, ku: number, alpha: number, a: Float64Array, lda: number, x: Float64Array, incx: number, beta: number, y: Float64Array, incy: number): void;
/**
 * Apply a rank-one update to a dense matrix. A ← A + αxyᵀ.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param m - Number of rows of A.
 * @param n - Number of columns of A.
 * @param alpha - Multiplier α for the new term.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @param y - Vector y.
 * @param incy - Positive stride between elements of y.
 * @param a - Matrix A.
 * @param lda - Row or column stride of A in elements.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/d8/d75/group__ger_ga95baec6bb0a84393d7bc67212b566ab0.html)
 */
export declare function cblas_sger(layout: 101 | 102, m: number, n: number, alpha: number, x: Float32Array, incx: number, y: Float32Array, incy: number, a: Float32Array, lda: number): void;
/**
 * Apply a rank-one update to a dense matrix. A ← A + αxyᵀ.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param m - Number of rows of A.
 * @param n - Number of columns of A.
 * @param alpha - Multiplier α for the new term.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @param y - Vector y.
 * @param incy - Positive stride between elements of y.
 * @param a - Matrix A.
 * @param lda - Row or column stride of A in elements.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/d8/d75/group__ger_gaef5d248da0fdfb62bccb259725935cb8.html)
 */
export declare function cblas_dger(layout: 101 | 102, m: number, n: number, alpha: number, x: Float64Array, incx: number, y: Float64Array, incy: number, a: Float64Array, lda: number): void;
/**
 * Multiply a symmetric matrix by a vector. y ← αAx + βy.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param uplo - Use the upper (121) or lower (122) triangle.
 * @param n - Order of the square matrix.
 * @param alpha - Multiplier α for the new term.
 * @param a - Matrix A.
 * @param lda - Row or column stride of A in elements.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @param beta - Multiplier β for the previous output. Use zero to replace it.
 * @param y - Vector y.
 * @param incy - Positive stride between elements of y.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/db/d17/group__hemv_ga8990fe737209f3401522103c85016d27.html)
 */
export declare function cblas_ssymv(layout: 101 | 102, uplo: 121 | 122, n: number, alpha: number, a: Float32Array, lda: number, x: Float32Array, incx: number, beta: number, y: Float32Array, incy: number): void;
/**
 * Multiply a symmetric matrix by a vector. y ← αAx + βy.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param uplo - Use the upper (121) or lower (122) triangle.
 * @param n - Order of the square matrix.
 * @param alpha - Multiplier α for the new term.
 * @param a - Matrix A.
 * @param lda - Row or column stride of A in elements.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @param beta - Multiplier β for the previous output. Use zero to replace it.
 * @param y - Vector y.
 * @param incy - Positive stride between elements of y.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/db/d17/group__hemv_ga0b20bcf6e94079dce2f3d035798e9738.html)
 */
export declare function cblas_dsymv(layout: 101 | 102, uplo: 121 | 122, n: number, alpha: number, a: Float64Array, lda: number, x: Float64Array, incx: number, beta: number, y: Float64Array, incy: number): void;
/**
 * Update one triangle of a symmetric matrix. A ← A + αxxᵀ.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param uplo - Use the upper (121) or lower (122) triangle.
 * @param n - Order of the square matrix.
 * @param alpha - Multiplier α for the new term.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @param a - Matrix A.
 * @param lda - Row or column stride of A in elements.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/dc/d82/group__her_gad7585662770cdd3001ed08c7a864cd21.html)
 */
export declare function cblas_ssyr(layout: 101 | 102, uplo: 121 | 122, n: number, alpha: number, x: Float32Array, incx: number, a: Float32Array, lda: number): void;
/**
 * Update one triangle of a symmetric matrix. A ← A + αxxᵀ.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param uplo - Use the upper (121) or lower (122) triangle.
 * @param n - Order of the square matrix.
 * @param alpha - Multiplier α for the new term.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @param a - Matrix A.
 * @param lda - Row or column stride of A in elements.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/dc/d82/group__her_ga07f0e3f8592107877f12a554a41c7413.html)
 */
export declare function cblas_dsyr(layout: 101 | 102, uplo: 121 | 122, n: number, alpha: number, x: Float64Array, incx: number, a: Float64Array, lda: number): void;
/**
 * Apply a symmetric rank-two update. A ← A + α(xyᵀ + yxᵀ).
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param uplo - Use the upper (121) or lower (122) triangle.
 * @param n - Order of the square matrix.
 * @param alpha - Multiplier α for the new term.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @param y - Vector y.
 * @param incy - Positive stride between elements of y.
 * @param a - Matrix A.
 * @param lda - Row or column stride of A in elements.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/dd/de5/group__her2_ga6741f2ac8fe025042fd994ccc6625b45.html)
 */
export declare function cblas_ssyr2(layout: 101 | 102, uplo: 121 | 122, n: number, alpha: number, x: Float32Array, incx: number, y: Float32Array, incy: number, a: Float32Array, lda: number): void;
/**
 * Apply a symmetric rank-two update. A ← A + α(xyᵀ + yxᵀ).
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param uplo - Use the upper (121) or lower (122) triangle.
 * @param n - Order of the square matrix.
 * @param alpha - Multiplier α for the new term.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @param y - Vector y.
 * @param incy - Positive stride between elements of y.
 * @param a - Matrix A.
 * @param lda - Row or column stride of A in elements.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/dd/de5/group__her2_ga8e576e9319c25b883b11dc1f39366bcc.html)
 */
export declare function cblas_dsyr2(layout: 101 | 102, uplo: 121 | 122, n: number, alpha: number, x: Float64Array, incx: number, y: Float64Array, incy: number, a: Float64Array, lda: number): void;
/**
 * Multiply a symmetric band matrix by a vector. y ← αAx + βy.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param uplo - Use the upper (121) or lower (122) triangle.
 * @param n - Order of the square matrix.
 * @param k - Number of off-diagonals in the stored triangle.
 * @param alpha - Multiplier α for the new term.
 * @param a - Band storage with one compact block per storage row or column.
 * @param lda - Row or column stride of A in elements.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @param beta - Multiplier β for the previous output. Use zero to replace it.
 * @param y - Vector y.
 * @param incy - Positive stride between elements of y.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/da/dd4/group__hbmv_ga88a3a066357e907495d20d2b75a6f2ea.html)
 */
export declare function cblas_ssbmv(layout: 101 | 102, uplo: 121 | 122, n: number, k: number, alpha: number, a: Float32Array, lda: number, x: Float32Array, incx: number, beta: number, y: Float32Array, incy: number): void;
/**
 * Multiply a symmetric band matrix by a vector. y ← αAx + βy.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param uplo - Use the upper (121) or lower (122) triangle.
 * @param n - Order of the square matrix.
 * @param k - Number of off-diagonals in the stored triangle.
 * @param alpha - Multiplier α for the new term.
 * @param a - Band storage with one compact block per storage row or column.
 * @param lda - Row or column stride of A in elements.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @param beta - Multiplier β for the previous output. Use zero to replace it.
 * @param y - Vector y.
 * @param incy - Positive stride between elements of y.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/da/dd4/group__hbmv_ga3ddb7bcc544c5881a9365cb78d642228.html)
 */
export declare function cblas_dsbmv(layout: 101 | 102, uplo: 121 | 122, n: number, k: number, alpha: number, a: Float64Array, lda: number, x: Float64Array, incx: number, beta: number, y: Float64Array, incy: number): void;
/**
 * Multiply a packed symmetric matrix by a vector. y ← αAx + βy.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param uplo - Use the upper (121) or lower (122) triangle.
 * @param n - Order of the square matrix.
 * @param alpha - Multiplier α for the new term.
 * @param ap - Selected triangle packed in the selected storage order in n(n + 1)/2 elements.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @param beta - Multiplier β for the previous output. Use zero to replace it.
 * @param y - Vector y.
 * @param incy - Positive stride between elements of y.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/d0/d4b/group__hpmv_gacdad62873d30076fb56e99100e8a8a6c.html)
 */
export declare function cblas_sspmv(layout: 101 | 102, uplo: 121 | 122, n: number, alpha: number, ap: Float32Array, x: Float32Array, incx: number, beta: number, y: Float32Array, incy: number): void;
/**
 * Multiply a packed symmetric matrix by a vector. y ← αAx + βy.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param uplo - Use the upper (121) or lower (122) triangle.
 * @param n - Order of the square matrix.
 * @param alpha - Multiplier α for the new term.
 * @param ap - Selected triangle packed in the selected storage order in n(n + 1)/2 elements.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @param beta - Multiplier β for the previous output. Use zero to replace it.
 * @param y - Vector y.
 * @param incy - Positive stride between elements of y.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/d0/d4b/group__hpmv_ga739f8dc2316523832bde2b237fcad8a6.html)
 */
export declare function cblas_dspmv(layout: 101 | 102, uplo: 121 | 122, n: number, alpha: number, ap: Float64Array, x: Float64Array, incx: number, beta: number, y: Float64Array, incy: number): void;
/**
 * Apply a packed symmetric rank-one update. A ← A + αxxᵀ.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param uplo - Use the upper (121) or lower (122) triangle.
 * @param n - Order of the square matrix.
 * @param alpha - Multiplier α for the new term.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @param ap - Selected triangle packed in the selected storage order in n(n + 1)/2 elements.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/d5/df9/group__hpr_ga7cacbe603f23f8b0aca186fba51ad490.html)
 */
export declare function cblas_sspr(layout: 101 | 102, uplo: 121 | 122, n: number, alpha: number, x: Float32Array, incx: number, ap: Float32Array): void;
/**
 * Apply a packed symmetric rank-one update. A ← A + αxxᵀ.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param uplo - Use the upper (121) or lower (122) triangle.
 * @param n - Order of the square matrix.
 * @param alpha - Multiplier α for the new term.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @param ap - Selected triangle packed in the selected storage order in n(n + 1)/2 elements.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/d5/df9/group__hpr_gaa5d4297738fb1391709c645a7c2bee5e.html)
 */
export declare function cblas_dspr(layout: 101 | 102, uplo: 121 | 122, n: number, alpha: number, x: Float64Array, incx: number, ap: Float64Array): void;
/**
 * Apply a packed symmetric rank-two update. A ← A + α(xyᵀ + yxᵀ).
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param uplo - Use the upper (121) or lower (122) triangle.
 * @param n - Order of the square matrix.
 * @param alpha - Multiplier α for the new term.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @param y - Vector y.
 * @param incy - Positive stride between elements of y.
 * @param ap - Selected triangle packed in the selected storage order in n(n + 1)/2 elements.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/de/ddd/group__hpr2_ga3fdac40ba1b26a1a0c1b8a89ae00c1fe.html)
 */
export declare function cblas_sspr2(layout: 101 | 102, uplo: 121 | 122, n: number, alpha: number, x: Float32Array, incx: number, y: Float32Array, incy: number, ap: Float32Array): void;
/**
 * Apply a packed symmetric rank-two update. A ← A + α(xyᵀ + yxᵀ).
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param uplo - Use the upper (121) or lower (122) triangle.
 * @param n - Order of the square matrix.
 * @param alpha - Multiplier α for the new term.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @param y - Vector y.
 * @param incy - Positive stride between elements of y.
 * @param ap - Selected triangle packed in the selected storage order in n(n + 1)/2 elements.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/de/ddd/group__hpr2_ga7f23d7e347020947c3dd57f7d6a27e11.html)
 */
export declare function cblas_dspr2(layout: 101 | 102, uplo: 121 | 122, n: number, alpha: number, x: Float64Array, incx: number, y: Float64Array, incy: number, ap: Float64Array): void;
/**
 * Multiply x by a triangular matrix in place. x ← op(A)x.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param uplo - Use the upper (121) or lower (122) triangle.
 * @param transA - Use 111 for A or 112 for Aᵀ.
 * @param diag - Read the diagonal (131) or assume unit diagonal (132).
 * @param n - Order of the square matrix.
 * @param a - Matrix A.
 * @param lda - Row or column stride of A in elements.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/d6/d1c/group__trmv_ga7b90369d2b2b19f78f168e10dd9eb8ad.html)
 */
export declare function cblas_strmv(layout: 101 | 102, uplo: 121 | 122, transA: 111 | 112, diag: 131 | 132, n: number, a: Float32Array, lda: number, x: Float32Array, incx: number): void;
/**
 * Multiply x by a triangular matrix in place. x ← op(A)x.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param uplo - Use the upper (121) or lower (122) triangle.
 * @param transA - Use 111 for A or 112 for Aᵀ.
 * @param diag - Read the diagonal (131) or assume unit diagonal (132).
 * @param n - Order of the square matrix.
 * @param a - Matrix A.
 * @param lda - Row or column stride of A in elements.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/d6/d1c/group__trmv_ga73370bd6dca01abe05d54ecd1d91ce9a.html)
 */
export declare function cblas_dtrmv(layout: 101 | 102, uplo: 121 | 122, transA: 111 | 112, diag: 131 | 132, n: number, a: Float64Array, lda: number, x: Float64Array, incx: number): void;
/**
 * Solve a triangular system op(A)z = x. Overwrites x with z.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param uplo - Use the upper (121) or lower (122) triangle.
 * @param transA - Use 111 for A or 112 for Aᵀ.
 * @param diag - Read the diagonal (131) or assume unit diagonal (132).
 * @param n - Order of the square matrix.
 * @param a - Matrix A.
 * @param lda - Row or column stride of A in elements.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/dd/dc3/group__trsv_ga9a68aa7057b7b8b6e1eb404144a7b6a1.html)
 */
export declare function cblas_strsv(layout: 101 | 102, uplo: 121 | 122, transA: 111 | 112, diag: 131 | 132, n: number, a: Float32Array, lda: number, x: Float32Array, incx: number): void;
/**
 * Solve a triangular system op(A)z = x. Overwrites x with z.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param uplo - Use the upper (121) or lower (122) triangle.
 * @param transA - Use 111 for A or 112 for Aᵀ.
 * @param diag - Read the diagonal (131) or assume unit diagonal (132).
 * @param n - Order of the square matrix.
 * @param a - Matrix A.
 * @param lda - Row or column stride of A in elements.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/dd/dc3/group__trsv_ga7a7dcbb8745b4776ce13063ab031141f.html)
 */
export declare function cblas_dtrsv(layout: 101 | 102, uplo: 121 | 122, transA: 111 | 112, diag: 131 | 132, n: number, a: Float64Array, lda: number, x: Float64Array, incx: number): void;
/**
 * Multiply x by a triangular band matrix in place. x ← op(A)x.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param uplo - Use the upper (121) or lower (122) triangle.
 * @param transA - Use 111 for A or 112 for Aᵀ.
 * @param diag - Read the diagonal (131) or assume unit diagonal (132).
 * @param n - Order of the square matrix.
 * @param k - Number of off-diagonals in the stored triangle.
 * @param a - Band storage with one compact block per storage row or column.
 * @param lda - Row or column stride of A in elements.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/d6/d9f/group__tbmv_ga3cad79d81ae947e90925db093c964205.html)
 */
export declare function cblas_stbmv(layout: 101 | 102, uplo: 121 | 122, transA: 111 | 112, diag: 131 | 132, n: number, k: number, a: Float32Array, lda: number, x: Float32Array, incx: number): void;
/**
 * Multiply x by a triangular band matrix in place. x ← op(A)x.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param uplo - Use the upper (121) or lower (122) triangle.
 * @param transA - Use 111 for A or 112 for Aᵀ.
 * @param diag - Read the diagonal (131) or assume unit diagonal (132).
 * @param n - Order of the square matrix.
 * @param k - Number of off-diagonals in the stored triangle.
 * @param a - Band storage with one compact block per storage row or column.
 * @param lda - Row or column stride of A in elements.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/d6/d9f/group__tbmv_ga0d7fd7b684cb64944eee8b29e8809272.html)
 */
export declare function cblas_dtbmv(layout: 101 | 102, uplo: 121 | 122, transA: 111 | 112, diag: 131 | 132, n: number, k: number, a: Float64Array, lda: number, x: Float64Array, incx: number): void;
/**
 * Solve a triangular band system op(A)z = x. Overwrites x with z.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param uplo - Use the upper (121) or lower (122) triangle.
 * @param transA - Use 111 for A or 112 for Aᵀ.
 * @param diag - Read the diagonal (131) or assume unit diagonal (132).
 * @param n - Order of the square matrix.
 * @param k - Number of off-diagonals in the stored triangle.
 * @param a - Band storage with one compact block per storage row or column.
 * @param lda - Row or column stride of A in elements.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/d4/dcd/group__tbsv_ga6df72d74446f35a227ee40d41e9f8240.html)
 */
export declare function cblas_stbsv(layout: 101 | 102, uplo: 121 | 122, transA: 111 | 112, diag: 131 | 132, n: number, k: number, a: Float32Array, lda: number, x: Float32Array, incx: number): void;
/**
 * Solve a triangular band system op(A)z = x. Overwrites x with z.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param uplo - Use the upper (121) or lower (122) triangle.
 * @param transA - Use 111 for A or 112 for Aᵀ.
 * @param diag - Read the diagonal (131) or assume unit diagonal (132).
 * @param n - Order of the square matrix.
 * @param k - Number of off-diagonals in the stored triangle.
 * @param a - Band storage with one compact block per storage row or column.
 * @param lda - Row or column stride of A in elements.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/d4/dcd/group__tbsv_gaf2fd78c89c68cdbc9f697ea37c075ece.html)
 */
export declare function cblas_dtbsv(layout: 101 | 102, uplo: 121 | 122, transA: 111 | 112, diag: 131 | 132, n: number, k: number, a: Float64Array, lda: number, x: Float64Array, incx: number): void;
/**
 * Multiply x by a packed triangular matrix in place. x ← op(A)x.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param uplo - Use the upper (121) or lower (122) triangle.
 * @param transA - Use 111 for A or 112 for Aᵀ.
 * @param diag - Read the diagonal (131) or assume unit diagonal (132).
 * @param n - Order of the square matrix.
 * @param ap - Selected triangle packed in the selected storage order in n(n + 1)/2 elements.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/db/d62/group__tpmv_ga6258755ec99e51d23b78bd721af38e8f.html)
 */
export declare function cblas_stpmv(layout: 101 | 102, uplo: 121 | 122, transA: 111 | 112, diag: 131 | 132, n: number, ap: Float32Array, x: Float32Array, incx: number): void;
/**
 * Multiply x by a packed triangular matrix in place. x ← op(A)x.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param uplo - Use the upper (121) or lower (122) triangle.
 * @param transA - Use 111 for A or 112 for Aᵀ.
 * @param diag - Read the diagonal (131) or assume unit diagonal (132).
 * @param n - Order of the square matrix.
 * @param ap - Selected triangle packed in the selected storage order in n(n + 1)/2 elements.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/db/d62/group__tpmv_gaf61fb853f06adfe9c44a0b71a5d505f7.html)
 */
export declare function cblas_dtpmv(layout: 101 | 102, uplo: 121 | 122, transA: 111 | 112, diag: 131 | 132, n: number, ap: Float64Array, x: Float64Array, incx: number): void;
/**
 * Solve a packed triangular system op(A)z = x. Overwrites x with z.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param uplo - Use the upper (121) or lower (122) triangle.
 * @param transA - Use 111 for A or 112 for Aᵀ.
 * @param diag - Read the diagonal (131) or assume unit diagonal (132).
 * @param n - Order of the square matrix.
 * @param ap - Selected triangle packed in the selected storage order in n(n + 1)/2 elements.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/d7/d3b/group__tpsv_gadb3b41066652c8fab89290d2a375e053.html)
 */
export declare function cblas_stpsv(layout: 101 | 102, uplo: 121 | 122, transA: 111 | 112, diag: 131 | 132, n: number, ap: Float32Array, x: Float32Array, incx: number): void;
/**
 * Solve a packed triangular system op(A)z = x. Overwrites x with z.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param uplo - Use the upper (121) or lower (122) triangle.
 * @param transA - Use 111 for A or 112 for Aᵀ.
 * @param diag - Read the diagonal (131) or assume unit diagonal (132).
 * @param n - Order of the square matrix.
 * @param ap - Selected triangle packed in the selected storage order in n(n + 1)/2 elements.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/d7/d3b/group__tpsv_gaa7aa06a5635bdd236463a56a889d3aa4.html)
 */
export declare function cblas_dtpsv(layout: 101 | 102, uplo: 121 | 122, transA: 111 | 112, diag: 131 | 132, n: number, ap: Float64Array, x: Float64Array, incx: number): void;
/**
 * Multiply two dense matrices and update C. C ← α op(A) op(B) + βC.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param transA - Use 111 for A or 112 for Aᵀ.
 * @param transB - Use 111 for B or 112 for Bᵀ.
 * @param m - Rows of op(A) and C.
 * @param n - Columns of op(B) and C.
 * @param k - Columns of op(A) and rows of op(B).
 * @param alpha - Multiplier α for the new term.
 * @param a - Left operand. op(A) has shape m × k.
 * @param lda - Stride of A. Minimum k (row) or m (column) for NoTrans. Swap for Trans.
 * @param b - Right operand. op(B) has shape k × n.
 * @param ldb - Stride of B. Minimum n (row) or k (column) for NoTrans. Swap for Trans.
 * @param beta - Multiplier β for the previous output. Use zero to replace it.
 * @param c - Destination matrix with m rows and n columns.
 * @param ldc - Stride of C. Minimum n (row) or m (column).
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/dd/d09/group__gemm_ga8cad871c590600454d22564eff4fed6b.html)
 */
export declare function cblas_sgemm(layout: 101 | 102, transA: 111 | 112, transB: 111 | 112, m: number, n: number, k: number, alpha: number, a: Float32Array, lda: number, b: Float32Array, ldb: number, beta: number, c: Float32Array, ldc: number): void;
/**
 * Multiply two dense matrices and update C. C ← α op(A) op(B) + βC.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param transA - Use 111 for A or 112 for Aᵀ.
 * @param transB - Use 111 for B or 112 for Bᵀ.
 * @param m - Rows of op(A) and C.
 * @param n - Columns of op(B) and C.
 * @param k - Columns of op(A) and rows of op(B).
 * @param alpha - Multiplier α for the new term.
 * @param a - Left operand. op(A) has shape m × k.
 * @param lda - Stride of A. Minimum k (row) or m (column) for NoTrans. Swap for Trans.
 * @param b - Right operand. op(B) has shape k × n.
 * @param ldb - Stride of B. Minimum n (row) or k (column) for NoTrans. Swap for Trans.
 * @param beta - Multiplier β for the previous output. Use zero to replace it.
 * @param c - Destination matrix with m rows and n columns.
 * @param ldc - Stride of C. Minimum n (row) or m (column).
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/dd/d09/group__gemm_ga1e899f8453bcbfde78e91a86a2dab984.html)
 */
export declare function cblas_dgemm(layout: 101 | 102, transA: 111 | 112, transB: 111 | 112, m: number, n: number, k: number, alpha: number, a: Float64Array, lda: number, b: Float64Array, ldb: number, beta: number, c: Float64Array, ldc: number): void;
/**
 * Multiply by a symmetric matrix. C ← αAB + βC or αBA + βC.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param side - Place A on the left (141) or right (142).
 * @param uplo - Use the upper (121) or lower (122) triangle.
 * @param m - Number of rows of B.
 * @param n - Number of columns of B.
 * @param alpha - Multiplier α for the new term.
 * @param a - Square matrix of order m for left multiplication or n for right multiplication.
 * @param lda - Row or column stride of A in elements.
 * @param b - Matrix B.
 * @param ldb - Row or column stride of B in elements.
 * @param beta - Multiplier β for the previous output. Use zero to replace it.
 * @param c - Matrix C, updated in place.
 * @param ldc - Row or column stride of C in elements.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/d0/d16/group__hemm_ga16b557cd1950240105d7f60d4af2f7ad.html)
 */
export declare function cblas_ssymm(layout: 101 | 102, side: 141 | 142, uplo: 121 | 122, m: number, n: number, alpha: number, a: Float32Array, lda: number, b: Float32Array, ldb: number, beta: number, c: Float32Array, ldc: number): void;
/**
 * Multiply by a symmetric matrix. C ← αAB + βC or αBA + βC.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param side - Place A on the left (141) or right (142).
 * @param uplo - Use the upper (121) or lower (122) triangle.
 * @param m - Number of rows of B.
 * @param n - Number of columns of B.
 * @param alpha - Multiplier α for the new term.
 * @param a - Square matrix of order m for left multiplication or n for right multiplication.
 * @param lda - Row or column stride of A in elements.
 * @param b - Matrix B.
 * @param ldb - Row or column stride of B in elements.
 * @param beta - Multiplier β for the previous output. Use zero to replace it.
 * @param c - Matrix C, updated in place.
 * @param ldc - Row or column stride of C in elements.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/d0/d16/group__hemm_ga83617b92d007d90eda87d135bf08175b.html)
 */
export declare function cblas_dsymm(layout: 101 | 102, side: 141 | 142, uplo: 121 | 122, m: number, n: number, alpha: number, a: Float64Array, lda: number, b: Float64Array, ldb: number, beta: number, c: Float64Array, ldc: number): void;
/**
 * Multiply B in place by a triangular matrix. B ← α op(A)B or αB op(A).
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param side - Place A on the left (141) or right (142).
 * @param uplo - Use the upper (121) or lower (122) triangle.
 * @param transA - Use 111 for A or 112 for Aᵀ.
 * @param diag - Read the diagonal (131) or assume unit diagonal (132).
 * @param m - Number of rows of B.
 * @param n - Number of columns of B.
 * @param alpha - Multiplier α for the new term.
 * @param a - Square matrix of order m for left multiplication or n for right multiplication.
 * @param lda - Row or column stride of A in elements.
 * @param b - Matrix B.
 * @param ldb - Row or column stride of B in elements.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/dd/dab/group__trmm_gae6343b11d5dff934bf1e461ba6b9e5dc.html)
 */
export declare function cblas_strmm(layout: 101 | 102, side: 141 | 142, uplo: 121 | 122, transA: 111 | 112, diag: 131 | 132, m: number, n: number, alpha: number, a: Float32Array, lda: number, b: Float32Array, ldb: number): void;
/**
 * Multiply B in place by a triangular matrix. B ← α op(A)B or αB op(A).
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param side - Place A on the left (141) or right (142).
 * @param uplo - Use the upper (121) or lower (122) triangle.
 * @param transA - Use 111 for A or 112 for Aᵀ.
 * @param diag - Read the diagonal (131) or assume unit diagonal (132).
 * @param m - Number of rows of B.
 * @param n - Number of columns of B.
 * @param alpha - Multiplier α for the new term.
 * @param a - Square matrix of order m for left multiplication or n for right multiplication.
 * @param lda - Row or column stride of A in elements.
 * @param b - Matrix B.
 * @param ldb - Row or column stride of B in elements.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/dd/dab/group__trmm_ga4d2f76d6726f53c69031a2fe7f999add.html)
 */
export declare function cblas_dtrmm(layout: 101 | 102, side: 141 | 142, uplo: 121 | 122, transA: 111 | 112, diag: 131 | 132, m: number, n: number, alpha: number, a: Float64Array, lda: number, b: Float64Array, ldb: number): void;
/**
 * Solve op(A)X = αB or X op(A) = αB for triangular A. Overwrites B with X.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param side - Place A on the left (141) or right (142).
 * @param uplo - Use the upper (121) or lower (122) triangle.
 * @param transA - Use 111 for A or 112 for Aᵀ.
 * @param diag - Read the diagonal (131) or assume unit diagonal (132).
 * @param m - Number of rows of B.
 * @param n - Number of columns of B.
 * @param alpha - Multiplier α for the new term.
 * @param a - Square matrix of order m for left multiplication or n for right multiplication.
 * @param lda - Row or column stride of A in elements.
 * @param b - Matrix B.
 * @param ldb - Row or column stride of B in elements.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/d9/de5/group__trsm_ga38fe63e89a70c896b98dc829d689902e.html)
 */
export declare function cblas_strsm(layout: 101 | 102, side: 141 | 142, uplo: 121 | 122, transA: 111 | 112, diag: 131 | 132, m: number, n: number, alpha: number, a: Float32Array, lda: number, b: Float32Array, ldb: number): void;
/**
 * Solve op(A)X = αB or X op(A) = αB for triangular A. Overwrites B with X.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param side - Place A on the left (141) or right (142).
 * @param uplo - Use the upper (121) or lower (122) triangle.
 * @param transA - Use 111 for A or 112 for Aᵀ.
 * @param diag - Read the diagonal (131) or assume unit diagonal (132).
 * @param m - Number of rows of B.
 * @param n - Number of columns of B.
 * @param alpha - Multiplier α for the new term.
 * @param a - Square matrix of order m for left multiplication or n for right multiplication.
 * @param lda - Row or column stride of A in elements.
 * @param b - Matrix B.
 * @param ldb - Row or column stride of B in elements.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/d9/de5/group__trsm_ga7120d931d7b1a15e12d50d328799df8a.html)
 */
export declare function cblas_dtrsm(layout: 101 | 102, side: 141 | 142, uplo: 121 | 122, transA: 111 | 112, diag: 131 | 132, m: number, n: number, alpha: number, a: Float64Array, lda: number, b: Float64Array, ldb: number): void;
/**
 * Update one triangle of C. C ← α op(A) op(A)ᵀ + βC.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param uplo - Use the upper (121) or lower (122) triangle.
 * @param transA - Use 111 for untransposed operands or 112 to transpose them.
 * @param n - Order of C and rows of op(A).
 * @param k - Columns of op(A).
 * @param alpha - Multiplier α for the new term.
 * @param a - Matrix A.
 * @param lda - Row or column stride of A in elements.
 * @param beta - Multiplier β for the previous output. Use zero to replace it.
 * @param c - Matrix C, updated in place.
 * @param ldc - Row or column stride of C in elements.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/d4/d6e/group__herk_ga0876e3e659a473758ccf65e925d41fd2.html)
 */
export declare function cblas_ssyrk(layout: 101 | 102, uplo: 121 | 122, transA: 111 | 112, n: number, k: number, alpha: number, a: Float32Array, lda: number, beta: number, c: Float32Array, ldc: number): void;
/**
 * Update one triangle of C. C ← α op(A) op(A)ᵀ + βC.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param uplo - Use the upper (121) or lower (122) triangle.
 * @param transA - Use 111 for untransposed operands or 112 to transpose them.
 * @param n - Order of C and rows of op(A).
 * @param k - Columns of op(A).
 * @param alpha - Multiplier α for the new term.
 * @param a - Matrix A.
 * @param lda - Row or column stride of A in elements.
 * @param beta - Multiplier β for the previous output. Use zero to replace it.
 * @param c - Matrix C, updated in place.
 * @param ldc - Row or column stride of C in elements.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/d4/d6e/group__herk_ga09ec411a6b845c47efb0bc8bd3283b03.html)
 */
export declare function cblas_dsyrk(layout: 101 | 102, uplo: 121 | 122, transA: 111 | 112, n: number, k: number, alpha: number, a: Float64Array, lda: number, beta: number, c: Float64Array, ldc: number): void;
/**
 * Update one triangle of C. C ← α(op(A) op(B)ᵀ + op(B) op(A)ᵀ) + βC.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param uplo - Use the upper (121) or lower (122) triangle.
 * @param transA - Use 111 for untransposed operands or 112 to transpose them.
 * @param n - Order of C and rows of op(A).
 * @param k - Columns of op(A).
 * @param alpha - Multiplier α for the new term.
 * @param a - Matrix A.
 * @param lda - Row or column stride of A in elements.
 * @param b - Matrix B.
 * @param ldb - Row or column stride of B in elements.
 * @param beta - Multiplier β for the previous output. Use zero to replace it.
 * @param c - Matrix C, updated in place.
 * @param ldc - Row or column stride of C in elements.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/d8/d94/group__her2k_gab7d1214282a056f8476a581cb0c46e91.html)
 */
export declare function cblas_ssyr2k(layout: 101 | 102, uplo: 121 | 122, transA: 111 | 112, n: number, k: number, alpha: number, a: Float32Array, lda: number, b: Float32Array, ldb: number, beta: number, c: Float32Array, ldc: number): void;
/**
 * Update one triangle of C. C ← α(op(A) op(B)ᵀ + op(B) op(A)ᵀ) + βC.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param uplo - Use the upper (121) or lower (122) triangle.
 * @param transA - Use 111 for untransposed operands or 112 to transpose them.
 * @param n - Order of C and rows of op(A).
 * @param k - Columns of op(A).
 * @param alpha - Multiplier α for the new term.
 * @param a - Matrix A.
 * @param lda - Row or column stride of A in elements.
 * @param b - Matrix B.
 * @param ldb - Row or column stride of B in elements.
 * @param beta - Multiplier β for the previous output. Use zero to replace it.
 * @param c - Matrix C, updated in place.
 * @param ldc - Row or column stride of C in elements.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/d8/d94/group__her2k_gacc2bc34b0f9307e3d61382c50a1b9f5a.html)
 */
export declare function cblas_dsyr2k(layout: 101 | 102, uplo: 121 | 122, transA: 111 | 112, n: number, k: number, alpha: number, a: Float64Array, lda: number, b: Float64Array, ldb: number, beta: number, c: Float64Array, ldc: number): void;
/**
 * Write the complex dot product of x and y without conjugation. Store complex values as interleaved real and imaginary pairs.
 * @param n - Number of vector elements.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @param y - Vector y.
 * @param incy - Positive stride between elements of y.
 * @param output - Destination for the real and imaginary parts, in that order.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/d1/dcc/group__dot_ga2cce681b6aed3728b893a555b3bee55c.html)
 */
export declare function cblas_cdotu_sub(n: number, x: Float32Array, incx: number, y: Float32Array, incy: number, output: Float32Array): void;
/**
 * Write the complex dot product of x and y without conjugation. Store complex values as interleaved real and imaginary pairs.
 * @param n - Number of vector elements.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @param y - Vector y.
 * @param incy - Positive stride between elements of y.
 * @param output - Destination for the real and imaginary parts, in that order.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/d1/dcc/group__dot_ga6b0b69474b384d45fc4c7b1f7ec5959f.html)
 */
export declare function cblas_zdotu_sub(n: number, x: Float64Array, incx: number, y: Float64Array, incy: number, output: Float64Array): void;
/**
 * Write the complex dot product of conjugated x and y. Store complex values as interleaved real and imaginary pairs.
 * @param n - Number of vector elements.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @param y - Vector y.
 * @param incy - Positive stride between elements of y.
 * @param output - Destination for the real and imaginary parts, in that order.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/d1/dcc/group__dot_ga5c189335a4e6130a2206c190579b1571.html)
 */
export declare function cblas_cdotc_sub(n: number, x: Float32Array, incx: number, y: Float32Array, incy: number, output: Float32Array): void;
/**
 * Write the complex dot product of conjugated x and y. Store complex values as interleaved real and imaginary pairs.
 * @param n - Number of vector elements.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @param y - Vector y.
 * @param incy - Positive stride between elements of y.
 * @param output - Destination for the real and imaginary parts, in that order.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/d1/dcc/group__dot_ga2d59b29ec40fb1bedeb3f10205155ee6.html)
 */
export declare function cblas_zdotc_sub(n: number, x: Float64Array, incx: number, y: Float64Array, incy: number, output: Float64Array): void;
/**
 * Add a scaled vector to y in place. y ← αx + y. Store complex values as interleaved real and imaginary pairs.
 * @param n - Number of vector elements.
 * @param alpha - Complex multiplier α as a real and imaginary pair.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @param y - Vector y.
 * @param incy - Positive stride between elements of y.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/d5/d4b/group__axpy_ga0b7bac1f4d42514074a48f14f5f9caa0.html)
 */
export declare function cblas_caxpy(n: number, alpha: Float32Array, x: Float32Array, incx: number, y: Float32Array, incy: number): void;
/**
 * Add a scaled vector to y in place. y ← αx + y. Store complex values as interleaved real and imaginary pairs.
 * @param n - Number of vector elements.
 * @param alpha - Complex multiplier α as a real and imaginary pair.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @param y - Vector y.
 * @param incy - Positive stride between elements of y.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/d5/d4b/group__axpy_gaf603daa00d5c723d0e409d9b2d011bf4.html)
 */
export declare function cblas_zaxpy(n: number, alpha: Float64Array, x: Float64Array, incx: number, y: Float64Array, incy: number): void;
/**
 * Scale x in place by α. Store complex values as interleaved real and imaginary pairs.
 * @param n - Number of vector elements.
 * @param alpha - Complex multiplier α as a real and imaginary pair.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/d2/de8/group__scal_gacce468103c83fa18bae078d5f49fefe2.html)
 */
export declare function cblas_cscal(n: number, alpha: Float32Array, x: Float32Array, incx: number): void;
/**
 * Scale x in place by α. Store complex values as interleaved real and imaginary pairs.
 * @param n - Number of vector elements.
 * @param alpha - Complex multiplier α as a real and imaginary pair.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/d2/de8/group__scal_gafac698034497c3148620e35c316d9ffb.html)
 */
export declare function cblas_zscal(n: number, alpha: Float64Array, x: Float64Array, incx: number): void;
/**
 * Copy the selected elements of x into y. Store complex values as interleaved real and imaginary pairs.
 * @param n - Number of vector elements.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @param y - Vector y.
 * @param incy - Positive stride between elements of y.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/d5/d2b/group__copy_gab395a30db1137d3deabe520b8e73097d.html)
 */
export declare function cblas_ccopy(n: number, x: Float32Array, incx: number, y: Float32Array, incy: number): void;
/**
 * Copy the selected elements of x into y. Store complex values as interleaved real and imaginary pairs.
 * @param n - Number of vector elements.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @param y - Vector y.
 * @param incy - Positive stride between elements of y.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/d5/d2b/group__copy_gaca1a115319081adeb0a9b80ec37ce626.html)
 */
export declare function cblas_zcopy(n: number, x: Float64Array, incx: number, y: Float64Array, incy: number): void;
/**
 * Exchange the selected elements of x and y in place. Store complex values as interleaved real and imaginary pairs.
 * @param n - Number of vector elements.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @param y - Vector y.
 * @param incy - Positive stride between elements of y.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/d7/d51/group__swap_ga1e8d1bbcbd0307e7a3839d0bd10e4118.html)
 */
export declare function cblas_cswap(n: number, x: Float32Array, incx: number, y: Float32Array, incy: number): void;
/**
 * Exchange the selected elements of x and y in place. Store complex values as interleaved real and imaginary pairs.
 * @param n - Number of vector elements.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @param y - Vector y.
 * @param incy - Positive stride between elements of y.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/d7/d51/group__swap_ga8e324819e4cd92b6fde3ae40c83a5cb3.html)
 */
export declare function cblas_zswap(n: number, x: Float64Array, incx: number, y: Float64Array, incy: number): void;
/**
 * Multiply two dense matrices and update C. C ← α op(A) op(B) + βC. Store complex values as interleaved real and imaginary pairs.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param transA - 111 for no transpose, 113 for conjugate transpose. 112 for transpose.
 * @param transB - 111 for no transpose, 113 for conjugate transpose. 112 for transpose.
 * @param m - Rows of op(A) and C.
 * @param n - Columns of op(B) and C.
 * @param k - Columns of op(A) and rows of op(B).
 * @param alpha - Complex multiplier α as a real and imaginary pair.
 * @param a - Left operand. op(A) has shape m × k.
 * @param lda - Stride of A. Minimum k (row) or m (column) for NoTrans. Swap for Trans. Count complex pairs as one element.
 * @param b - Right operand. op(B) has shape k × n.
 * @param ldb - Stride of B. Minimum n (row) or k (column) for NoTrans. Swap for Trans. Count complex pairs as one element.
 * @param beta - Complex multiplier β for the previous output, as a real and imaginary pair.
 * @param c - Destination matrix with m rows and n columns.
 * @param ldc - Stride of C. Minimum n (row) or m (column). Count complex pairs as one element.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/dd/d09/group__gemm_gaf19371a55b05930b3e88fe52833cb4b3.html)
 */
export declare function cblas_cgemm(layout: 101 | 102, transA: 111 | 112 | 113, transB: 111 | 112 | 113, m: number, n: number, k: number, alpha: Float32Array, a: Float32Array, lda: number, b: Float32Array, ldb: number, beta: Float32Array, c: Float32Array, ldc: number): void;
/**
 * Multiply two dense matrices and update C. C ← α op(A) op(B) + βC. Store complex values as interleaved real and imaginary pairs.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param transA - 111 for no transpose, 113 for conjugate transpose. 112 for transpose.
 * @param transB - 111 for no transpose, 113 for conjugate transpose. 112 for transpose.
 * @param m - Rows of op(A) and C.
 * @param n - Columns of op(B) and C.
 * @param k - Columns of op(A) and rows of op(B).
 * @param alpha - Complex multiplier α as a real and imaginary pair.
 * @param a - Left operand. op(A) has shape m × k.
 * @param lda - Stride of A. Minimum k (row) or m (column) for NoTrans. Swap for Trans. Count complex pairs as one element.
 * @param b - Right operand. op(B) has shape k × n.
 * @param ldb - Stride of B. Minimum n (row) or k (column) for NoTrans. Swap for Trans. Count complex pairs as one element.
 * @param beta - Complex multiplier β for the previous output, as a real and imaginary pair.
 * @param c - Destination matrix with m rows and n columns.
 * @param ldc - Stride of C. Minimum n (row) or m (column). Count complex pairs as one element.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/dd/d09/group__gemm_ga6c04c90bf399ae5d66a5f7a237bb43e4.html)
 */
export declare function cblas_zgemm(layout: 101 | 102, transA: 111 | 112 | 113, transB: 111 | 112 | 113, m: number, n: number, k: number, alpha: Float64Array, a: Float64Array, lda: number, b: Float64Array, ldb: number, beta: Float64Array, c: Float64Array, ldc: number): void;
/**
 * Sum the absolute values of the selected elements of x. Store complex values as interleaved real and imaginary pairs.
 * @param n - Number of vector elements.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @returns The sum of magnitudes.
 * @see [Netlib reference](https://github.com/OpenMathLib/OpenBLAS/blob/4309a0b4440b84ffaa347f812c4eb998d85609a7/lapack-netlib/BLAS/SRC/scasum.f)
 */
export declare function cblas_scasum(n: number, x: Float32Array, incx: number): number;
/**
 * Sum the absolute values of the selected elements of x. Store complex values as interleaved real and imaginary pairs.
 * @param n - Number of vector elements.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @returns The sum of magnitudes.
 * @see [Netlib reference](https://github.com/OpenMathLib/OpenBLAS/blob/4309a0b4440b84ffaa347f812c4eb998d85609a7/lapack-netlib/BLAS/SRC/dzasum.f)
 */
export declare function cblas_dzasum(n: number, x: Float64Array, incx: number): number;
/**
 * Compute the Euclidean length of x. Store complex values as interleaved real and imaginary pairs.
 * @param n - Number of vector elements.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @returns The Euclidean norm.
 * @see [Netlib reference](https://github.com/OpenMathLib/OpenBLAS/blob/4309a0b4440b84ffaa347f812c4eb998d85609a7/lapack-netlib/BLAS/SRC/scnrm2.f)
 */
export declare function cblas_scnrm2(n: number, x: Float32Array, incx: number): number;
/**
 * Compute the Euclidean length of x. Store complex values as interleaved real and imaginary pairs.
 * @param n - Number of vector elements.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @returns The Euclidean norm.
 * @see [Netlib reference](https://github.com/OpenMathLib/OpenBLAS/blob/4309a0b4440b84ffaa347f812c4eb998d85609a7/lapack-netlib/BLAS/SRC/dznrm2.f)
 */
export declare function cblas_dznrm2(n: number, x: Float64Array, incx: number): number;
/**
 * Find the first element of x with the largest absolute value. Store complex values as interleaved real and imaginary pairs.
 * @param n - Number of vector elements.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @returns Zero-based logical index, before multiplying by incx.
 * @see [Netlib reference](https://github.com/OpenMathLib/OpenBLAS/blob/4309a0b4440b84ffaa347f812c4eb998d85609a7/lapack-netlib/BLAS/SRC/icamax.f)
 */
export declare function cblas_icamax(n: number, x: Float32Array, incx: number): number;
/**
 * Find the first element of x with the largest absolute value. Store complex values as interleaved real and imaginary pairs.
 * @param n - Number of vector elements.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @returns Zero-based logical index, before multiplying by incx.
 * @see [Netlib reference](https://github.com/OpenMathLib/OpenBLAS/blob/4309a0b4440b84ffaa347f812c4eb998d85609a7/lapack-netlib/BLAS/SRC/izamax.f)
 */
export declare function cblas_izamax(n: number, x: Float64Array, incx: number): number;
/**
 * Scale x in place by α. Store complex values as interleaved real and imaginary pairs.
 * @param n - Number of vector elements.
 * @param alpha - Real scalar multiplier.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @see [Netlib reference](https://github.com/OpenMathLib/OpenBLAS/blob/4309a0b4440b84ffaa347f812c4eb998d85609a7/lapack-netlib/BLAS/SRC/csscal.f)
 */
export declare function cblas_csscal(n: number, alpha: number, x: Float32Array, incx: number): void;
/**
 * Scale x in place by α. Store complex values as interleaved real and imaginary pairs.
 * @param n - Number of vector elements.
 * @param alpha - Real scalar multiplier.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @see [Netlib reference](https://github.com/OpenMathLib/OpenBLAS/blob/4309a0b4440b84ffaa347f812c4eb998d85609a7/lapack-netlib/BLAS/SRC/zdscal.f)
 */
export declare function cblas_zdscal(n: number, alpha: number, x: Float64Array, incx: number): void;
/**
 * Multiply a dense matrix by a vector. y ← α op(A)x + βy. Store complex values as interleaved real and imaginary pairs.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param transA - 111 for no transpose, 113 for conjugate transpose. 112 for transpose.
 * @param m - Number of rows of A.
 * @param n - Number of columns of A.
 * @param alpha - Complex multiplier α as a real and imaginary pair.
 * @param a - Matrix A.
 * @param lda - Row or column stride of A in complex elements.
 * @param x - Input of length n, or m when transposed.
 * @param incx - Positive stride between elements of x.
 * @param beta - Complex multiplier β for the previous output, as a real and imaginary pair.
 * @param y - Output of length m, or n when transposed.
 * @param incy - Positive stride between elements of y.
 * @see [Netlib reference](https://github.com/OpenMathLib/OpenBLAS/blob/4309a0b4440b84ffaa347f812c4eb998d85609a7/lapack-netlib/BLAS/SRC/cgemv.f)
 */
export declare function cblas_cgemv(layout: 101 | 102, transA: 111 | 112 | 113, m: number, n: number, alpha: Float32Array, a: Float32Array, lda: number, x: Float32Array, incx: number, beta: Float32Array, y: Float32Array, incy: number): void;
/**
 * Multiply a dense matrix by a vector. y ← α op(A)x + βy. Store complex values as interleaved real and imaginary pairs.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param transA - 111 for no transpose, 113 for conjugate transpose. 112 for transpose.
 * @param m - Number of rows of A.
 * @param n - Number of columns of A.
 * @param alpha - Complex multiplier α as a real and imaginary pair.
 * @param a - Matrix A.
 * @param lda - Row or column stride of A in complex elements.
 * @param x - Input of length n, or m when transposed.
 * @param incx - Positive stride between elements of x.
 * @param beta - Complex multiplier β for the previous output, as a real and imaginary pair.
 * @param y - Output of length m, or n when transposed.
 * @param incy - Positive stride between elements of y.
 * @see [Netlib reference](https://github.com/OpenMathLib/OpenBLAS/blob/4309a0b4440b84ffaa347f812c4eb998d85609a7/lapack-netlib/BLAS/SRC/zgemv.f)
 */
export declare function cblas_zgemv(layout: 101 | 102, transA: 111 | 112 | 113, m: number, n: number, alpha: Float64Array, a: Float64Array, lda: number, x: Float64Array, incx: number, beta: Float64Array, y: Float64Array, incy: number): void;
/**
 * Multiply a band matrix by a vector. y ← α op(A)x + βy. Store complex values as interleaved real and imaginary pairs.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param transA - 111 for no transpose, 113 for conjugate transpose. 112 for transpose.
 * @param m - Number of rows of A.
 * @param n - Number of columns of A.
 * @param kl - Number of subdiagonals.
 * @param ku - Number of superdiagonals.
 * @param alpha - Complex multiplier α as a real and imaginary pair.
 * @param a - Band storage with one compact block per storage row or column.
 * @param lda - Row or column stride of A in complex elements.
 * @param x - Input of length n, or m when transposed.
 * @param incx - Positive stride between elements of x.
 * @param beta - Complex multiplier β for the previous output, as a real and imaginary pair.
 * @param y - Output of length m, or n when transposed.
 * @param incy - Positive stride between elements of y.
 * @see [Netlib reference](https://github.com/OpenMathLib/OpenBLAS/blob/4309a0b4440b84ffaa347f812c4eb998d85609a7/lapack-netlib/BLAS/SRC/cgbmv.f)
 */
export declare function cblas_cgbmv(layout: 101 | 102, transA: 111 | 112 | 113, m: number, n: number, kl: number, ku: number, alpha: Float32Array, a: Float32Array, lda: number, x: Float32Array, incx: number, beta: Float32Array, y: Float32Array, incy: number): void;
/**
 * Multiply a band matrix by a vector. y ← α op(A)x + βy. Store complex values as interleaved real and imaginary pairs.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param transA - 111 for no transpose, 113 for conjugate transpose. 112 for transpose.
 * @param m - Number of rows of A.
 * @param n - Number of columns of A.
 * @param kl - Number of subdiagonals.
 * @param ku - Number of superdiagonals.
 * @param alpha - Complex multiplier α as a real and imaginary pair.
 * @param a - Band storage with one compact block per storage row or column.
 * @param lda - Row or column stride of A in complex elements.
 * @param x - Input of length n, or m when transposed.
 * @param incx - Positive stride between elements of x.
 * @param beta - Complex multiplier β for the previous output, as a real and imaginary pair.
 * @param y - Output of length m, or n when transposed.
 * @param incy - Positive stride between elements of y.
 * @see [Netlib reference](https://github.com/OpenMathLib/OpenBLAS/blob/4309a0b4440b84ffaa347f812c4eb998d85609a7/lapack-netlib/BLAS/SRC/zgbmv.f)
 */
export declare function cblas_zgbmv(layout: 101 | 102, transA: 111 | 112 | 113, m: number, n: number, kl: number, ku: number, alpha: Float64Array, a: Float64Array, lda: number, x: Float64Array, incx: number, beta: Float64Array, y: Float64Array, incy: number): void;
/**
 * Update A with an unconjugated outer product. A ← A + αxyᵀ. Store complex values as interleaved real and imaginary pairs.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param m - Number of rows of A.
 * @param n - Number of columns of A.
 * @param alpha - Complex multiplier α as a real and imaginary pair.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @param y - Vector y.
 * @param incy - Positive stride between elements of y.
 * @param a - Matrix A.
 * @param lda - Row or column stride of A in complex elements.
 * @see [Netlib reference](https://github.com/OpenMathLib/OpenBLAS/blob/4309a0b4440b84ffaa347f812c4eb998d85609a7/lapack-netlib/BLAS/SRC/cgeru.f)
 */
export declare function cblas_cgeru(layout: 101 | 102, m: number, n: number, alpha: Float32Array, x: Float32Array, incx: number, y: Float32Array, incy: number, a: Float32Array, lda: number): void;
/**
 * Update A with an unconjugated outer product. A ← A + αxyᵀ. Store complex values as interleaved real and imaginary pairs.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param m - Number of rows of A.
 * @param n - Number of columns of A.
 * @param alpha - Complex multiplier α as a real and imaginary pair.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @param y - Vector y.
 * @param incy - Positive stride between elements of y.
 * @param a - Matrix A.
 * @param lda - Row or column stride of A in complex elements.
 * @see [Netlib reference](https://github.com/OpenMathLib/OpenBLAS/blob/4309a0b4440b84ffaa347f812c4eb998d85609a7/lapack-netlib/BLAS/SRC/zgeru.f)
 */
export declare function cblas_zgeru(layout: 101 | 102, m: number, n: number, alpha: Float64Array, x: Float64Array, incx: number, y: Float64Array, incy: number, a: Float64Array, lda: number): void;
/**
 * Update A with a conjugated outer product. A ← A + αxyᴴ. Store complex values as interleaved real and imaginary pairs.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param m - Number of rows of A.
 * @param n - Number of columns of A.
 * @param alpha - Complex multiplier α as a real and imaginary pair.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @param y - Vector y.
 * @param incy - Positive stride between elements of y.
 * @param a - Matrix A.
 * @param lda - Row or column stride of A in complex elements.
 * @see [Netlib reference](https://github.com/OpenMathLib/OpenBLAS/blob/4309a0b4440b84ffaa347f812c4eb998d85609a7/lapack-netlib/BLAS/SRC/cgerc.f)
 */
export declare function cblas_cgerc(layout: 101 | 102, m: number, n: number, alpha: Float32Array, x: Float32Array, incx: number, y: Float32Array, incy: number, a: Float32Array, lda: number): void;
/**
 * Update A with a conjugated outer product. A ← A + αxyᴴ. Store complex values as interleaved real and imaginary pairs.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param m - Number of rows of A.
 * @param n - Number of columns of A.
 * @param alpha - Complex multiplier α as a real and imaginary pair.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @param y - Vector y.
 * @param incy - Positive stride between elements of y.
 * @param a - Matrix A.
 * @param lda - Row or column stride of A in complex elements.
 * @see [Netlib reference](https://github.com/OpenMathLib/OpenBLAS/blob/4309a0b4440b84ffaa347f812c4eb998d85609a7/lapack-netlib/BLAS/SRC/zgerc.f)
 */
export declare function cblas_zgerc(layout: 101 | 102, m: number, n: number, alpha: Float64Array, x: Float64Array, incx: number, y: Float64Array, incy: number, a: Float64Array, lda: number): void;
/**
 * Multiply a Hermitian matrix by a vector. y ← αAx + βy. Store complex values as interleaved real and imaginary pairs.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param uplo - Use the upper (121) or lower (122) triangle.
 * @param n - Order of the square matrix.
 * @param alpha - Complex multiplier α as a real and imaginary pair.
 * @param a - Matrix A.
 * @param lda - Row or column stride of A in complex elements.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @param beta - Complex multiplier β for the previous output, as a real and imaginary pair.
 * @param y - Vector y.
 * @param incy - Positive stride between elements of y.
 * @see [Netlib reference](https://github.com/OpenMathLib/OpenBLAS/blob/4309a0b4440b84ffaa347f812c4eb998d85609a7/lapack-netlib/BLAS/SRC/chemv.f)
 */
export declare function cblas_chemv(layout: 101 | 102, uplo: 121 | 122, n: number, alpha: Float32Array, a: Float32Array, lda: number, x: Float32Array, incx: number, beta: Float32Array, y: Float32Array, incy: number): void;
/**
 * Multiply a Hermitian matrix by a vector. y ← αAx + βy. Store complex values as interleaved real and imaginary pairs.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param uplo - Use the upper (121) or lower (122) triangle.
 * @param n - Order of the square matrix.
 * @param alpha - Complex multiplier α as a real and imaginary pair.
 * @param a - Matrix A.
 * @param lda - Row or column stride of A in complex elements.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @param beta - Complex multiplier β for the previous output, as a real and imaginary pair.
 * @param y - Vector y.
 * @param incy - Positive stride between elements of y.
 * @see [Netlib reference](https://github.com/OpenMathLib/OpenBLAS/blob/4309a0b4440b84ffaa347f812c4eb998d85609a7/lapack-netlib/BLAS/SRC/zhemv.f)
 */
export declare function cblas_zhemv(layout: 101 | 102, uplo: 121 | 122, n: number, alpha: Float64Array, a: Float64Array, lda: number, x: Float64Array, incx: number, beta: Float64Array, y: Float64Array, incy: number): void;
/**
 * Multiply a Hermitian band matrix by a vector. y ← αAx + βy. Store complex values as interleaved real and imaginary pairs.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param uplo - Use the upper (121) or lower (122) triangle.
 * @param n - Order of the square matrix.
 * @param k - Number of off-diagonals in the stored triangle.
 * @param alpha - Complex multiplier α as a real and imaginary pair.
 * @param a - Matrix A.
 * @param lda - Row or column stride of A in complex elements.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @param beta - Complex multiplier β for the previous output, as a real and imaginary pair.
 * @param y - Vector y.
 * @param incy - Positive stride between elements of y.
 * @see [Netlib reference](https://github.com/OpenMathLib/OpenBLAS/blob/4309a0b4440b84ffaa347f812c4eb998d85609a7/lapack-netlib/BLAS/SRC/chbmv.f)
 */
export declare function cblas_chbmv(layout: 101 | 102, uplo: 121 | 122, n: number, k: number, alpha: Float32Array, a: Float32Array, lda: number, x: Float32Array, incx: number, beta: Float32Array, y: Float32Array, incy: number): void;
/**
 * Multiply a Hermitian band matrix by a vector. y ← αAx + βy. Store complex values as interleaved real and imaginary pairs.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param uplo - Use the upper (121) or lower (122) triangle.
 * @param n - Order of the square matrix.
 * @param k - Number of off-diagonals in the stored triangle.
 * @param alpha - Complex multiplier α as a real and imaginary pair.
 * @param a - Matrix A.
 * @param lda - Row or column stride of A in complex elements.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @param beta - Complex multiplier β for the previous output, as a real and imaginary pair.
 * @param y - Vector y.
 * @param incy - Positive stride between elements of y.
 * @see [Netlib reference](https://github.com/OpenMathLib/OpenBLAS/blob/4309a0b4440b84ffaa347f812c4eb998d85609a7/lapack-netlib/BLAS/SRC/zhbmv.f)
 */
export declare function cblas_zhbmv(layout: 101 | 102, uplo: 121 | 122, n: number, k: number, alpha: Float64Array, a: Float64Array, lda: number, x: Float64Array, incx: number, beta: Float64Array, y: Float64Array, incy: number): void;
/**
 * Multiply a packed Hermitian matrix by a vector. y ← αAx + βy. Store complex values as interleaved real and imaginary pairs.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param uplo - Use the upper (121) or lower (122) triangle.
 * @param n - Order of the square matrix.
 * @param alpha - Complex multiplier α as a real and imaginary pair.
 * @param ap - Selected triangle packed in the selected storage order in n(n + 1)/2 elements.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @param beta - Complex multiplier β for the previous output, as a real and imaginary pair.
 * @param y - Vector y.
 * @param incy - Positive stride between elements of y.
 * @see [Netlib reference](https://github.com/OpenMathLib/OpenBLAS/blob/4309a0b4440b84ffaa347f812c4eb998d85609a7/lapack-netlib/BLAS/SRC/chpmv.f)
 */
export declare function cblas_chpmv(layout: 101 | 102, uplo: 121 | 122, n: number, alpha: Float32Array, ap: Float32Array, x: Float32Array, incx: number, beta: Float32Array, y: Float32Array, incy: number): void;
/**
 * Multiply a packed Hermitian matrix by a vector. y ← αAx + βy. Store complex values as interleaved real and imaginary pairs.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param uplo - Use the upper (121) or lower (122) triangle.
 * @param n - Order of the square matrix.
 * @param alpha - Complex multiplier α as a real and imaginary pair.
 * @param ap - Selected triangle packed in the selected storage order in n(n + 1)/2 elements.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @param beta - Complex multiplier β for the previous output, as a real and imaginary pair.
 * @param y - Vector y.
 * @param incy - Positive stride between elements of y.
 * @see [Netlib reference](https://github.com/OpenMathLib/OpenBLAS/blob/4309a0b4440b84ffaa347f812c4eb998d85609a7/lapack-netlib/BLAS/SRC/zhpmv.f)
 */
export declare function cblas_zhpmv(layout: 101 | 102, uplo: 121 | 122, n: number, alpha: Float64Array, ap: Float64Array, x: Float64Array, incx: number, beta: Float64Array, y: Float64Array, incy: number): void;
/**
 * Update a Hermitian matrix. A ← A + αxxᴴ. Store complex values as interleaved real and imaginary pairs.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param uplo - Use the upper (121) or lower (122) triangle.
 * @param n - Order of the square matrix.
 * @param alpha - Real scalar multiplier.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @param a - Matrix A.
 * @param lda - Row or column stride of A in complex elements.
 * @see [Netlib reference](https://github.com/OpenMathLib/OpenBLAS/blob/4309a0b4440b84ffaa347f812c4eb998d85609a7/lapack-netlib/BLAS/SRC/cher.f)
 */
export declare function cblas_cher(layout: 101 | 102, uplo: 121 | 122, n: number, alpha: number, x: Float32Array, incx: number, a: Float32Array, lda: number): void;
/**
 * Update a Hermitian matrix. A ← A + αxxᴴ. Store complex values as interleaved real and imaginary pairs.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param uplo - Use the upper (121) or lower (122) triangle.
 * @param n - Order of the square matrix.
 * @param alpha - Real scalar multiplier.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @param a - Matrix A.
 * @param lda - Row or column stride of A in complex elements.
 * @see [Netlib reference](https://github.com/OpenMathLib/OpenBLAS/blob/4309a0b4440b84ffaa347f812c4eb998d85609a7/lapack-netlib/BLAS/SRC/zher.f)
 */
export declare function cblas_zher(layout: 101 | 102, uplo: 121 | 122, n: number, alpha: number, x: Float64Array, incx: number, a: Float64Array, lda: number): void;
/**
 * Update a packed Hermitian matrix. A ← A + αxxᴴ. Store complex values as interleaved real and imaginary pairs.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param uplo - Use the upper (121) or lower (122) triangle.
 * @param n - Order of the square matrix.
 * @param alpha - Real scalar multiplier.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @param ap - Selected triangle packed in the selected storage order in n(n + 1)/2 elements.
 * @see [Netlib reference](https://github.com/OpenMathLib/OpenBLAS/blob/4309a0b4440b84ffaa347f812c4eb998d85609a7/lapack-netlib/BLAS/SRC/chpr.f)
 */
export declare function cblas_chpr(layout: 101 | 102, uplo: 121 | 122, n: number, alpha: number, x: Float32Array, incx: number, ap: Float32Array): void;
/**
 * Update a packed Hermitian matrix. A ← A + αxxᴴ. Store complex values as interleaved real and imaginary pairs.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param uplo - Use the upper (121) or lower (122) triangle.
 * @param n - Order of the square matrix.
 * @param alpha - Real scalar multiplier.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @param ap - Selected triangle packed in the selected storage order in n(n + 1)/2 elements.
 * @see [Netlib reference](https://github.com/OpenMathLib/OpenBLAS/blob/4309a0b4440b84ffaa347f812c4eb998d85609a7/lapack-netlib/BLAS/SRC/zhpr.f)
 */
export declare function cblas_zhpr(layout: 101 | 102, uplo: 121 | 122, n: number, alpha: number, x: Float64Array, incx: number, ap: Float64Array): void;
/**
 * Hermitian rank-two update. A ← A + αxyᴴ + conj(α)yxᴴ. Store complex values as interleaved real and imaginary pairs.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param uplo - Use the upper (121) or lower (122) triangle.
 * @param n - Order of the square matrix.
 * @param alpha - Complex multiplier α as a real and imaginary pair.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @param y - Vector y.
 * @param incy - Positive stride between elements of y.
 * @param a - Matrix A.
 * @param lda - Row or column stride of A in complex elements.
 * @see [Netlib reference](https://github.com/OpenMathLib/OpenBLAS/blob/4309a0b4440b84ffaa347f812c4eb998d85609a7/lapack-netlib/BLAS/SRC/cher2.f)
 */
export declare function cblas_cher2(layout: 101 | 102, uplo: 121 | 122, n: number, alpha: Float32Array, x: Float32Array, incx: number, y: Float32Array, incy: number, a: Float32Array, lda: number): void;
/**
 * Hermitian rank-two update. A ← A + αxyᴴ + conj(α)yxᴴ. Store complex values as interleaved real and imaginary pairs.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param uplo - Use the upper (121) or lower (122) triangle.
 * @param n - Order of the square matrix.
 * @param alpha - Complex multiplier α as a real and imaginary pair.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @param y - Vector y.
 * @param incy - Positive stride between elements of y.
 * @param a - Matrix A.
 * @param lda - Row or column stride of A in complex elements.
 * @see [Netlib reference](https://github.com/OpenMathLib/OpenBLAS/blob/4309a0b4440b84ffaa347f812c4eb998d85609a7/lapack-netlib/BLAS/SRC/zher2.f)
 */
export declare function cblas_zher2(layout: 101 | 102, uplo: 121 | 122, n: number, alpha: Float64Array, x: Float64Array, incx: number, y: Float64Array, incy: number, a: Float64Array, lda: number): void;
/**
 * Apply a Hermitian rank-two update in packed storage. Store complex values as interleaved real and imaginary pairs.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param uplo - Use the upper (121) or lower (122) triangle.
 * @param n - Order of the square matrix.
 * @param alpha - Complex multiplier α as a real and imaginary pair.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @param y - Vector y.
 * @param incy - Positive stride between elements of y.
 * @param ap - Selected triangle packed in the selected storage order in n(n + 1)/2 elements.
 * @see [Netlib reference](https://github.com/OpenMathLib/OpenBLAS/blob/4309a0b4440b84ffaa347f812c4eb998d85609a7/lapack-netlib/BLAS/SRC/chpr2.f)
 */
export declare function cblas_chpr2(layout: 101 | 102, uplo: 121 | 122, n: number, alpha: Float32Array, x: Float32Array, incx: number, y: Float32Array, incy: number, ap: Float32Array): void;
/**
 * Apply a Hermitian rank-two update in packed storage. Store complex values as interleaved real and imaginary pairs.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param uplo - Use the upper (121) or lower (122) triangle.
 * @param n - Order of the square matrix.
 * @param alpha - Complex multiplier α as a real and imaginary pair.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @param y - Vector y.
 * @param incy - Positive stride between elements of y.
 * @param ap - Selected triangle packed in the selected storage order in n(n + 1)/2 elements.
 * @see [Netlib reference](https://github.com/OpenMathLib/OpenBLAS/blob/4309a0b4440b84ffaa347f812c4eb998d85609a7/lapack-netlib/BLAS/SRC/zhpr2.f)
 */
export declare function cblas_zhpr2(layout: 101 | 102, uplo: 121 | 122, n: number, alpha: Float64Array, x: Float64Array, incx: number, y: Float64Array, incy: number, ap: Float64Array): void;
/**
 * Multiply x by a triangular matrix in place. x ← op(A)x. Store complex values as interleaved real and imaginary pairs.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param uplo - Use the upper (121) or lower (122) triangle.
 * @param transA - 111 for no transpose, 113 for conjugate transpose. 112 for transpose.
 * @param diag - Read the diagonal (131) or assume unit diagonal (132).
 * @param n - Order of the square matrix.
 * @param a - Matrix A.
 * @param lda - Row or column stride of A in complex elements.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @see [Netlib reference](https://github.com/OpenMathLib/OpenBLAS/blob/4309a0b4440b84ffaa347f812c4eb998d85609a7/lapack-netlib/BLAS/SRC/ctrmv.f)
 */
export declare function cblas_ctrmv(layout: 101 | 102, uplo: 121 | 122, transA: 111 | 112 | 113, diag: 131 | 132, n: number, a: Float32Array, lda: number, x: Float32Array, incx: number): void;
/**
 * Multiply x by a triangular matrix in place. x ← op(A)x. Store complex values as interleaved real and imaginary pairs.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param uplo - Use the upper (121) or lower (122) triangle.
 * @param transA - 111 for no transpose, 113 for conjugate transpose. 112 for transpose.
 * @param diag - Read the diagonal (131) or assume unit diagonal (132).
 * @param n - Order of the square matrix.
 * @param a - Matrix A.
 * @param lda - Row or column stride of A in complex elements.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @see [Netlib reference](https://github.com/OpenMathLib/OpenBLAS/blob/4309a0b4440b84ffaa347f812c4eb998d85609a7/lapack-netlib/BLAS/SRC/ztrmv.f)
 */
export declare function cblas_ztrmv(layout: 101 | 102, uplo: 121 | 122, transA: 111 | 112 | 113, diag: 131 | 132, n: number, a: Float64Array, lda: number, x: Float64Array, incx: number): void;
/**
 * Solve a triangular system op(A)z = x. Overwrites x with z. Store complex values as interleaved real and imaginary pairs.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param uplo - Use the upper (121) or lower (122) triangle.
 * @param transA - 111 for no transpose, 113 for conjugate transpose. 112 for transpose.
 * @param diag - Read the diagonal (131) or assume unit diagonal (132).
 * @param n - Order of the square matrix.
 * @param a - Matrix A.
 * @param lda - Row or column stride of A in complex elements.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @see [Netlib reference](https://github.com/OpenMathLib/OpenBLAS/blob/4309a0b4440b84ffaa347f812c4eb998d85609a7/lapack-netlib/BLAS/SRC/ctrsv.f)
 */
export declare function cblas_ctrsv(layout: 101 | 102, uplo: 121 | 122, transA: 111 | 112 | 113, diag: 131 | 132, n: number, a: Float32Array, lda: number, x: Float32Array, incx: number): void;
/**
 * Solve a triangular system op(A)z = x. Overwrites x with z. Store complex values as interleaved real and imaginary pairs.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param uplo - Use the upper (121) or lower (122) triangle.
 * @param transA - 111 for no transpose, 113 for conjugate transpose. 112 for transpose.
 * @param diag - Read the diagonal (131) or assume unit diagonal (132).
 * @param n - Order of the square matrix.
 * @param a - Matrix A.
 * @param lda - Row or column stride of A in complex elements.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @see [Netlib reference](https://github.com/OpenMathLib/OpenBLAS/blob/4309a0b4440b84ffaa347f812c4eb998d85609a7/lapack-netlib/BLAS/SRC/ztrsv.f)
 */
export declare function cblas_ztrsv(layout: 101 | 102, uplo: 121 | 122, transA: 111 | 112 | 113, diag: 131 | 132, n: number, a: Float64Array, lda: number, x: Float64Array, incx: number): void;
/**
 * Multiply x by a triangular band matrix in place. x ← op(A)x. Store complex values as interleaved real and imaginary pairs.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param uplo - Use the upper (121) or lower (122) triangle.
 * @param transA - 111 for no transpose, 113 for conjugate transpose. 112 for transpose.
 * @param diag - Read the diagonal (131) or assume unit diagonal (132).
 * @param n - Order of the square matrix.
 * @param k - Number of off-diagonals in the stored triangle.
 * @param a - Band storage with one compact block per storage row or column.
 * @param lda - Row or column stride of A in complex elements.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @see [Netlib reference](https://github.com/OpenMathLib/OpenBLAS/blob/4309a0b4440b84ffaa347f812c4eb998d85609a7/lapack-netlib/BLAS/SRC/ctbmv.f)
 */
export declare function cblas_ctbmv(layout: 101 | 102, uplo: 121 | 122, transA: 111 | 112 | 113, diag: 131 | 132, n: number, k: number, a: Float32Array, lda: number, x: Float32Array, incx: number): void;
/**
 * Multiply x by a triangular band matrix in place. x ← op(A)x. Store complex values as interleaved real and imaginary pairs.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param uplo - Use the upper (121) or lower (122) triangle.
 * @param transA - 111 for no transpose, 113 for conjugate transpose. 112 for transpose.
 * @param diag - Read the diagonal (131) or assume unit diagonal (132).
 * @param n - Order of the square matrix.
 * @param k - Number of off-diagonals in the stored triangle.
 * @param a - Band storage with one compact block per storage row or column.
 * @param lda - Row or column stride of A in complex elements.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @see [Netlib reference](https://github.com/OpenMathLib/OpenBLAS/blob/4309a0b4440b84ffaa347f812c4eb998d85609a7/lapack-netlib/BLAS/SRC/ztbmv.f)
 */
export declare function cblas_ztbmv(layout: 101 | 102, uplo: 121 | 122, transA: 111 | 112 | 113, diag: 131 | 132, n: number, k: number, a: Float64Array, lda: number, x: Float64Array, incx: number): void;
/**
 * Solve a triangular band system op(A)z = x. Overwrites x with z. Store complex values as interleaved real and imaginary pairs.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param uplo - Use the upper (121) or lower (122) triangle.
 * @param transA - 111 for no transpose, 113 for conjugate transpose. 112 for transpose.
 * @param diag - Read the diagonal (131) or assume unit diagonal (132).
 * @param n - Order of the square matrix.
 * @param k - Number of off-diagonals in the stored triangle.
 * @param a - Band storage with one compact block per storage row or column.
 * @param lda - Row or column stride of A in complex elements.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @see [Netlib reference](https://github.com/OpenMathLib/OpenBLAS/blob/4309a0b4440b84ffaa347f812c4eb998d85609a7/lapack-netlib/BLAS/SRC/ctbsv.f)
 */
export declare function cblas_ctbsv(layout: 101 | 102, uplo: 121 | 122, transA: 111 | 112 | 113, diag: 131 | 132, n: number, k: number, a: Float32Array, lda: number, x: Float32Array, incx: number): void;
/**
 * Solve a triangular band system op(A)z = x. Overwrites x with z. Store complex values as interleaved real and imaginary pairs.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param uplo - Use the upper (121) or lower (122) triangle.
 * @param transA - 111 for no transpose, 113 for conjugate transpose. 112 for transpose.
 * @param diag - Read the diagonal (131) or assume unit diagonal (132).
 * @param n - Order of the square matrix.
 * @param k - Number of off-diagonals in the stored triangle.
 * @param a - Band storage with one compact block per storage row or column.
 * @param lda - Row or column stride of A in complex elements.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @see [Netlib reference](https://github.com/OpenMathLib/OpenBLAS/blob/4309a0b4440b84ffaa347f812c4eb998d85609a7/lapack-netlib/BLAS/SRC/ztbsv.f)
 */
export declare function cblas_ztbsv(layout: 101 | 102, uplo: 121 | 122, transA: 111 | 112 | 113, diag: 131 | 132, n: number, k: number, a: Float64Array, lda: number, x: Float64Array, incx: number): void;
/**
 * Multiply x by a packed triangular matrix in place. x ← op(A)x. Store complex values as interleaved real and imaginary pairs.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param uplo - Use the upper (121) or lower (122) triangle.
 * @param transA - 111 for no transpose, 113 for conjugate transpose. 112 for transpose.
 * @param diag - Read the diagonal (131) or assume unit diagonal (132).
 * @param n - Order of the square matrix.
 * @param ap - Selected triangle packed in the selected storage order in n(n + 1)/2 elements.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @see [Netlib reference](https://github.com/OpenMathLib/OpenBLAS/blob/4309a0b4440b84ffaa347f812c4eb998d85609a7/lapack-netlib/BLAS/SRC/ctpmv.f)
 */
export declare function cblas_ctpmv(layout: 101 | 102, uplo: 121 | 122, transA: 111 | 112 | 113, diag: 131 | 132, n: number, ap: Float32Array, x: Float32Array, incx: number): void;
/**
 * Multiply x by a packed triangular matrix in place. x ← op(A)x. Store complex values as interleaved real and imaginary pairs.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param uplo - Use the upper (121) or lower (122) triangle.
 * @param transA - 111 for no transpose, 113 for conjugate transpose. 112 for transpose.
 * @param diag - Read the diagonal (131) or assume unit diagonal (132).
 * @param n - Order of the square matrix.
 * @param ap - Selected triangle packed in the selected storage order in n(n + 1)/2 elements.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @see [Netlib reference](https://github.com/OpenMathLib/OpenBLAS/blob/4309a0b4440b84ffaa347f812c4eb998d85609a7/lapack-netlib/BLAS/SRC/ztpmv.f)
 */
export declare function cblas_ztpmv(layout: 101 | 102, uplo: 121 | 122, transA: 111 | 112 | 113, diag: 131 | 132, n: number, ap: Float64Array, x: Float64Array, incx: number): void;
/**
 * Solve a packed triangular system op(A)z = x. Overwrites x with z. Store complex values as interleaved real and imaginary pairs.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param uplo - Use the upper (121) or lower (122) triangle.
 * @param transA - 111 for no transpose, 113 for conjugate transpose. 112 for transpose.
 * @param diag - Read the diagonal (131) or assume unit diagonal (132).
 * @param n - Order of the square matrix.
 * @param ap - Selected triangle packed in the selected storage order in n(n + 1)/2 elements.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @see [Netlib reference](https://github.com/OpenMathLib/OpenBLAS/blob/4309a0b4440b84ffaa347f812c4eb998d85609a7/lapack-netlib/BLAS/SRC/ctpsv.f)
 */
export declare function cblas_ctpsv(layout: 101 | 102, uplo: 121 | 122, transA: 111 | 112 | 113, diag: 131 | 132, n: number, ap: Float32Array, x: Float32Array, incx: number): void;
/**
 * Solve a packed triangular system op(A)z = x. Overwrites x with z. Store complex values as interleaved real and imaginary pairs.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param uplo - Use the upper (121) or lower (122) triangle.
 * @param transA - 111 for no transpose, 113 for conjugate transpose. 112 for transpose.
 * @param diag - Read the diagonal (131) or assume unit diagonal (132).
 * @param n - Order of the square matrix.
 * @param ap - Selected triangle packed in the selected storage order in n(n + 1)/2 elements.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @see [Netlib reference](https://github.com/OpenMathLib/OpenBLAS/blob/4309a0b4440b84ffaa347f812c4eb998d85609a7/lapack-netlib/BLAS/SRC/ztpsv.f)
 */
export declare function cblas_ztpsv(layout: 101 | 102, uplo: 121 | 122, transA: 111 | 112 | 113, diag: 131 | 132, n: number, ap: Float64Array, x: Float64Array, incx: number): void;
/**
 * Multiply B in place by a triangular matrix. B ← α op(A)B or αB op(A). Store complex values as interleaved real and imaginary pairs.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param side - Place A on the left (141) or right (142).
 * @param uplo - Use the upper (121) or lower (122) triangle.
 * @param transA - 111 for no transpose, 113 for conjugate transpose. 112 for transpose.
 * @param diag - Read the diagonal (131) or assume unit diagonal (132).
 * @param m - Number of rows of B.
 * @param n - Number of columns of B.
 * @param alpha - Complex multiplier α as a real and imaginary pair.
 * @param a - Square matrix of order m for left multiplication or n for right multiplication.
 * @param lda - Row or column stride of A in complex elements.
 * @param b - Matrix B.
 * @param ldb - Row or column stride of B in complex elements.
 * @see [Netlib reference](https://github.com/OpenMathLib/OpenBLAS/blob/4309a0b4440b84ffaa347f812c4eb998d85609a7/lapack-netlib/BLAS/SRC/ctrmm.f)
 */
export declare function cblas_ctrmm(layout: 101 | 102, side: 141 | 142, uplo: 121 | 122, transA: 111 | 112 | 113, diag: 131 | 132, m: number, n: number, alpha: Float32Array, a: Float32Array, lda: number, b: Float32Array, ldb: number): void;
/**
 * Multiply B in place by a triangular matrix. B ← α op(A)B or αB op(A). Store complex values as interleaved real and imaginary pairs.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param side - Place A on the left (141) or right (142).
 * @param uplo - Use the upper (121) or lower (122) triangle.
 * @param transA - 111 for no transpose, 113 for conjugate transpose. 112 for transpose.
 * @param diag - Read the diagonal (131) or assume unit diagonal (132).
 * @param m - Number of rows of B.
 * @param n - Number of columns of B.
 * @param alpha - Complex multiplier α as a real and imaginary pair.
 * @param a - Square matrix of order m for left multiplication or n for right multiplication.
 * @param lda - Row or column stride of A in complex elements.
 * @param b - Matrix B.
 * @param ldb - Row or column stride of B in complex elements.
 * @see [Netlib reference](https://github.com/OpenMathLib/OpenBLAS/blob/4309a0b4440b84ffaa347f812c4eb998d85609a7/lapack-netlib/BLAS/SRC/ztrmm.f)
 */
export declare function cblas_ztrmm(layout: 101 | 102, side: 141 | 142, uplo: 121 | 122, transA: 111 | 112 | 113, diag: 131 | 132, m: number, n: number, alpha: Float64Array, a: Float64Array, lda: number, b: Float64Array, ldb: number): void;
/**
 * Solve op(A)X = αB or X op(A) = αB for triangular A. Overwrites B with X. Store complex values as interleaved real and imaginary pairs.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param side - Place A on the left (141) or right (142).
 * @param uplo - Use the upper (121) or lower (122) triangle.
 * @param transA - 111 for no transpose, 113 for conjugate transpose. 112 for transpose.
 * @param diag - Read the diagonal (131) or assume unit diagonal (132).
 * @param m - Number of rows of B.
 * @param n - Number of columns of B.
 * @param alpha - Complex multiplier α as a real and imaginary pair.
 * @param a - Square matrix of order m for left multiplication or n for right multiplication.
 * @param lda - Row or column stride of A in complex elements.
 * @param b - Matrix B.
 * @param ldb - Row or column stride of B in complex elements.
 * @see [Netlib reference](https://github.com/OpenMathLib/OpenBLAS/blob/4309a0b4440b84ffaa347f812c4eb998d85609a7/lapack-netlib/BLAS/SRC/ctrsm.f)
 */
export declare function cblas_ctrsm(layout: 101 | 102, side: 141 | 142, uplo: 121 | 122, transA: 111 | 112 | 113, diag: 131 | 132, m: number, n: number, alpha: Float32Array, a: Float32Array, lda: number, b: Float32Array, ldb: number): void;
/**
 * Solve op(A)X = αB or X op(A) = αB for triangular A. Overwrites B with X. Store complex values as interleaved real and imaginary pairs.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param side - Place A on the left (141) or right (142).
 * @param uplo - Use the upper (121) or lower (122) triangle.
 * @param transA - 111 for no transpose, 113 for conjugate transpose. 112 for transpose.
 * @param diag - Read the diagonal (131) or assume unit diagonal (132).
 * @param m - Number of rows of B.
 * @param n - Number of columns of B.
 * @param alpha - Complex multiplier α as a real and imaginary pair.
 * @param a - Square matrix of order m for left multiplication or n for right multiplication.
 * @param lda - Row or column stride of A in complex elements.
 * @param b - Matrix B.
 * @param ldb - Row or column stride of B in complex elements.
 * @see [Netlib reference](https://github.com/OpenMathLib/OpenBLAS/blob/4309a0b4440b84ffaa347f812c4eb998d85609a7/lapack-netlib/BLAS/SRC/ztrsm.f)
 */
export declare function cblas_ztrsm(layout: 101 | 102, side: 141 | 142, uplo: 121 | 122, transA: 111 | 112 | 113, diag: 131 | 132, m: number, n: number, alpha: Float64Array, a: Float64Array, lda: number, b: Float64Array, ldb: number): void;
/**
 * Multiply by a symmetric matrix. C ← αAB + βC or αBA + βC. Store complex values as interleaved real and imaginary pairs.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param side - Place A on the left (141) or right (142).
 * @param uplo - Use the upper (121) or lower (122) triangle.
 * @param m - Number of rows of B.
 * @param n - Number of columns of B.
 * @param alpha - Complex multiplier α as a real and imaginary pair.
 * @param a - Square matrix of order m for left multiplication or n for right multiplication.
 * @param lda - Row or column stride of A in complex elements.
 * @param b - Matrix B.
 * @param ldb - Row or column stride of B in complex elements.
 * @param beta - Complex multiplier β for the previous output, as a real and imaginary pair.
 * @param c - Matrix C, updated in place.
 * @param ldc - Row or column stride of C in complex elements.
 * @see [Netlib reference](https://github.com/OpenMathLib/OpenBLAS/blob/4309a0b4440b84ffaa347f812c4eb998d85609a7/lapack-netlib/BLAS/SRC/csymm.f)
 */
export declare function cblas_csymm(layout: 101 | 102, side: 141 | 142, uplo: 121 | 122, m: number, n: number, alpha: Float32Array, a: Float32Array, lda: number, b: Float32Array, ldb: number, beta: Float32Array, c: Float32Array, ldc: number): void;
/**
 * Multiply by a symmetric matrix. C ← αAB + βC or αBA + βC. Store complex values as interleaved real and imaginary pairs.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param side - Place A on the left (141) or right (142).
 * @param uplo - Use the upper (121) or lower (122) triangle.
 * @param m - Number of rows of B.
 * @param n - Number of columns of B.
 * @param alpha - Complex multiplier α as a real and imaginary pair.
 * @param a - Square matrix of order m for left multiplication or n for right multiplication.
 * @param lda - Row or column stride of A in complex elements.
 * @param b - Matrix B.
 * @param ldb - Row or column stride of B in complex elements.
 * @param beta - Complex multiplier β for the previous output, as a real and imaginary pair.
 * @param c - Matrix C, updated in place.
 * @param ldc - Row or column stride of C in complex elements.
 * @see [Netlib reference](https://github.com/OpenMathLib/OpenBLAS/blob/4309a0b4440b84ffaa347f812c4eb998d85609a7/lapack-netlib/BLAS/SRC/zsymm.f)
 */
export declare function cblas_zsymm(layout: 101 | 102, side: 141 | 142, uplo: 121 | 122, m: number, n: number, alpha: Float64Array, a: Float64Array, lda: number, b: Float64Array, ldb: number, beta: Float64Array, c: Float64Array, ldc: number): void;
/**
 * Multiply by a Hermitian matrix from the left or right. Store complex values as interleaved real and imaginary pairs.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param side - Place A on the left (141) or right (142).
 * @param uplo - Use the upper (121) or lower (122) triangle.
 * @param m - Number of rows of A.
 * @param n - Number of columns of A.
 * @param alpha - Complex multiplier α as a real and imaginary pair.
 * @param a - Matrix A.
 * @param lda - Row or column stride of A in complex elements.
 * @param b - Matrix B.
 * @param ldb - Row or column stride of B in complex elements.
 * @param beta - Complex multiplier β for the previous output, as a real and imaginary pair.
 * @param c - Matrix C, updated in place.
 * @param ldc - Row or column stride of C in complex elements.
 * @see [Netlib reference](https://github.com/OpenMathLib/OpenBLAS/blob/4309a0b4440b84ffaa347f812c4eb998d85609a7/lapack-netlib/BLAS/SRC/chemm.f)
 */
export declare function cblas_chemm(layout: 101 | 102, side: 141 | 142, uplo: 121 | 122, m: number, n: number, alpha: Float32Array, a: Float32Array, lda: number, b: Float32Array, ldb: number, beta: Float32Array, c: Float32Array, ldc: number): void;
/**
 * Multiply by a Hermitian matrix from the left or right. Store complex values as interleaved real and imaginary pairs.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param side - Place A on the left (141) or right (142).
 * @param uplo - Use the upper (121) or lower (122) triangle.
 * @param m - Number of rows of A.
 * @param n - Number of columns of A.
 * @param alpha - Complex multiplier α as a real and imaginary pair.
 * @param a - Matrix A.
 * @param lda - Row or column stride of A in complex elements.
 * @param b - Matrix B.
 * @param ldb - Row or column stride of B in complex elements.
 * @param beta - Complex multiplier β for the previous output, as a real and imaginary pair.
 * @param c - Matrix C, updated in place.
 * @param ldc - Row or column stride of C in complex elements.
 * @see [Netlib reference](https://github.com/OpenMathLib/OpenBLAS/blob/4309a0b4440b84ffaa347f812c4eb998d85609a7/lapack-netlib/BLAS/SRC/zhemm.f)
 */
export declare function cblas_zhemm(layout: 101 | 102, side: 141 | 142, uplo: 121 | 122, m: number, n: number, alpha: Float64Array, a: Float64Array, lda: number, b: Float64Array, ldb: number, beta: Float64Array, c: Float64Array, ldc: number): void;
/**
 * Update one triangle of C. C ← α op(A) op(A)ᵀ + βC. Store complex values as interleaved real and imaginary pairs.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param uplo - Use the upper (121) or lower (122) triangle.
 * @param transA - Use 111 for untransposed operands or 112 to transpose them.
 * @param n - Order of C and rows of op(A).
 * @param k - Columns of op(A).
 * @param alpha - Complex multiplier α as a real and imaginary pair.
 * @param a - Matrix A.
 * @param lda - Row or column stride of A in complex elements.
 * @param beta - Complex multiplier β for the previous output, as a real and imaginary pair.
 * @param c - Matrix C, updated in place.
 * @param ldc - Row or column stride of C in complex elements.
 * @see [Netlib reference](https://github.com/OpenMathLib/OpenBLAS/blob/4309a0b4440b84ffaa347f812c4eb998d85609a7/lapack-netlib/BLAS/SRC/csyrk.f)
 */
export declare function cblas_csyrk(layout: 101 | 102, uplo: 121 | 122, transA: 111 | 112, n: number, k: number, alpha: Float32Array, a: Float32Array, lda: number, beta: Float32Array, c: Float32Array, ldc: number): void;
/**
 * Update one triangle of C. C ← α op(A) op(A)ᵀ + βC. Store complex values as interleaved real and imaginary pairs.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param uplo - Use the upper (121) or lower (122) triangle.
 * @param transA - Use 111 for untransposed operands or 112 to transpose them.
 * @param n - Order of C and rows of op(A).
 * @param k - Columns of op(A).
 * @param alpha - Complex multiplier α as a real and imaginary pair.
 * @param a - Matrix A.
 * @param lda - Row or column stride of A in complex elements.
 * @param beta - Complex multiplier β for the previous output, as a real and imaginary pair.
 * @param c - Matrix C, updated in place.
 * @param ldc - Row or column stride of C in complex elements.
 * @see [Netlib reference](https://github.com/OpenMathLib/OpenBLAS/blob/4309a0b4440b84ffaa347f812c4eb998d85609a7/lapack-netlib/BLAS/SRC/zsyrk.f)
 */
export declare function cblas_zsyrk(layout: 101 | 102, uplo: 121 | 122, transA: 111 | 112, n: number, k: number, alpha: Float64Array, a: Float64Array, lda: number, beta: Float64Array, c: Float64Array, ldc: number): void;
/**
 * Hermitian rank-k update using A or its conjugate transpose. Store complex values as interleaved real and imaginary pairs.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param uplo - Use the upper (121) or lower (122) triangle.
 * @param transA - 111 for no transpose, 113 for conjugate transpose.
 * @param n - Order of the square matrix.
 * @param k - Number of off-diagonals in the stored triangle.
 * @param alpha - Real scalar multiplier.
 * @param a - Matrix A.
 * @param lda - Row or column stride of A in complex elements.
 * @param beta - Real scalar multiplier.
 * @param c - Matrix C, updated in place.
 * @param ldc - Row or column stride of C in complex elements.
 * @see [Netlib reference](https://github.com/OpenMathLib/OpenBLAS/blob/4309a0b4440b84ffaa347f812c4eb998d85609a7/lapack-netlib/BLAS/SRC/cherk.f)
 */
export declare function cblas_cherk(layout: 101 | 102, uplo: 121 | 122, transA: 111 | 113, n: number, k: number, alpha: number, a: Float32Array, lda: number, beta: number, c: Float32Array, ldc: number): void;
/**
 * Hermitian rank-k update using A or its conjugate transpose. Store complex values as interleaved real and imaginary pairs.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param uplo - Use the upper (121) or lower (122) triangle.
 * @param transA - 111 for no transpose, 113 for conjugate transpose.
 * @param n - Order of the square matrix.
 * @param k - Number of off-diagonals in the stored triangle.
 * @param alpha - Real scalar multiplier.
 * @param a - Matrix A.
 * @param lda - Row or column stride of A in complex elements.
 * @param beta - Real scalar multiplier.
 * @param c - Matrix C, updated in place.
 * @param ldc - Row or column stride of C in complex elements.
 * @see [Netlib reference](https://github.com/OpenMathLib/OpenBLAS/blob/4309a0b4440b84ffaa347f812c4eb998d85609a7/lapack-netlib/BLAS/SRC/zherk.f)
 */
export declare function cblas_zherk(layout: 101 | 102, uplo: 121 | 122, transA: 111 | 113, n: number, k: number, alpha: number, a: Float64Array, lda: number, beta: number, c: Float64Array, ldc: number): void;
/**
 * Update one triangle of C. C ← α(op(A) op(B)ᵀ + op(B) op(A)ᵀ) + βC. Store complex values as interleaved real and imaginary pairs.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param uplo - Use the upper (121) or lower (122) triangle.
 * @param transA - Use 111 for untransposed operands or 112 to transpose them.
 * @param n - Order of C and rows of op(A).
 * @param k - Columns of op(A).
 * @param alpha - Complex multiplier α as a real and imaginary pair.
 * @param a - Matrix A.
 * @param lda - Row or column stride of A in complex elements.
 * @param b - Matrix B.
 * @param ldb - Row or column stride of B in complex elements.
 * @param beta - Complex multiplier β for the previous output, as a real and imaginary pair.
 * @param c - Matrix C, updated in place.
 * @param ldc - Row or column stride of C in complex elements.
 * @see [Netlib reference](https://github.com/OpenMathLib/OpenBLAS/blob/4309a0b4440b84ffaa347f812c4eb998d85609a7/lapack-netlib/BLAS/SRC/csyr2k.f)
 */
export declare function cblas_csyr2k(layout: 101 | 102, uplo: 121 | 122, transA: 111 | 112, n: number, k: number, alpha: Float32Array, a: Float32Array, lda: number, b: Float32Array, ldb: number, beta: Float32Array, c: Float32Array, ldc: number): void;
/**
 * Update one triangle of C. C ← α(op(A) op(B)ᵀ + op(B) op(A)ᵀ) + βC. Store complex values as interleaved real and imaginary pairs.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param uplo - Use the upper (121) or lower (122) triangle.
 * @param transA - Use 111 for untransposed operands or 112 to transpose them.
 * @param n - Order of C and rows of op(A).
 * @param k - Columns of op(A).
 * @param alpha - Complex multiplier α as a real and imaginary pair.
 * @param a - Matrix A.
 * @param lda - Row or column stride of A in complex elements.
 * @param b - Matrix B.
 * @param ldb - Row or column stride of B in complex elements.
 * @param beta - Complex multiplier β for the previous output, as a real and imaginary pair.
 * @param c - Matrix C, updated in place.
 * @param ldc - Row or column stride of C in complex elements.
 * @see [Netlib reference](https://github.com/OpenMathLib/OpenBLAS/blob/4309a0b4440b84ffaa347f812c4eb998d85609a7/lapack-netlib/BLAS/SRC/zsyr2k.f)
 */
export declare function cblas_zsyr2k(layout: 101 | 102, uplo: 121 | 122, transA: 111 | 112, n: number, k: number, alpha: Float64Array, a: Float64Array, lda: number, b: Float64Array, ldb: number, beta: Float64Array, c: Float64Array, ldc: number): void;
/**
 * Hermitian rank-2k update using A and B. Store complex values as interleaved real and imaginary pairs.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param uplo - Use the upper (121) or lower (122) triangle.
 * @param transA - 111 for no transpose, 113 for conjugate transpose.
 * @param n - Order of the square matrix.
 * @param k - Number of off-diagonals in the stored triangle.
 * @param alpha - Complex multiplier α as a real and imaginary pair.
 * @param a - Matrix A.
 * @param lda - Row or column stride of A in complex elements.
 * @param b - Matrix B.
 * @param ldb - Row or column stride of B in complex elements.
 * @param beta - Real scalar multiplier.
 * @param c - Matrix C, updated in place.
 * @param ldc - Row or column stride of C in complex elements.
 * @see [Netlib reference](https://github.com/OpenMathLib/OpenBLAS/blob/4309a0b4440b84ffaa347f812c4eb998d85609a7/lapack-netlib/BLAS/SRC/cher2k.f)
 */
export declare function cblas_cher2k(layout: 101 | 102, uplo: 121 | 122, transA: 111 | 113, n: number, k: number, alpha: Float32Array, a: Float32Array, lda: number, b: Float32Array, ldb: number, beta: number, c: Float32Array, ldc: number): void;
/**
 * Hermitian rank-2k update using A and B. Store complex values as interleaved real and imaginary pairs.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param uplo - Use the upper (121) or lower (122) triangle.
 * @param transA - 111 for no transpose, 113 for conjugate transpose.
 * @param n - Order of the square matrix.
 * @param k - Number of off-diagonals in the stored triangle.
 * @param alpha - Complex multiplier α as a real and imaginary pair.
 * @param a - Matrix A.
 * @param lda - Row or column stride of A in complex elements.
 * @param b - Matrix B.
 * @param ldb - Row or column stride of B in complex elements.
 * @param beta - Real scalar multiplier.
 * @param c - Matrix C, updated in place.
 * @param ldc - Row or column stride of C in complex elements.
 * @see [Netlib reference](https://github.com/OpenMathLib/OpenBLAS/blob/4309a0b4440b84ffaa347f812c4eb998d85609a7/lapack-netlib/BLAS/SRC/zher2k.f)
 */
export declare function cblas_zher2k(layout: 101 | 102, uplo: 121 | 122, transA: 111 | 113, n: number, k: number, alpha: Float64Array, a: Float64Array, lda: number, b: Float64Array, ldb: number, beta: number, c: Float64Array, ldc: number): void;
/**
 * Sum the absolute values of the real and imaginary parts. Store complex values as interleaved real and imaginary pairs.
 * @param z - One complex number as a real and imaginary pair.
 * @returns The sum of the two absolute values.
 * @see [Netlib reference](https://github.com/OpenMathLib/OpenBLAS/blob/4309a0b4440b84ffaa347f812c4eb998d85609a7/lapack-netlib/BLAS/SRC/scabs1.f)
 */
export declare function cblas_scabs1(z: Float32Array): number;
/**
 * Sum the absolute values of the real and imaginary parts. Store complex values as interleaved real and imaginary pairs.
 * @param z - One complex number as a real and imaginary pair.
 * @returns The sum of the two absolute values.
 * @see [Netlib reference](https://github.com/OpenMathLib/OpenBLAS/blob/4309a0b4440b84ffaa347f812c4eb998d85609a7/lapack-netlib/BLAS/SRC/dcabs1.f)
 */
export declare function cblas_dcabs1(z: Float64Array): number;
// Precision-independent API
export declare const RowMajor: 101
export declare const ColMajor: 102
export declare const NoTrans: 111
export declare const Trans: 112
export declare const ConjTrans: 113
export declare const Upper: 121
export declare const Lower: 122
export declare const NonUnit: 131
export declare const Unit: 132
export declare const Left: 141
export declare const Right: 142
/**
 * Sum the absolute values of the selected elements of x.
 * @param n - Number of vector elements.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @returns The sum of magnitudes.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/d5/d72/group__asum_ga5fb1932fad7d47868a711867e4f2c804.html)
 */
export declare function asum(n: number, x: Float32Array, incx: number): number;
/**
 * Sum the absolute values of the selected elements of x.
 * @param n - Number of vector elements.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @returns The sum of magnitudes.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/d5/d72/group__asum_ga829029987b14b622f355aacf54a8e4b9.html)
 */
export declare function asum(n: number, x: Float64Array, incx: number): number;
/**
 * Compute the Euclidean length of x.
 * @param n - Number of vector elements.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @returns The Euclidean norm.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/d1/d2a/group__nrm2_gad179c1611098b5881f147d39afb009b8.html)
 */
export declare function nrm2(n: number, x: Float32Array, incx: number): number;
/**
 * Compute the Euclidean length of x.
 * @param n - Number of vector elements.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @returns The Euclidean norm.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/d1/d2a/group__nrm2_gab5393665c8f0e7d5de9bd1dd2ff0d9d0.html)
 */
export declare function nrm2(n: number, x: Float64Array, incx: number): number;
/**
 * Scale x in place by α.
 * @param n - Number of vector elements.
 * @param alpha - Multiplier α for the new term.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/d2/de8/group__scal_ga3b80044a9dbfcbdcb06e48352ee8d64e.html)
 */
export declare function scal(n: number, alpha: number, x: Float32Array, incx: number): void;
/**
 * Scale x in place by α.
 * @param n - Number of vector elements.
 * @param alpha - Multiplier α for the new term.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/d2/de8/group__scal_ga0590f8db475e11dc2c9137bb13887acf.html)
 */
export declare function scal(n: number, alpha: number, x: Float64Array, incx: number): void;
/**
 * Find the first element of x with the largest absolute value.
 * @param n - Number of vector elements.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @returns Zero-based logical index, before multiplying by incx.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/dd/d52/group__iamax_ga68e936c3ea980ed3916cc159f969b440.html)
 */
export declare function iamax(n: number, x: Float32Array, incx: number): number;
/**
 * Find the first element of x with the largest absolute value.
 * @param n - Number of vector elements.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @returns Zero-based logical index, before multiplying by incx.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/dd/d52/group__iamax_gacec03c5109f531c06b4fb301cf1a2d7a.html)
 */
export declare function iamax(n: number, x: Float64Array, incx: number): number;
/**
 * Copy the selected elements of x into y.
 * @param n - Number of vector elements.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @param y - Vector y.
 * @param incy - Positive stride between elements of y.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/d5/d2b/group__copy_ga7082b747d31963a7c4bcc9a6e488f6cc.html)
 */
export declare function copy(n: number, x: Float32Array, incx: number, y: Float32Array, incy: number): void;
/**
 * Copy the selected elements of x into y.
 * @param n - Number of vector elements.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @param y - Vector y.
 * @param incy - Positive stride between elements of y.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/d5/d2b/group__copy_gafc29c83942509cba5f3764115f0471d5.html)
 */
export declare function copy(n: number, x: Float64Array, incx: number, y: Float64Array, incy: number): void;
/**
 * Exchange the selected elements of x and y in place.
 * @param n - Number of vector elements.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @param y - Vector y.
 * @param incy - Positive stride between elements of y.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/d7/d51/group__swap_ga9aa6d829e36b30c1f4c0e8f5346defa5.html)
 */
export declare function swap(n: number, x: Float32Array, incx: number, y: Float32Array, incy: number): void;
/**
 * Exchange the selected elements of x and y in place.
 * @param n - Number of vector elements.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @param y - Vector y.
 * @param incy - Positive stride between elements of y.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/d7/d51/group__swap_ga780475990528dce288cf4f7bba36c90f.html)
 */
export declare function swap(n: number, x: Float64Array, incx: number, y: Float64Array, incy: number): void;
/**
 * Compute the dot product of x and y.
 * @param n - Number of vector elements.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @param y - Vector y.
 * @param incy - Positive stride between elements of y.
 * @returns The scalar dot product.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/d1/dcc/group__dot_gaa145c21fd5f5b672ac0b4560154682dd.html)
 */
export declare function dot(n: number, x: Float32Array, incx: number, y: Float32Array, incy: number): number;
/**
 * Compute the dot product of x and y.
 * @param n - Number of vector elements.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @param y - Vector y.
 * @param incy - Positive stride between elements of y.
 * @returns The scalar dot product.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/d1/dcc/group__dot_ga2a42ecc597403b22ad786715c739196b.html)
 */
export declare function dot(n: number, x: Float64Array, incx: number, y: Float64Array, incy: number): number;
/**
 * Add a scaled vector to y in place. y ← αx + y.
 * @param n - Number of vector elements.
 * @param alpha - Multiplier α for the new term.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @param y - Vector y.
 * @param incy - Positive stride between elements of y.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/d5/d4b/group__axpy_gabe0745849954ad2106e633fd2ebfc920.html)
 */
export declare function axpy(n: number, alpha: number, x: Float32Array, incx: number, y: Float32Array, incy: number): void;
/**
 * Add a scaled vector to y in place. y ← αx + y.
 * @param n - Number of vector elements.
 * @param alpha - Multiplier α for the new term.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @param y - Vector y.
 * @param incy - Positive stride between elements of y.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/d5/d4b/group__axpy_gadb136e14634fe4b772a0b034f52f3939.html)
 */
export declare function axpy(n: number, alpha: number, x: Float64Array, incx: number, y: Float64Array, incy: number): void;
/**
 * Multiply two single-precision vectors and accumulate their dot product in double precision.
 * @param n - Number of vector elements.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @param y - Vector y.
 * @param incy - Positive stride between elements of y.
 * @returns The double-precision dot product.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/d1/dcc/group__dot_ga17a1bc70455f422325f92943b48c7240.html)
 */
export declare function dsdot(n: number, x: Float32Array, incx: number, y: Float32Array, incy: number): number;
/**
 * Add α to the dot product of x and y using double-precision accumulation.
 * @param n - Number of vector elements.
 * @param alpha - Scalar added to the dot product.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @param y - Vector y.
 * @param incy - Positive stride between elements of y.
 * @returns The sum rounded to single precision.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/d1/dcc/group__dot_ga5e09e98ca27006a197d7c5fa49a9da4b.html)
 */
export declare function sdsdot(n: number, alpha: number, x: Float32Array, incx: number, y: Float32Array, incy: number): number;
/**
 * Apply a plane rotation to x and y in place. Each pair becomes (cx + sy, cy − sx).
 * @param n - Number of vector elements.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @param y - Vector y.
 * @param incy - Positive stride between elements of y.
 * @param c - Cosine of the rotation angle.
 * @param s - Sine of the rotation angle.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/d1/d45/group__rot_ga432ce08bbcda714c82c7a31552f96937.html)
 */
export declare function rot(n: number, x: Float32Array, incx: number, y: Float32Array, incy: number, c: number, s: number): void;
/**
 * Apply a plane rotation to x and y in place. Each pair becomes (cx + sy, cy − sx).
 * @param n - Number of vector elements.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @param y - Vector y.
 * @param incy - Positive stride between elements of y.
 * @param c - Cosine of the rotation angle.
 * @param s - Sine of the rotation angle.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/d1/d45/group__rot_gae48ef017306866ac2d5a8c5a52617858.html)
 */
export declare function rot(n: number, x: Float64Array, incx: number, y: Float64Array, incy: number, c: number, s: number): void;
/**
 * Apply a modified Givens rotation to x and y in place using the parameters in p.
 * @param n - Number of vector elements.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @param y - Vector y.
 * @param incy - Positive stride between elements of y.
 * @param p - Five entries from ROTMG in flag, h11, h21, h12, h22 order.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/dc/d23/group__rotm_ga9b95e7fbcee2aab54d571e3986484808.html)
 */
export declare function rotm(n: number, x: Float32Array, incx: number, y: Float32Array, incy: number, p: Float32Array): void;
/**
 * Apply a modified Givens rotation to x and y in place using the parameters in p.
 * @param n - Number of vector elements.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @param y - Vector y.
 * @param incy - Positive stride between elements of y.
 * @param p - Five entries from ROTMG in flag, h11, h21, h12, h22 order.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/dc/d23/group__rotm_ga4ffe410ec9e3ba6d5632fd16500c45c2.html)
 */
export declare function rotm(n: number, x: Float64Array, incx: number, y: Float64Array, incy: number, p: Float64Array): void;
/**
 * Construct a Givens rotation that eliminates the second component of (a, b).
 * @param a - Scalar input overwritten with the radius.
 * @param b - Scalar input overwritten with the auxiliary value z.
 * @param c - One-element output for the cosine.
 * @param s - One-element output for the sine.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/d7/dc5/group__rotg_ga55d839ab27a662d848390a2bbe3ee9d3.html)
 */
export declare function rotg(a: Float32Array, b: Float32Array, c: Float32Array, s: Float32Array): void;
/**
 * Construct a Givens rotation that eliminates the second component of (a, b).
 * @param a - Scalar input overwritten with the radius.
 * @param b - Scalar input overwritten with the auxiliary value z.
 * @param c - One-element output for the cosine.
 * @param s - One-element output for the sine.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/d7/dc5/group__rotg_gaafa91c51f75df6c3f2182032a221c2db.html)
 */
export declare function rotg(a: Float64Array, b: Float64Array, c: Float64Array, s: Float64Array): void;
/**
 * Construct a modified Givens rotation for use with ROTM. Updates d1, d2, b1 and p.
 * @param d1 - First scale factor, updated in place.
 * @param d2 - Second scale factor, updated in place.
 * @param b1 - First component, updated in place.
 * @param b2 - Second component.
 * @param p - Five output entries for the flag and rotation coefficients.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/d3/dd5/group__rotmg_ga4e2582ebf7f445a7628954183c4cce30.html)
 */
export declare function rotmg(d1: Float32Array, d2: Float32Array, b1: Float32Array, b2: number, p: Float32Array): void;
/**
 * Construct a modified Givens rotation for use with ROTM. Updates d1, d2, b1 and p.
 * @param d1 - First scale factor, updated in place.
 * @param d2 - Second scale factor, updated in place.
 * @param b1 - First component, updated in place.
 * @param b2 - Second component.
 * @param p - Five output entries for the flag and rotation coefficients.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/d3/dd5/group__rotmg_gaebf62f1c90f0829a0a762a7f8918213f.html)
 */
export declare function rotmg(d1: Float64Array, d2: Float64Array, b1: Float64Array, b2: number, p: Float64Array): void;
/**
 * Multiply a dense matrix by a vector. y ← α op(A)x + βy.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param transA - Use 111 for A or 112 for Aᵀ.
 * @param m - Number of rows of A.
 * @param n - Number of columns of A.
 * @param alpha - Multiplier α for the new term.
 * @param a - Matrix A.
 * @param lda - Row or column stride of A in elements.
 * @param x - Input of length n, or m when transposed.
 * @param incx - Positive stride between elements of x.
 * @param beta - Multiplier β for the previous output. Use zero to replace it.
 * @param y - Output of length m, or n when transposed.
 * @param incy - Positive stride between elements of y.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/d7/dda/group__gemv_ga0d35d880b663ad18204bb23bd186e380.html)
 */
export declare function gemv(layout: 101 | 102, transA: 111 | 112, m: number, n: number, alpha: number, a: Float32Array, lda: number, x: Float32Array, incx: number, beta: number, y: Float32Array, incy: number): void;
/**
 * Multiply a dense matrix by a vector. y ← α op(A)x + βy.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param transA - Use 111 for A or 112 for Aᵀ.
 * @param m - Number of rows of A.
 * @param n - Number of columns of A.
 * @param alpha - Multiplier α for the new term.
 * @param a - Matrix A.
 * @param lda - Row or column stride of A in elements.
 * @param x - Input of length n, or m when transposed.
 * @param incx - Positive stride between elements of x.
 * @param beta - Multiplier β for the previous output. Use zero to replace it.
 * @param y - Output of length m, or n when transposed.
 * @param incy - Positive stride between elements of y.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/d7/dda/group__gemv_ga4ac1b675072d18f902db8a310784d802.html)
 */
export declare function gemv(layout: 101 | 102, transA: 111 | 112, m: number, n: number, alpha: number, a: Float64Array, lda: number, x: Float64Array, incx: number, beta: number, y: Float64Array, incy: number): void;
/**
 * Multiply a band matrix by a vector. y ← α op(A)x + βy.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param transA - Use 111 for A or 112 for Aᵀ.
 * @param m - Number of rows of A.
 * @param n - Number of columns of A.
 * @param kl - Number of subdiagonals.
 * @param ku - Number of superdiagonals.
 * @param alpha - Multiplier α for the new term.
 * @param a - Band storage with one compact block per storage row or column.
 * @param lda - Row or column stride of A in elements.
 * @param x - Input of length n, or m when transposed.
 * @param incx - Positive stride between elements of x.
 * @param beta - Multiplier β for the previous output. Use zero to replace it.
 * @param y - Output of length m, or n when transposed.
 * @param incy - Positive stride between elements of y.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/dd/df4/group__gbmv_ga1ebbea4b808df065391784a1ac125b51.html)
 */
export declare function gbmv(layout: 101 | 102, transA: 111 | 112, m: number, n: number, kl: number, ku: number, alpha: number, a: Float32Array, lda: number, x: Float32Array, incx: number, beta: number, y: Float32Array, incy: number): void;
/**
 * Multiply a band matrix by a vector. y ← α op(A)x + βy.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param transA - Use 111 for A or 112 for Aᵀ.
 * @param m - Number of rows of A.
 * @param n - Number of columns of A.
 * @param kl - Number of subdiagonals.
 * @param ku - Number of superdiagonals.
 * @param alpha - Multiplier α for the new term.
 * @param a - Band storage with one compact block per storage row or column.
 * @param lda - Row or column stride of A in elements.
 * @param x - Input of length n, or m when transposed.
 * @param incx - Positive stride between elements of x.
 * @param beta - Multiplier β for the previous output. Use zero to replace it.
 * @param y - Output of length m, or n when transposed.
 * @param incy - Positive stride between elements of y.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/dd/df4/group__gbmv_ga7001c2a185bcc8a3b6731f5d1ea7093e.html)
 */
export declare function gbmv(layout: 101 | 102, transA: 111 | 112, m: number, n: number, kl: number, ku: number, alpha: number, a: Float64Array, lda: number, x: Float64Array, incx: number, beta: number, y: Float64Array, incy: number): void;
/**
 * Apply a rank-one update to a dense matrix. A ← A + αxyᵀ.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param m - Number of rows of A.
 * @param n - Number of columns of A.
 * @param alpha - Multiplier α for the new term.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @param y - Vector y.
 * @param incy - Positive stride between elements of y.
 * @param a - Matrix A.
 * @param lda - Row or column stride of A in elements.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/d8/d75/group__ger_ga95baec6bb0a84393d7bc67212b566ab0.html)
 */
export declare function ger(layout: 101 | 102, m: number, n: number, alpha: number, x: Float32Array, incx: number, y: Float32Array, incy: number, a: Float32Array, lda: number): void;
/**
 * Apply a rank-one update to a dense matrix. A ← A + αxyᵀ.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param m - Number of rows of A.
 * @param n - Number of columns of A.
 * @param alpha - Multiplier α for the new term.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @param y - Vector y.
 * @param incy - Positive stride between elements of y.
 * @param a - Matrix A.
 * @param lda - Row or column stride of A in elements.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/d8/d75/group__ger_gaef5d248da0fdfb62bccb259725935cb8.html)
 */
export declare function ger(layout: 101 | 102, m: number, n: number, alpha: number, x: Float64Array, incx: number, y: Float64Array, incy: number, a: Float64Array, lda: number): void;
/**
 * Multiply a symmetric matrix by a vector. y ← αAx + βy.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param uplo - Use the upper (121) or lower (122) triangle.
 * @param n - Order of the square matrix.
 * @param alpha - Multiplier α for the new term.
 * @param a - Matrix A.
 * @param lda - Row or column stride of A in elements.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @param beta - Multiplier β for the previous output. Use zero to replace it.
 * @param y - Vector y.
 * @param incy - Positive stride between elements of y.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/db/d17/group__hemv_ga8990fe737209f3401522103c85016d27.html)
 */
export declare function symv(layout: 101 | 102, uplo: 121 | 122, n: number, alpha: number, a: Float32Array, lda: number, x: Float32Array, incx: number, beta: number, y: Float32Array, incy: number): void;
/**
 * Multiply a symmetric matrix by a vector. y ← αAx + βy.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param uplo - Use the upper (121) or lower (122) triangle.
 * @param n - Order of the square matrix.
 * @param alpha - Multiplier α for the new term.
 * @param a - Matrix A.
 * @param lda - Row or column stride of A in elements.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @param beta - Multiplier β for the previous output. Use zero to replace it.
 * @param y - Vector y.
 * @param incy - Positive stride between elements of y.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/db/d17/group__hemv_ga0b20bcf6e94079dce2f3d035798e9738.html)
 */
export declare function symv(layout: 101 | 102, uplo: 121 | 122, n: number, alpha: number, a: Float64Array, lda: number, x: Float64Array, incx: number, beta: number, y: Float64Array, incy: number): void;
/**
 * Update one triangle of a symmetric matrix. A ← A + αxxᵀ.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param uplo - Use the upper (121) or lower (122) triangle.
 * @param n - Order of the square matrix.
 * @param alpha - Multiplier α for the new term.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @param a - Matrix A.
 * @param lda - Row or column stride of A in elements.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/dc/d82/group__her_gad7585662770cdd3001ed08c7a864cd21.html)
 */
export declare function syr(layout: 101 | 102, uplo: 121 | 122, n: number, alpha: number, x: Float32Array, incx: number, a: Float32Array, lda: number): void;
/**
 * Update one triangle of a symmetric matrix. A ← A + αxxᵀ.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param uplo - Use the upper (121) or lower (122) triangle.
 * @param n - Order of the square matrix.
 * @param alpha - Multiplier α for the new term.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @param a - Matrix A.
 * @param lda - Row or column stride of A in elements.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/dc/d82/group__her_ga07f0e3f8592107877f12a554a41c7413.html)
 */
export declare function syr(layout: 101 | 102, uplo: 121 | 122, n: number, alpha: number, x: Float64Array, incx: number, a: Float64Array, lda: number): void;
/**
 * Apply a symmetric rank-two update. A ← A + α(xyᵀ + yxᵀ).
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param uplo - Use the upper (121) or lower (122) triangle.
 * @param n - Order of the square matrix.
 * @param alpha - Multiplier α for the new term.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @param y - Vector y.
 * @param incy - Positive stride between elements of y.
 * @param a - Matrix A.
 * @param lda - Row or column stride of A in elements.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/dd/de5/group__her2_ga6741f2ac8fe025042fd994ccc6625b45.html)
 */
export declare function syr2(layout: 101 | 102, uplo: 121 | 122, n: number, alpha: number, x: Float32Array, incx: number, y: Float32Array, incy: number, a: Float32Array, lda: number): void;
/**
 * Apply a symmetric rank-two update. A ← A + α(xyᵀ + yxᵀ).
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param uplo - Use the upper (121) or lower (122) triangle.
 * @param n - Order of the square matrix.
 * @param alpha - Multiplier α for the new term.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @param y - Vector y.
 * @param incy - Positive stride between elements of y.
 * @param a - Matrix A.
 * @param lda - Row or column stride of A in elements.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/dd/de5/group__her2_ga8e576e9319c25b883b11dc1f39366bcc.html)
 */
export declare function syr2(layout: 101 | 102, uplo: 121 | 122, n: number, alpha: number, x: Float64Array, incx: number, y: Float64Array, incy: number, a: Float64Array, lda: number): void;
/**
 * Multiply a symmetric band matrix by a vector. y ← αAx + βy.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param uplo - Use the upper (121) or lower (122) triangle.
 * @param n - Order of the square matrix.
 * @param k - Number of off-diagonals in the stored triangle.
 * @param alpha - Multiplier α for the new term.
 * @param a - Band storage with one compact block per storage row or column.
 * @param lda - Row or column stride of A in elements.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @param beta - Multiplier β for the previous output. Use zero to replace it.
 * @param y - Vector y.
 * @param incy - Positive stride between elements of y.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/da/dd4/group__hbmv_ga88a3a066357e907495d20d2b75a6f2ea.html)
 */
export declare function sbmv(layout: 101 | 102, uplo: 121 | 122, n: number, k: number, alpha: number, a: Float32Array, lda: number, x: Float32Array, incx: number, beta: number, y: Float32Array, incy: number): void;
/**
 * Multiply a symmetric band matrix by a vector. y ← αAx + βy.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param uplo - Use the upper (121) or lower (122) triangle.
 * @param n - Order of the square matrix.
 * @param k - Number of off-diagonals in the stored triangle.
 * @param alpha - Multiplier α for the new term.
 * @param a - Band storage with one compact block per storage row or column.
 * @param lda - Row or column stride of A in elements.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @param beta - Multiplier β for the previous output. Use zero to replace it.
 * @param y - Vector y.
 * @param incy - Positive stride between elements of y.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/da/dd4/group__hbmv_ga3ddb7bcc544c5881a9365cb78d642228.html)
 */
export declare function sbmv(layout: 101 | 102, uplo: 121 | 122, n: number, k: number, alpha: number, a: Float64Array, lda: number, x: Float64Array, incx: number, beta: number, y: Float64Array, incy: number): void;
/**
 * Multiply a packed symmetric matrix by a vector. y ← αAx + βy.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param uplo - Use the upper (121) or lower (122) triangle.
 * @param n - Order of the square matrix.
 * @param alpha - Multiplier α for the new term.
 * @param ap - Selected triangle packed in the selected storage order in n(n + 1)/2 elements.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @param beta - Multiplier β for the previous output. Use zero to replace it.
 * @param y - Vector y.
 * @param incy - Positive stride between elements of y.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/d0/d4b/group__hpmv_gacdad62873d30076fb56e99100e8a8a6c.html)
 */
export declare function spmv(layout: 101 | 102, uplo: 121 | 122, n: number, alpha: number, ap: Float32Array, x: Float32Array, incx: number, beta: number, y: Float32Array, incy: number): void;
/**
 * Multiply a packed symmetric matrix by a vector. y ← αAx + βy.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param uplo - Use the upper (121) or lower (122) triangle.
 * @param n - Order of the square matrix.
 * @param alpha - Multiplier α for the new term.
 * @param ap - Selected triangle packed in the selected storage order in n(n + 1)/2 elements.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @param beta - Multiplier β for the previous output. Use zero to replace it.
 * @param y - Vector y.
 * @param incy - Positive stride between elements of y.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/d0/d4b/group__hpmv_ga739f8dc2316523832bde2b237fcad8a6.html)
 */
export declare function spmv(layout: 101 | 102, uplo: 121 | 122, n: number, alpha: number, ap: Float64Array, x: Float64Array, incx: number, beta: number, y: Float64Array, incy: number): void;
/**
 * Apply a packed symmetric rank-one update. A ← A + αxxᵀ.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param uplo - Use the upper (121) or lower (122) triangle.
 * @param n - Order of the square matrix.
 * @param alpha - Multiplier α for the new term.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @param ap - Selected triangle packed in the selected storage order in n(n + 1)/2 elements.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/d5/df9/group__hpr_ga7cacbe603f23f8b0aca186fba51ad490.html)
 */
export declare function spr(layout: 101 | 102, uplo: 121 | 122, n: number, alpha: number, x: Float32Array, incx: number, ap: Float32Array): void;
/**
 * Apply a packed symmetric rank-one update. A ← A + αxxᵀ.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param uplo - Use the upper (121) or lower (122) triangle.
 * @param n - Order of the square matrix.
 * @param alpha - Multiplier α for the new term.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @param ap - Selected triangle packed in the selected storage order in n(n + 1)/2 elements.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/d5/df9/group__hpr_gaa5d4297738fb1391709c645a7c2bee5e.html)
 */
export declare function spr(layout: 101 | 102, uplo: 121 | 122, n: number, alpha: number, x: Float64Array, incx: number, ap: Float64Array): void;
/**
 * Apply a packed symmetric rank-two update. A ← A + α(xyᵀ + yxᵀ).
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param uplo - Use the upper (121) or lower (122) triangle.
 * @param n - Order of the square matrix.
 * @param alpha - Multiplier α for the new term.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @param y - Vector y.
 * @param incy - Positive stride between elements of y.
 * @param ap - Selected triangle packed in the selected storage order in n(n + 1)/2 elements.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/de/ddd/group__hpr2_ga3fdac40ba1b26a1a0c1b8a89ae00c1fe.html)
 */
export declare function spr2(layout: 101 | 102, uplo: 121 | 122, n: number, alpha: number, x: Float32Array, incx: number, y: Float32Array, incy: number, ap: Float32Array): void;
/**
 * Apply a packed symmetric rank-two update. A ← A + α(xyᵀ + yxᵀ).
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param uplo - Use the upper (121) or lower (122) triangle.
 * @param n - Order of the square matrix.
 * @param alpha - Multiplier α for the new term.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @param y - Vector y.
 * @param incy - Positive stride between elements of y.
 * @param ap - Selected triangle packed in the selected storage order in n(n + 1)/2 elements.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/de/ddd/group__hpr2_ga7f23d7e347020947c3dd57f7d6a27e11.html)
 */
export declare function spr2(layout: 101 | 102, uplo: 121 | 122, n: number, alpha: number, x: Float64Array, incx: number, y: Float64Array, incy: number, ap: Float64Array): void;
/**
 * Multiply x by a triangular matrix in place. x ← op(A)x.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param uplo - Use the upper (121) or lower (122) triangle.
 * @param transA - Use 111 for A or 112 for Aᵀ.
 * @param diag - Read the diagonal (131) or assume unit diagonal (132).
 * @param n - Order of the square matrix.
 * @param a - Matrix A.
 * @param lda - Row or column stride of A in elements.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/d6/d1c/group__trmv_ga7b90369d2b2b19f78f168e10dd9eb8ad.html)
 */
export declare function trmv(layout: 101 | 102, uplo: 121 | 122, transA: 111 | 112, diag: 131 | 132, n: number, a: Float32Array, lda: number, x: Float32Array, incx: number): void;
/**
 * Multiply x by a triangular matrix in place. x ← op(A)x.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param uplo - Use the upper (121) or lower (122) triangle.
 * @param transA - Use 111 for A or 112 for Aᵀ.
 * @param diag - Read the diagonal (131) or assume unit diagonal (132).
 * @param n - Order of the square matrix.
 * @param a - Matrix A.
 * @param lda - Row or column stride of A in elements.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/d6/d1c/group__trmv_ga73370bd6dca01abe05d54ecd1d91ce9a.html)
 */
export declare function trmv(layout: 101 | 102, uplo: 121 | 122, transA: 111 | 112, diag: 131 | 132, n: number, a: Float64Array, lda: number, x: Float64Array, incx: number): void;
/**
 * Solve a triangular system op(A)z = x. Overwrites x with z.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param uplo - Use the upper (121) or lower (122) triangle.
 * @param transA - Use 111 for A or 112 for Aᵀ.
 * @param diag - Read the diagonal (131) or assume unit diagonal (132).
 * @param n - Order of the square matrix.
 * @param a - Matrix A.
 * @param lda - Row or column stride of A in elements.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/dd/dc3/group__trsv_ga9a68aa7057b7b8b6e1eb404144a7b6a1.html)
 */
export declare function trsv(layout: 101 | 102, uplo: 121 | 122, transA: 111 | 112, diag: 131 | 132, n: number, a: Float32Array, lda: number, x: Float32Array, incx: number): void;
/**
 * Solve a triangular system op(A)z = x. Overwrites x with z.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param uplo - Use the upper (121) or lower (122) triangle.
 * @param transA - Use 111 for A or 112 for Aᵀ.
 * @param diag - Read the diagonal (131) or assume unit diagonal (132).
 * @param n - Order of the square matrix.
 * @param a - Matrix A.
 * @param lda - Row or column stride of A in elements.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/dd/dc3/group__trsv_ga7a7dcbb8745b4776ce13063ab031141f.html)
 */
export declare function trsv(layout: 101 | 102, uplo: 121 | 122, transA: 111 | 112, diag: 131 | 132, n: number, a: Float64Array, lda: number, x: Float64Array, incx: number): void;
/**
 * Multiply x by a triangular band matrix in place. x ← op(A)x.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param uplo - Use the upper (121) or lower (122) triangle.
 * @param transA - Use 111 for A or 112 for Aᵀ.
 * @param diag - Read the diagonal (131) or assume unit diagonal (132).
 * @param n - Order of the square matrix.
 * @param k - Number of off-diagonals in the stored triangle.
 * @param a - Band storage with one compact block per storage row or column.
 * @param lda - Row or column stride of A in elements.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/d6/d9f/group__tbmv_ga3cad79d81ae947e90925db093c964205.html)
 */
export declare function tbmv(layout: 101 | 102, uplo: 121 | 122, transA: 111 | 112, diag: 131 | 132, n: number, k: number, a: Float32Array, lda: number, x: Float32Array, incx: number): void;
/**
 * Multiply x by a triangular band matrix in place. x ← op(A)x.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param uplo - Use the upper (121) or lower (122) triangle.
 * @param transA - Use 111 for A or 112 for Aᵀ.
 * @param diag - Read the diagonal (131) or assume unit diagonal (132).
 * @param n - Order of the square matrix.
 * @param k - Number of off-diagonals in the stored triangle.
 * @param a - Band storage with one compact block per storage row or column.
 * @param lda - Row or column stride of A in elements.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/d6/d9f/group__tbmv_ga0d7fd7b684cb64944eee8b29e8809272.html)
 */
export declare function tbmv(layout: 101 | 102, uplo: 121 | 122, transA: 111 | 112, diag: 131 | 132, n: number, k: number, a: Float64Array, lda: number, x: Float64Array, incx: number): void;
/**
 * Solve a triangular band system op(A)z = x. Overwrites x with z.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param uplo - Use the upper (121) or lower (122) triangle.
 * @param transA - Use 111 for A or 112 for Aᵀ.
 * @param diag - Read the diagonal (131) or assume unit diagonal (132).
 * @param n - Order of the square matrix.
 * @param k - Number of off-diagonals in the stored triangle.
 * @param a - Band storage with one compact block per storage row or column.
 * @param lda - Row or column stride of A in elements.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/d4/dcd/group__tbsv_ga6df72d74446f35a227ee40d41e9f8240.html)
 */
export declare function tbsv(layout: 101 | 102, uplo: 121 | 122, transA: 111 | 112, diag: 131 | 132, n: number, k: number, a: Float32Array, lda: number, x: Float32Array, incx: number): void;
/**
 * Solve a triangular band system op(A)z = x. Overwrites x with z.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param uplo - Use the upper (121) or lower (122) triangle.
 * @param transA - Use 111 for A or 112 for Aᵀ.
 * @param diag - Read the diagonal (131) or assume unit diagonal (132).
 * @param n - Order of the square matrix.
 * @param k - Number of off-diagonals in the stored triangle.
 * @param a - Band storage with one compact block per storage row or column.
 * @param lda - Row or column stride of A in elements.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/d4/dcd/group__tbsv_gaf2fd78c89c68cdbc9f697ea37c075ece.html)
 */
export declare function tbsv(layout: 101 | 102, uplo: 121 | 122, transA: 111 | 112, diag: 131 | 132, n: number, k: number, a: Float64Array, lda: number, x: Float64Array, incx: number): void;
/**
 * Multiply x by a packed triangular matrix in place. x ← op(A)x.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param uplo - Use the upper (121) or lower (122) triangle.
 * @param transA - Use 111 for A or 112 for Aᵀ.
 * @param diag - Read the diagonal (131) or assume unit diagonal (132).
 * @param n - Order of the square matrix.
 * @param ap - Selected triangle packed in the selected storage order in n(n + 1)/2 elements.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/db/d62/group__tpmv_ga6258755ec99e51d23b78bd721af38e8f.html)
 */
export declare function tpmv(layout: 101 | 102, uplo: 121 | 122, transA: 111 | 112, diag: 131 | 132, n: number, ap: Float32Array, x: Float32Array, incx: number): void;
/**
 * Multiply x by a packed triangular matrix in place. x ← op(A)x.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param uplo - Use the upper (121) or lower (122) triangle.
 * @param transA - Use 111 for A or 112 for Aᵀ.
 * @param diag - Read the diagonal (131) or assume unit diagonal (132).
 * @param n - Order of the square matrix.
 * @param ap - Selected triangle packed in the selected storage order in n(n + 1)/2 elements.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/db/d62/group__tpmv_gaf61fb853f06adfe9c44a0b71a5d505f7.html)
 */
export declare function tpmv(layout: 101 | 102, uplo: 121 | 122, transA: 111 | 112, diag: 131 | 132, n: number, ap: Float64Array, x: Float64Array, incx: number): void;
/**
 * Solve a packed triangular system op(A)z = x. Overwrites x with z.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param uplo - Use the upper (121) or lower (122) triangle.
 * @param transA - Use 111 for A or 112 for Aᵀ.
 * @param diag - Read the diagonal (131) or assume unit diagonal (132).
 * @param n - Order of the square matrix.
 * @param ap - Selected triangle packed in the selected storage order in n(n + 1)/2 elements.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/d7/d3b/group__tpsv_gadb3b41066652c8fab89290d2a375e053.html)
 */
export declare function tpsv(layout: 101 | 102, uplo: 121 | 122, transA: 111 | 112, diag: 131 | 132, n: number, ap: Float32Array, x: Float32Array, incx: number): void;
/**
 * Solve a packed triangular system op(A)z = x. Overwrites x with z.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param uplo - Use the upper (121) or lower (122) triangle.
 * @param transA - Use 111 for A or 112 for Aᵀ.
 * @param diag - Read the diagonal (131) or assume unit diagonal (132).
 * @param n - Order of the square matrix.
 * @param ap - Selected triangle packed in the selected storage order in n(n + 1)/2 elements.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/d7/d3b/group__tpsv_gaa7aa06a5635bdd236463a56a889d3aa4.html)
 */
export declare function tpsv(layout: 101 | 102, uplo: 121 | 122, transA: 111 | 112, diag: 131 | 132, n: number, ap: Float64Array, x: Float64Array, incx: number): void;
/**
 * Multiply two dense matrices and update C. C ← α op(A) op(B) + βC.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param transA - Use 111 for A or 112 for Aᵀ.
 * @param transB - Use 111 for B or 112 for Bᵀ.
 * @param m - Rows of op(A) and C.
 * @param n - Columns of op(B) and C.
 * @param k - Columns of op(A) and rows of op(B).
 * @param alpha - Multiplier α for the new term.
 * @param a - Left operand. op(A) has shape m × k.
 * @param lda - Stride of A. Minimum k (row) or m (column) for NoTrans. Swap for Trans.
 * @param b - Right operand. op(B) has shape k × n.
 * @param ldb - Stride of B. Minimum n (row) or k (column) for NoTrans. Swap for Trans.
 * @param beta - Multiplier β for the previous output. Use zero to replace it.
 * @param c - Destination matrix with m rows and n columns.
 * @param ldc - Stride of C. Minimum n (row) or m (column).
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/dd/d09/group__gemm_ga8cad871c590600454d22564eff4fed6b.html)
 */
export declare function gemm(layout: 101 | 102, transA: 111 | 112, transB: 111 | 112, m: number, n: number, k: number, alpha: number, a: Float32Array, lda: number, b: Float32Array, ldb: number, beta: number, c: Float32Array, ldc: number): void;
/**
 * Multiply two dense matrices and update C. C ← α op(A) op(B) + βC.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param transA - Use 111 for A or 112 for Aᵀ.
 * @param transB - Use 111 for B or 112 for Bᵀ.
 * @param m - Rows of op(A) and C.
 * @param n - Columns of op(B) and C.
 * @param k - Columns of op(A) and rows of op(B).
 * @param alpha - Multiplier α for the new term.
 * @param a - Left operand. op(A) has shape m × k.
 * @param lda - Stride of A. Minimum k (row) or m (column) for NoTrans. Swap for Trans.
 * @param b - Right operand. op(B) has shape k × n.
 * @param ldb - Stride of B. Minimum n (row) or k (column) for NoTrans. Swap for Trans.
 * @param beta - Multiplier β for the previous output. Use zero to replace it.
 * @param c - Destination matrix with m rows and n columns.
 * @param ldc - Stride of C. Minimum n (row) or m (column).
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/dd/d09/group__gemm_ga1e899f8453bcbfde78e91a86a2dab984.html)
 */
export declare function gemm(layout: 101 | 102, transA: 111 | 112, transB: 111 | 112, m: number, n: number, k: number, alpha: number, a: Float64Array, lda: number, b: Float64Array, ldb: number, beta: number, c: Float64Array, ldc: number): void;
/**
 * Multiply by a symmetric matrix. C ← αAB + βC or αBA + βC.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param side - Place A on the left (141) or right (142).
 * @param uplo - Use the upper (121) or lower (122) triangle.
 * @param m - Number of rows of B.
 * @param n - Number of columns of B.
 * @param alpha - Multiplier α for the new term.
 * @param a - Square matrix of order m for left multiplication or n for right multiplication.
 * @param lda - Row or column stride of A in elements.
 * @param b - Matrix B.
 * @param ldb - Row or column stride of B in elements.
 * @param beta - Multiplier β for the previous output. Use zero to replace it.
 * @param c - Matrix C, updated in place.
 * @param ldc - Row or column stride of C in elements.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/d0/d16/group__hemm_ga16b557cd1950240105d7f60d4af2f7ad.html)
 */
export declare function symm(layout: 101 | 102, side: 141 | 142, uplo: 121 | 122, m: number, n: number, alpha: number, a: Float32Array, lda: number, b: Float32Array, ldb: number, beta: number, c: Float32Array, ldc: number): void;
/**
 * Multiply by a symmetric matrix. C ← αAB + βC or αBA + βC.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param side - Place A on the left (141) or right (142).
 * @param uplo - Use the upper (121) or lower (122) triangle.
 * @param m - Number of rows of B.
 * @param n - Number of columns of B.
 * @param alpha - Multiplier α for the new term.
 * @param a - Square matrix of order m for left multiplication or n for right multiplication.
 * @param lda - Row or column stride of A in elements.
 * @param b - Matrix B.
 * @param ldb - Row or column stride of B in elements.
 * @param beta - Multiplier β for the previous output. Use zero to replace it.
 * @param c - Matrix C, updated in place.
 * @param ldc - Row or column stride of C in elements.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/d0/d16/group__hemm_ga83617b92d007d90eda87d135bf08175b.html)
 */
export declare function symm(layout: 101 | 102, side: 141 | 142, uplo: 121 | 122, m: number, n: number, alpha: number, a: Float64Array, lda: number, b: Float64Array, ldb: number, beta: number, c: Float64Array, ldc: number): void;
/**
 * Multiply B in place by a triangular matrix. B ← α op(A)B or αB op(A).
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param side - Place A on the left (141) or right (142).
 * @param uplo - Use the upper (121) or lower (122) triangle.
 * @param transA - Use 111 for A or 112 for Aᵀ.
 * @param diag - Read the diagonal (131) or assume unit diagonal (132).
 * @param m - Number of rows of B.
 * @param n - Number of columns of B.
 * @param alpha - Multiplier α for the new term.
 * @param a - Square matrix of order m for left multiplication or n for right multiplication.
 * @param lda - Row or column stride of A in elements.
 * @param b - Matrix B.
 * @param ldb - Row or column stride of B in elements.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/dd/dab/group__trmm_gae6343b11d5dff934bf1e461ba6b9e5dc.html)
 */
export declare function trmm(layout: 101 | 102, side: 141 | 142, uplo: 121 | 122, transA: 111 | 112, diag: 131 | 132, m: number, n: number, alpha: number, a: Float32Array, lda: number, b: Float32Array, ldb: number): void;
/**
 * Multiply B in place by a triangular matrix. B ← α op(A)B or αB op(A).
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param side - Place A on the left (141) or right (142).
 * @param uplo - Use the upper (121) or lower (122) triangle.
 * @param transA - Use 111 for A or 112 for Aᵀ.
 * @param diag - Read the diagonal (131) or assume unit diagonal (132).
 * @param m - Number of rows of B.
 * @param n - Number of columns of B.
 * @param alpha - Multiplier α for the new term.
 * @param a - Square matrix of order m for left multiplication or n for right multiplication.
 * @param lda - Row or column stride of A in elements.
 * @param b - Matrix B.
 * @param ldb - Row or column stride of B in elements.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/dd/dab/group__trmm_ga4d2f76d6726f53c69031a2fe7f999add.html)
 */
export declare function trmm(layout: 101 | 102, side: 141 | 142, uplo: 121 | 122, transA: 111 | 112, diag: 131 | 132, m: number, n: number, alpha: number, a: Float64Array, lda: number, b: Float64Array, ldb: number): void;
/**
 * Solve op(A)X = αB or X op(A) = αB for triangular A. Overwrites B with X.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param side - Place A on the left (141) or right (142).
 * @param uplo - Use the upper (121) or lower (122) triangle.
 * @param transA - Use 111 for A or 112 for Aᵀ.
 * @param diag - Read the diagonal (131) or assume unit diagonal (132).
 * @param m - Number of rows of B.
 * @param n - Number of columns of B.
 * @param alpha - Multiplier α for the new term.
 * @param a - Square matrix of order m for left multiplication or n for right multiplication.
 * @param lda - Row or column stride of A in elements.
 * @param b - Matrix B.
 * @param ldb - Row or column stride of B in elements.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/d9/de5/group__trsm_ga38fe63e89a70c896b98dc829d689902e.html)
 */
export declare function trsm(layout: 101 | 102, side: 141 | 142, uplo: 121 | 122, transA: 111 | 112, diag: 131 | 132, m: number, n: number, alpha: number, a: Float32Array, lda: number, b: Float32Array, ldb: number): void;
/**
 * Solve op(A)X = αB or X op(A) = αB for triangular A. Overwrites B with X.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param side - Place A on the left (141) or right (142).
 * @param uplo - Use the upper (121) or lower (122) triangle.
 * @param transA - Use 111 for A or 112 for Aᵀ.
 * @param diag - Read the diagonal (131) or assume unit diagonal (132).
 * @param m - Number of rows of B.
 * @param n - Number of columns of B.
 * @param alpha - Multiplier α for the new term.
 * @param a - Square matrix of order m for left multiplication or n for right multiplication.
 * @param lda - Row or column stride of A in elements.
 * @param b - Matrix B.
 * @param ldb - Row or column stride of B in elements.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/d9/de5/group__trsm_ga7120d931d7b1a15e12d50d328799df8a.html)
 */
export declare function trsm(layout: 101 | 102, side: 141 | 142, uplo: 121 | 122, transA: 111 | 112, diag: 131 | 132, m: number, n: number, alpha: number, a: Float64Array, lda: number, b: Float64Array, ldb: number): void;
/**
 * Update one triangle of C. C ← α op(A) op(A)ᵀ + βC.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param uplo - Use the upper (121) or lower (122) triangle.
 * @param transA - Use 111 for untransposed operands or 112 to transpose them.
 * @param n - Order of C and rows of op(A).
 * @param k - Columns of op(A).
 * @param alpha - Multiplier α for the new term.
 * @param a - Matrix A.
 * @param lda - Row or column stride of A in elements.
 * @param beta - Multiplier β for the previous output. Use zero to replace it.
 * @param c - Matrix C, updated in place.
 * @param ldc - Row or column stride of C in elements.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/d4/d6e/group__herk_ga0876e3e659a473758ccf65e925d41fd2.html)
 */
export declare function syrk(layout: 101 | 102, uplo: 121 | 122, transA: 111 | 112, n: number, k: number, alpha: number, a: Float32Array, lda: number, beta: number, c: Float32Array, ldc: number): void;
/**
 * Update one triangle of C. C ← α op(A) op(A)ᵀ + βC.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param uplo - Use the upper (121) or lower (122) triangle.
 * @param transA - Use 111 for untransposed operands or 112 to transpose them.
 * @param n - Order of C and rows of op(A).
 * @param k - Columns of op(A).
 * @param alpha - Multiplier α for the new term.
 * @param a - Matrix A.
 * @param lda - Row or column stride of A in elements.
 * @param beta - Multiplier β for the previous output. Use zero to replace it.
 * @param c - Matrix C, updated in place.
 * @param ldc - Row or column stride of C in elements.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/d4/d6e/group__herk_ga09ec411a6b845c47efb0bc8bd3283b03.html)
 */
export declare function syrk(layout: 101 | 102, uplo: 121 | 122, transA: 111 | 112, n: number, k: number, alpha: number, a: Float64Array, lda: number, beta: number, c: Float64Array, ldc: number): void;
/**
 * Update one triangle of C. C ← α(op(A) op(B)ᵀ + op(B) op(A)ᵀ) + βC.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param uplo - Use the upper (121) or lower (122) triangle.
 * @param transA - Use 111 for untransposed operands or 112 to transpose them.
 * @param n - Order of C and rows of op(A).
 * @param k - Columns of op(A).
 * @param alpha - Multiplier α for the new term.
 * @param a - Matrix A.
 * @param lda - Row or column stride of A in elements.
 * @param b - Matrix B.
 * @param ldb - Row or column stride of B in elements.
 * @param beta - Multiplier β for the previous output. Use zero to replace it.
 * @param c - Matrix C, updated in place.
 * @param ldc - Row or column stride of C in elements.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/d8/d94/group__her2k_gab7d1214282a056f8476a581cb0c46e91.html)
 */
export declare function syr2k(layout: 101 | 102, uplo: 121 | 122, transA: 111 | 112, n: number, k: number, alpha: number, a: Float32Array, lda: number, b: Float32Array, ldb: number, beta: number, c: Float32Array, ldc: number): void;
/**
 * Update one triangle of C. C ← α(op(A) op(B)ᵀ + op(B) op(A)ᵀ) + βC.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param uplo - Use the upper (121) or lower (122) triangle.
 * @param transA - Use 111 for untransposed operands or 112 to transpose them.
 * @param n - Order of C and rows of op(A).
 * @param k - Columns of op(A).
 * @param alpha - Multiplier α for the new term.
 * @param a - Matrix A.
 * @param lda - Row or column stride of A in elements.
 * @param b - Matrix B.
 * @param ldb - Row or column stride of B in elements.
 * @param beta - Multiplier β for the previous output. Use zero to replace it.
 * @param c - Matrix C, updated in place.
 * @param ldc - Row or column stride of C in elements.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/d8/d94/group__her2k_gacc2bc34b0f9307e3d61382c50a1b9f5a.html)
 */
export declare function syr2k(layout: 101 | 102, uplo: 121 | 122, transA: 111 | 112, n: number, k: number, alpha: number, a: Float64Array, lda: number, b: Float64Array, ldb: number, beta: number, c: Float64Array, ldc: number): void;
/**
 * Write the complex dot product of x and y without conjugation. Store complex values as interleaved real and imaginary pairs.
 * @param n - Number of vector elements.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @param y - Vector y.
 * @param incy - Positive stride between elements of y.
 * @param output - Destination for the real and imaginary parts, in that order.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/d1/dcc/group__dot_ga2cce681b6aed3728b893a555b3bee55c.html)
 */
export declare function cdotu(n: number, x: Float32Array, incx: number, y: Float32Array, incy: number, output: Float32Array): void;
/**
 * Write the complex dot product of x and y without conjugation. Store complex values as interleaved real and imaginary pairs.
 * @param n - Number of vector elements.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @param y - Vector y.
 * @param incy - Positive stride between elements of y.
 * @param output - Destination for the real and imaginary parts, in that order.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/d1/dcc/group__dot_ga6b0b69474b384d45fc4c7b1f7ec5959f.html)
 */
export declare function cdotu(n: number, x: Float64Array, incx: number, y: Float64Array, incy: number, output: Float64Array): void;
/**
 * Write the complex dot product of conjugated x and y. Store complex values as interleaved real and imaginary pairs.
 * @param n - Number of vector elements.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @param y - Vector y.
 * @param incy - Positive stride between elements of y.
 * @param output - Destination for the real and imaginary parts, in that order.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/d1/dcc/group__dot_ga5c189335a4e6130a2206c190579b1571.html)
 */
export declare function cdotc(n: number, x: Float32Array, incx: number, y: Float32Array, incy: number, output: Float32Array): void;
/**
 * Write the complex dot product of conjugated x and y. Store complex values as interleaved real and imaginary pairs.
 * @param n - Number of vector elements.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @param y - Vector y.
 * @param incy - Positive stride between elements of y.
 * @param output - Destination for the real and imaginary parts, in that order.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/d1/dcc/group__dot_ga2d59b29ec40fb1bedeb3f10205155ee6.html)
 */
export declare function cdotc(n: number, x: Float64Array, incx: number, y: Float64Array, incy: number, output: Float64Array): void;
/**
 * Add a scaled vector to y in place. y ← αx + y. Store complex values as interleaved real and imaginary pairs.
 * @param n - Number of vector elements.
 * @param alpha - Complex multiplier α as a real and imaginary pair.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @param y - Vector y.
 * @param incy - Positive stride between elements of y.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/d5/d4b/group__axpy_ga0b7bac1f4d42514074a48f14f5f9caa0.html)
 */
export declare function caxpy(n: number, alpha: Float32Array, x: Float32Array, incx: number, y: Float32Array, incy: number): void;
/**
 * Add a scaled vector to y in place. y ← αx + y. Store complex values as interleaved real and imaginary pairs.
 * @param n - Number of vector elements.
 * @param alpha - Complex multiplier α as a real and imaginary pair.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @param y - Vector y.
 * @param incy - Positive stride between elements of y.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/d5/d4b/group__axpy_gaf603daa00d5c723d0e409d9b2d011bf4.html)
 */
export declare function caxpy(n: number, alpha: Float64Array, x: Float64Array, incx: number, y: Float64Array, incy: number): void;
/**
 * Scale x in place by α. Store complex values as interleaved real and imaginary pairs.
 * @param n - Number of vector elements.
 * @param alpha - Complex multiplier α as a real and imaginary pair.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/d2/de8/group__scal_gacce468103c83fa18bae078d5f49fefe2.html)
 */
export declare function cscal(n: number, alpha: Float32Array, x: Float32Array, incx: number): void;
/**
 * Scale x in place by α. Store complex values as interleaved real and imaginary pairs.
 * @param n - Number of vector elements.
 * @param alpha - Complex multiplier α as a real and imaginary pair.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/d2/de8/group__scal_gafac698034497c3148620e35c316d9ffb.html)
 */
export declare function cscal(n: number, alpha: Float64Array, x: Float64Array, incx: number): void;
/**
 * Copy the selected elements of x into y. Store complex values as interleaved real and imaginary pairs.
 * @param n - Number of vector elements.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @param y - Vector y.
 * @param incy - Positive stride between elements of y.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/d5/d2b/group__copy_gab395a30db1137d3deabe520b8e73097d.html)
 */
export declare function ccopy(n: number, x: Float32Array, incx: number, y: Float32Array, incy: number): void;
/**
 * Copy the selected elements of x into y. Store complex values as interleaved real and imaginary pairs.
 * @param n - Number of vector elements.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @param y - Vector y.
 * @param incy - Positive stride between elements of y.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/d5/d2b/group__copy_gaca1a115319081adeb0a9b80ec37ce626.html)
 */
export declare function ccopy(n: number, x: Float64Array, incx: number, y: Float64Array, incy: number): void;
/**
 * Exchange the selected elements of x and y in place. Store complex values as interleaved real and imaginary pairs.
 * @param n - Number of vector elements.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @param y - Vector y.
 * @param incy - Positive stride between elements of y.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/d7/d51/group__swap_ga1e8d1bbcbd0307e7a3839d0bd10e4118.html)
 */
export declare function cswap(n: number, x: Float32Array, incx: number, y: Float32Array, incy: number): void;
/**
 * Exchange the selected elements of x and y in place. Store complex values as interleaved real and imaginary pairs.
 * @param n - Number of vector elements.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @param y - Vector y.
 * @param incy - Positive stride between elements of y.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/d7/d51/group__swap_ga8e324819e4cd92b6fde3ae40c83a5cb3.html)
 */
export declare function cswap(n: number, x: Float64Array, incx: number, y: Float64Array, incy: number): void;
/**
 * Multiply two dense matrices and update C. C ← α op(A) op(B) + βC. Store complex values as interleaved real and imaginary pairs.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param transA - 111 for no transpose, 113 for conjugate transpose. 112 for transpose.
 * @param transB - 111 for no transpose, 113 for conjugate transpose. 112 for transpose.
 * @param m - Rows of op(A) and C.
 * @param n - Columns of op(B) and C.
 * @param k - Columns of op(A) and rows of op(B).
 * @param alpha - Complex multiplier α as a real and imaginary pair.
 * @param a - Left operand. op(A) has shape m × k.
 * @param lda - Stride of A. Minimum k (row) or m (column) for NoTrans. Swap for Trans. Count complex pairs as one element.
 * @param b - Right operand. op(B) has shape k × n.
 * @param ldb - Stride of B. Minimum n (row) or k (column) for NoTrans. Swap for Trans. Count complex pairs as one element.
 * @param beta - Complex multiplier β for the previous output, as a real and imaginary pair.
 * @param c - Destination matrix with m rows and n columns.
 * @param ldc - Stride of C. Minimum n (row) or m (column). Count complex pairs as one element.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/dd/d09/group__gemm_gaf19371a55b05930b3e88fe52833cb4b3.html)
 */
export declare function cgemm(layout: 101 | 102, transA: 111 | 112 | 113, transB: 111 | 112 | 113, m: number, n: number, k: number, alpha: Float32Array, a: Float32Array, lda: number, b: Float32Array, ldb: number, beta: Float32Array, c: Float32Array, ldc: number): void;
/**
 * Multiply two dense matrices and update C. C ← α op(A) op(B) + βC. Store complex values as interleaved real and imaginary pairs.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param transA - 111 for no transpose, 113 for conjugate transpose. 112 for transpose.
 * @param transB - 111 for no transpose, 113 for conjugate transpose. 112 for transpose.
 * @param m - Rows of op(A) and C.
 * @param n - Columns of op(B) and C.
 * @param k - Columns of op(A) and rows of op(B).
 * @param alpha - Complex multiplier α as a real and imaginary pair.
 * @param a - Left operand. op(A) has shape m × k.
 * @param lda - Stride of A. Minimum k (row) or m (column) for NoTrans. Swap for Trans. Count complex pairs as one element.
 * @param b - Right operand. op(B) has shape k × n.
 * @param ldb - Stride of B. Minimum n (row) or k (column) for NoTrans. Swap for Trans. Count complex pairs as one element.
 * @param beta - Complex multiplier β for the previous output, as a real and imaginary pair.
 * @param c - Destination matrix with m rows and n columns.
 * @param ldc - Stride of C. Minimum n (row) or m (column). Count complex pairs as one element.
 * @see [Netlib reference](https://netlib.org/lapack/explore-html/dd/d09/group__gemm_ga6c04c90bf399ae5d66a5f7a237bb43e4.html)
 */
export declare function cgemm(layout: 101 | 102, transA: 111 | 112 | 113, transB: 111 | 112 | 113, m: number, n: number, k: number, alpha: Float64Array, a: Float64Array, lda: number, b: Float64Array, ldb: number, beta: Float64Array, c: Float64Array, ldc: number): void;
/**
 * Sum the absolute values of the selected elements of x. Store complex values as interleaved real and imaginary pairs.
 * @param n - Number of vector elements.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @returns The sum of magnitudes.
 * @see [Netlib reference](https://github.com/OpenMathLib/OpenBLAS/blob/4309a0b4440b84ffaa347f812c4eb998d85609a7/lapack-netlib/BLAS/SRC/scasum.f)
 */
export declare function casum(n: number, x: Float32Array, incx: number): number;
/**
 * Sum the absolute values of the selected elements of x. Store complex values as interleaved real and imaginary pairs.
 * @param n - Number of vector elements.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @returns The sum of magnitudes.
 * @see [Netlib reference](https://github.com/OpenMathLib/OpenBLAS/blob/4309a0b4440b84ffaa347f812c4eb998d85609a7/lapack-netlib/BLAS/SRC/dzasum.f)
 */
export declare function casum(n: number, x: Float64Array, incx: number): number;
/**
 * Compute the Euclidean length of x. Store complex values as interleaved real and imaginary pairs.
 * @param n - Number of vector elements.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @returns The Euclidean norm.
 * @see [Netlib reference](https://github.com/OpenMathLib/OpenBLAS/blob/4309a0b4440b84ffaa347f812c4eb998d85609a7/lapack-netlib/BLAS/SRC/scnrm2.f)
 */
export declare function cnrm2(n: number, x: Float32Array, incx: number): number;
/**
 * Compute the Euclidean length of x. Store complex values as interleaved real and imaginary pairs.
 * @param n - Number of vector elements.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @returns The Euclidean norm.
 * @see [Netlib reference](https://github.com/OpenMathLib/OpenBLAS/blob/4309a0b4440b84ffaa347f812c4eb998d85609a7/lapack-netlib/BLAS/SRC/dznrm2.f)
 */
export declare function cnrm2(n: number, x: Float64Array, incx: number): number;
/**
 * Find the first element of x with the largest absolute value. Store complex values as interleaved real and imaginary pairs.
 * @param n - Number of vector elements.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @returns Zero-based logical index, before multiplying by incx.
 * @see [Netlib reference](https://github.com/OpenMathLib/OpenBLAS/blob/4309a0b4440b84ffaa347f812c4eb998d85609a7/lapack-netlib/BLAS/SRC/icamax.f)
 */
export declare function icamax(n: number, x: Float32Array, incx: number): number;
/**
 * Find the first element of x with the largest absolute value. Store complex values as interleaved real and imaginary pairs.
 * @param n - Number of vector elements.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @returns Zero-based logical index, before multiplying by incx.
 * @see [Netlib reference](https://github.com/OpenMathLib/OpenBLAS/blob/4309a0b4440b84ffaa347f812c4eb998d85609a7/lapack-netlib/BLAS/SRC/izamax.f)
 */
export declare function icamax(n: number, x: Float64Array, incx: number): number;
/**
 * Scale x in place by α. Store complex values as interleaved real and imaginary pairs.
 * @param n - Number of vector elements.
 * @param alpha - Real scalar multiplier.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @see [Netlib reference](https://github.com/OpenMathLib/OpenBLAS/blob/4309a0b4440b84ffaa347f812c4eb998d85609a7/lapack-netlib/BLAS/SRC/csscal.f)
 */
export declare function crscal(n: number, alpha: number, x: Float32Array, incx: number): void;
/**
 * Scale x in place by α. Store complex values as interleaved real and imaginary pairs.
 * @param n - Number of vector elements.
 * @param alpha - Real scalar multiplier.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @see [Netlib reference](https://github.com/OpenMathLib/OpenBLAS/blob/4309a0b4440b84ffaa347f812c4eb998d85609a7/lapack-netlib/BLAS/SRC/zdscal.f)
 */
export declare function crscal(n: number, alpha: number, x: Float64Array, incx: number): void;
/**
 * Multiply a dense matrix by a vector. y ← α op(A)x + βy. Store complex values as interleaved real and imaginary pairs.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param transA - 111 for no transpose, 113 for conjugate transpose. 112 for transpose.
 * @param m - Number of rows of A.
 * @param n - Number of columns of A.
 * @param alpha - Complex multiplier α as a real and imaginary pair.
 * @param a - Matrix A.
 * @param lda - Row or column stride of A in complex elements.
 * @param x - Input of length n, or m when transposed.
 * @param incx - Positive stride between elements of x.
 * @param beta - Complex multiplier β for the previous output, as a real and imaginary pair.
 * @param y - Output of length m, or n when transposed.
 * @param incy - Positive stride between elements of y.
 * @see [Netlib reference](https://github.com/OpenMathLib/OpenBLAS/blob/4309a0b4440b84ffaa347f812c4eb998d85609a7/lapack-netlib/BLAS/SRC/cgemv.f)
 */
export declare function cgemv(layout: 101 | 102, transA: 111 | 112 | 113, m: number, n: number, alpha: Float32Array, a: Float32Array, lda: number, x: Float32Array, incx: number, beta: Float32Array, y: Float32Array, incy: number): void;
/**
 * Multiply a dense matrix by a vector. y ← α op(A)x + βy. Store complex values as interleaved real and imaginary pairs.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param transA - 111 for no transpose, 113 for conjugate transpose. 112 for transpose.
 * @param m - Number of rows of A.
 * @param n - Number of columns of A.
 * @param alpha - Complex multiplier α as a real and imaginary pair.
 * @param a - Matrix A.
 * @param lda - Row or column stride of A in complex elements.
 * @param x - Input of length n, or m when transposed.
 * @param incx - Positive stride between elements of x.
 * @param beta - Complex multiplier β for the previous output, as a real and imaginary pair.
 * @param y - Output of length m, or n when transposed.
 * @param incy - Positive stride between elements of y.
 * @see [Netlib reference](https://github.com/OpenMathLib/OpenBLAS/blob/4309a0b4440b84ffaa347f812c4eb998d85609a7/lapack-netlib/BLAS/SRC/zgemv.f)
 */
export declare function cgemv(layout: 101 | 102, transA: 111 | 112 | 113, m: number, n: number, alpha: Float64Array, a: Float64Array, lda: number, x: Float64Array, incx: number, beta: Float64Array, y: Float64Array, incy: number): void;
/**
 * Multiply a band matrix by a vector. y ← α op(A)x + βy. Store complex values as interleaved real and imaginary pairs.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param transA - 111 for no transpose, 113 for conjugate transpose. 112 for transpose.
 * @param m - Number of rows of A.
 * @param n - Number of columns of A.
 * @param kl - Number of subdiagonals.
 * @param ku - Number of superdiagonals.
 * @param alpha - Complex multiplier α as a real and imaginary pair.
 * @param a - Band storage with one compact block per storage row or column.
 * @param lda - Row or column stride of A in complex elements.
 * @param x - Input of length n, or m when transposed.
 * @param incx - Positive stride between elements of x.
 * @param beta - Complex multiplier β for the previous output, as a real and imaginary pair.
 * @param y - Output of length m, or n when transposed.
 * @param incy - Positive stride between elements of y.
 * @see [Netlib reference](https://github.com/OpenMathLib/OpenBLAS/blob/4309a0b4440b84ffaa347f812c4eb998d85609a7/lapack-netlib/BLAS/SRC/cgbmv.f)
 */
export declare function cgbmv(layout: 101 | 102, transA: 111 | 112 | 113, m: number, n: number, kl: number, ku: number, alpha: Float32Array, a: Float32Array, lda: number, x: Float32Array, incx: number, beta: Float32Array, y: Float32Array, incy: number): void;
/**
 * Multiply a band matrix by a vector. y ← α op(A)x + βy. Store complex values as interleaved real and imaginary pairs.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param transA - 111 for no transpose, 113 for conjugate transpose. 112 for transpose.
 * @param m - Number of rows of A.
 * @param n - Number of columns of A.
 * @param kl - Number of subdiagonals.
 * @param ku - Number of superdiagonals.
 * @param alpha - Complex multiplier α as a real and imaginary pair.
 * @param a - Band storage with one compact block per storage row or column.
 * @param lda - Row or column stride of A in complex elements.
 * @param x - Input of length n, or m when transposed.
 * @param incx - Positive stride between elements of x.
 * @param beta - Complex multiplier β for the previous output, as a real and imaginary pair.
 * @param y - Output of length m, or n when transposed.
 * @param incy - Positive stride between elements of y.
 * @see [Netlib reference](https://github.com/OpenMathLib/OpenBLAS/blob/4309a0b4440b84ffaa347f812c4eb998d85609a7/lapack-netlib/BLAS/SRC/zgbmv.f)
 */
export declare function cgbmv(layout: 101 | 102, transA: 111 | 112 | 113, m: number, n: number, kl: number, ku: number, alpha: Float64Array, a: Float64Array, lda: number, x: Float64Array, incx: number, beta: Float64Array, y: Float64Array, incy: number): void;
/**
 * Update A with an unconjugated outer product. A ← A + αxyᵀ. Store complex values as interleaved real and imaginary pairs.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param m - Number of rows of A.
 * @param n - Number of columns of A.
 * @param alpha - Complex multiplier α as a real and imaginary pair.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @param y - Vector y.
 * @param incy - Positive stride between elements of y.
 * @param a - Matrix A.
 * @param lda - Row or column stride of A in complex elements.
 * @see [Netlib reference](https://github.com/OpenMathLib/OpenBLAS/blob/4309a0b4440b84ffaa347f812c4eb998d85609a7/lapack-netlib/BLAS/SRC/cgeru.f)
 */
export declare function cgeru(layout: 101 | 102, m: number, n: number, alpha: Float32Array, x: Float32Array, incx: number, y: Float32Array, incy: number, a: Float32Array, lda: number): void;
/**
 * Update A with an unconjugated outer product. A ← A + αxyᵀ. Store complex values as interleaved real and imaginary pairs.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param m - Number of rows of A.
 * @param n - Number of columns of A.
 * @param alpha - Complex multiplier α as a real and imaginary pair.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @param y - Vector y.
 * @param incy - Positive stride between elements of y.
 * @param a - Matrix A.
 * @param lda - Row or column stride of A in complex elements.
 * @see [Netlib reference](https://github.com/OpenMathLib/OpenBLAS/blob/4309a0b4440b84ffaa347f812c4eb998d85609a7/lapack-netlib/BLAS/SRC/zgeru.f)
 */
export declare function cgeru(layout: 101 | 102, m: number, n: number, alpha: Float64Array, x: Float64Array, incx: number, y: Float64Array, incy: number, a: Float64Array, lda: number): void;
/**
 * Update A with a conjugated outer product. A ← A + αxyᴴ. Store complex values as interleaved real and imaginary pairs.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param m - Number of rows of A.
 * @param n - Number of columns of A.
 * @param alpha - Complex multiplier α as a real and imaginary pair.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @param y - Vector y.
 * @param incy - Positive stride between elements of y.
 * @param a - Matrix A.
 * @param lda - Row or column stride of A in complex elements.
 * @see [Netlib reference](https://github.com/OpenMathLib/OpenBLAS/blob/4309a0b4440b84ffaa347f812c4eb998d85609a7/lapack-netlib/BLAS/SRC/cgerc.f)
 */
export declare function cgerc(layout: 101 | 102, m: number, n: number, alpha: Float32Array, x: Float32Array, incx: number, y: Float32Array, incy: number, a: Float32Array, lda: number): void;
/**
 * Update A with a conjugated outer product. A ← A + αxyᴴ. Store complex values as interleaved real and imaginary pairs.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param m - Number of rows of A.
 * @param n - Number of columns of A.
 * @param alpha - Complex multiplier α as a real and imaginary pair.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @param y - Vector y.
 * @param incy - Positive stride between elements of y.
 * @param a - Matrix A.
 * @param lda - Row or column stride of A in complex elements.
 * @see [Netlib reference](https://github.com/OpenMathLib/OpenBLAS/blob/4309a0b4440b84ffaa347f812c4eb998d85609a7/lapack-netlib/BLAS/SRC/zgerc.f)
 */
export declare function cgerc(layout: 101 | 102, m: number, n: number, alpha: Float64Array, x: Float64Array, incx: number, y: Float64Array, incy: number, a: Float64Array, lda: number): void;
/**
 * Multiply a Hermitian matrix by a vector. y ← αAx + βy. Store complex values as interleaved real and imaginary pairs.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param uplo - Use the upper (121) or lower (122) triangle.
 * @param n - Order of the square matrix.
 * @param alpha - Complex multiplier α as a real and imaginary pair.
 * @param a - Matrix A.
 * @param lda - Row or column stride of A in complex elements.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @param beta - Complex multiplier β for the previous output, as a real and imaginary pair.
 * @param y - Vector y.
 * @param incy - Positive stride between elements of y.
 * @see [Netlib reference](https://github.com/OpenMathLib/OpenBLAS/blob/4309a0b4440b84ffaa347f812c4eb998d85609a7/lapack-netlib/BLAS/SRC/chemv.f)
 */
export declare function chemv(layout: 101 | 102, uplo: 121 | 122, n: number, alpha: Float32Array, a: Float32Array, lda: number, x: Float32Array, incx: number, beta: Float32Array, y: Float32Array, incy: number): void;
/**
 * Multiply a Hermitian matrix by a vector. y ← αAx + βy. Store complex values as interleaved real and imaginary pairs.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param uplo - Use the upper (121) or lower (122) triangle.
 * @param n - Order of the square matrix.
 * @param alpha - Complex multiplier α as a real and imaginary pair.
 * @param a - Matrix A.
 * @param lda - Row or column stride of A in complex elements.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @param beta - Complex multiplier β for the previous output, as a real and imaginary pair.
 * @param y - Vector y.
 * @param incy - Positive stride between elements of y.
 * @see [Netlib reference](https://github.com/OpenMathLib/OpenBLAS/blob/4309a0b4440b84ffaa347f812c4eb998d85609a7/lapack-netlib/BLAS/SRC/zhemv.f)
 */
export declare function chemv(layout: 101 | 102, uplo: 121 | 122, n: number, alpha: Float64Array, a: Float64Array, lda: number, x: Float64Array, incx: number, beta: Float64Array, y: Float64Array, incy: number): void;
/**
 * Multiply a Hermitian band matrix by a vector. y ← αAx + βy. Store complex values as interleaved real and imaginary pairs.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param uplo - Use the upper (121) or lower (122) triangle.
 * @param n - Order of the square matrix.
 * @param k - Number of off-diagonals in the stored triangle.
 * @param alpha - Complex multiplier α as a real and imaginary pair.
 * @param a - Matrix A.
 * @param lda - Row or column stride of A in complex elements.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @param beta - Complex multiplier β for the previous output, as a real and imaginary pair.
 * @param y - Vector y.
 * @param incy - Positive stride between elements of y.
 * @see [Netlib reference](https://github.com/OpenMathLib/OpenBLAS/blob/4309a0b4440b84ffaa347f812c4eb998d85609a7/lapack-netlib/BLAS/SRC/chbmv.f)
 */
export declare function chbmv(layout: 101 | 102, uplo: 121 | 122, n: number, k: number, alpha: Float32Array, a: Float32Array, lda: number, x: Float32Array, incx: number, beta: Float32Array, y: Float32Array, incy: number): void;
/**
 * Multiply a Hermitian band matrix by a vector. y ← αAx + βy. Store complex values as interleaved real and imaginary pairs.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param uplo - Use the upper (121) or lower (122) triangle.
 * @param n - Order of the square matrix.
 * @param k - Number of off-diagonals in the stored triangle.
 * @param alpha - Complex multiplier α as a real and imaginary pair.
 * @param a - Matrix A.
 * @param lda - Row or column stride of A in complex elements.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @param beta - Complex multiplier β for the previous output, as a real and imaginary pair.
 * @param y - Vector y.
 * @param incy - Positive stride between elements of y.
 * @see [Netlib reference](https://github.com/OpenMathLib/OpenBLAS/blob/4309a0b4440b84ffaa347f812c4eb998d85609a7/lapack-netlib/BLAS/SRC/zhbmv.f)
 */
export declare function chbmv(layout: 101 | 102, uplo: 121 | 122, n: number, k: number, alpha: Float64Array, a: Float64Array, lda: number, x: Float64Array, incx: number, beta: Float64Array, y: Float64Array, incy: number): void;
/**
 * Multiply a packed Hermitian matrix by a vector. y ← αAx + βy. Store complex values as interleaved real and imaginary pairs.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param uplo - Use the upper (121) or lower (122) triangle.
 * @param n - Order of the square matrix.
 * @param alpha - Complex multiplier α as a real and imaginary pair.
 * @param ap - Selected triangle packed in the selected storage order in n(n + 1)/2 elements.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @param beta - Complex multiplier β for the previous output, as a real and imaginary pair.
 * @param y - Vector y.
 * @param incy - Positive stride between elements of y.
 * @see [Netlib reference](https://github.com/OpenMathLib/OpenBLAS/blob/4309a0b4440b84ffaa347f812c4eb998d85609a7/lapack-netlib/BLAS/SRC/chpmv.f)
 */
export declare function chpmv(layout: 101 | 102, uplo: 121 | 122, n: number, alpha: Float32Array, ap: Float32Array, x: Float32Array, incx: number, beta: Float32Array, y: Float32Array, incy: number): void;
/**
 * Multiply a packed Hermitian matrix by a vector. y ← αAx + βy. Store complex values as interleaved real and imaginary pairs.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param uplo - Use the upper (121) or lower (122) triangle.
 * @param n - Order of the square matrix.
 * @param alpha - Complex multiplier α as a real and imaginary pair.
 * @param ap - Selected triangle packed in the selected storage order in n(n + 1)/2 elements.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @param beta - Complex multiplier β for the previous output, as a real and imaginary pair.
 * @param y - Vector y.
 * @param incy - Positive stride between elements of y.
 * @see [Netlib reference](https://github.com/OpenMathLib/OpenBLAS/blob/4309a0b4440b84ffaa347f812c4eb998d85609a7/lapack-netlib/BLAS/SRC/zhpmv.f)
 */
export declare function chpmv(layout: 101 | 102, uplo: 121 | 122, n: number, alpha: Float64Array, ap: Float64Array, x: Float64Array, incx: number, beta: Float64Array, y: Float64Array, incy: number): void;
/**
 * Update a Hermitian matrix. A ← A + αxxᴴ. Store complex values as interleaved real and imaginary pairs.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param uplo - Use the upper (121) or lower (122) triangle.
 * @param n - Order of the square matrix.
 * @param alpha - Real scalar multiplier.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @param a - Matrix A.
 * @param lda - Row or column stride of A in complex elements.
 * @see [Netlib reference](https://github.com/OpenMathLib/OpenBLAS/blob/4309a0b4440b84ffaa347f812c4eb998d85609a7/lapack-netlib/BLAS/SRC/cher.f)
 */
export declare function cher(layout: 101 | 102, uplo: 121 | 122, n: number, alpha: number, x: Float32Array, incx: number, a: Float32Array, lda: number): void;
/**
 * Update a Hermitian matrix. A ← A + αxxᴴ. Store complex values as interleaved real and imaginary pairs.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param uplo - Use the upper (121) or lower (122) triangle.
 * @param n - Order of the square matrix.
 * @param alpha - Real scalar multiplier.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @param a - Matrix A.
 * @param lda - Row or column stride of A in complex elements.
 * @see [Netlib reference](https://github.com/OpenMathLib/OpenBLAS/blob/4309a0b4440b84ffaa347f812c4eb998d85609a7/lapack-netlib/BLAS/SRC/zher.f)
 */
export declare function cher(layout: 101 | 102, uplo: 121 | 122, n: number, alpha: number, x: Float64Array, incx: number, a: Float64Array, lda: number): void;
/**
 * Update a packed Hermitian matrix. A ← A + αxxᴴ. Store complex values as interleaved real and imaginary pairs.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param uplo - Use the upper (121) or lower (122) triangle.
 * @param n - Order of the square matrix.
 * @param alpha - Real scalar multiplier.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @param ap - Selected triangle packed in the selected storage order in n(n + 1)/2 elements.
 * @see [Netlib reference](https://github.com/OpenMathLib/OpenBLAS/blob/4309a0b4440b84ffaa347f812c4eb998d85609a7/lapack-netlib/BLAS/SRC/chpr.f)
 */
export declare function chpr(layout: 101 | 102, uplo: 121 | 122, n: number, alpha: number, x: Float32Array, incx: number, ap: Float32Array): void;
/**
 * Update a packed Hermitian matrix. A ← A + αxxᴴ. Store complex values as interleaved real and imaginary pairs.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param uplo - Use the upper (121) or lower (122) triangle.
 * @param n - Order of the square matrix.
 * @param alpha - Real scalar multiplier.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @param ap - Selected triangle packed in the selected storage order in n(n + 1)/2 elements.
 * @see [Netlib reference](https://github.com/OpenMathLib/OpenBLAS/blob/4309a0b4440b84ffaa347f812c4eb998d85609a7/lapack-netlib/BLAS/SRC/zhpr.f)
 */
export declare function chpr(layout: 101 | 102, uplo: 121 | 122, n: number, alpha: number, x: Float64Array, incx: number, ap: Float64Array): void;
/**
 * Hermitian rank-two update. A ← A + αxyᴴ + conj(α)yxᴴ. Store complex values as interleaved real and imaginary pairs.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param uplo - Use the upper (121) or lower (122) triangle.
 * @param n - Order of the square matrix.
 * @param alpha - Complex multiplier α as a real and imaginary pair.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @param y - Vector y.
 * @param incy - Positive stride between elements of y.
 * @param a - Matrix A.
 * @param lda - Row or column stride of A in complex elements.
 * @see [Netlib reference](https://github.com/OpenMathLib/OpenBLAS/blob/4309a0b4440b84ffaa347f812c4eb998d85609a7/lapack-netlib/BLAS/SRC/cher2.f)
 */
export declare function cher2(layout: 101 | 102, uplo: 121 | 122, n: number, alpha: Float32Array, x: Float32Array, incx: number, y: Float32Array, incy: number, a: Float32Array, lda: number): void;
/**
 * Hermitian rank-two update. A ← A + αxyᴴ + conj(α)yxᴴ. Store complex values as interleaved real and imaginary pairs.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param uplo - Use the upper (121) or lower (122) triangle.
 * @param n - Order of the square matrix.
 * @param alpha - Complex multiplier α as a real and imaginary pair.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @param y - Vector y.
 * @param incy - Positive stride between elements of y.
 * @param a - Matrix A.
 * @param lda - Row or column stride of A in complex elements.
 * @see [Netlib reference](https://github.com/OpenMathLib/OpenBLAS/blob/4309a0b4440b84ffaa347f812c4eb998d85609a7/lapack-netlib/BLAS/SRC/zher2.f)
 */
export declare function cher2(layout: 101 | 102, uplo: 121 | 122, n: number, alpha: Float64Array, x: Float64Array, incx: number, y: Float64Array, incy: number, a: Float64Array, lda: number): void;
/**
 * Apply a Hermitian rank-two update in packed storage. Store complex values as interleaved real and imaginary pairs.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param uplo - Use the upper (121) or lower (122) triangle.
 * @param n - Order of the square matrix.
 * @param alpha - Complex multiplier α as a real and imaginary pair.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @param y - Vector y.
 * @param incy - Positive stride between elements of y.
 * @param ap - Selected triangle packed in the selected storage order in n(n + 1)/2 elements.
 * @see [Netlib reference](https://github.com/OpenMathLib/OpenBLAS/blob/4309a0b4440b84ffaa347f812c4eb998d85609a7/lapack-netlib/BLAS/SRC/chpr2.f)
 */
export declare function chpr2(layout: 101 | 102, uplo: 121 | 122, n: number, alpha: Float32Array, x: Float32Array, incx: number, y: Float32Array, incy: number, ap: Float32Array): void;
/**
 * Apply a Hermitian rank-two update in packed storage. Store complex values as interleaved real and imaginary pairs.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param uplo - Use the upper (121) or lower (122) triangle.
 * @param n - Order of the square matrix.
 * @param alpha - Complex multiplier α as a real and imaginary pair.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @param y - Vector y.
 * @param incy - Positive stride between elements of y.
 * @param ap - Selected triangle packed in the selected storage order in n(n + 1)/2 elements.
 * @see [Netlib reference](https://github.com/OpenMathLib/OpenBLAS/blob/4309a0b4440b84ffaa347f812c4eb998d85609a7/lapack-netlib/BLAS/SRC/zhpr2.f)
 */
export declare function chpr2(layout: 101 | 102, uplo: 121 | 122, n: number, alpha: Float64Array, x: Float64Array, incx: number, y: Float64Array, incy: number, ap: Float64Array): void;
/**
 * Multiply x by a triangular matrix in place. x ← op(A)x. Store complex values as interleaved real and imaginary pairs.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param uplo - Use the upper (121) or lower (122) triangle.
 * @param transA - 111 for no transpose, 113 for conjugate transpose. 112 for transpose.
 * @param diag - Read the diagonal (131) or assume unit diagonal (132).
 * @param n - Order of the square matrix.
 * @param a - Matrix A.
 * @param lda - Row or column stride of A in complex elements.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @see [Netlib reference](https://github.com/OpenMathLib/OpenBLAS/blob/4309a0b4440b84ffaa347f812c4eb998d85609a7/lapack-netlib/BLAS/SRC/ctrmv.f)
 */
export declare function ctrmv(layout: 101 | 102, uplo: 121 | 122, transA: 111 | 112 | 113, diag: 131 | 132, n: number, a: Float32Array, lda: number, x: Float32Array, incx: number): void;
/**
 * Multiply x by a triangular matrix in place. x ← op(A)x. Store complex values as interleaved real and imaginary pairs.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param uplo - Use the upper (121) or lower (122) triangle.
 * @param transA - 111 for no transpose, 113 for conjugate transpose. 112 for transpose.
 * @param diag - Read the diagonal (131) or assume unit diagonal (132).
 * @param n - Order of the square matrix.
 * @param a - Matrix A.
 * @param lda - Row or column stride of A in complex elements.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @see [Netlib reference](https://github.com/OpenMathLib/OpenBLAS/blob/4309a0b4440b84ffaa347f812c4eb998d85609a7/lapack-netlib/BLAS/SRC/ztrmv.f)
 */
export declare function ctrmv(layout: 101 | 102, uplo: 121 | 122, transA: 111 | 112 | 113, diag: 131 | 132, n: number, a: Float64Array, lda: number, x: Float64Array, incx: number): void;
/**
 * Solve a triangular system op(A)z = x. Overwrites x with z. Store complex values as interleaved real and imaginary pairs.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param uplo - Use the upper (121) or lower (122) triangle.
 * @param transA - 111 for no transpose, 113 for conjugate transpose. 112 for transpose.
 * @param diag - Read the diagonal (131) or assume unit diagonal (132).
 * @param n - Order of the square matrix.
 * @param a - Matrix A.
 * @param lda - Row or column stride of A in complex elements.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @see [Netlib reference](https://github.com/OpenMathLib/OpenBLAS/blob/4309a0b4440b84ffaa347f812c4eb998d85609a7/lapack-netlib/BLAS/SRC/ctrsv.f)
 */
export declare function ctrsv(layout: 101 | 102, uplo: 121 | 122, transA: 111 | 112 | 113, diag: 131 | 132, n: number, a: Float32Array, lda: number, x: Float32Array, incx: number): void;
/**
 * Solve a triangular system op(A)z = x. Overwrites x with z. Store complex values as interleaved real and imaginary pairs.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param uplo - Use the upper (121) or lower (122) triangle.
 * @param transA - 111 for no transpose, 113 for conjugate transpose. 112 for transpose.
 * @param diag - Read the diagonal (131) or assume unit diagonal (132).
 * @param n - Order of the square matrix.
 * @param a - Matrix A.
 * @param lda - Row or column stride of A in complex elements.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @see [Netlib reference](https://github.com/OpenMathLib/OpenBLAS/blob/4309a0b4440b84ffaa347f812c4eb998d85609a7/lapack-netlib/BLAS/SRC/ztrsv.f)
 */
export declare function ctrsv(layout: 101 | 102, uplo: 121 | 122, transA: 111 | 112 | 113, diag: 131 | 132, n: number, a: Float64Array, lda: number, x: Float64Array, incx: number): void;
/**
 * Multiply x by a triangular band matrix in place. x ← op(A)x. Store complex values as interleaved real and imaginary pairs.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param uplo - Use the upper (121) or lower (122) triangle.
 * @param transA - 111 for no transpose, 113 for conjugate transpose. 112 for transpose.
 * @param diag - Read the diagonal (131) or assume unit diagonal (132).
 * @param n - Order of the square matrix.
 * @param k - Number of off-diagonals in the stored triangle.
 * @param a - Band storage with one compact block per storage row or column.
 * @param lda - Row or column stride of A in complex elements.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @see [Netlib reference](https://github.com/OpenMathLib/OpenBLAS/blob/4309a0b4440b84ffaa347f812c4eb998d85609a7/lapack-netlib/BLAS/SRC/ctbmv.f)
 */
export declare function ctbmv(layout: 101 | 102, uplo: 121 | 122, transA: 111 | 112 | 113, diag: 131 | 132, n: number, k: number, a: Float32Array, lda: number, x: Float32Array, incx: number): void;
/**
 * Multiply x by a triangular band matrix in place. x ← op(A)x. Store complex values as interleaved real and imaginary pairs.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param uplo - Use the upper (121) or lower (122) triangle.
 * @param transA - 111 for no transpose, 113 for conjugate transpose. 112 for transpose.
 * @param diag - Read the diagonal (131) or assume unit diagonal (132).
 * @param n - Order of the square matrix.
 * @param k - Number of off-diagonals in the stored triangle.
 * @param a - Band storage with one compact block per storage row or column.
 * @param lda - Row or column stride of A in complex elements.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @see [Netlib reference](https://github.com/OpenMathLib/OpenBLAS/blob/4309a0b4440b84ffaa347f812c4eb998d85609a7/lapack-netlib/BLAS/SRC/ztbmv.f)
 */
export declare function ctbmv(layout: 101 | 102, uplo: 121 | 122, transA: 111 | 112 | 113, diag: 131 | 132, n: number, k: number, a: Float64Array, lda: number, x: Float64Array, incx: number): void;
/**
 * Solve a triangular band system op(A)z = x. Overwrites x with z. Store complex values as interleaved real and imaginary pairs.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param uplo - Use the upper (121) or lower (122) triangle.
 * @param transA - 111 for no transpose, 113 for conjugate transpose. 112 for transpose.
 * @param diag - Read the diagonal (131) or assume unit diagonal (132).
 * @param n - Order of the square matrix.
 * @param k - Number of off-diagonals in the stored triangle.
 * @param a - Band storage with one compact block per storage row or column.
 * @param lda - Row or column stride of A in complex elements.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @see [Netlib reference](https://github.com/OpenMathLib/OpenBLAS/blob/4309a0b4440b84ffaa347f812c4eb998d85609a7/lapack-netlib/BLAS/SRC/ctbsv.f)
 */
export declare function ctbsv(layout: 101 | 102, uplo: 121 | 122, transA: 111 | 112 | 113, diag: 131 | 132, n: number, k: number, a: Float32Array, lda: number, x: Float32Array, incx: number): void;
/**
 * Solve a triangular band system op(A)z = x. Overwrites x with z. Store complex values as interleaved real and imaginary pairs.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param uplo - Use the upper (121) or lower (122) triangle.
 * @param transA - 111 for no transpose, 113 for conjugate transpose. 112 for transpose.
 * @param diag - Read the diagonal (131) or assume unit diagonal (132).
 * @param n - Order of the square matrix.
 * @param k - Number of off-diagonals in the stored triangle.
 * @param a - Band storage with one compact block per storage row or column.
 * @param lda - Row or column stride of A in complex elements.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @see [Netlib reference](https://github.com/OpenMathLib/OpenBLAS/blob/4309a0b4440b84ffaa347f812c4eb998d85609a7/lapack-netlib/BLAS/SRC/ztbsv.f)
 */
export declare function ctbsv(layout: 101 | 102, uplo: 121 | 122, transA: 111 | 112 | 113, diag: 131 | 132, n: number, k: number, a: Float64Array, lda: number, x: Float64Array, incx: number): void;
/**
 * Multiply x by a packed triangular matrix in place. x ← op(A)x. Store complex values as interleaved real and imaginary pairs.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param uplo - Use the upper (121) or lower (122) triangle.
 * @param transA - 111 for no transpose, 113 for conjugate transpose. 112 for transpose.
 * @param diag - Read the diagonal (131) or assume unit diagonal (132).
 * @param n - Order of the square matrix.
 * @param ap - Selected triangle packed in the selected storage order in n(n + 1)/2 elements.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @see [Netlib reference](https://github.com/OpenMathLib/OpenBLAS/blob/4309a0b4440b84ffaa347f812c4eb998d85609a7/lapack-netlib/BLAS/SRC/ctpmv.f)
 */
export declare function ctpmv(layout: 101 | 102, uplo: 121 | 122, transA: 111 | 112 | 113, diag: 131 | 132, n: number, ap: Float32Array, x: Float32Array, incx: number): void;
/**
 * Multiply x by a packed triangular matrix in place. x ← op(A)x. Store complex values as interleaved real and imaginary pairs.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param uplo - Use the upper (121) or lower (122) triangle.
 * @param transA - 111 for no transpose, 113 for conjugate transpose. 112 for transpose.
 * @param diag - Read the diagonal (131) or assume unit diagonal (132).
 * @param n - Order of the square matrix.
 * @param ap - Selected triangle packed in the selected storage order in n(n + 1)/2 elements.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @see [Netlib reference](https://github.com/OpenMathLib/OpenBLAS/blob/4309a0b4440b84ffaa347f812c4eb998d85609a7/lapack-netlib/BLAS/SRC/ztpmv.f)
 */
export declare function ctpmv(layout: 101 | 102, uplo: 121 | 122, transA: 111 | 112 | 113, diag: 131 | 132, n: number, ap: Float64Array, x: Float64Array, incx: number): void;
/**
 * Solve a packed triangular system op(A)z = x. Overwrites x with z. Store complex values as interleaved real and imaginary pairs.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param uplo - Use the upper (121) or lower (122) triangle.
 * @param transA - 111 for no transpose, 113 for conjugate transpose. 112 for transpose.
 * @param diag - Read the diagonal (131) or assume unit diagonal (132).
 * @param n - Order of the square matrix.
 * @param ap - Selected triangle packed in the selected storage order in n(n + 1)/2 elements.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @see [Netlib reference](https://github.com/OpenMathLib/OpenBLAS/blob/4309a0b4440b84ffaa347f812c4eb998d85609a7/lapack-netlib/BLAS/SRC/ctpsv.f)
 */
export declare function ctpsv(layout: 101 | 102, uplo: 121 | 122, transA: 111 | 112 | 113, diag: 131 | 132, n: number, ap: Float32Array, x: Float32Array, incx: number): void;
/**
 * Solve a packed triangular system op(A)z = x. Overwrites x with z. Store complex values as interleaved real and imaginary pairs.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param uplo - Use the upper (121) or lower (122) triangle.
 * @param transA - 111 for no transpose, 113 for conjugate transpose. 112 for transpose.
 * @param diag - Read the diagonal (131) or assume unit diagonal (132).
 * @param n - Order of the square matrix.
 * @param ap - Selected triangle packed in the selected storage order in n(n + 1)/2 elements.
 * @param x - Vector x.
 * @param incx - Positive stride between elements of x.
 * @see [Netlib reference](https://github.com/OpenMathLib/OpenBLAS/blob/4309a0b4440b84ffaa347f812c4eb998d85609a7/lapack-netlib/BLAS/SRC/ztpsv.f)
 */
export declare function ctpsv(layout: 101 | 102, uplo: 121 | 122, transA: 111 | 112 | 113, diag: 131 | 132, n: number, ap: Float64Array, x: Float64Array, incx: number): void;
/**
 * Multiply B in place by a triangular matrix. B ← α op(A)B or αB op(A). Store complex values as interleaved real and imaginary pairs.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param side - Place A on the left (141) or right (142).
 * @param uplo - Use the upper (121) or lower (122) triangle.
 * @param transA - 111 for no transpose, 113 for conjugate transpose. 112 for transpose.
 * @param diag - Read the diagonal (131) or assume unit diagonal (132).
 * @param m - Number of rows of B.
 * @param n - Number of columns of B.
 * @param alpha - Complex multiplier α as a real and imaginary pair.
 * @param a - Square matrix of order m for left multiplication or n for right multiplication.
 * @param lda - Row or column stride of A in complex elements.
 * @param b - Matrix B.
 * @param ldb - Row or column stride of B in complex elements.
 * @see [Netlib reference](https://github.com/OpenMathLib/OpenBLAS/blob/4309a0b4440b84ffaa347f812c4eb998d85609a7/lapack-netlib/BLAS/SRC/ctrmm.f)
 */
export declare function ctrmm(layout: 101 | 102, side: 141 | 142, uplo: 121 | 122, transA: 111 | 112 | 113, diag: 131 | 132, m: number, n: number, alpha: Float32Array, a: Float32Array, lda: number, b: Float32Array, ldb: number): void;
/**
 * Multiply B in place by a triangular matrix. B ← α op(A)B or αB op(A). Store complex values as interleaved real and imaginary pairs.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param side - Place A on the left (141) or right (142).
 * @param uplo - Use the upper (121) or lower (122) triangle.
 * @param transA - 111 for no transpose, 113 for conjugate transpose. 112 for transpose.
 * @param diag - Read the diagonal (131) or assume unit diagonal (132).
 * @param m - Number of rows of B.
 * @param n - Number of columns of B.
 * @param alpha - Complex multiplier α as a real and imaginary pair.
 * @param a - Square matrix of order m for left multiplication or n for right multiplication.
 * @param lda - Row or column stride of A in complex elements.
 * @param b - Matrix B.
 * @param ldb - Row or column stride of B in complex elements.
 * @see [Netlib reference](https://github.com/OpenMathLib/OpenBLAS/blob/4309a0b4440b84ffaa347f812c4eb998d85609a7/lapack-netlib/BLAS/SRC/ztrmm.f)
 */
export declare function ctrmm(layout: 101 | 102, side: 141 | 142, uplo: 121 | 122, transA: 111 | 112 | 113, diag: 131 | 132, m: number, n: number, alpha: Float64Array, a: Float64Array, lda: number, b: Float64Array, ldb: number): void;
/**
 * Solve op(A)X = αB or X op(A) = αB for triangular A. Overwrites B with X. Store complex values as interleaved real and imaginary pairs.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param side - Place A on the left (141) or right (142).
 * @param uplo - Use the upper (121) or lower (122) triangle.
 * @param transA - 111 for no transpose, 113 for conjugate transpose. 112 for transpose.
 * @param diag - Read the diagonal (131) or assume unit diagonal (132).
 * @param m - Number of rows of B.
 * @param n - Number of columns of B.
 * @param alpha - Complex multiplier α as a real and imaginary pair.
 * @param a - Square matrix of order m for left multiplication or n for right multiplication.
 * @param lda - Row or column stride of A in complex elements.
 * @param b - Matrix B.
 * @param ldb - Row or column stride of B in complex elements.
 * @see [Netlib reference](https://github.com/OpenMathLib/OpenBLAS/blob/4309a0b4440b84ffaa347f812c4eb998d85609a7/lapack-netlib/BLAS/SRC/ctrsm.f)
 */
export declare function ctrsm(layout: 101 | 102, side: 141 | 142, uplo: 121 | 122, transA: 111 | 112 | 113, diag: 131 | 132, m: number, n: number, alpha: Float32Array, a: Float32Array, lda: number, b: Float32Array, ldb: number): void;
/**
 * Solve op(A)X = αB or X op(A) = αB for triangular A. Overwrites B with X. Store complex values as interleaved real and imaginary pairs.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param side - Place A on the left (141) or right (142).
 * @param uplo - Use the upper (121) or lower (122) triangle.
 * @param transA - 111 for no transpose, 113 for conjugate transpose. 112 for transpose.
 * @param diag - Read the diagonal (131) or assume unit diagonal (132).
 * @param m - Number of rows of B.
 * @param n - Number of columns of B.
 * @param alpha - Complex multiplier α as a real and imaginary pair.
 * @param a - Square matrix of order m for left multiplication or n for right multiplication.
 * @param lda - Row or column stride of A in complex elements.
 * @param b - Matrix B.
 * @param ldb - Row or column stride of B in complex elements.
 * @see [Netlib reference](https://github.com/OpenMathLib/OpenBLAS/blob/4309a0b4440b84ffaa347f812c4eb998d85609a7/lapack-netlib/BLAS/SRC/ztrsm.f)
 */
export declare function ctrsm(layout: 101 | 102, side: 141 | 142, uplo: 121 | 122, transA: 111 | 112 | 113, diag: 131 | 132, m: number, n: number, alpha: Float64Array, a: Float64Array, lda: number, b: Float64Array, ldb: number): void;
/**
 * Multiply by a symmetric matrix. C ← αAB + βC or αBA + βC. Store complex values as interleaved real and imaginary pairs.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param side - Place A on the left (141) or right (142).
 * @param uplo - Use the upper (121) or lower (122) triangle.
 * @param m - Number of rows of B.
 * @param n - Number of columns of B.
 * @param alpha - Complex multiplier α as a real and imaginary pair.
 * @param a - Square matrix of order m for left multiplication or n for right multiplication.
 * @param lda - Row or column stride of A in complex elements.
 * @param b - Matrix B.
 * @param ldb - Row or column stride of B in complex elements.
 * @param beta - Complex multiplier β for the previous output, as a real and imaginary pair.
 * @param c - Matrix C, updated in place.
 * @param ldc - Row or column stride of C in complex elements.
 * @see [Netlib reference](https://github.com/OpenMathLib/OpenBLAS/blob/4309a0b4440b84ffaa347f812c4eb998d85609a7/lapack-netlib/BLAS/SRC/csymm.f)
 */
export declare function csymm(layout: 101 | 102, side: 141 | 142, uplo: 121 | 122, m: number, n: number, alpha: Float32Array, a: Float32Array, lda: number, b: Float32Array, ldb: number, beta: Float32Array, c: Float32Array, ldc: number): void;
/**
 * Multiply by a symmetric matrix. C ← αAB + βC or αBA + βC. Store complex values as interleaved real and imaginary pairs.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param side - Place A on the left (141) or right (142).
 * @param uplo - Use the upper (121) or lower (122) triangle.
 * @param m - Number of rows of B.
 * @param n - Number of columns of B.
 * @param alpha - Complex multiplier α as a real and imaginary pair.
 * @param a - Square matrix of order m for left multiplication or n for right multiplication.
 * @param lda - Row or column stride of A in complex elements.
 * @param b - Matrix B.
 * @param ldb - Row or column stride of B in complex elements.
 * @param beta - Complex multiplier β for the previous output, as a real and imaginary pair.
 * @param c - Matrix C, updated in place.
 * @param ldc - Row or column stride of C in complex elements.
 * @see [Netlib reference](https://github.com/OpenMathLib/OpenBLAS/blob/4309a0b4440b84ffaa347f812c4eb998d85609a7/lapack-netlib/BLAS/SRC/zsymm.f)
 */
export declare function csymm(layout: 101 | 102, side: 141 | 142, uplo: 121 | 122, m: number, n: number, alpha: Float64Array, a: Float64Array, lda: number, b: Float64Array, ldb: number, beta: Float64Array, c: Float64Array, ldc: number): void;
/**
 * Multiply by a Hermitian matrix from the left or right. Store complex values as interleaved real and imaginary pairs.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param side - Place A on the left (141) or right (142).
 * @param uplo - Use the upper (121) or lower (122) triangle.
 * @param m - Number of rows of A.
 * @param n - Number of columns of A.
 * @param alpha - Complex multiplier α as a real and imaginary pair.
 * @param a - Matrix A.
 * @param lda - Row or column stride of A in complex elements.
 * @param b - Matrix B.
 * @param ldb - Row or column stride of B in complex elements.
 * @param beta - Complex multiplier β for the previous output, as a real and imaginary pair.
 * @param c - Matrix C, updated in place.
 * @param ldc - Row or column stride of C in complex elements.
 * @see [Netlib reference](https://github.com/OpenMathLib/OpenBLAS/blob/4309a0b4440b84ffaa347f812c4eb998d85609a7/lapack-netlib/BLAS/SRC/chemm.f)
 */
export declare function chemm(layout: 101 | 102, side: 141 | 142, uplo: 121 | 122, m: number, n: number, alpha: Float32Array, a: Float32Array, lda: number, b: Float32Array, ldb: number, beta: Float32Array, c: Float32Array, ldc: number): void;
/**
 * Multiply by a Hermitian matrix from the left or right. Store complex values as interleaved real and imaginary pairs.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param side - Place A on the left (141) or right (142).
 * @param uplo - Use the upper (121) or lower (122) triangle.
 * @param m - Number of rows of A.
 * @param n - Number of columns of A.
 * @param alpha - Complex multiplier α as a real and imaginary pair.
 * @param a - Matrix A.
 * @param lda - Row or column stride of A in complex elements.
 * @param b - Matrix B.
 * @param ldb - Row or column stride of B in complex elements.
 * @param beta - Complex multiplier β for the previous output, as a real and imaginary pair.
 * @param c - Matrix C, updated in place.
 * @param ldc - Row or column stride of C in complex elements.
 * @see [Netlib reference](https://github.com/OpenMathLib/OpenBLAS/blob/4309a0b4440b84ffaa347f812c4eb998d85609a7/lapack-netlib/BLAS/SRC/zhemm.f)
 */
export declare function chemm(layout: 101 | 102, side: 141 | 142, uplo: 121 | 122, m: number, n: number, alpha: Float64Array, a: Float64Array, lda: number, b: Float64Array, ldb: number, beta: Float64Array, c: Float64Array, ldc: number): void;
/**
 * Update one triangle of C. C ← α op(A) op(A)ᵀ + βC. Store complex values as interleaved real and imaginary pairs.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param uplo - Use the upper (121) or lower (122) triangle.
 * @param transA - Use 111 for untransposed operands or 112 to transpose them.
 * @param n - Order of C and rows of op(A).
 * @param k - Columns of op(A).
 * @param alpha - Complex multiplier α as a real and imaginary pair.
 * @param a - Matrix A.
 * @param lda - Row or column stride of A in complex elements.
 * @param beta - Complex multiplier β for the previous output, as a real and imaginary pair.
 * @param c - Matrix C, updated in place.
 * @param ldc - Row or column stride of C in complex elements.
 * @see [Netlib reference](https://github.com/OpenMathLib/OpenBLAS/blob/4309a0b4440b84ffaa347f812c4eb998d85609a7/lapack-netlib/BLAS/SRC/csyrk.f)
 */
export declare function csyrk(layout: 101 | 102, uplo: 121 | 122, transA: 111 | 112, n: number, k: number, alpha: Float32Array, a: Float32Array, lda: number, beta: Float32Array, c: Float32Array, ldc: number): void;
/**
 * Update one triangle of C. C ← α op(A) op(A)ᵀ + βC. Store complex values as interleaved real and imaginary pairs.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param uplo - Use the upper (121) or lower (122) triangle.
 * @param transA - Use 111 for untransposed operands or 112 to transpose them.
 * @param n - Order of C and rows of op(A).
 * @param k - Columns of op(A).
 * @param alpha - Complex multiplier α as a real and imaginary pair.
 * @param a - Matrix A.
 * @param lda - Row or column stride of A in complex elements.
 * @param beta - Complex multiplier β for the previous output, as a real and imaginary pair.
 * @param c - Matrix C, updated in place.
 * @param ldc - Row or column stride of C in complex elements.
 * @see [Netlib reference](https://github.com/OpenMathLib/OpenBLAS/blob/4309a0b4440b84ffaa347f812c4eb998d85609a7/lapack-netlib/BLAS/SRC/zsyrk.f)
 */
export declare function csyrk(layout: 101 | 102, uplo: 121 | 122, transA: 111 | 112, n: number, k: number, alpha: Float64Array, a: Float64Array, lda: number, beta: Float64Array, c: Float64Array, ldc: number): void;
/**
 * Hermitian rank-k update using A or its conjugate transpose. Store complex values as interleaved real and imaginary pairs.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param uplo - Use the upper (121) or lower (122) triangle.
 * @param transA - 111 for no transpose, 113 for conjugate transpose.
 * @param n - Order of the square matrix.
 * @param k - Number of off-diagonals in the stored triangle.
 * @param alpha - Real scalar multiplier.
 * @param a - Matrix A.
 * @param lda - Row or column stride of A in complex elements.
 * @param beta - Real scalar multiplier.
 * @param c - Matrix C, updated in place.
 * @param ldc - Row or column stride of C in complex elements.
 * @see [Netlib reference](https://github.com/OpenMathLib/OpenBLAS/blob/4309a0b4440b84ffaa347f812c4eb998d85609a7/lapack-netlib/BLAS/SRC/cherk.f)
 */
export declare function cherk(layout: 101 | 102, uplo: 121 | 122, transA: 111 | 113, n: number, k: number, alpha: number, a: Float32Array, lda: number, beta: number, c: Float32Array, ldc: number): void;
/**
 * Hermitian rank-k update using A or its conjugate transpose. Store complex values as interleaved real and imaginary pairs.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param uplo - Use the upper (121) or lower (122) triangle.
 * @param transA - 111 for no transpose, 113 for conjugate transpose.
 * @param n - Order of the square matrix.
 * @param k - Number of off-diagonals in the stored triangle.
 * @param alpha - Real scalar multiplier.
 * @param a - Matrix A.
 * @param lda - Row or column stride of A in complex elements.
 * @param beta - Real scalar multiplier.
 * @param c - Matrix C, updated in place.
 * @param ldc - Row or column stride of C in complex elements.
 * @see [Netlib reference](https://github.com/OpenMathLib/OpenBLAS/blob/4309a0b4440b84ffaa347f812c4eb998d85609a7/lapack-netlib/BLAS/SRC/zherk.f)
 */
export declare function cherk(layout: 101 | 102, uplo: 121 | 122, transA: 111 | 113, n: number, k: number, alpha: number, a: Float64Array, lda: number, beta: number, c: Float64Array, ldc: number): void;
/**
 * Update one triangle of C. C ← α(op(A) op(B)ᵀ + op(B) op(A)ᵀ) + βC. Store complex values as interleaved real and imaginary pairs.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param uplo - Use the upper (121) or lower (122) triangle.
 * @param transA - Use 111 for untransposed operands or 112 to transpose them.
 * @param n - Order of C and rows of op(A).
 * @param k - Columns of op(A).
 * @param alpha - Complex multiplier α as a real and imaginary pair.
 * @param a - Matrix A.
 * @param lda - Row or column stride of A in complex elements.
 * @param b - Matrix B.
 * @param ldb - Row or column stride of B in complex elements.
 * @param beta - Complex multiplier β for the previous output, as a real and imaginary pair.
 * @param c - Matrix C, updated in place.
 * @param ldc - Row or column stride of C in complex elements.
 * @see [Netlib reference](https://github.com/OpenMathLib/OpenBLAS/blob/4309a0b4440b84ffaa347f812c4eb998d85609a7/lapack-netlib/BLAS/SRC/csyr2k.f)
 */
export declare function csyr2k(layout: 101 | 102, uplo: 121 | 122, transA: 111 | 112, n: number, k: number, alpha: Float32Array, a: Float32Array, lda: number, b: Float32Array, ldb: number, beta: Float32Array, c: Float32Array, ldc: number): void;
/**
 * Update one triangle of C. C ← α(op(A) op(B)ᵀ + op(B) op(A)ᵀ) + βC. Store complex values as interleaved real and imaginary pairs.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param uplo - Use the upper (121) or lower (122) triangle.
 * @param transA - Use 111 for untransposed operands or 112 to transpose them.
 * @param n - Order of C and rows of op(A).
 * @param k - Columns of op(A).
 * @param alpha - Complex multiplier α as a real and imaginary pair.
 * @param a - Matrix A.
 * @param lda - Row or column stride of A in complex elements.
 * @param b - Matrix B.
 * @param ldb - Row or column stride of B in complex elements.
 * @param beta - Complex multiplier β for the previous output, as a real and imaginary pair.
 * @param c - Matrix C, updated in place.
 * @param ldc - Row or column stride of C in complex elements.
 * @see [Netlib reference](https://github.com/OpenMathLib/OpenBLAS/blob/4309a0b4440b84ffaa347f812c4eb998d85609a7/lapack-netlib/BLAS/SRC/zsyr2k.f)
 */
export declare function csyr2k(layout: 101 | 102, uplo: 121 | 122, transA: 111 | 112, n: number, k: number, alpha: Float64Array, a: Float64Array, lda: number, b: Float64Array, ldb: number, beta: Float64Array, c: Float64Array, ldc: number): void;
/**
 * Hermitian rank-2k update using A and B. Store complex values as interleaved real and imaginary pairs.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param uplo - Use the upper (121) or lower (122) triangle.
 * @param transA - 111 for no transpose, 113 for conjugate transpose.
 * @param n - Order of the square matrix.
 * @param k - Number of off-diagonals in the stored triangle.
 * @param alpha - Complex multiplier α as a real and imaginary pair.
 * @param a - Matrix A.
 * @param lda - Row or column stride of A in complex elements.
 * @param b - Matrix B.
 * @param ldb - Row or column stride of B in complex elements.
 * @param beta - Real scalar multiplier.
 * @param c - Matrix C, updated in place.
 * @param ldc - Row or column stride of C in complex elements.
 * @see [Netlib reference](https://github.com/OpenMathLib/OpenBLAS/blob/4309a0b4440b84ffaa347f812c4eb998d85609a7/lapack-netlib/BLAS/SRC/cher2k.f)
 */
export declare function cher2k(layout: 101 | 102, uplo: 121 | 122, transA: 111 | 113, n: number, k: number, alpha: Float32Array, a: Float32Array, lda: number, b: Float32Array, ldb: number, beta: number, c: Float32Array, ldc: number): void;
/**
 * Hermitian rank-2k update using A and B. Store complex values as interleaved real and imaginary pairs.
 * @param layout - RowMajor (101) or ColMajor (102).
 * @param uplo - Use the upper (121) or lower (122) triangle.
 * @param transA - 111 for no transpose, 113 for conjugate transpose.
 * @param n - Order of the square matrix.
 * @param k - Number of off-diagonals in the stored triangle.
 * @param alpha - Complex multiplier α as a real and imaginary pair.
 * @param a - Matrix A.
 * @param lda - Row or column stride of A in complex elements.
 * @param b - Matrix B.
 * @param ldb - Row or column stride of B in complex elements.
 * @param beta - Real scalar multiplier.
 * @param c - Matrix C, updated in place.
 * @param ldc - Row or column stride of C in complex elements.
 * @see [Netlib reference](https://github.com/OpenMathLib/OpenBLAS/blob/4309a0b4440b84ffaa347f812c4eb998d85609a7/lapack-netlib/BLAS/SRC/zher2k.f)
 */
export declare function cher2k(layout: 101 | 102, uplo: 121 | 122, transA: 111 | 113, n: number, k: number, alpha: Float64Array, a: Float64Array, lda: number, b: Float64Array, ldb: number, beta: number, c: Float64Array, ldc: number): void;
/**
 * Sum the absolute values of the real and imaginary parts. Store complex values as interleaved real and imaginary pairs.
 * @param z - One complex number as a real and imaginary pair.
 * @returns The sum of the two absolute values.
 * @see [Netlib reference](https://github.com/OpenMathLib/OpenBLAS/blob/4309a0b4440b84ffaa347f812c4eb998d85609a7/lapack-netlib/BLAS/SRC/scabs1.f)
 */
export declare function cabs1(z: Float32Array): number;
/**
 * Sum the absolute values of the real and imaginary parts. Store complex values as interleaved real and imaginary pairs.
 * @param z - One complex number as a real and imaginary pair.
 * @returns The sum of the two absolute values.
 * @see [Netlib reference](https://github.com/OpenMathLib/OpenBLAS/blob/4309a0b4440b84ffaa347f812c4eb998d85609a7/lapack-netlib/BLAS/SRC/dcabs1.f)
 */
export declare function cabs1(z: Float64Array): number;


export declare const backend: "accelerate" | "openblas" | "mkl" | "blis" | "cuda" | "netlib" | "aocl" | "armpl" | "openblas-wasm"
