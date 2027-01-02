// Direct LP64 Fortran calls, without LAPACKE, nperf or bindgen.
// NP_REFERENCE uses OpenBLAS's Fortran declarations (including hidden lengths).
#include <complex.h>
#include <math.h>
#include <stdint.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#ifdef NP_REFERENCE
#include <lapack.h>
#define F(name) LAPACK_##name
#else
#define ACCELERATE_NEW_LAPACK
#include <Accelerate/Accelerate.h>
#define F(name) name##_
#endif
typedef double complex z;
static const double tol = 1e-10;
static int failures;
// Exact logical inputs captured from the matching JavaScript expert tests.
#include "fixtures.h"
static int adapter_workspace;
static void store(z *dst,const z *src,int m,int n,int ld) {
    for(int j=0;j<n;++j) {
        for(int i=0;i<m;++i) dst[i+j*ld]=src[i+j*m];
        // The JS column-major tests use sentinel padding.
        for(int i=m;i<ld;++i) dst[i+j*ld]=77+77*I;
    }
}
static double error(double previous, z difference) {
    double magnitude=cabs(difference);
    return isfinite(magnitude)?fmax(previous,magnitude):INFINITY;
}
static void check(const char *routine, const char *args, int info, double err) {
    int passed=info==0 && isfinite(err) && err<=tol;
    printf("%s %s info=%d relative-error=%.17g %s\n",
           routine,args,info,err,passed?"PASS":"FAIL");
    failures+=!passed;
}
static double orthogonality(const z *a,int m,int n,int ld) {
    double err=0;
    for(int i=0;i<n;++i) for(int j=0;j<n;++j) {
        z sum=-(i==j);
        for(int k=0;k<m;++k) sum+=conj(a[k+i*ld])*a[k+j*ld];
        err=error(err,sum);
    }
    return err;
}
static double residual(const z *a,const z *x,const z *b,
                       int n,int nrhs,int lda,int ldx,int ldb) {
    double err=0,scale=1;
    for(int i=0;i<n;++i) for(int j=0;j<nrhs;++j) {
        z sum=-b[i+j*ldb];
        for(int k=0;k<n;++k) sum+=a[i+k*lda]*x[k+j*ldx];
        err=error(err,sum); scale=fmax(scale,cabs(b[i+j*ldb]));
    }
    return err/scale;
}
// Exact inputs and acceptance criteria from test/optional.js.
static void lassq(void) {
    z x[9],big[9];
    int n=5,inc=2,count=9,stride=1,pair_stride=2,real_inc=4;
    double expected=12;
    for(int i=0;i<9;++i) { x[i]=NAN+I*NAN; big[i]=1e300+I*1e300; }
    for(int i=0;i<n;++i) {
        x[2*i]=(i-2)+I*(i-1);
        expected+=(i-2)*(i-2)+(i-1)*(i-1);
    }
    for(int adapter=0;adapter<=1;++adapter) {
        const char *name=adapter?"dlassq(real+imag)":"zlassq";
        double scale=2,sum=3;
        if(adapter) {
            double parts[18]; memcpy(parts,x,sizeof parts);
            F(dlassq)(&n,parts,&real_inc,&scale,&sum);
            F(dlassq)(&n,parts+1,&real_inc,&scale,&sum);
        } else F(zlassq)(&n,x,&inc,&scale,&sum);
        check(name,"strided, accumulated",0,fabs(scale*scale*sum/expected-1));
        scale=0; sum=1;
        if(adapter) {
            double parts[18]; memcpy(parts,big,sizeof parts);
            F(dlassq)(&count,parts,&pair_stride,&scale,&sum);
            F(dlassq)(&count,parts+1,&pair_stride,&scale,&sum);
        } else F(zlassq)(&count,big,&stride,&scale,&sum);
        check(name,"large magnitude",0,fabs(scale/1e300*sqrt(sum)/sqrt(18)-1));
    }
}
// Exact captured matrices, flags and tolerances from the expert tests.
// Compare the singular values against a separate Fortran GESVD driver.
static int singular(const z *input,int m,int n,int ld,double *s) {
    z a[64],work[4096],unused[1];
    double rwork[64];
    int lwork=4096,one=1,info;
    memcpy(a,input,(size_t)ld*n*sizeof(z));
    F(zgesvd)("N","N",&m,&n,a,&ld,s,unused,&one,unused,&one,work,&lwork,rwork,&info);
    return info;
}
static double sv_error(const double *s,const double *expected,int n,double factor) {
    double err=0,scale=1;
    for(int i=0;i<n;++i) {
        err=error(err,s[i]*factor-expected[i]);
        scale=fmax(scale,fabs(expected[i]));
    }
    return err/scale;
}
static double reconstruct(const z *input,const z *u,const z *v,
        const double *s,double factor,int m,int n,int lda,int ldu,int ldv) {
    double err=0,scale=1;
    for(int i=0;i<m;++i) for(int j=0;j<n;++j) {
        z sum=-input[i+j*lda];
        for(int k=0;k<n;++k) sum+=u[i+k*ldu]*s[k]*factor*conj(v[j+k*ldv]);
        err=error(err,sum); scale=fmax(scale,cabs(input[i+j*lda]));
    }
    return err/scale;
}
static void jacobi(void) {
    for(size_t shape=0;shape<sizeof gejsv_cases/sizeof *gejsv_cases;++shape) {
        int layout=gejsv_cases[shape].layout;
        int m=gejsv_cases[shape].m,n=gejsv_cases[shape].n;
        int lda=m+(layout==102?2:0),ldv=n+(layout==102?2:0);
        z input[64]={0}; double expected[4];
        store(input,gejsv_cases[shape].a,m,n,lda);
        int ref=singular(input,m,n,lda,expected);
        if(ref) { check("zgesvd","reference",ref,INFINITY); continue; }
        for(const char *ja="CEFGAR";*ja;++ja)
            for(const char *ju="UFN";*ju;++ju)
                for(const char *jv=*ju=='N'?"VN":"VJN";*jv;++jv) {
                    int lwork=adapter_workspace?2*m+2*n*n+7*n+7:4096;
                    int lrwork=adapter_workspace?2*m+3*n+7:4096;
                    int liwork=adapter_workspace?m+3*n+4:128;
                    z a[64],u[64]={0},v[64]={0},work[lwork];
                    double s[4]={0},rw[lrwork]; int iw[liwork],info;
                    memset(work,0,sizeof work); memset(rw,0,sizeof rw); memset(iw,0,sizeof iw);
                    int ldu=*ju=='N'?1:lda,vld=*jv=='N'?1:ldv;
                    memcpy(a,input,sizeof a);
                    F(zgejsv)(ja,ju,jv,"N","N","N",&m,&n,a,&lda,s,u,&ldu,v,&vld,
                              work,&lwork,rw,&lrwork,iw,&info);
                    double factor=rw[0]/rw[1],err=sv_error(s,expected,n,factor);
                    if(iw[0]!=n) err=INFINITY;
                    if(*ju!='N') err=fmax(err,orthogonality(u,m,*ju=='F'?m:n,ldu));
                    if(*jv!='N') err=fmax(err,orthogonality(v,n,n,vld));
                    if(*ju!='N' && *jv!='N')
                        err=fmax(err,reconstruct(input,u,v,s,factor,m,n,lda,ldu,vld));
                    char label[32]; snprintf(label,sizeof label,"%d %dx%d %c%c%c",layout,m,n,*ja,*ju,*jv);
                    check("zgejsv",label,info,err);
                }
    }
    int m=6,n=4,mv=5;
    for(size_t k=0;k<sizeof gesvj_cases/sizeof *gesvj_cases;++k) {
        int layout=gesvj_cases[k].layout,lda=m+(layout==102?2:0);
        char ja=gesvj_cases[k].joba,jv=gesvj_cases[k].jobv;
        int vrows=jv=='A'?mv:jv=='V'?n:1,ldv=vrows+(layout==102?2:0);
        int lwork=adapter_workspace?2*m+3*n+7:4096,lrwork=lwork,info;
        z a[64]={0},input[64],v[64]={0},work[lwork],effective[16]={0};
        double expected[4],s[4]={0},rw[lrwork];
        memset(work,0,sizeof work); memset(rw,0,sizeof rw);
        store(a,gesvj_cases[k].a,m,n,lda);
        memcpy(input,a,sizeof a);
        int ref=singular(input,m,n,lda,expected);
        if(ref) { check("zgesvd","reference",ref,INFINITY); continue; }
        if(jv=='A') store(v,gesvj_cases[k].start,mv,n,ldv);
        F(zgesvj)(&ja,"U",&jv,&m,&n,a,&lda,s,&mv,v,&ldv,work,&lwork,rw,&lrwork,&info);
        double err=fmax(sv_error(s,expected,n,rw[0]),orthogonality(a,m,n,lda));
        if(jv!='N') {
            err=fmax(err,orthogonality(v,vrows,n,ldv));
            if(jv=='A') {
                // start is an isometry, so start^H * (start * V) recovers V.
                for(int i=0;i<n;++i) for(int j=0;j<n;++j)
                    for(int l=0;l<mv;++l)
                        effective[i+j*n]+=conj(gesvj_cases[k].start[l+i*mv])*v[l+j*ldv];
                err=fmax(err,reconstruct(input,a,effective,s,rw[0],m,n,lda,lda,n));
            } else err=fmax(err,reconstruct(input,a,v,s,rw[0],m,n,lda,lda,ldv));
        }
        char label[32]; snprintf(label,sizeof label,"%d %cU%c",layout,ja,jv);
        check("zgesvj",label,info,err);
    }
}

