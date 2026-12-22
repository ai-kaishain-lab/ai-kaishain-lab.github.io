// 焚き火の場面を三角形で作り、光源ごとに分けて経路追跡で焼く
#include <stdio.h>
#include <stdlib.h>
#include <math.h>
#include <string.h>
#include <stdint.h>
#include <omp.h>
typedef struct{float x,y,z;}V;
static inline V v(float a,float b,float c){V r={a,b,c};return r;}
static inline V add(V a,V b){return v(a.x+b.x,a.y+b.y,a.z+b.z);}
static inline V sub(V a,V b){return v(a.x-b.x,a.y-b.y,a.z-b.z);}
static inline V mul(V a,float s){return v(a.x*s,a.y*s,a.z*s);}
static inline float dot(V a,V b){return a.x*b.x+a.y*b.y+a.z*b.z;}
static inline V cross(V a,V b){return v(a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x);}
static inline float len(V a){return sqrtf(dot(a,a));}
static inline V nrm(V a){float l=len(a);return l>1e-12f?mul(a,1/l):v(0,1,0);}
static inline float mixf(float a,float b,float t){return a+(b-a)*t;}
static inline V mixv(V a,V b,float t){return add(mul(a,1-t),mul(b,t));}
static inline float clampf(float a,float l,float h){return a<l?l:a>h?h:a;}
static inline float sst(float a,float b,float x){float t=clampf((x-a)/(b-a),0,1);return t*t*(3-2*t);}
/* noise */
static inline uint32_t hsh(int x,int y,int z){uint32_t h=(uint32_t)x*374761393u+(uint32_t)y*668265263u+(uint32_t)z*2147483647u;h=(h^(h>>13))*1274126177u;h^=h>>16;h*=2246822519u;return h^(h>>13);}
static inline float h01(int x,int y,int z){return (hsh(x,y,z)&0xffffff)/16777216.f;}
static float vn(float x,float y,float z){int i=floorf(x),j=floorf(y),k=floorf(z);float a=x-i,b=y-j,c=z-k;a=a*a*a*(a*(a*6-15)+10);b=b*b*b*(b*(b*6-15)+10);c=c*c*c*(c*(c*6-15)+10);
 #define H(a,b,c) h01(i+a,j+b,k+c)
 return mixf(mixf(mixf(H(0,0,0),H(1,0,0),a),mixf(H(0,1,0),H(1,1,0),a),b),mixf(mixf(H(0,0,1),H(1,0,1),a),mixf(H(0,1,1),H(1,1,1),a),b),c)*2-1;}
