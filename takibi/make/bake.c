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
static V CAM,TGT;
/* heat: 炎の中心からどれだけ近いか */
static float heat(V p){float r=sqrtf(p.x*p.x*.85f+p.z*p.z);float h=clampf(p.y,0,1);float rr=.30f-.30f*h; return sst(rr+.11f,rr-.05f,r);}
static float gh(float x,float z){float r=sqrtf(x*x*.9f+z*z);float h=.03f*fbm(x*1.3f,z*1.3f,1,4)+.012f*fbm(x*9,z*9,5,4)+.004f*fbm(x*45,z*45,2,3);
 float pit=sst(.52f,.25f,r);h=mixf(h,.012f+.028f*sst(.4f,0,r)+.014f*fbm(x*22,z*22,8,5)+.006f*fbm(x*80,z*80,3,4),pit);return h;}
static void ground(){
 int nx=1900*Q,nz=2100*Q;int v0=nv,t0=nt;
 for(int j=0;j<nz;j++)for(int i=0;i<nx;i++){
  float s=2.f*i/(nx-1)-1,t=2.f*j/(nz-1)-1;
  float x=.62f*sinhf(s*2.9f)/1.f, z=.25f+(t>0? .55f*sinhf(t*1.75f): .62f*sinhf(t*3.45f));
  float r=sqrtf(x*x*.9f+z*z);float pit=sst(.50f,.32f,r+.05f*fbm(x*8,z*8,3,3));
  float n=fbm(x*30,z*30,4,4),m=fbm(x*5,z*5,7,4),f=vn(x*260,z*260,3);
  V soil=mixv(v(.085f,.055f,.034f),v(.17f,.115f,.072f),clampf(.5f+n*1.1f+m*.5f,0,1));soil=mul(soil,.85f+.3f*f);
  float ag=clampf(.5f+1.5f*n+.8f*m,0,1);V ash=mixv(v(.05f,.045f,.042f),v(.42f,.39f,.36f),ag*.85f+.1f*f);
  V c=mixv(soil,ash,pit);
  float soot=sst(.75f,.45f,r)*(1-pit);c=mul(c,1-.5f*soot);
  float em=0;float ht=sst(.33f,.06f,r);float e=fbm(x*26,z*26,21,4);em=ht*sst(.05f,.38f,e+.25f*ht)*(1-ag*.6f);
  av(mk(v(x,gh(x,z),z),c,em*.9f,.02f,ht*.8f));}
 for(int j=0;j<nz-1;j++)for(int i=0;i<nx-1;i++){int a=v0+j*nx+i;at(a,a+nx,a+1);at(a+1,a+nx,a+nx+1);}
 smooth(v0,t0);
}
/* 球を細かく割ったもの（UV球ではなく立方体球） */
typedef void(*DispF)(V dir,void*u,V*p,V*c,float*em,float*gl,float*fu);
static void blob(int n,DispF f,void*u){
 int v0=nv,t0=nt;if(n<2)n=2;
 for(int s=0;s<6;s++){int b=nv;for(int j=0;j<=n;j++)for(int i=0;i<=n;i++){float a=tanf((2.f*i/n-1)*.7853982f),c=tanf((2.f*j/n-1)*.7853982f);V d;
   switch(s){case 0:d=v(1,c,-a);break;case 1:d=v(-1,c,a);break;case 2:d=v(a,1,-c);break;case 3:d=v(a,-1,c);break;case 4:d=v(a,c,1);break;default:d=v(-a,c,-1);}
   V p,col;float em=0,gl=.02f,fu=0;f(nrm(d),u,&p,&col,&em,&gl,&fu);av(mk(p,col,em,gl,fu));}
  for(int j=0;j<n;j++)for(int i=0;i<n;i++){int a=b+j*(n+1)+i;at(a,a+1,a+n+1);at(a+1,a+n+2,a+n+1);}}
 // 継ぎ目の法線をそろえる：位置から求め直す
 smooth(v0,t0);
 int N=(n+1);for(int s=0;s<6;s++)for(int j=0;j<N;j++)for(int i=0;i<N;i++){if(i&&j&&i<n&&j<n)continue;Vx*q=&vx[v0+s*N*N+j*N+i];
  V sum=v(0,0,0);for(int s2=0;s2<6;s2++){for(int k=0;k<N;k++){int e[4]={k,k+n*N,k*N,k*N+n};for(int m=0;m<4;m++){Vx*w=&vx[v0+s2*N*N+e[m]];V d=sub(w->p,q->p);if(dot(d,d)<1e-12f)sum=add(sum,w->n);}}}
  q->fu+=0;q->gl+=0; q->r+=0; V nn=nrm(sum);  // 一時的に色へ触らず保存
  q->n=nn;}
}
typedef struct{V c;float r;V sc;int id;int np;V pl[14];float pd[14];float yaw;}Stone;
static void stoneF(V d,void*u,V*p,V*c,float*em,float*gl,float*fu){Stone*s=u;
 float k=60,acc=0;for(int i=0;i<s->np;i++){float dn=dot(d,s->pl[i]);if(dn>.05f){float t=s->pd[i]/dn;acc+=powf(t,-14.f);}}acc+=powf(1.08f,-14.f);(void)k;
 float r=powf(acc,-1/14.f);
 V q=mul(d,r);float o=s->id*7.3f;
 float big=fbm(q.x*2.2f+o,q.y*2.2f,q.z*2.2f,4)*.12f,fi=fbm(q.x*11+o,q.y*11,q.z*11,5)*.026f;
 float cr=fabsf(fbm(q.x*3+o,q.y*3+5,q.z*3,3));float crack=sst(.03f,0,cr)*.022f;
 r+=big+fi-crack;q=mul(d,r);
 V l=v(q.x*s->sc.x,q.y*s->sc.y,q.z*s->sc.z);float cy=cosf(s->yaw),sy=sinf(s->yaw);l=v(l.x*cy-l.z*sy,l.y,l.x*sy+l.z*cy);
 *p=add(s->c,mul(l,s->r));
 float g=fbm(q.x*6+o,q.y*6,q.z*6,5),sp=vn(q.x*70+o,q.y*70,q.z*70),h=h01(s->id,5,9);
 V a=mixv(v(.20f,.185f,.165f),v(.30f,.245f,.19f),h);V col=mul(a,.85f+.9f*g+.22f*sp);
 float r0=sqrtf(p->x*p->x*.9f+p->z*p->z);float soot=sst(.60f,.44f,r0+.10f*g)*sst(-.02f,.06f,p->y+.03f);col=mul(col,1-.82f*soot);
 float dirt=sst(.035f,.0f,p->y-gh(p->x,p->z)+.02f*g);col=mixv(col,v(.11f,.075f,.05f),dirt*.8f);
 *c=v(clampf(col.x,.008f,.6f),clampf(col.y,.008f,.6f),clampf(col.z,.008f,.6f));*gl=.03f;*em=0;*fu=0;}
