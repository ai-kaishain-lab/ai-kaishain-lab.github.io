// 手（合掌の左手）と、柄を握るこぶしを形の式から作り、三角形の網にする
#include <stdio.h>
#include <stdlib.h>
#include <math.h>
#include <string.h>
#include <stdint.h>
typedef struct{float x,y,z;}V;
static V v(float a,float b,float c){V r={a,b,c};return r;}
static V add(V a,V b){return v(a.x+b.x,a.y+b.y,a.z+b.z);}static V sub(V a,V b){return v(a.x-b.x,a.y-b.y,a.z-b.z);}static V mul(V a,float s){return v(a.x*s,a.y*s,a.z*s);}
static float dot(V a,V b){return a.x*b.x+a.y*b.y+a.z*b.z;}static float len(V a){return sqrtf(dot(a,a));}static V nrm(V a){return mul(a,1/(len(a)+1e-12f));}
static float cl(float a,float l,float h){return a<l?l:a>h?h:a;}static float mix(float a,float b,float t){return a+(b-a)*t;}static float sst(float a,float b,float x){float t=cl((x-a)/(b-a),0,1);return t*t*(3-2*t);}
static float smin(float a,float b,float k){float h=fmaxf(k-fabsf(a-b),0)/k;return fminf(a,b)-h*h*k*.25f;}
static float smax(float a,float b,float k){return -smin(-a,-b,k);}
static float cap(V p,V a,V b,float ra,float rb){V pa=sub(p,a),ba=sub(b,a);float h=cl(dot(pa,ba)/dot(ba,ba),0,1);return len(sub(pa,mul(ba,h)))-mix(ra,rb,h);}
static float ell(V p,V c,V r){V q=sub(p,c);float k0=len(v(q.x/r.x,q.y/r.y,q.z/r.z)),k1=len(v(q.x/(r.x*r.x),q.y/(r.y*r.y),q.z/(r.z*r.z)));return k0*(k0-1)/(k1+1e-9f);}
static int MODE;static int gmat;static float nailg;
/* 指1本：関節のふくらみつき */
static float finger(V p,V*j,float*r,V nd,int nail,float*nm){float d=9;for(int i=0;i<3;i++)d=smin(d,cap(p,j[i],j[i+1],r[i],r[i+1]),.004f);
 for(int i=1;i<3;i++){{V q=sub(p,add(j[i],mul(nd,r[i]*.10f)));V ax=nrm(sub(j[i+1],j[i-1]));float al=dot(q,ax);V pr=sub(q,mul(ax,al*.55f));d=smin(d,len(pr)-r[i]*.99f,.009f);}} // 節
 if(nail){V ax=nrm(sub(j[3],j[2]));V c=add(j[3],add(mul(ax,-r[3]*.25f),mul(nd,r[3]*.55f)));V q=sub(p,c);V sd=v(ax.y*nd.z-ax.z*nd.y,ax.z*nd.x-ax.x*nd.z,ax.x*nd.y-ax.y*nd.x);float a=dot(q,ax)/(r[3]*1.02f),b=dot(q,sd)/(r[3]*.80f),h=dot(q,nd);float e=powf(fabsf(a),3)+powf(fabsf(b),3);float top=r[3]*.60f*(1-.45f*b*b)-r[3]*.06f*(a*a);float dn=fmaxf(h-top,(powf(e,.333f)-1)*r[3]*.7f);if(h>0){float od=d;d=smin(d,smax(dn,-(h+r[3]*.3f),.0006f),.0006f);if(d<od-.00012f||dn<.0003f)*nm=1;}
  }
 return d;}