static float fbm(float x,float y,float z,int o){float s=0,a=.5;for(int i=0;i<o;i++){s+=a*vn(x,y,z);x=x*2.03f+17.1f;y=y*2.03f+3.7f;z=z*2.03f+9.2f;a*=.5f;}return s;}
static void voro(float x,float y,float z,float*f1,float*f2,uint32_t*id){int i=floorf(x),j=floorf(y),k=floorf(z);*f1=*f2=9;for(int c=-1;c<=1;c++)for(int b=-1;b<=1;b++)for(int a=-1;a<=1;a++){int X=i+a,Y=j+b,Z=k+c;float px=X+.1f+.8f*h01(X,Y,Z),py=Y+.1f+.8f*h01(X+71,Y,Z),pz=Z+.1f+.8f*h01(X,Y+37,Z);float d=sqrtf((px-x)*(px-x)+(py-y)*(py-y)+(pz-z)*(pz-z));if(d<*f1){*f2=*f1;*f1=d;*id=hsh(X,Y,Z);}else if(d<*f2)*f2=d;}}
static uint64_t gs=88172645463325252ull;
static float R(){gs^=gs<<13;gs^=gs>>7;gs^=gs<<17;return (gs>>40)/16777216.f;}
/* mesh */
typedef struct{V p,n;float r,g,b,em,gl,fu;}Vx;
static Vx*vx;static int nv=0,cv=0;static int(*tr)[3];static int nt=0,ct=0;
static int av(Vx a){if(nv==cv){cv=cv?cv*2:1<<20;vx=realloc(vx,cv*sizeof(Vx));}vx[nv]=a;return nv++;}
static void at(int a,int b,int c){if(nt==ct){ct=ct?ct*2:1<<20;tr=realloc(tr,ct*12);}tr[nt][0]=a;tr[nt][1]=b;tr[nt][2]=c;nt++;}
static void smooth(int v0,int t0){for(int i=v0;i<nv;i++)vx[i].n=v(0,0,0);for(int t=t0;t<nt;t++){int*q=tr[t];V n=cross(sub(vx[q[1]].p,vx[q[0]].p),sub(vx[q[2]].p,vx[q[0]].p));for(int k=0;k<3;k++)vx[q[k]].n=add(vx[q[k]].n,n);}for(int i=v0;i<nv;i++)vx[i].n=nrm(vx[i].n);}
static Vx mk(V p,V c,float em,float gl,float fu){Vx a;a.p=p;a.n=v(0,1,0);a.r=c.x;a.g=c.y;a.b=c.z;a.em=em;a.gl=gl;a.fu=fu;return a;}
static float Q=1; // mesh density
static V CAM;
/* 草・葉・小枝：gl<0 は「透ける葉」 */
static void blade(V b,float h,float w,V dir,float lean,V c0,V c1){int v0=nv;V sd=nrm(cross(dir,v(0,1,0)));int n=5;for(int i=0;i<=n;i++){float t=(float)i/n;V p=add(b,add(v(0,h*t*(1-.35f*lean*t),0),mul(dir,h*lean*t*t)));float ww=w*(1-t*t*.95f);V c=mixv(c0,c1,t);av(mk(sub(p,mul(sd,ww)),c,0,-1,0));av(mk(add(p,mul(sd,ww)),c,0,-1,0));}
 int t0=nt;for(int i=0;i<n;i++){int a=v0+2*i;at(a,a+1,a+2);at(a+1,a+3,a+2);}smooth(v0,t0);}
static void leaf(V c,float L,float w,V d,V up,float curl,V col){d=nrm(d);V s=nrm(cross(d,up));up=cross(s,d);int v0=nv,t0=nt;int n=9,m=4;for(int i=0;i<=n;i++){float t=(float)i/n;float ww=w*powf(sinf(3.14159f*powf(t,.75f)),.8f)*(1+.10f*sinf(t*38));for(int j=-m;j<=m;j++){float u=(float)j/m;V p=add(c,add(mul(d,L*(t-.5f)),add(mul(s,ww*u),mul(up,curl*(u*u*w*1.3f+L*(t-.5f)*(t-.5f)*1.1f)))));float vein=(j==0?.75f:1)*(.85f+.3f*h01(i*3+j,(int)(L*1e5),nv&255));av(mk(p,mul(col,vein),0,-1,0));}}
 int N=2*m+1;for(int i=0;i<n;i++)for(int j=0;j<2*m;j++){int a=v0+i*N+j;at(a,a+1,a+N);at(a+1,a+N+1,a+N);}smooth(v0,t0);}
static void twig(V a,V b,float r,V col,int id){V ax=sub(b,a);float Ln=len(ax);ax=nrm(ax);V U=nrm(cross(ax,v(.1f,1,.2f))),W=cross(ax,U);int na=9,ns=Ln/.008f+2;if(ns>60)ns=60;int v0=nv,t0=nt;for(int j=0;j<=ns;j++){float t=(float)j/ns;V c=add(a,mul(ax,Ln*t));c=add(c,add(mul(U,.03f*Ln*fbm(t*3+id,id*.7f,1,3)*2),mul(W,.03f*Ln*fbm(t*3+id,id*.7f,8,3)*2)));for(int i=0;i<na;i++){float th=6.28318f*i/na;float rr=r*(1-.5f*t)*(1+.25f*vn(t*Ln*150,i*1.3f,id));av(mk(add(c,add(mul(U,cosf(th)*rr),mul(W,sinf(th)*rr))),mul(col,.8f+.4f*h01(i,j,id)),0,.03f,0));}}
 for(int j=0;j<ns;j++)for(int i=0;i<na;i++){int p=v0+j*na+i,q=v0+j*na+(i+1)%na;at(p,q,p+na);at(q,q+na,p+na);}smooth(v0,t0);}

