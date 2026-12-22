#include <stdio.h>
#include <stdlib.h>
#include <math.h>
#include <string.h>
typedef struct{float x,y,z;}v3;typedef struct{v3 a,b;int l,r,s,n;}nd;
static v3*V;static int(*T)[3];static int*O;static nd*N;static int nn;static v3*C;
static int ax;static int cmp(const void*a,const void*b){float d=((float*)&C[*(int*)a])[ax]-((float*)&C[*(int*)b])[ax];return d<0?-1:d>0;}
static int build(int s,int n){int k=nn++;nd*q=&N[k];v3 a={1e9,1e9,1e9},b={-1e9,-1e9,-1e9};for(int i=s;i<s+n;i++)for(int j=0;j<3;j++){v3 p=V[T[O[i]][j]];a.x=fminf(a.x,p.x);a.y=fminf(a.y,p.y);a.z=fminf(a.z,p.z);b.x=fmaxf(b.x,p.x);b.y=fmaxf(b.y,p.y);b.z=fmaxf(b.z,p.z);}
 q->a=a;q->b=b;q->s=s;q->n=n;q->l=-1;if(n<=4)return k;v3 d={b.x-a.x,b.y-a.y,b.z-a.z};ax=d.x>d.y?(d.x>d.z?0:2):(d.y>d.z?1:2);qsort(O+s,n,4,cmp);int l=build(s,n/2),r=build(s+n/2,n-n/2);N[k].l=l;N[k].r=r;return k;}
static v3 sb(v3 a,v3 b){return(v3){a.x-b.x,a.y-b.y,a.z-b.z};}static float dt(v3 a,v3 b){return a.x*b.x+a.y*b.y+a.z*b.z;}static v3 cr(v3 a,v3 b){return(v3){a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x};}
static float hit(v3 o,v3 d,float md){int st[64],sp=0;st[sp++]=0;float best=md;v3 iv={1/d.x,1/d.y,1/d.z};while(sp){nd*q=&N[st[--sp]];float x0=(q->a.x-o.x)*iv.x,x1=(q->b.x-o.x)*iv.x,y0=(q->a.y-o.y)*iv.y,y1=(q->b.y-o.y)*iv.y,z0=(q->a.z-o.z)*iv.z,z1=(q->b.z-o.z)*iv.z;
 float t0=fmaxf(fmaxf(fminf(x0,x1),fminf(y0,y1)),fminf(z0,z1)),t1=fminf(fminf(fmaxf(x0,x1),fmaxf(y0,y1)),fmaxf(z0,z1));if(t1<fmaxf(t0,0)||t0>best)continue;if(q->l>=0){st[sp++]=q->l;st[sp++]=q->r;continue;}
 for(int i=q->s;i<q->s+q->n;i++){int*t=T[O[i]];v3 e1=sb(V[t[1]],V[t[0]]),e2=sb(V[t[2]],V[t[0]]),p=cr(d,e2);float D=dt(e1,p);if(fabsf(D)<1e-14f)continue;D=1/D;v3 s=sb(o,V[t[0]]);float u=dt(s,p)*D;if(u<0||u>1)continue;v3 r=cr(s,e1);float w=dt(d,r)*D;if(w<0||u+w>1)continue;float h=dt(e2,r)*D;if(h>1e-5f&&h<best)best=h;}}return best;}
int main(int c,char**v){FILE*f=fopen(v[1],"rb");int h[4];fread(h,4,4,f);V=malloc(h[0]*12);T=malloc(h[1]*12);v3*Q=malloc(h[2]*12),*M=malloc(h[2]*12);float md;fread(V,12,h[0],f);fread(T,12,h[1],f);fread(Q,12,h[2],f);fread(M,12,h[2],f);fread(&md,4,1,f);
 O=malloc(h[1]*4);C=malloc(h[1]*12);N=malloc(h[1]*2*sizeof(nd));for(int i=0;i<h[1];i++){O[i]=i;v3 a=V[T[i][0]],b=V[T[i][1]],d=V[T[i][2]];C[i]=(v3){a.x+b.x+d.x,a.y+b.y+d.y,a.z+b.z+d.z};}build(0,h[1]);
 unsigned char*R=malloc(h[2]);int K=h[3];
#pragma omp parallel for schedule(dynamic,256)
 for(int i=0;i<h[2];i++){v3 n=M[i],t=fabsf(n.x)<.7?(v3){1,0,0}:(v3){0,1,0},b=cr(n,t);float l=1/sqrtf(dt(b,b)+1e-20f);b=(v3){b.x*l,b.y*l,b.z*l};t=cr(b,n);v3 o={Q[i].x+n.x*4e-4f,Q[i].y+n.y*4e-4f,Q[i].z+n.z*4e-4f};float s=0;float j=fmodf(i*.61803f,1);
  for(int k=0;k<K;k++){float u=(k+.5f)/K,a=6.2831853f*fmodf(k*.61803399f+j,1),r=sqrtf(u),z=sqrtf(1-u);v3 d={t.x*r*cosf(a)+b.x*r*sinf(a)+n.x*z,t.y*r*cosf(a)+b.y*r*sinf(a)+n.y*z,t.z*r*cosf(a)+b.z*r*sinf(a)+n.z*z};float q=hit(o,d,md);s+=q>=md?1:powf(q/md,.8f)*.75f;}R[i]=(unsigned char)(s/K*255);}
 f=fopen(v[2],"wb");fwrite(R,1,h[2],f);fclose(f);return 0;}