static float palmHand(V p){ // 手のひらは +x、指は +y、親指側が +z（見る側）
 float d=9;nailg=0;
 // 手のひら
 V q=p;float y=q.y;float th=mix(.0150f,.0112f,sst(-.03f,.05f,y));float wz=mix(.031f,.0405f,sst(-.055f,.03f,y));float cx=-.0125f+.0015f*sst(.0f,.05f,y);
 {float ax=(q.x-cx)/th,az=(q.z+.004f)/wz;float e=powf(powf(fabsf(ax),2.5f)+powf(fabsf(az),2.9f),1/2.7f);float s=(e-1)*th*.9f;d=smax(s,smax(y-.046f,-y-.075f,.02f),.018f);}
 d=smin(d,ell(p,v(-.0085f,-.018f,.020f),v(.0165f,.034f,.0185f)),.016f); // 親指の付け根のふくらみ
 d=smin(d,ell(p,v(-.0085f,-.022f,-.026f),v(.0145f,.036f,.0140f)),.016f); // 小指側
 // 指
 float zb[4]={.0265f,.0065f,-.0135f,-.0320f},L[4]={.073f,.081f,.075f,.058f},rr[4]={.0099f,.0102f,.0098f,.0087f},yb[4]={.043f,.047f,.043f,.034f},fan[4]={-.028f,-.006f,.012f,.030f},bend[4]={.02f,.05f,.06f,.03f};
 for(int f=0;f<4;f++){V j[4];float r[4]={rr[f]*1.05f,rr[f]*.985f,rr[f]*.92f,rr[f]*.80f};float seg[3]={.46f,.29f,.25f};float an=-.05f-bend[f];j[0]=v(-.0118f,yb[f],zb[f]);for(int i=0;i<3;i++){j[i+1]=add(j[i],mul(nrm(v(sinf(an),cosf(an),fan[f])),L[f]*seg[i]-(i==2?r[3]*.6f:0)));an+=.085f+.02f*i;}
  float nm=0;float df=finger(p,j,r,nrm(v(-1,.05f,.10f)),1,&nm);if(df<d&&nm)nailg=nm;d=smin(d,df,.0030f);
  d=smin(d,ell(p,add(j[0],v(-.0025f,-.003f,0)),v(.0095f,.0125f,.0092f)),.008f);} // こぶしの骨
 // 親指：手前に立つ。爪は見る側
 {V j[4]={v(-.0100f,-.040f,.024f),v(-.0095f,-.004f,.0375f),v(-.0085f,.030f,.0425f),v(-.0070f,.0530f,.0415f)};float r[4]={.0155f,.0126f,.0114f,.0098f};float nm=0;float df=finger(p,j,r,nrm(v(-.42f,.02f,1)),1,&nm);if(df<d&&nm)nailg=nm;d=smin(d,df,.0060f);}
 // 手首と前腕（やや外へ開く）
 {V a=v(-.0125f,-.062f,-.003f),b=v(-.040f,-.30f,-.030f);V pa=sub(p,a),ba=sub(b,a);float h=dot(pa,ba)/dot(ba,ba);float hc=cl(h,-.05f,1);V c=add(a,mul(ba,hc));V e=sub(p,c);float rx=mix(.0195f,.036f,sst(0,1,hc)),rz=mix(.0285f,.041f,sst(0,1,hc));float s=(len(v(e.x/rx,e.y/.03f,e.z/rz))-1)*rx*.9f;d=smin(d,s,.022f);}
 // 腱と骨の筋
 for(int f=0;f<4;f++){float zz=mix(zb[f]*.45f,zb[f],sst(-.05f,.045f,y));float g=expf(-(p.z-zz)*(p.z-zz)/(.0028f*.0028f))*sst(-.05f,-.01f,y)*(1-sst(.03f,.05f,y));if(p.x<cx)d-=.0011f*g;}
 gmat=0;
 // 袖口（布）
 {V a=v(-.036f,-.118f,-.010f),b=v(-.080f,-.32f,-.035f);V ba=sub(b,a),pa=sub(p,a);float h=dot(pa,ba)/dot(ba,ba);V c=add(a,mul(ba,h));V e=sub(p,c);float an=atan2f(e.z,e.x);float R=.047f+.034f*h+.0035f*sinf(an*5+h*7)+.0022f*sinf(an*9-h*11+1);float s=fabsf(len(v(e.x,0,e.z*.86f))-R)-.0036f;s=smax(s,-(h+.03f*sinf(an*2+.6f))*len(ba),.003f);s=smax(s,(h-1)*len(ba),.002f);if(s<d){d=s;gmat=2;}}
 return d;}