static float gh(float x,float z){return .05f*fbm(x*.5f,z*.5f,1,3)+.02f*fbm(x*3,z*3,4,4)+.006f*fbm(x*18,z*18,2,3)+.012f*powf(fmaxf(0,-z-5),1.25f);}
static float gapx(float z){return z>-4.2f?1.05f+.10f*(-z-2):1.4f*expf((z+4.2f)*.5f)+.0f;}
static V WD={-.92f,0,.25f};
/* すすきの穂：しなる茎の先に、片側へ垂れる細い糸の束 */
static void plume(V b,float h,float s,float lean){V d=nrm(add(WD,mul(v(R()-.5f,0,R()-.5f),.9f)));
 V col=mul(v(.30f,.24f,.13f),.7f+.5f*R());int n=14;V p[15];for(int i=0;i<=n;i++){float t=(float)i/n;p[i]=add(b,add(v(0,h*t*(1-.10f*lean*t*t),0),mul(d,h*lean*.42f*t*t*t)));}
 for(int i=0;i<n;i++)twig(p[i],p[i+1],.0022f*(1-.5f*i/n),col,i);
 V tip=p[n],ax=nrm(sub(p[n],p[n-2]));int m=46;for(int k=0;k<m;k++){float t=(float)k/m;V o=add(tip,add(mul(ax,s*.30f*t),mul(d,s*.10f*t*t)));float a=6.283f*R();V side=nrm(add(mul(d,.9f+.6f*R()),v(.75f*cosf(a),.1f,.75f*sinf(a))));float L=s*(.75f-.35f*t)*(.7f+.6f*R());
  int v0=nv,t0=nt;int q=7;V up=ax;V sd=nrm(cross(side,v(.1f,1,0)));float w=.0016f+.0011f*R();V c0=v(.58f,.52f,.42f),c1=v(.80f,.76f,.68f);
  for(int i=0;i<=q;i++){float u=(float)i/q;V x=add(o,add(mul(up,L*.62f*u*(1-.62f*u)),add(mul(side,L*.62f*u),v(0,-L*.46f*u*u*u,0))));float ww=w*(.6f+1.3f*sinf(3.14f*powf(u,.8f)))*(1+.5f*vn(u*20,k,h*50));V c=mixv(c0,c1,u);av(mk(sub(x,mul(sd,ww)),c,1,-1,0));av(mk(add(x,mul(sd,ww)),c,1,-1,0));}
  for(int i=0;i<q;i++){int a0=v0+2*i;at(a0,a0+1,a0+2);at(a0+1,a0+3,a0+2);}smooth(v0,t0);}}
/* 長い葉：弓なりに垂れる */
static void lblade(V b,float h,float reach,float w,V d,V c0,V c1){int n=11,v0=nv,t0=nt;V sd=nrm(cross(d,v(0,1,0)));float tw=R()*1.2f-.6f;for(int i=0;i<=n;i++){float t=(float)i/n;float y=h*(2.1f*t-1.35f*t*t);V p=add(b,add(v(0,y,0),mul(d,reach*powf(t,1.35f))));float ww=w*(1-powf(t,2.2f))*(.55f+.9f*sinf(3.0f*fminf(1,t+.12f)));V s2=add(mul(sd,cosf(tw*t)),v(0,sinf(tw*t),0));V c=mixv(c0,c1,t);av(mk(sub(p,mul(s2,ww)),c,t*.7f,-1,0));av(mk(add(p,mul(s2,ww)),c,t*.7f,-1,0));}
 for(int i=0;i<n;i++){int a=v0+2*i;at(a,a+1,a+2);at(a+1,a+3,a+2);}smooth(v0,t0);}
