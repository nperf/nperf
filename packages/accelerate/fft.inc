typedef struct {
    Setup setup;
    Split x, chirp, kernel;
    int length, log2;
} Local(State);

static inline int Local(setup)(NperfPlan *p) {
    Local(State) *s=calloc(1,sizeof *s);
    if (!s) return 0;
    p->state=s;
    int n=p->n, radix2=(n&(n-1))==0;
    if(n==1) return 1;
    // Non-radix-two sizes use Bluestein convolution on a padded vDSP FFT.
    int m=1;
    while(m<(radix2?n:2*n-1)) {m*=2;s->log2++;}
    s->length=m;
    s->setup=DSP(create_fftsetup)(s->log2,kFFTRadix2);
    if(!s->setup) return 0;
    Real *data=calloc(radix2 ? 2*m : 4*m+2*n,sizeof(Real));
    if(!data) return 0;
    s->x=(Split){data,data+m};
    if(radix2) return 1;
    s->kernel=(Split){data+2*m,data+3*m};
    s->chirp=(Split){data+4*m,data+4*m+n};
    for(int j=0;j<n;j++){
        double phase=3.14159265358979323846*((long long)j*j%(2*n))/n;
        Real a=cos(phase), b=sin(phase);
        s->chirp.realp[j]=s->kernel.realp[j]=a;
        s->chirp.imagp[j]=-b;
        s->kernel.imagp[j]=b;
        if(j){s->kernel.realp[m-j]=a;s->kernel.imagp[m-j]=b;}
    }
    DSP(fft_zip)(s->setup,&s->kernel,1,s->log2,FFT_FORWARD);
    return 1;
}

static inline void Local(release)(NperfPlan *p) {
    Local(State) *s=p->state;
    if(!s) return;
    if(s->setup) DSP(destroy_fftsetup)(s->setup);
    free(s->x.realp);
    free(s);
}

static inline void Local(multiply)(Split x,Split y,int length) {
    for(int j=0;j<length;j++){
        Real a=x.realp[j],b=x.imagp[j];
        x.realp[j]=a*y.realp[j]-b*y.imagp[j];
        x.imagp[j]=a*y.imagp[j]+b*y.realp[j];
    }
}

static inline void Local(run)(NperfPlan *p,const Real *input,Real *output) {
    Local(State) *s=p->state;
    int n=p->n,m=s->length,kind=p->kind;
    int inverse=kind==NPERF_IFFT || kind==NPERF_IRFFT;
    if(n==1) {
        output[0]=input[0];
        if(kind!=NPERF_IRFFT) output[1]=kind==NPERF_RFFT ? 0 : input[1];
        return;
    }
    Split x=s->x;
    if(n==m && n>=4 && (kind==NPERF_RFFT || kind==NPERF_IRFFT)){
        // vDSP packs DC and Nyquist into the first complex pair, and
        // multiplies the real forward transform by two.
        for(int j=0;j<n/2;j++){
            x.realp[j]=input[2*j];
            x.imagp[j]=input[2*j+1];
        }
        if(inverse) x.imagp[0]=input[n];
        DSP(fft_zrip)(s->setup,&x,1,s->log2,inverse?FFT_INVERSE:FFT_FORWARD);
        Real scale=inverse?(Real)1/n:(Real)0.5;
        for(int j=0;j<n/2;j++){
            output[2*j]=x.realp[j]*scale;
            output[2*j+1]=x.imagp[j]*scale;
        }
        if(!inverse){output[n]=output[1];output[1]=output[n+1]=0;}
        return;
    }
    for(int j=0;j<n;j++){
        int mirror=kind==NPERF_IRFFT && j>n/2;
        int k=mirror?n-j:j;
        x.realp[j]=kind==NPERF_RFFT ? input[j] : input[2*k];
        Real im=kind==NPERF_RFFT ? 0 : input[2*k+1];
        if(kind==NPERF_IRFFT && (j==0 || 2*j==n)) im=0;
        x.imagp[j]=mirror?-im:im;
    }
    Real scale=inverse?(Real)1/n:1;
    if(n==m){
        DSP(fft_zip)(s->setup,&x,1,s->log2,inverse?FFT_INVERSE:FFT_FORWARD);
    }else{
        // Inverse via conjugation, sharing the forward chirp kernel.
        if(inverse) for(int j=0;j<n;j++) x.imagp[j]=-x.imagp[j];
        memset(x.realp+n,0,(m-n)*sizeof(Real));
        memset(x.imagp+n,0,(m-n)*sizeof(Real));
        Local(multiply)(x,s->chirp,n);
        DSP(fft_zip)(s->setup,&x,1,s->log2,FFT_FORWARD);
        Local(multiply)(x,s->kernel,m);
        DSP(fft_zip)(s->setup,&x,1,s->log2,FFT_INVERSE);
        Local(multiply)(x,s->chirp,n);
        scale/=m;
        if(inverse) for(int j=0;j<n;j++) x.imagp[j]=-x.imagp[j];
    }
    if(kind==NPERF_IRFFT){
        for(int j=0;j<n;j++) output[j]=x.realp[j]*scale;
    }else{
        for(int j=0;j<p->outputs/2;j++){
            output[2*j]=x.realp[j]*scale;
            output[2*j+1]=x.imagp[j]*scale;
        }
        if(kind==NPERF_RFFT){output[1]=0;if(!(n%2))output[n+1]=0;}
    }
}