static V rdir(){float z=2*R()-1,a=6.2831853f*R(),r=sqrtf(1-z*z);return v(r*cosf(a),z,r*sinf(a));}
static void stone(V c,float r,V sc,int id,int n){Stone s;s.c=c;s.r=r;s.sc=sc;s.id=id;s.np=11;s.yaw=R()*6.28f;for(int i=0;i<s.np;i++){s.pl[i]=rdir();s.pd[i]=.74f+.24f*R();}blob(n,stoneF,&s);}
/* 炭 */
static void coalF(V d,void*u,V*p,V*c,float*em,float*gl,float*fu){Stone*s=u;float acc=powf(1.1f,-16.f);for(int i=0;i<s->np;i++){float dn=dot(d,s->pl[i]);if(dn>.05f)acc+=powf(s->pd[i]/dn,-16.f);}
 float r=powf(acc,-1/16.f);float o=s->id*3.1f;V q=mul(d,r);float n=fbm(q.x*4+o,q.y*4,q.z*4,4);r+=n*.13f;
 float f1,f2;uint32_t id;voro(q.x*2.1f+o,q.y*2.1f,q.z*2.1f,&f1,&f2,&id);float ck=sst(.09f,.0f,f2-f1);r-=ck*.07f;q=mul(d,r);
 V l=v(q.x*s->sc.x,q.y*s->sc.y,q.z*s->sc.z);float cy=cosf(s->yaw),sy=sinf(s->yaw);l=v(l.x*cy-l.z*sy,l.y,l.x*sy+l.z*cy);*p=add(s->c,mul(l,s->r));
 float r0=sqrtf(p->x*p->x*.85f+p->z*p->z),ht=sst(.42f,.10f,r0);
 float ash=sst(-.05f,.35f,fbm(q.x*3+o,q.y*3+9,q.z*3,4)+.35f*d.y-.1f);
 V col=mixv(v(.018f,.016f,.015f),v(.40f,.375f,.35f),ash*.46f);col=mul(col,1+.35f*fbm(q.x*9,q.y*9,q.z*9,4));
 float hn=fbm(p->x*9+3,p->y*9,p->z*9,3);
 float hot=clampf(ht*1.25f+hn*.9f-.25f+.35f*(h01(s->id,1,2)-.5f),0,1.2f);
 {float hm=fbm(p->x*50+o,p->y*50,p->z*50,4);float hh=clampf(hot+hm*.7f-.25f,0,1);*em=hh*hh*(.55f*sst(.5f,-.6f,d.y)+.9f*ck+.30f*(1-ash))*(1-.7f*ash*(1-ck));}*c=col;*gl=.05f;*fu=ht*.7f;}