static float SZ=1;
static void kabu(float x,float z){float far=sst(6,16,-z);float sz=SZ*(.8f+.45f*R());V b=v(x,gh(x,z)-.02f,z);
  int nl=(int)((95-55*far)*sz);for(int k=0;k<nl;k++){float t=6.28f*R(),q=.09f*sqrtf(R());V bb=add(b,v(q*cosf(t),0,q*sinf(t)));float t2=t+.9f*(R()-.5f);V d=nrm(add(v(cosf(t2),0,sinf(t2)),mul(WD,.35f)));float dr=R();lblade(bb,(.55f+.62f*R())*sz,(.30f+.55f*R())*sz,(.0040f+.0034f*R())*(1+.6f*far),d,mixv(v(.055f,.070f,.026f),v(.17f,.13f,.065f),dr*dr),mixv(v(.13f,.16f,.06f),v(.36f,.29f,.16f),dr));}
  int np=(int)(5+9*R());for(int k=0;k<np;k++){float t=6.28f*R(),q=.10f*sqrtf(R());plume(add(b,v(q*cosf(t),0,q*sinf(t))),(1.15f+.60f*R())*sz,(.26f+.10f*R())*sz*(1+.15f*far),.25f+.75f*R());}}
static void scene(){
 {int nx=900*Q,nz=1000*Q,v0=nv,t0=nt;for(int j=0;j<nz;j++)for(int i=0;i<nx;i++){float z=.2f-1.15f*(expf(3.6f*j/(nz-1))-1);float hw=1.6f+.62f*fabsf(z);float x=(2.f*i/(nx-1)-1)*hw;float n=fbm(x*7,z*7,3,4),m=fbm(x*40,z*40,6,3);V c=mixv(v(.060f,.045f,.030f),v(.15f,.115f,.075f),clampf(.5f+n+.7f*m,0,1));av(mk(v(x,gh(x,z),z),c,0,.02f,0));}
 for(int j=0;j<nz-1;j++)for(int i=0;i<nx-1;i++){int a=v0+j*nx+i;at(a,a+1,a+nx);at(a+1,a+nx+1,a+nx);}smooth(v0,t0);}
 // 足元の短い草と枯れ草
 for(int i=0;i<26000;i++){float z=-.7f-7.5f*powf(R(),1.5f);float x=(2*R()-1)*(.8f+.6f*-z);float hh=(.03f+.10f*R()*R())*(1+.8f*sst(.7f,1.6f,fabsf(x)));float dn=fbm(x*2,z*2,8,3);if(R()>.55f+1.4f*dn)continue;int nb=3+5*R();for(int k=0;k<nb;k++){float t=6.28f*R();V b=v(x+.03f*(R()-.5f),0,z+.03f*(R()-.5f));b.y=gh(b.x,b.z)-.003f;float dr=R();blade(b,hh*(.5f+R()),.0012f+.0014f*R(),nrm(add(v(cosf(t),0,sinf(t)),mul(WD,.6f))),.4f+.8f*R(),mixv(v(.06f,.07f,.025f),v(.20f,.16f,.08f),dr),mixv(v(.12f,.15f,.05f),v(.36f,.30f,.17f),dr));}}
 // 小石・枯れ葉
 for(int i=0;i<700;i++){float z=-.9f-5*powf(R(),1.4f),x=(2*R()-1)*(.8f+.5f*-z);V c=v(x,gh(x,z)+.006f,z);float L=.03f+.04f*R();float t=6.28f*R();leaf(c,L,L*.22f,v(cosf(t),.15f*(R()-.5f),sinf(t)),nrm(v(.7f*(R()-.5f),1,.7f*(R()-.5f))),.4f+R(),mul(v(.26f,.16f,.08f),.6f+.7f*R()));}
 // すすきの株
 int made=0;for(int i=0;i<9000&&made<760;i++){float z=-1.5f-26*powf(R(),1.9f);float x=(2*R()-1)*(1.0f+.62f*-z);if(z>-2.7f||fabsf(x)<gapx(z)+.25f*fbm(z*1.3f,x>0?3:9,0,2))continue;made++;kabu(x,z);}
 SZ=.95f;kabu(1.18f,-1.95f);kabu(-1.28f,-2.35f);SZ=.8f;kabu(-1.75f,-2.9f);kabu(1.75f,-2.9f);SZ=1;
 fprintf(stderr,"kabu %d\n",made);
}
/* BVH */
typedef struct{float lo[3],hi[3];int l,n;}Nd;static Nd*nd;static int nn=0;static int*ix;static float(*cen)[3];static float(*tb)[6];
static void bnd(int a,int b,Nd*N){for(int k=0;k<3;k++){N->lo[k]=1e30f;N->hi[k]=-1e30f;}for(int i=a;i<b;i++){float*q=tb[ix[i]];for(int k=0;k<3;k++){if(q[k]<N->lo[k])N->lo[k]=q[k];if(q[k+3]>N->hi[k])N->hi[k]=q[k+3];}}}
static float ar(float*l,float*h){float a=h[0]-l[0],b=h[1]-l[1],c=h[2]-l[2];return a<0?0:a*b+b*c+c*a;}
static void build(int id,int a,int b,int dep){Nd*N=&nd[id];bnd(a,b,N);int n=b-a;if(n<=4){N->l=a;N->n=n;return;}
 float cl[3]={1e30f,1e30f,1e30f},ch[3]={-1e30f,-1e30f,-1e30f};for(int i=a;i<b;i++)for(int k=0;k<3;k++){float c=cen[ix[i]][k];if(c<cl[k])cl[k]=c;if(c>ch[k])ch[k]=c;}
 float best=1e30f;int bk=-1,bs=0;enum{BN=16};for(int k=0;k<3;k++){float w=ch[k]-cl[k];if(w<1e-9f)continue;float lo[BN][3],hi[BN][3];int cn[BN];for(int i=0;i<BN;i++){cn[i]=0;for(int m=0;m<3;m++){lo[i][m]=1e30f;hi[i][m]=-1e30f;}}
  int step=n>200000?7:1;for(int i=a;i<b;i+=step){int t=ix[i];int s=(cen[t][k]-cl[k])/w*BN*.9999f;cn[s]++;for(int m=0;m<3;m++){if(tb[t][m]<lo[s][m])lo[s][m]=tb[t][m];if(tb[t][m+3]>hi[s][m])hi[s][m]=tb[t][m+3];}}
  float ra[BN];int rn[BN];float l[3]={1e30f,1e30f,1e30f},h[3]={-1e30f,-1e30f,-1e30f};int c=0;for(int i=BN-1;i>0;i--){for(int m=0;m<3;m++){l[m]=fminf(l[m],lo[i][m]);h[m]=fmaxf(h[m],hi[i][m]);}c+=cn[i];ra[i]=ar(l,h);rn[i]=c;}
  for(int m=0;m<3;m++){l[m]=1e30f;h[m]=-1e30f;}c=0;for(int i=0;i<BN-1;i++){for(int m=0;m<3;m++){l[m]=fminf(l[m],lo[i][m]);h[m]=fmaxf(h[m],hi[i][m]);}c+=cn[i];if(!c||!rn[i+1])continue;float s=ar(l,h)*c+ra[i+1]*rn[i+1];if(s<best){best=s;bk=k;bs=i;}}}
 int m;if(bk<0||dep>60)m=(a+b)/2;else{float w=ch[bk]-cl[bk];int i=a,j=b-1;while(i<=j){int s=(cen[ix[i]][bk]-cl[bk])/w*BN*.9999f;if(s<=bs)i++;else{int t=ix[i];ix[i]=ix[j];ix[j]=t;j--;}}m=i;if(m==a||m==b)m=(a+b)/2;}
 int L;
 #pragma omp atomic capture
 {L=nn;nn+=2;}
 N->l=L;N->n=0;
 if(n>50000){
 #pragma omp task
 build(L,a,m,dep+1);
 build(L+1,m,b,dep+1);
 #pragma omp taskwait
 }else{build(L,a,m,dep+1);build(L+1,m,b,dep+1);}}
