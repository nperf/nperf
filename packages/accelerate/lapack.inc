// bindgen validates row-major dimensions, leading dimensions, flags and
// buffer lengths before entry. Copy only logical elements, never padding.
static inline void API(pack)(Real *dst, const Real *src,int rows,int cols,int ld) {
    for(int i=0;i<rows;i++)
        for(int j=0;j<cols;j++)
            dst[(size_t)j*rows+i]=src[(size_t)i*ld+j];
}
static inline void API(unpack)(Real *dst,const Real *src,int rows,int cols,int ld) {
    for(int i=0;i<rows;i++)
        for(int j=0;j<cols;j++)
            dst[(size_t)i*ld+j]=src[(size_t)j*rows+i];
}

// Clang cleanup covers early exits after allocation or a workspace query.
static inline void API(release)(Real **p) { free(*p); }
#define ALLOC(buf,count) \
    Real *buf __attribute__((cleanup(API(release))))=calloc((count),sizeof(Real)); \
    if(!buf) return -1010
#define INPUT(buf,x,r,c,ld) \
    ALLOC(buf,(size_t)(r)*(c)); \
    API(pack)(buf,x,r,c,ld)
#define OUTPUT(buf,x,r,c,ld) API(unpack)(x,buf,r,c,ld)
#define WORK(call) \
    int length=-1; Real query, *work=&query; \
    call; \
    if(info) return info; \
    if(!(query>=1 && (double)query<=INT_MAX)) return -1010; \
    length=(int)query; \
    ALLOC(storage,length); work=storage; \
    call

static inline int API(gesv)(int matrix_layout,int n,int nrhs,Real *a,int lda,int *ipiv,Real *b,int ldb){
    int info;
    INPUT(A,a,n,n,lda);
    INPUT(B,b,n,nrhs,ldb);
    F(gesv)(&n,&nrhs,A,&n,ipiv,B,&n,&info);
    OUTPUT(A,a,n,n,lda);
    OUTPUT(B,b,n,nrhs,ldb);
    return info;
}

static inline int API(getrf)(int matrix_layout,int m,int n,Real *a,int lda,int *ipiv){
    int info;
    INPUT(A,a,m,n,lda);
    F(getrf)(&m,&n,A,&m,ipiv,&info);
    OUTPUT(A,a,m,n,lda);
    return info;
}

static inline int API(getri)(int matrix_layout,int n,Real *a,int lda,const int *ipiv){
    int info;
    INPUT(A,a,n,n,lda);
    WORK(F(getri)(&n,A,&n,ipiv,work,&length,&info));
    OUTPUT(A,a,n,n,lda);
    return info;
}

static inline int API(potrf)(int matrix_layout,char uplo,int n,Real *a,int lda){
    int info;
    INPUT(A,a,n,n,lda);
    F(potrf)(&uplo,&n,A,&n,&info);
    OUTPUT(A,a,n,n,lda);
    return info;
}

static inline int API(potrs)(int matrix_layout,char uplo,int n,int nrhs,const Real *a,int lda,Real *b,int ldb){
    int info;
    INPUT(A,a,n,n,lda);
    INPUT(B,b,n,nrhs,ldb);
    F(potrs)(&uplo,&n,&nrhs,A,&n,B,&n,&info);
    OUTPUT(B,b,n,nrhs,ldb);
    return info;
}

static inline int API(posv)(int matrix_layout,char uplo,int n,int nrhs,Real *a,int lda,Real *b,int ldb){
    int info;
    INPUT(A,a,n,n,lda);
    INPUT(B,b,n,nrhs,ldb);
    F(posv)(&uplo,&n,&nrhs,A,&n,B,&n,&info);
    OUTPUT(A,a,n,n,lda);
    OUTPUT(B,b,n,nrhs,ldb);
    return info;
}

static inline int API(geqrf)(int matrix_layout,int m,int n,Real *a,int lda,Real *tau){
    int info;
    INPUT(A,a,m,n,lda);
    WORK(F(geqrf)(&m,&n,A,&m,tau,work,&length,&info));
    OUTPUT(A,a,m,n,lda);
    return info;
}

static inline int API(orgqr)(int matrix_layout,int m,int n,int k,Real *a,int lda,const Real *tau){
    int info;
    INPUT(A,a,m,n,lda);
    WORK(F(orgqr)(&m,&n,&k,A,&m,tau,work,&length,&info));
    OUTPUT(A,a,m,n,lda);
    return info;
}

static inline int API(syev)(int matrix_layout,char jobz,char uplo,int n,Real *a,int lda,Real *w){
    int info;
    INPUT(A,a,n,n,lda);
    WORK(F(syev)(&jobz,&uplo,&n,A,&n,w,work,&length,&info));
    OUTPUT(A,a,n,n,lda);
    return info;
}

static inline int API(geev)(int matrix_layout,char jobvl,char jobvr,int n,Real *a,int lda,Real *wr,Real *wi,Real *vl,int ldvl,Real *vr,int ldvr){
    int info;
    INPUT(A,a,n,n,lda);
    ALLOC(L,(size_t)n*n);
    ALLOC(R,(size_t)n*n);
    WORK(F(geev)(&jobvl,&jobvr,&n,A,&n,wr,wi,L,&n,R,&n,work,&length,&info));
    OUTPUT(A,a,n,n,lda);
    OUTPUT(L,vl,n,n,ldvl);
    OUTPUT(R,vr,n,n,ldvr);
    return info;
}

static inline void API(releaseInts)(int **p) { free(*p); }
static inline int API(gesdd)(int matrix_layout,char jobz,int m,int n,Real *a,int lda,Real *s,Real *u,int ldu,Real *vt,int ldvt){
    int info, rank=m<n?m:n;
    INPUT(A,a,m,n,lda);
    ALLOC(U,(size_t)m*rank);
    ALLOC(VT,(size_t)rank*n);
    int *iwork __attribute__((cleanup(API(releaseInts))))=calloc((size_t)8*rank,sizeof(int));
    if(!iwork) return -1010;
    WORK(F(gesdd)(&jobz,&m,&n,A,&m,s,U,&m,VT,&rank,work,&length,iwork,&info));
    OUTPUT(A,a,m,n,lda);
    OUTPUT(U,u,m,rank,ldu);
    OUTPUT(VT,vt,rank,n,ldvt);
    return info;
}
#undef WORK
#undef OUTPUT
#undef INPUT
#undef ALLOC