static float fist(V p){ // 柄は y軸。+z が刃の側（相手側）、+x が手首の側
 float d=9;gmat=0;nailg=0;
 for(int f=0;f<4;f++){float y0=.030f-.0198f*f;float rr[4]={.0094f,.0098f,.0095f,.0084f};float r=rr[f];float R=.0195f+r*.93f;float a0=1.15f-.03f*f,a1[4]={.02f,-1.30f,-2.45f,0};V j[4];j[0]=v((R+.0065f)*sinf(a0),y0+.001f,(R+.0065f)*cosf(a0));for(int i=0;i<3;i++){float a=a1[i];float rad=R+(i==0?.0050f:i==1?.0010f:-.001f);j[i+1]=v(rad*sinf(a),y0-.0012f*i,rad*cosf(a));}float rs[4]={r*1.12f,r*1.04f,r*.95f,r*.86f};float nm=0;float df=9;for(int i=0;i<3;i++)df=smin(df,cap(p,j[i],j[i+1],rs[i],rs[i+1]),.0045f);d=smin(d,df,.0024f);}
 // 手の甲と手のひら（手甲の布で覆う）
 float back;{V c=v(.047f,.001f,-.004f);float ca=cosf(.75f),sa=sinf(.75f);V q=sub(p,c);V l=v(q.x*ca-q.z*sa,q.y,q.x*sa+q.z*ca);float e=powf(powf(fabsf(l.x/.0165f),2.6f)+powf(fabsf(l.y/.0425f),2.8f)+powf(fabsf(l.z/.043f),2.6f),1/2.7f);back=(e-1)*.0165f;}
 float wr;{V a=v(.055f,-.004f,-.034f),b=v(.082f,-.018f,-.092f);wr=cap(p,a,b,.0265f,.0245f);}
 back=smin(back,wr,.026f);
 d=smin(d,back,.0100f);
 // 親指
 {V j[4]={v(.034f,.012f,-.034f),v(.004f,.026f,-.0335f),v(-.0225f,.028f,-.0205f),v(-.0300f,.024f,-.0015f)};float r[4]={.0140f,.0118f,.0106f,.0088f};float df=9;for(int i=0;i<3;i++)df=smin(df,cap(p,j[i],j[i+1],r[i],r[i+1]),.005f);d=smin(d,df,.006f);}
 {float an=atan2f(p.y,p.z);float s=back-.0016f-.0006f*sinf(p.z*420+p.y*160);float cut=(p.x*.45f+p.z*.95f)-.075f;(void)an;s=smax(s,cut,.002f);if(s<d){d=s;gmat=2;}} // 手甲
 return d;}