static void coal(V c,float r,V sc,int id,int n){Stone s;s.c=c;s.r=r;s.sc=sc;s.id=id;s.np=8;s.yaw=R()*6.28f;for(int i=0;i<s.np;i++){s.pl[i]=rdir();s.pd[i]=.66f+.3f*R();}blob(n,coalF,&s);}
/* 薪 */
typedef struct{V a,b;float r;int id;int split;float sth,cut;float bend;}Log;
static float burn(V p){float r=sqrtf(p.x*p.x*.85f+p.z*p.z);return sst(.40f,.24f,r+.10f*fbm(p.x*9,p.y*9,p.z*9,3))*sst(.75f,.5f,p.y);}
static V LU,LW;
static void logPt(Log*L,V ax,V U,V W,float Ln,float s,float th,float rs,int cap,V*p,V*c,float*em,float*gl,float*fu){
 float o=L->id*13.7f;V ctr=add(L->a,mul(ax,s));float bx=sinf(s/Ln*3.1416f);ctr=add(ctr,mul(U,L->bend*bx));
 float ct=cosf(th),st=sinf(th);V rd=add(mul(U,ct),mul(W,st));
 float r=L->r*(1+.10f*fbm(ct*1.2f+o,st*1.2f,s*4,3)+.05f*fbm(ct*2+o,st*2,s*14,3));
 int flat=0;float fd=0;if(L->split){float cc=cosf(th-L->sth);if(cc>.02f){float lim=L->cut*L->r/cc;if(lim<r){fd=r-lim;flat=1;r=lim;}}}
 V p0=add(ctr,mul(rd,r));float bn=burn(p0);
 float ta=th*L->r; // 円周方向の長さ
 float ws=ta+.004f*vn(ta*60,s*40,o);
 float col_n=fbm(ct*3+o,st*3,s*22,4);
 V col;float h=0,e=0,g=.03f,f=0;
 if(!flat){ // 樹皮：縦に長い割れ目
  float f1,f2;uint32_t id;float X=ct*L->r*62+o,Z=st*L->r*62,Y=s*17+1.2f*vn(X*.6f,s*30,Z*.6f);voro(X,Y,Z,&f1,&f2,&id);float gap=sst(.30f,.02f,f2-f1);
  float rg=1-fabsf(fbm(ct*L->r*95+o,st*L->r*95,s*26,4))*2.2f;
  h=.0042f*(1-gap)+.0022f*rg+.0012f*fbm(ct*L->r*400,st*L->r*400,s*160,3);
  V b1=mixv(v(.105f,.068f,.045f),v(.25f,.18f,.125f),clampf(.45f+col_n*1.2f+.35f*((id>>8&255)/255.f-.5f)+.25f*rg-.2f,0,1));col=mul(b1,1-.62f*gap);
 }else{ // 割った面：木目
  float across=r*sinf(th-L->sth);float gr=fbm(across*190+o,s*7,3,4)+.5f*fbm(across*600+o,s*16,5,3);
  h=.0024f*gr+.0025f*fbm(across*40,s*9,o,3);
  col=mixv(v(.24f,.145f,.075f),v(.46f,.31f,.175f),clampf(.55f+gr*1.1f+.3f*col_n,0,1));}
 // 焦げ：四角く割れた炭の面
 {float cir=6.2831853f*L->r;int nc=(int)(cir/.017f+.5f);float X=ct*L->r*52+o+3,Z=st*L->r*52,Y=s*38;
  float wx=.95f*fbm(ct*L->r*30+o,st*L->r*30,s*19,4),wy=1.25f*fbm(ct*L->r*34+o,st*L->r*34+9,s*20,4);
  nc=nc*3/4;if(nc<4)nc=4;float cu=th/6.2831853f*nc+wx;int ci=(int)floorf(cu);float cf=cu-ci;ci=((ci%nc)+nc)%nc;float du=fminf(cf,1-cf);
  float ry=s/(.016f+.030f*h01(ci,L->id,3))+h01(ci,L->id,8)*9+wy;int ri=(int)floorf(ry);float rf=ry-ri;float dv=fminf(rf,1-rf)*1.3f;
  float wv=.5f+.9f*h01(ci,ri,L->id);float edge=fminf(du*1.25f,dv*(.8f+.4f*wv));edge=edge*1.6f;float ck=sst(.13f+.10f*fbm(ct*L->r*60+o,st*L->r*60,s*40,2),.0f,edge)*(.55f+.45f*h01(ri,ci,7+L->id));uint32_t id=hsh(ci,ri,L->id);
  float dome=sst(0,.55f,edge);float hc=.0040f*dome-.0055f*ck+.0016f*fbm(X*3,Y*1.2f,Z*3,4)+.0040f*((id>>7&255)/255.f-.5f)+.0012f*fbm(ct*L->r*300,st*L->r*300,s*60,3);
  float ashn=sst(.08f,.42f,fbm(p0.x*24+o,p0.y*24,p0.z*24,4)+.12f*rd.y);
  V cc=mixv(v(.013f,.012f,.0115f),v(.27f,.25f,.235f),ashn*.26f*(.4f+.8f*((id>>15&255)/255.f)));cc=mul(cc,1+.4f*vn(X*9,Y*9,Z*9));
  float hz=heat(p0),hn=fbm(p0.x*8+o,p0.y*8,p0.z*8,4),hm=fbm(p0.x*45+o,p0.y*45,p0.z*45,4);float under=clampf(.5f-.75f*rd.y,0,1);
  float hot=clampf(hz*(.35f+.75f*under)+hn*1.5f+hm*.5f-.32f,0,1)*bn;float core=sst(.09f,.0f,edge);
  e=hot*hot*(1.5f*core+.45f*ck)+.55f*sst(.55f,1.0f,hot)*under*(.4f+.6f*clampf(.5f+hm*1.6f,0,1));
  e*=1-.6f*sst(.28f,.42f,p0.y);
  float rim=sst(.05f,.35f,bn)*sst(.75f,.4f,bn);
  h=mixf(h,hc,bn);col=mixv(col,cc,sst(.15f,.6f,bn));col=mul(col,1-.55f*rim);g=mixf(.03f,.10f,bn);f=bn*sst(.12f,.6f,hz);}
 float R1=(r+h);if(cap){R1*=rs;}
 *p=add(ctr,mul(rd,R1));
 if(cap){ // 木口：年輪と放射状の割れ
  float rr=rs*r;float an=th+.15f*vn(rr*60,o,1);float ring=.5f+.5f*sinf(rr*1500+3*vn(ct*3,st*3,o)+2*fbm(ct*rr*60,st*rr*60,o,3));
  float ry=powf(fabsf(sinf(an*3.5f+o+.6f*vn(rr*80,3,o))),.25f);float crk=sst(.62f,.25f,ry)*sst(.08f,.5f,rs);
  V w=mixv(v(.33f,.21f,.115f),v(.50f,.35f,.205f),ring*.6f+.4f*(.5f+col_n));w=mul(w,1-.75f*crk);w=mixv(w,v(.09f,.06f,.04f),sst(.86f,.93f,rs));
  float dirty=.5f+.5f*fbm(ct*rr*40+o,st*rr*40,2,4);w=mul(w,.6f+.55f*dirty);
  float bb=sst(.1f,.5f,bn);V cc=mul(v(.02f,.018f,.017f),1+col_n);col=mixv(w,cc,bb);
  float hz=heat(p0);e=bb*sst(.45f,.95f,hz*.7f+.9f*fbm(ct*rr*60+o,st*rr*60,4,4))*(.15f+.7f*crk)*sst(.40f,.20f,p->y);
  float d=-.004f*crk+.0015f*ring*.5f+.004f*fbm(ct*rr*50,st*rr*50,o,3)-.006f*sst(.85f,1,rs);*p=add(*p,mul(ax,(cap==1?-1:1)*d));f=bb*.8f;}
 *c=v(clampf(col.x,.006f,.7f),clampf(col.y,.006f,.7f),clampf(col.z,.006f,.7f));*em=clampf(e,0,1.4f);*gl=g;*fu=f;}