typedef struct{float p[3],e1[3],e2[3];int t;}Tr;static Tr*tq;
typedef struct{float t,u,v;int id;}Hit;
static int isect(V o,V d,float tmax,Hit*h,int any){float O[3]={o.x,o.y,o.z},D[3]={d.x,d.y,d.z},I[3];for(int k=0;k<3;k++)I[k]=1/(fabsf(D[k])<1e-9f?1e-9f:D[k]);int st[80],sp=0,cur=0;int hit=0;h->t=tmax;
 for(;;){Nd*N=&nd[cur];if(N->n){for(int i=N->l;i<N->l+N->n;i++){Tr*q=&tq[i];float px=D[1]*q->e2[2]-D[2]*q->e2[1],py=D[2]*q->e2[0]-D[0]*q->e2[2],pz=D[0]*q->e2[1]-D[1]*q->e2[0];float det=q->e1[0]*px+q->e1[1]*py+q->e1[2]*pz;if(det==0)continue;float iv=1/det;float tx=O[0]-q->p[0],ty=O[1]-q->p[1],tz=O[2]-q->p[2];float u=(tx*px+ty*py+tz*pz)*iv;if(u<0||u>1)continue;float qx=ty*q->e1[2]-tz*q->e1[1],qy=tz*q->e1[0]-tx*q->e1[2],qz=tx*q->e1[1]-ty*q->e1[0];float w=(D[0]*qx+D[1]*qy+D[2]*qz)*iv;if(w<0||u+w>1)continue;float t=(q->e2[0]*qx+q->e2[1]*qy+q->e2[2]*qz)*iv;if(t>1e-5f&&t<h->t){h->t=t;h->u=u;h->v=w;h->id=q->t;hit=1;if(any)return 1;}}
   if(!sp)break;cur=st[--sp];continue;}
  float tn[2];for(int c=0;c<2;c++){Nd*M=&nd[N->l+c];float a=0,b=h->t;for(int k=0;k<3;k++){float t0=(M->lo[k]-O[k])*I[k],t1=(M->hi[k]-O[k])*I[k];float mn=t0<t1?t0:t1,mx=t0<t1?t1:t0;a=mn>a?mn:a;b=mx<b?mx:b;}tn[c]=a<=b*1.00001f?a:1e30f;}
  int n0=tn[0]<=tn[1]?0:1;if(tn[n0]>1e29f){if(!sp)break;cur=st[--sp];continue;}cur=N->l+n0;if(tn[1-n0]<1e29f)st[sp++]=N->l+1-n0;}
 return hit;}