static void inverse(void) {
    for(size_t k=0;k<sizeof inverse_cases/sizeof *inverse_cases;++k) {
        int layout=inverse_cases[k].layout,n=7,ld=n+(layout==102?2:0),lwork=4096,p[7];
        z input[63]={0},a[63],factor_work[4096],eye[63]={0};
        store(input,inverse_cases[k].a,n,n,ld);
        for(int i=0;i<n;++i) eye[i+i*ld]=1;
        for(const char *uplo="UL";*uplo;++uplo)
            for(int nb=1;nb<=n;nb=nb==3?n:nb+1) {
                int info; memcpy(a,input,sizeof a);
                F(zhetrf)(uplo,&n,a,&ld,p,factor_work,&lwork,&info);
                if(info) { check("zhetrf","factor",info,INFINITY); continue; }
                int workspace=adapter_workspace?(n+nb+1)*(nb+3):4096;
                z work[workspace]; memset(work,0,sizeof work);
                F(zhetri2x)(uplo,&n,a,&ld,p,work,&nb,&info);
                for(int i=0;i<n;++i) for(int j=i+1;j<n;++j)
                    if(*uplo=='U') a[j+i*ld]=conj(a[i+j*ld]);
                    else a[i+j*ld]=conj(a[j+i*ld]);
                char label[32]; snprintf(label,sizeof label,"%d %c nb=%d",layout,*uplo,nb);
                check("zhetri2x",label,info,residual(input,a,eye,n,n,ld,ld,ld));
            }
    }
}