static void logm(Log*L){V ax=sub(L->b,L->a);float Ln=len(ax);ax=nrm(ax);V U=nrm(cross(ax,v(.13f,.2f,1)));V W=cross(ax,U);
 int na=2*3.14159f*L->r/.0011f*Q,ns=Ln/.0014f*Q;if(na<24)na=24;int v0=nv,t0=nt;
 for(int j=0;j<=ns;j++)for(int i=0;i<na;i++){V p,c;float e,g,f;logPt(L,ax,U,W,Ln,Ln*j/ns,6.2831853f*i/na,1,0,&p,&c,&e,&g,&f);av(mk(p,c,e,g,f));}
 for(int j=0;j<ns;j++)for(int i=0;i<na;i++){int a=v0+j*na+i,b=v0+j*na+(i+1)%na;at(a,b,a+na);at(b,b+na,a+na);}
 smooth(v0,t0);
 for(int e=1;e<=2;e++){int v1=nv,t1=nt;int nr=L->r/.0012f*Q;if(nr<6)nr=6;for(int j=0;j<=nr;j++)for(int i=0;i<na;i++){V p,c;float em,g,f;logPt(L,ax,U,W,Ln,e==1?0:Ln,6.2831853f*i/na,(float)j/nr,e,&p,&c,&em,&g,&f);av(mk(p,c,em,g,f));}
  for(int j=0;j<nr;j++)for(int i=0;i<na;i++){int a=v1+j*na+i,b=v1+j*na+(i+1)%na;if(e==1){at(a,a+na,b);at(b,a+na,b+na);}else{at(a,b,a+na);at(b,b+na,a+na);}}smooth(v1,t1);}
}
static float segd(V p1,V q1,V p2,V q2,V*c1,V*c2,float*s_,float*t_){V d1=sub(q1,p1),d2=sub(q2,p2),r=sub(p1,p2);float a=dot(d1,d1),e=dot(d2,d2),f=dot(d2,r),c=dot(d1,r),b=dot(d1,d2),den=a*e-b*b;float s=den>1e-9f?clampf((b*f-c*e)/den,0,1):0,t=(b*s+f)/e;if(t<0){t=0;s=clampf(-c/a,0,1);}else if(t>1){t=1;s=clampf((b-c)/a,0,1);}*c1=add(p1,mul(d1,s));*c2=add(p2,mul(d2,t));*s_=s;*t_=t;return len(sub(*c1,*c2));}
/* 草・葉・小枝：gl<0 は「透ける葉」 */
static void blade(V b,float h,float w,V dir,float lean,V c0,V c1){int v0=nv;V sd=nrm(cross(dir,v(0,1,0)));int n=5;for(int i=0;i<=n;i++){float t=(float)i/n;V p=add(b,add(v(0,h*t*(1-.35f*lean*t),0),mul(dir,h*lean*t*t)));float ww=w*(1-t*t*.95f);V c=mixv(c0,c1,t);av(mk(sub(p,mul(sd,ww)),c,0,-1,0));av(mk(add(p,mul(sd,ww)),c,0,-1,0));}
 int t0=nt;for(int i=0;i<n;i++){int a=v0+2*i;at(a,a+1,a+2);at(a+1,a+3,a+2);}smooth(v0,t0);}
static void leaf(V c,float L,float w,V d,V up,float curl,V col){d=nrm(d);V s=nrm(cross(d,up));up=cross(s,d);int v0=nv,t0=nt;int n=9,m=4;for(int i=0;i<=n;i++){float t=(float)i/n;float ww=w*powf(sinf(3.14159f*powf(t,.75f)),.8f)*(1+.10f*sinf(t*38));for(int j=-m;j<=m;j++){float u=(float)j/m;V p=add(c,add(mul(d,L*(t-.5f)),add(mul(s,ww*u),mul(up,curl*(u*u*w*1.3f+L*(t-.5f)*(t-.5f)*1.1f)))));float vein=(j==0?.75f:1)*(.85f+.3f*h01(i*3+j,(int)(L*1e5),nv&255));av(mk(p,mul(col,vein),0,-1,0));}}
 int N=2*m+1;for(int i=0;i<n;i++)for(int j=0;j<2*m;j++){int a=v0+i*N+j;at(a,a+1,a+N);at(a+1,a+N+1,a+N);}smooth(v0,t0);}