typedef struct{V p,n,ng,c;float em,gl,fu;}Sf;
static void surf(Hit*h,V o,V d,Sf*s){int*q=tr[h->id];Vx*a=&vx[q[0]],*b=&vx[q[1]],*c=&vx[q[2]];float w=1-h->u-h->v,u=h->u,z=h->v;s->p=add(o,mul(d,h->t));s->n=nrm(add(mul(a->n,w),add(mul(b->n,u),mul(c->n,z))));s->ng=nrm(cross(sub(b->p,a->p),sub(c->p,a->p)));
 s->c=v(a->r*w+b->r*u+c->r*z,a->g*w+b->g*u+c->g*z,a->b*w+b->b*u+c->b*z);s->em=a->em*w+b->em*u+c->em*z;s->gl=a->gl*w+b->gl*u+c->gl*z;s->fu=a->fu*w+b->fu*u+c->fu*z;if(dot(s->ng,d)>0){s->ng=mul(s->ng,-1);}if(dot(s->n,s->ng)<0)s->n=mul(s->n,-1);}
static inline float r01(uint64_t*s){*s^=*s<<13;*s^=*s>>7;*s^=*s<<17;return (*s>>40)/16777216.f;}

enum{NLT=3};
static int cap(V o,V d,float tmax){ // 侍の影：円柱で代用
 float ox=o.x,oz=o.z+2.35f,a=d.x*d.x+d.z*d.z,b=ox*d.x+oz*d.z,c=ox*ox+oz*oz-.055f;float D=b*b-a*c;if(D<0||a<1e-6f)return 0;float t=(-b-sqrtf(D))/a;if(t<0||t>tmax)return 0;float y=o.y+t*d.y;return y>-.1f&&y<1.75f;}