static float sdf(V p){return MODE?fist(p):palmHand(p);}
static V grad(V p){float e=.00035f;return nrm(v(sdf(v(p.x+e,p.y,p.z))-sdf(v(p.x-e,p.y,p.z)),sdf(v(p.x,p.y+e,p.z))-sdf(v(p.x,p.y-e,p.z)),sdf(v(p.x,p.y,p.z+e))-sdf(v(p.x,p.y,p.z-e))));}
int main(int c,char**a){MODE=atoi(a[1]);float h=atof(a[2]);V lo=MODE?v(-.05f,-.065f,-.125f):v(-.150f,-.235f,-.095f),hi=MODE?v(.125f,.065f,.055f):v(.046f,.145f,.080f);
 int nx=(hi.x-lo.x)/h+1,ny=(hi.y-lo.y)/h+1,nz=(hi.z-lo.z)/h+1;float*g=malloc(4l*nx*ny*nz);int*id=malloc(4l*nx*ny*nz);
 #define I(i,j,k) (((size_t)(k)*ny+(j))*nx+(i))
 for(int k=0;k<nz;k++)for(int j=0;j<ny;j++)for(int i=0;i<nx;i++){g[I(i,j,k)]=sdf(v(lo.x+i*h,lo.y+j*h,lo.z+k*h));id[I(i,j,k)]=-1;}
 V*P=malloc(sizeof(V)*2000000);int n=0;
 for(int k=0;k<nz-1;k++)for(int j=0;j<ny-1;j++)for(int i=0;i<nx-1;i++){float q[8];int m=0;for(int b=0;b<8;b++){q[b]=g[I(i+(b&1),j+(b>>1&1),k+(b>>2&1))];if(q[b]<0)m|=1<<b;}if(!m||m==255)continue;V s=v(0,0,0);int e=0;for(int b=0;b<8;b++)for(int ax=0;ax<3;ax++){int b2=b|(1<<ax);if(b2==b)continue;if((q[b]<0)==(q[b2]<0))continue;float t=q[b]/(q[b]-q[b2]);V p=v(b&1,b>>1&1,b>>2&1);if(ax==0)p.x+=t;else if(ax==1)p.y+=t;else p.z+=t;s=add(s,p);e++;}s=mul(s,1.f/e);V p=v(lo.x+(i+s.x)*h,lo.y+(j+s.y)*h,lo.z+(k+s.z)*h);for(int t=0;t<3;t++){V nn=grad(p);p=sub(p,mul(nn,sdf(p)*.8f));}id[I(i,j,k)]=n;P[n++]=p;}
 int*T=malloc(4*12000000);int nt=0;
 for(int k=1;k<nz-1;k++)for(int j=1;j<ny-1;j++)for(int i=1;i<nx-1;i++){float q=g[I(i,j,k)];for(int ax=0;ax<3;ax++){float r=g[I(i+(ax==0),j+(ax==1),k+(ax==2))];if((q<0)==(r<0))continue;int A,B,C,D;if(ax==0){A=id[I(i,j-1,k-1)];B=id[I(i,j,k-1)];C=id[I(i,j,k)];D=id[I(i,j-1,k)];}else if(ax==1){A=id[I(i-1,j,k-1)];B=id[I(i-1,j,k)];C=id[I(i,j,k)];D=id[I(i,j,k-1)];}else{A=id[I(i-1,j-1,k)];B=id[I(i,j-1,k)];C=id[I(i,j,k)];D=id[I(i-1,j,k)];}if(A<0||B<0||C<0||D<0)continue;int f=q<0;int w[6]={A,f?B:C,f?C:B,A,f?C:D,f?D:C};memcpy(T+nt,w,24);nt+=6;}}
 FILE*o=fopen(a[3],"wb");int hd[2]={n,nt};fwrite(hd,4,2,o);
 for(int i=0;i<n;i++){V nn=grad(P[i]);sdf(P[i]);int mat=gmat;int nl=nailg>0&&!mat;float occ=0;for(int s=0;s<48;s++){float z=1-2*(s+.5f)/48,an=s*2.399963f,rr=sqrtf(1-z*z);V d=v(rr*cosf(an),rr*sinf(an),z);float co=dot(d,nn);if(co<.05f)continue;float t=.003f,vis=1;for(int k=0;k<9;k++){float q=sdf(add(P[i],mul(d,t)));vis=fminf(vis,cl(q/(t*.35f)+.15f,0,1));t+=fmaxf(q,.0022f);if(t>.07f)break;}occ+=co*vis;}
  occ/=12.f;int16_t p[3]={P[i].x*1e5f,P[i].y*1e5f,P[i].z*1e5f};int8_t m[4]={nn.x*127,nn.y*127,nn.z*127,0};uint8_t q[2]={cl(occ,0,1)*255,mat?2:nl};fwrite(p,2,3,o);fwrite(m,1,3,o);fwrite(q,1,2,o);uint8_t z0=0;fwrite(&z0,1,1,o);}
 for(int i=0;i<nt;i++){uint16_t u=T[i];fwrite(&u,2,1,o);}fclose(o);fprintf(stderr,"mode%d v%d t%d\n",MODE,n,nt/3);return n>65535;}