static void twig(V a,V b,float r,V col,int id){V ax=sub(b,a);float Ln=len(ax);ax=nrm(ax);V U=nrm(cross(ax,v(.1f,1,.2f))),W=cross(ax,U);int na=9,ns=Ln/.008f+2;if(ns>60)ns=60;int v0=nv,t0=nt;for(int j=0;j<=ns;j++){float t=(float)j/ns;V c=add(a,mul(ax,Ln*t));c=add(c,add(mul(U,.03f*Ln*fbm(t*3+id,id*.7f,1,3)*2),mul(W,.03f*Ln*fbm(t*3+id,id*.7f,8,3)*2)));for(int i=0;i<na;i++){float th=6.28318f*i/na;float rr=r*(1-.5f*t)*(1+.25f*vn(t*Ln*150,i*1.3f,id));av(mk(add(c,add(mul(U,cosf(th)*rr),mul(W,sinf(th)*rr))),mul(col,.8f+.4f*h01(i,j,id)),0,.03f,0));}}
 for(int j=0;j<ns;j++)for(int i=0;i<na;i++){int p=v0+j*na+i,q=v0+j*na+(i+1)%na;at(p,q,p+na);at(q,q+na,p+na);}smooth(v0,t0);}
static void trunk(float x,float z,float r,int id){float d=len(sub(v(x,1,z),CAM));int na=clampf(6.28f*r/(.0028f*d/3)*Q,24,900),ns=clampf(4.4f/(.004f*d/3)*Q,40,1500);int v0=nv,t0=nt;float lx=.05f*(R()-.5f),lz=.05f*(R()-.5f);for(int j=0;j<=ns;j++){float y=-.1f+4.5f*j/ns;float fl=1+.5f*expf(-y*5);for(int i=0;i<na;i++){float th=6.28318f*i/na,c=cosf(th),s=sinf(th);float f1,f2;uint32_t q;voro(c*r*26+id*9,y*7+.8f*vn(c*4,y*5,s*4+id),s*r*26,&f1,&f2,&q);float gap=sst(.35f,.03f,f2-f1);float rr=r*fl*(1+.06f*fbm(c*1.5f+id,y*1.2f,s*1.5f,3)-y*.02f)+.012f*(1-gap)+.004f*fbm(c*r*90,y*40,s*r*90,3);float k=clampf(.5f+fbm(c*3+id,y*6,s*3,4)+.3f*((q>>9&255)/255.f-.5f),0,1);V col=mul(mixv(v(.09f,.065f,.048f),v(.20f,.155f,.115f),k),1-.6f*gap);av(mk(v(x+lx*y+c*rr,y,z+lz*y+s*rr),col,0,.02f,0));}}
 for(int j=0;j<ns;j++)for(int i=0;i<na;i++){int p=v0+j*na+i,q=v0+j*na+(i+1)%na;at(p,p+na,q);at(q,p+na,q+na);}smooth(v0,t0);}