static float lightAt(int l,Sf*s,V vd,uint64_t*rs,float*spec){V o;Hit h;*spec=0;int leafy=s->gl<-.5f;V d;float D=60,f=1;
 if(l==0){float a=6.2832f*r01(rs),z=2*r01(rs)-1,r=sqrtf(1-z*z),q=.13f*cbrtf(r01(rs));V lp=v(-1.25f+q*r*cosf(a),1.25f+q*z*1.6f,-.75f+q*r*sinf(a));d=sub(lp,s->p);D=len(d);d=mul(d,1/D);f=1/(D*D+.05f);if(cap(s->p,d,D))return 0;D-=.02f;}
 else if(l==1){V m=nrm(v(.10f,.50f,-1));d=nrm(add(m,mul(v(r01(rs)-.5f,r01(rs)-.5f,r01(rs)-.5f),.06f)));if(cap(s->p,d,9))return 0;}
 else{float a=6.2832f*r01(rs),z=r01(rs),r=sqrtf(1-z*z);d=v(r*cosf(a),z,r*sinf(a));f=1+1.5f*fmaxf(0,-d.z);}
 float c=dot(s->n,d);if(leafy){float back=c<0?.85f:1;c=fabsf(c)*back;c=.25f+.75f*c;}if(c<=0)return 0;o=add(s->p,mul(s->ng,dot(s->ng,d)<0?-3e-4f:3e-4f));if(isect(o,d,D,&h,1))return 0;
 if(l==1){V r=sub(d,mul(s->n,2*dot(d,s->n)));float k=fmaxf(0,dot(r,vd));*spec=(leafy?.05f:.012f)*powf(k,12)*6;}
 return c*f;}