static void aasen(void) {
    int n=9,ld=11,nrhs=2,ldb=11;
    z input[99]={0},rhs[22]={0},a[99],b[22],tb[113];
    int p[9],p2[9];
    store(input,aasen_cases[0].a,n,n,ld);
    store(rhs,aasen_cases[0].b,n,nrhs,ldb);
    for(const char *uplo="UL";*uplo;++uplo)
        for(int ltb=4*n;ltb<=12*n+5;ltb+=8*n+5) {
            char label[32]; snprintf(label,sizeof label,"%c ltb=%d",*uplo,ltb);
            int info; memcpy(a,input,sizeof a); memcpy(b,rhs,sizeof b); memset(tb,0,sizeof tb);
            int lwork=4096;
            if(adapter_workspace) {
                z q=0; lwork=-1;
                F(zhetrf_aa_2stage)(uplo,&n,a,&ld,tb,&ltb,p,p2,&q,&lwork,&info);
                if(info || !isfinite(creal(q)) || creal(q)<1 || creal(q)>1048576) {
                    check("zhetrf_aa_2stage query",label,info,INFINITY); goto driver;
                }
                lwork=(int)creal(q);
            }
            z *work=calloc((size_t)lwork,sizeof(z));
            if(!work) exit(2);
            F(zhetrf_aa_2stage)(uplo,&n,a,&ld,tb,&ltb,p,p2,work,&lwork,&info);
            free(work);
            if(info) check("zhetrf_aa_2stage",label,info,INFINITY);
            else {
                F(zhetrs_aa_2stage)(uplo,&n,&nrhs,a,&ld,tb,&ltb,p,p2,b,&ldb,&info);
                check("zhetrf+zhetrs_aa_2stage",label,info,residual(input,b,rhs,n,nrhs,ld,ldb,ldb));
            }
            driver:
            memcpy(a,input,sizeof a); memcpy(b,rhs,sizeof b); memset(tb,0,sizeof tb);
            lwork=4096;
            if(adapter_workspace) {
                z q=0; lwork=-1;
                F(zhesv_aa_2stage)(uplo,&n,&nrhs,a,&ld,tb,&ltb,p,p2,b,&ldb,&q,&lwork,&info);
                if(info || !isfinite(creal(q)) || creal(q)<1 || creal(q)>1048576) {
                    check("zhesv_aa_2stage query",label,info,INFINITY); continue;
                }
                lwork=(int)creal(q);
            }
            work=calloc((size_t)lwork,sizeof(z));
            if(!work) exit(2);
            F(zhesv_aa_2stage)(uplo,&n,&nrhs,a,&ld,tb,&ltb,p,p2,b,&ldb,work,&lwork,&info);
            free(work);
            check("zhesv_aa_2stage",label,info,residual(input,b,rhs,n,nrhs,ld,ldb,ldb));
        }
}
int main(int argc,char **argv) {
    setvbuf(stdout,NULL,_IONBF,0);
    adapter_workspace=getenv("NP_REPRO_WORKSPACE")!=NULL;
    printf("workspace=%s\n",adapter_workspace?"adapter":"generous");
    if(argc>2 || (argc==2 && strcmp(argv[1],"lassq") && strcmp(argv[1],"jacobi") &&
                   strcmp(argv[1],"inverse") && strcmp(argv[1],"aasen"))) {
        fprintf(stderr,"usage: %s [lassq|jacobi|inverse|aasen]\n",argv[0]);
        return 2;
    }
    if(argc==1 || !strcmp(argv[1],"lassq")) lassq();
    if(argc==1 || !strcmp(argv[1],"jacobi")) jacobi();
    if(argc==1 || !strcmp(argv[1],"inverse")) inverse();
    if(argc==1 || !strcmp(argv[1],"aasen")) aasen();
    return failures!=0;
}