static Log LG[16];static int nL=0;
static void addL(V a,V b,float r,int split,float sth,float cut,float bend){Log l={a,b,r,nL+1,split,sth,cut,bend};LG[nL++]=l;}
static void scene(){
 ground();
 // 薪（組み上げてから、めり込みを押し戻す）
 addL(v(-.41f,.062f,-.12f),v(.43f,.062f,-.20f),.062f,0,0,0,.006f);
 addL(v(-.45f,.055f,.17f),v(.04f,.060f,-.01f),.056f,1,2.2f,.30f,0);
 addL(v(.42f,.050f,.23f),v(-.07f,.24f,-.16f),.055f,0,0,0,-.006f);
 addL(v(-.27f,.045f,.31f),v(.17f,.35f,-.12f),.047f,0,0,0,.008f);
 addL(v(-.35f,.045f,-.30f),v(.07f,.43f,-.02f),.042f,1,.9f,.35f,0);
 addL(v(.36f,.040f,-.30f),v(-.04f,.48f,-.06f),.037f,0,0,0,.006f);
 addL(v(.13f,.018f,.34f),v(-.01f,.25f,.03f),.018f,0,0,0,.006f);
 addL(v(.02f,.016f,.36f),v(.23f,.05f,.10f),.014f,0,0,0,.004f);
 addL(v(-.15f,.016f,.10f),v(.12f,.05f,.24f),.016f,0,0,0,.004f);
 for(int it=0;it<200;it++)for(int i=0;i<nL;i++)for(int j=i+1;j<nL;j++){V c1,c2;float s,t;float d=segd(LG[i].a,LG[i].b,LG[j].a,LG[j].b,&c1,&c2,&s,&t);float need=(LG[i].r+LG[j].r)*.95f;if(d<need){V n=d>1e-5f?mul(sub(c1,c2),1/d):v(0,1,0);float pu=(need-d)*.25f;LG[i].a=add(LG[i].a,mul(n,pu*(1-s)));LG[i].b=add(LG[i].b,mul(n,pu*s));LG[j].a=sub(LG[j].a,mul(n,pu*(1-t)));LG[j].b=sub(LG[j].b,mul(n,pu*t));}
   if(LG[i].a.y<LG[i].r*.8f)LG[i].a.y=LG[i].r*.8f;if(LG[j].a.y<LG[j].r*.8f)LG[j].a.y=LG[j].r*.8f;}
 for(int i=0;i<nL;i++){logm(&LG[i]);fprintf(stderr,"log %d a %.2f %.2f %.2f b %.2f %.2f %.2f\n",i,LG[i].a.x,LG[i].a.y,LG[i].a.z,LG[i].b.x,LG[i].b.y,LG[i].b.z);}
 // 石の輪
 int ns=13;for(int i=0;i<ns;i++){float a=6.28318f*(i+.18f*(R()-.5f))/ns+.12f;float rr=.575f+.03f*(R()-.5f);float fr=sst(.2f,.9f,sinf(a));float s=(.112f+.030f*R())*(1-.20f*fr);V c=v(rr*1.06f*cosf(a),0,rr*sinf(a)+.03f*fr);c.y=gh(c.x,c.z)+s*(.38f-.14f*fr);V sc=v(1.12f+.25f*R(),(.70f+.22f*R())*(1-.2f*fr),.86f+.2f*R());stone(c,s,sc,i+1,(int)(170*Q));}
 for(int i=0;i<9;i++){float a=6.283f*R();float rr=.74f+.5f*R();float s=.022f+.03f*R();V c=v(rr*cosf(a),0,rr*sinf(a));c.y=gh(c.x,c.z)+s*.3f;stone(c,s,v(1.2f,.7f,1),40+i,(int)(50*Q)+6);}
 // 炭
 for(int i=0;i<620;i++){float a=6.283f*R(),rr=.42f*powf(R(),.62f);float s=.008f+.017f*R()*R()+.004f;if(rr<.25f)s*=1.15f;V c=v(rr*cosf(a),0,rr*sinf(a));c.y=gh(c.x,c.z)+s*(.35f+.9f*R()*(rr<.28f));coal(c,s,v(1+.5f*R(),.7f+.4f*R(),.8f+.4f*R()),i+100,(int)(s*900*Q)+5);}
 for(int i=0;i<900;i++){float a=6.283f*R(),rr=.24f+.27f*R();float s=.0025f+.006f*R()*R();V c=v(rr*cosf(a),0,rr*sinf(a));c.y=gh(c.x,c.z)+s*.3f;coal(c,s,v(1+.6f*R(),.6f+.4f*R(),.8f+.4f*R()),i+2000,(int)(s*700*Q)+4);}
 // 小石
 for(int i=0;i<2600;i++){float a=6.283f*R(),rr=.62f+2.3f*powf(R(),1.4f);float s=.0025f+.007f*R()*R()*R();V c=v(rr*cosf(a),0,rr*sinf(a));if(c.z>1.7f)continue;c.y=gh(c.x,c.z)+s*.3f;stone(c,s,v(1.1f,.75f,1),1000+i,7);}
 // 枯れ葉
 V lc[4]={v(.30f,.155f,.06f),v(.22f,.11f,.05f),v(.36f,.22f,.09f),v(.16f,.085f,.045f)};
 for(int i=0;i<1500;i++){float a=6.283f*R(),rr=.70f+3.6f*powf(R(),1.3f);V c=v(rr*cosf(a),0,rr*sinf(a));if(c.z>1.75f)continue;c.y=gh(c.x,c.z)+.004f+.010f*R();float L=.030f+.035f*R();V up=nrm(v(.7f*(R()-.5f),1,.7f*(R()-.5f)));float t=6.28f*R();leaf(c,L,L*(.2f+.1f*R()),v(cosf(t),.25f*(R()-.5f),sinf(t)),up,.25f+.9f*R(),mul(lc[(int)(R()*3.99f)],.7f+.6f*R()));}
 // 小枝と松葉
 for(int i=0;i<230;i++){float a=6.283f*R(),rr=.68f+2.6f*powf(R(),1.2f);V c=v(rr*cosf(a),0,rr*sinf(a));if(c.z>1.7f)continue;float t=6.28f*R(),L=.05f+.16f*R()*R();V e=add(c,v(L*cosf(t),0,L*sinf(t)));float r=.0014f+.003f*R()*R();if(sqrtf(e.x*e.x*.9f+e.z*e.z)<.70f)continue;c.y=gh(c.x,c.z)+r+.002f;e.y=gh(e.x,e.z)+r+.002f+.015f*R();twig(c,e,r,mul(v(.17f,.115f,.075f),.6f+.8f*R()),i);}
 for(int i=0;i<9000;i++){float a=6.283f*R(),rr=.64f+1.9f*powf(R(),1.2f);V c=v(rr*cosf(a),0,rr*sinf(a));if(c.z>1.6f)continue;float t=6.28f*R(),L=.03f+.03f*R();V d=v(cosf(t),0,sinf(t));V e=add(c,mul(d,L));c.y=gh(c.x,c.z)+.0025f;e.y=gh(e.x,e.z)+.003f+.008f*R();V s=mul(v(-d.z,0,d.x),.0006f);V col=mul(v(.28f,.15f,.065f),.6f+.7f*R());int q=nv;av(mk(sub(c,s),col,0,-1,0));av(mk(add(c,s),col,0,-1,0));av(mk(sub(e,s),col,0,-1,0));av(mk(add(e,s),col,0,-1,0));int t0=nt;at(q,q+1,q+2);at(q+1,q+3,q+2);smooth(q,t0);}
 // 草むら：石の外側から奥へ
 for(int i=0;i<5200;i++){float x=(R()*2-1)*3.6f,z=1.5f-7*powf(R(),1.15f);float r=sqrtf(x*x*.9f+z*z);if(r<.78f)continue;float dn=fbm(x*1.3f+4,z*1.3f,9,3);float pr=sst(.75f,1.7f,r+1.1f*dn);if(R()>pr)continue;
  int nb=7+16*R();float hh=(.035f+.075f*R())*(1+.9f*sst(1.2f,3,r));for(int k=0;k<nb;k++){float t=6.28f*R(),q=.03f*R();V b=v(x+q*cosf(t),0,z+q*sinf(t));b.y=gh(b.x,b.z)-.003f;float t2=6.28f*R();float dry=R();V c0=mixv(v(.05f,.07f,.022f),v(.20f,.155f,.07f),dry*dry),c1=mixv(v(.11f,.15f,.045f),v(.34f,.27f,.13f),dry*dry);blade(b,hh*(.5f+.8f*R()),.0011f+.0012f*R(),v(cosf(t2),0,sinf(t2)),.25f+.7f*R(),c0,c1);}}
 // 奥の木と茂み
 float T[][3]={{-1.45f,-2.3f,.15f},{1.75f,-2.0f,.125f},{-.62f,-3.7f,.13f},{.72f,-3.3f,.10f},{-2.6f,-3.2f,.18f},{2.8f,-3.6f,.17f},{.12f,-5.4f,.15f},{1.6f,-5.0f,.16f},{-1.7f,-5.2f,.15f},{-3.7f,-5.4f,.2f},{3.9f,-5.6f,.2f},{-.6f,-7.2f,.17f},{.95f,-7.6f,.17f},{2.7f,-7.2f,.17f},{-2.7f,-7.5f,.17f},{-1.0f,-9,.18f},{.3f,-9.4f,.18f},{2.0f,-9.4f,.2f}};
 for(int i=0;i<18;i++)trunk(T[i][0],T[i][1],T[i][2],i+1);
 float B[][4]={{-1.05f,-1.75f,.30f,0},{1.15f,-1.55f,.26f,0},{-2.1f,-1.9f,.42f,0},{2.3f,-1.6f,.38f,0},{.25f,-2.9f,.36f,0},{-1.0f,-3.1f,.42f,0},{1.6f,-3.2f,.48f,0},{-2.4f,-4.2f,.6f,0},{.6f,-4.6f,.55f,0},{2.6f,-4.8f,.65f,0},{-.7f,-5.4f,.6f,0}};
 for(int i=0;i<11;i++){int n=2600;for(int k=0;k<n;k++){V d=rdir();if(d.y<-.1f)d.y=-d.y;float rr=B[i][2]*(.35f+.65f*powf(R(),.45f))*(1+.5f*fbm(d.x*2.4f+i*5,d.y*2.4f,d.z*2.4f,3));V p=v(B[i][0]+d.x*rr*1.25f,d.y*rr*1.1f+.02f,B[i][1]+d.z*rr);V dd=nrm(add(d,mul(rdir(),.8f)));float L=.028f+.026f*R();leaf(p,L*(1+.15f*i),L*.24f*(1+.15f*i),dd,nrm(add(v(0,1,0),mul(rdir(),.6f))),.3f,mul(mixv(v(.055f,.085f,.028f),v(.12f,.14f,.05f),R()),.7f+.6f*R()));}
  for(int k=0;k<40;k++){V d=rdir();d.y=fabsf(d.y)+.3f;d=nrm(d);twig(v(B[i][0],0,B[i][1]),add(v(B[i][0],0,B[i][1]),mul(d,B[i][2])),.004f,v(.1f,.07f,.05f),k+i*50);}}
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
enum{NLT=7};
static const V LC[5]={{-.17f,.21f,.03f},{.0f,.20f,.09f},{.17f,.21f,.03f},{.0f,.47f,.02f},{.0f,.78f,.0f}};
static const V LE[5]={{.09f,.12f,.12f},{.09f,.11f,.10f},{.09f,.12f,.12f},{.11f,.12f,.10f},{.07f,.16f,.07f}};
static float lightAt(int l,Sf*s,V vd,uint64_t*rs,float*spec){V o=add(s->p,mul(s->ng,3e-4f));Hit h;*spec=0;int leafy=s->gl<-.5f;
 if(l==6){ // 月と夜空
  V m=nrm(v(-.55f,.75f,-.35f));V d;float w;if(r01(rs)<.5f){d=nrm(add(m,mul(v(r01(rs)-.5f,r01(rs)-.5f,r01(rs)-.5f),.08f)));w=1.0f;}else{float a=6.2832f*r01(rs),z=r01(rs),r=sqrtf(1-z*z);d=v(r*cosf(a),z,r*sinf(a));w=1.1f;}
  float c=dot(s->n,d);if(leafy){if(c<0)c=-c*.6f;}if(c<=0)return 0;if(dot(s->ng,d)<0)o=sub(s->p,mul(s->ng,3e-4f));if(isect(o,d,20,&h,1))return 0;return c*w;}
 V lp;float I=1,cl=1;
 if(l==5){float a=6.2832f*r01(rs),r=.30f*sqrtf(r01(rs));lp=v(r*cosf(a),.07f,r*sinf(a));}
 else{float a=6.2832f*r01(rs),z=2*r01(rs)-1,r=sqrtf(1-z*z),q=cbrtf(r01(rs));lp=add(LC[l],v(LE[l].x*q*r*cosf(a),LE[l].y*q*z,LE[l].z*q*r*sinf(a)));}
 V d=sub(lp,s->p);float D2=dot(d,d),D=sqrtf(D2);d=mul(d,1/D);if(l==5){cl=clampf(-d.y,0,1)*1.6f+.12f;}
 float c=dot(s->n,d);float back=1;if(leafy){if(c<0){c=-c;back=.65f;}}if(c<=0)return 0;if(dot(s->ng,d)<0)o=sub(s->p,mul(s->ng,3e-4f));
 if(D>.012f&&isect(o,d,D-.01f,&h,1))return 0;
 float fall=I*cl/(D2+.014f)*.16f;
 if(!leafy&&s->gl>0){V hv=nrm(sub(d,vd));float nh=dot(s->n,hv);if(nh>0){float k=s->gl>.06f?46:18;*spec=s->gl*(k+2)*.16f*powf(nh,k)*c*fall;}}
 return c*back*fall;}
int main(int ac,char**av_){int N=atoi(av_[1]),SP=atoi(av_[2]);Q=atof(av_[3]);char*out=av_[4];float ZM=ac>5?atof(av_[5]):1,ZX=ac>6?atof(av_[6]):0,ZY=ac>7?atof(av_[7]):0;CAM=v(0,1.15f,2.70f);TGT=v(0,.40f,0);
 scene();fprintf(stderr,"verts %d tris %d\n",nv,nt);
 ix=malloc(nt*4);cen=malloc(nt*12);tb=malloc(nt*24);nd=malloc(sizeof(Nd)*(2*(size_t)nt+4));
 #pragma omp parallel for
 for(int t=0;t<nt;t++){ix[t]=t;float*b=tb[t];for(int k=0;k<3;k++){b[k]=1e30f;b[k+3]=-1e30f;}for(int k=0;k<3;k++){float*p=(float*)&vx[tr[t][k]].p;for(int m=0;m<3;m++){if(p[m]<b[m])b[m]=p[m];if(p[m]>b[m+3])b[m+3]=p[m];}}for(int m=0;m<3;m++)cen[t][m]=(b[m]+b[m+3])*.5f;}
 nn=1;
 #pragma omp parallel
 #pragma omp single
 build(0,0,nt,0);
 tq=malloc(sizeof(Tr)*nt);
 #pragma omp parallel for
 for(int i=0;i<nt;i++){int*q=tr[ix[i]];V a=vx[q[0]].p,b=sub(vx[q[1]].p,a),c=sub(vx[q[2]].p,a);Tr T={{a.x,a.y,a.z},{b.x,b.y,b.z},{c.x,c.y,c.z},ix[i]};tq[i]=T;}
 free(cen);free(tb);double t0=omp_get_wtime();fprintf(stderr,"bvh nodes %d\n",nn);
 V F=nrm(sub(TGT,CAM));V Rt=nrm(cross(F,v(0,1,0)));V Up=cross(Rt,F);float D0=len(sub(TGT,CAM));float HW=1.4f/D0;
 enum{CH=14};float*im=calloc((size_t)N*N*CH,4); // 0-6 光, 7-9 色, 10 赤熱, 11 奥行き, 12 燃える面, 13 前面の薪
 int done=0;
 #pragma omp parallel for schedule(dynamic,2)
 for(int y=0;y<N;y++){uint64_t rs=0x9E3779B97F4A7C15ull*(y+1)^0x1234567;for(int i=0;i<8;i++)r01(&rs);
  for(int x=0;x<N;x++){float*P=&im[((size_t)y*N+x)*CH];V chr=v(0,0,0);
   for(int s=0;s<SP;s++){float px=(((x+r01(&rs)*1.4f-.2f)/N*2-1)*ZM+ZX)*HW,py=((1-(y+r01(&rs)*1.4f-.2f)/N*2)*ZM+ZY)*HW;V d=add(F,add(mul(Rt,px),mul(Up,py)));V fp=add(CAM,mul(d,D0*.985f));float a=6.2832f*r01(&rs),r=.013f*sqrtf(r01(&rs));V o=add(CAM,add(mul(Rt,r*cosf(a)),mul(Up,r*sinf(a))));d=nrm(sub(fp,o));
    Hit h;if(!isect(o,d,30,&h,0)){float g=.10f+.10f*clampf(d.y*2+.3f,0,1);P[6]+=g;chr=add(chr,mul(v(.8f,.95f,1.1f),g*.2f));P[11]+=-3;continue;}
    Sf S;surf(&h,o,d,&S);float Li[NLT];V alb=S.c;float al=.3f*alb.x+.59f*alb.y+.11f*alb.z;V tot=v(0,0,0);
    for(int l=0;l<NLT;l++){float sp;float e=lightAt(l,&S,d,&rs,&sp);Li[l]=e*al+sp;float w=l==4||l==6?.3f:1;tot=add(tot,add(mul(alb,e*w),mul(v(1,1,1),sp*w)));}
    // 1回の照り返し
    {float a1=6.2832f*r01(&rs),u=r01(&rs),r1=sqrtf(u);V t=nrm(fabsf(S.n.y)<.9f?cross(S.n,v(0,1,0)):cross(S.n,v(1,0,0))),b=cross(S.n,t);V dd=nrm(add(add(mul(t,r1*cosf(a1)),mul(b,r1*sinf(a1))),mul(S.n,sqrtf(1-u))));Hit h2;V o2=add(S.p,mul(S.ng,3e-4f));if(dot(dd,S.ng)>0&&isect(o2,dd,6,&h2,0)){Sf Z;surf(&h2,o2,dd,&Z);for(int l=0;l<NLT;l++){float sp;float e=lightAt(l,&Z,dd,&rs,&sp);V c=v(Z.c.x*alb.x*e,Z.c.y*alb.y*e,Z.c.z*alb.z*e);Li[l]+=(.3f*c.x+.59f*c.y+.11f*c.z);tot=add(tot,c);}
      Li[5]+=Z.em*1.5f*al;}}
    for(int l=0;l<NLT;l++)P[l]+=fminf(Li[l],2.5f);
    float tl=.3f*tot.x+.59f*tot.y+.11f*tot.z;V cn=tl>1e-6f?mul(tot,1/tl):mul(alb,1/al);chr=add(chr,mul(cn,fminf(tl,.5f)+1e-4f));
    P[10]+=S.em;P[11]+=clampf(-(dot(sub(S.p,TGT),F)),-3,3);P[12]+=S.fu;}
   float iv=1.f/SP;for(int k=0;k<CH;k++)P[k]*=iv;float cl=.3f*chr.x+.59f*chr.y+.11f*chr.z;if(cl>0){P[7]=chr.x/cl;P[8]=chr.y/cl;P[9]=chr.z/cl;}else P[7]=P[8]=P[9]=1;}
  #pragma omp atomic
  done++;
  if(done%256==0)fprintf(stderr,"%d/%d %.0fs\n",done,N,omp_get_wtime()-t0);}
 FILE*f=fopen(out,"wb");fwrite(im,4,(size_t)N*N*CH,f);fclose(f);return 0;}