int main(int ac,char**av_){int W=atoi(av_[1]),SP=atoi(av_[2]);Q=atof(av_[3]);char*out=av_[4];int H=W*1664/1024;CAM=v(0,1.05f,0);
 scene();fprintf(stderr,"tris %d\n",nt);
 ix=malloc(nt*4);cen=malloc(nt*12);tb=malloc((size_t)nt*24);nd=malloc(sizeof(Nd)*(2*(size_t)nt+4));
 for(int t=0;t<nt;t++){ix[t]=t;float*b=tb[t];for(int k=0;k<3;k++){b[k]=1e30f;b[k+3]=-1e30f;}for(int k=0;k<3;k++){float*p=(float*)&vx[tr[t][k]].p;for(int m=0;m<3;m++){if(p[m]<b[m])b[m]=p[m];if(p[m]>b[m+3])b[m+3]=p[m];}}for(int m=0;m<3;m++)cen[t][m]=(b[m]+b[m+3])*.5f;}
 nn=1;
 #pragma omp parallel
 #pragma omp single
 build(0,0,nt,0);
 tq=malloc(sizeof(Tr)*(size_t)nt);for(int i=0;i<nt;i++){int*q=tr[ix[i]];V a=vx[q[0]].p,b=sub(vx[q[1]].p,a),c=sub(vx[q[2]].p,a);Tr T={{a.x,a.y,a.z},{b.x,b.y,b.z},{c.x,c.y,c.z},ix[i]};tq[i]=T;}free(cen);free(tb);
 double t0=omp_get_wtime();float pt=6*3.14159f/180;V F=v(0,sinf(pt),-cosf(pt)),Rt=v(1,0,0),Up=v(0,cosf(pt),sinf(pt));
 enum{CH=9};float*im=calloc((size_t)W*H*CH,4); // 0-2 光 3-5 色 6 奥行き 7 ゆれやすさ 8 空
 int done=0;
 #pragma omp parallel for schedule(dynamic,2)
 for(int y=0;y<H;y++){uint64_t rs=0x9E3779B97F4A7C15ull*(y+1)^0x55;for(int i=0;i<8;i++)r01(&rs);
  for(int x=0;x<W;x++){float*P=&im[((size_t)y*W+x)*CH];V ch=v(0,0,0);float hit=0;for(int s=0;s<SP;s++){float px=((x+r01(&rs)*1.3f-.15f)/W*2-1)*.40f,py=(1-(y+r01(&rs)*1.3f-.15f)/H*2)*.65f;V d=add(F,add(mul(Rt,px),mul(Up,py)));V fp=add(CAM,mul(d,2.5f));float a=6.2832f*r01(&rs),r=.016f*sqrtf(r01(&rs));V o=add(CAM,add(mul(Rt,r*cosf(a)),mul(Up,r*sinf(a))));d=nrm(sub(fp,o));Hit h;
    if(!isect(o,d,80,&h,0)){P[8]+=1;P[6]+=1;continue;}hit++;Sf S;surf(&h,o,d,&S);V al=S.c;float lu=.3f*al.x+.59f*al.y+.11f*al.z;V tot=v(0,0,0);float Li[3];
    for(int l=0;l<3;l++){float sp;float e=lightAt(l,&S,d,&rs,&sp);Li[l]=e*lu+sp;tot=add(tot,mul(al,e+.02f));}
    {float a1=6.2832f*r01(&rs),u=r01(&rs),r1=sqrtf(u);V t=nrm(fabsf(S.n.y)<.9f?cross(S.n,v(0,1,0)):cross(S.n,v(1,0,0))),b=cross(S.n,t);V dd=nrm(add(add(mul(t,r1*cosf(a1)),mul(b,r1*sinf(a1))),mul(S.n,sqrtf(1-u))));Hit h2;V o2=add(S.p,mul(S.ng,3e-4f));if(dot(dd,S.ng)>0&&isect(o2,dd,5,&h2,0)){Sf Z;surf(&h2,o2,dd,&Z);for(int l=0;l<3;l++){float sp;float e=lightAt(l,&Z,dd,&rs,&sp);Li[l]+=e*lu*(.3f*Z.c.x+.59f*Z.c.y+.11f*Z.c.z);}}}
    for(int l=0;l<3;l++)P[l]+=fminf(Li[l],4);ch=add(ch,mul(tot,1/(.05f+tot.x+tot.y+tot.z)));P[6]+=clampf((-dot(sub(S.p,CAM),v(0,0,1)))/30,0,1);P[7]+=S.em;}
   float iv=1.f/SP;for(int k=0;k<CH;k++)P[k]*=iv;float cl=.3f*ch.x+.59f*ch.y+.11f*ch.z;if(cl>0){P[3]=ch.x/cl;P[4]=ch.y/cl;P[5]=ch.z/cl;}else P[3]=P[4]=P[5]=1;}
  #pragma omp atomic
  done++;
  if(done%200==0)fprintf(stderr,"%d/%d %.0fs\n",done,H,omp_get_wtime()-t0);}
 FILE*f=fopen(out,"wb");fwrite(im,4,(size_t)W*H*CH,f);fclose(f);return 0;}
