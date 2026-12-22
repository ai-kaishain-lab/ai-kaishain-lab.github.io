/* © 2026 会社員のAI実験室 https://ai-kaishain-lab.github.io/
   真剣白刃取りの映像。判定やルールはページ側にあり、ここは「いまの状態を絵にする」だけ。
   背景＝光源ごとに計算しておいた すすき野／侍・刀・手＝その場で描く立体 */
window.Shira=(function(){
'use strict';
var gl=null,cv=null,W=1,H=1,RS=1,ready=false,P={},T={},M={},BASE='shirahadori/';
/* ---------- 計算の道具 ---------- */
function V(x,y,z){return [x,y,z];}
function add(a,b){return [a[0]+b[0],a[1]+b[1],a[2]+b[2]];}
function sub(a,b){return [a[0]-b[0],a[1]-b[1],a[2]-b[2]];}
function mul(a,s){return [a[0]*s,a[1]*s,a[2]*s];}
function mad(a,b,s){return [a[0]+b[0]*s,a[1]+b[1]*s,a[2]+b[2]*s];}
function dot(a,b){return a[0]*b[0]+a[1]*b[1]+a[2]*b[2];}
function cross(a,b){return [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];}
function len(a){return Math.sqrt(dot(a,a));}
function nrm(a){var l=len(a)||1;return [a[0]/l,a[1]/l,a[2]/l];}
function lerp(a,b,t){return a+(b-a)*t;}
function vl(a,b,t){return [lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(a[2],b[2],t)];}
function clamp(v,a,b){return v<a?a:v>b?b:v;}
function sst(a,b,x){var t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t);}
function hsh(i,j){var h=Math.sin(i*127.1+j*311.7)*43758.5453;return h-Math.floor(h);}
function noise(x,y){var i=Math.floor(x),j=Math.floor(y),a=x-i,b=y-j;a=a*a*(3-2*a);b=b*b*(3-2*b);return lerp(lerp(hsh(i,j),hsh(i+1,j),a),lerp(hsh(i,j+1),hsh(i+1,j+1),a),b)*2-1;}
function fbm(x,y){return noise(x,y)*.55+noise(x*2.1+5,y*2.1+9)*.28+noise(x*4.3+1,y*4.3+3)*.14;}
function mat4(X,Y,Z,O){return new Float32Array([X[0],X[1],X[2],0,Y[0],Y[1],Y[2],0,Z[0],Z[1],Z[2],0,O[0],O[1],O[2],1]);}
function mm(a,b){var o=new Float32Array(16);for(var i=0;i<4;i++)for(var j=0;j<4;j++){var s=0;for(var k=0;k<4;k++)s+=a[k*4+j]*b[i*4+k];o[i*4+j]=s;}return o;}
function persp(tx,ty,n,f){var o=new Float32Array(16);o[0]=1/tx;o[5]=1/ty;o[10]=-(f+n)/(f-n);o[11]=-1;o[14]=-2*f*n/(f-n);return o;}
function lookM(e,F,up){var r=nrm(cross(F,up)),u=cross(r,F);return new Float32Array([r[0],u[0],-F[0],0,r[1],u[1],-F[1],0,r[2],u[2],-F[2],0,-dot(r,e),-dot(u,e),dot(F,e),1]);}

/* ---------- 体：輪切りの輪を並べて布や体をつくる ---------- */
/* 部品ごとに「輪」をK個もつ。毎コマ輪の位置と向きだけ動かし、間は滑らかにつなぐ */
var RINGS=0,parts=[],vb=[],ib=[];
function part(name,K,nR,nT,mat,shape,cap){
  var base=RINGS;RINGS+=K;parts[name]={base:base,K:K};
  var v0=vb.length/14,e=.004;
  for(var r=0;r<=nR;r++)for(var i=0;i<=nT;i++){
    var u=r/nR,th=i/nT*6.2831853,p=shape(u,th),pa=shape(u,th+e),pb=shape(Math.min(1,u+e),th),pc=shape(Math.max(0,u-e),th);var du=(Math.min(1,u+e)-Math.max(0,u-e))*(K-1);
    vb.push(base+u*(K-1),base,base+K-1,p[0],p[1],(pa[0]-p[0])/e,(pa[1]-p[1])/e,(pb[0]-pc[0])/du,(pb[1]-pc[1])/du,th,u,mat,p[2]===undefined?1:p[2],0);
  }
  for(r=0;r<nR;r++)for(i=0;i<nT;i++){var a=v0+r*(nT+1)+i,b=a+nT+1;ib.push(a,a+1,b,a+1,b+1,b);}
}
function sup(th,n){var c=Math.cos(th),s=Math.sin(th);var k=Math.pow(Math.pow(Math.abs(c),n)+Math.pow(Math.abs(s),n),-1/n);return [c*k,s*k];}
function rid(x){return 1-Math.pow(Math.abs(Math.sin(x)),.62);} // 布のひだ：谷が鋭く山が丸い
function buildBody(){
  // 胴（小袖）
  part('torso',6,64,96,0,function(u,th){var p=sup(th,2.35),y=u;
    var f=0,a=.055*sst(.10,.4,u);f+=a*(rid(th*2.5+4*fbm(u*2.6,2)+u*5.5)-.5)*(.5+.5*Math.cos(th*1.0+.3));f+=.045*fbm(th*2.2+7,u*6)*sst(.05,.3,u);
    f+=.05*sst(.62,1,u)*(rid(th*5+2*fbm(th,3))-.55);var k=1+f;return [p[0]*k,p[1]*k,clamp(.72+f*5,.25,1)];});
  // 袖
  ['L','R'].forEach(function(s,q){part('sleeve'+s,7,56,72,0,function(u,th){var p=sup(th,2.1);var low=.5+.5*Math.sin(th);
    var f=.075*(rid(th*2+3.1*fbm(u*2.2+q*7,th*.6)+u*7.5)-.5)*sst(0,.25,u)+.05*fbm(th*1.6+q*11,u*4.2);f+=.05*(rid(u*9+2.2*fbm(th*1.3,u*3+q))-.5)*sst(.15,.5,u)*(1-.6*low);
    var k=1+f;return [p[0]*k,p[1]*k,clamp(.72+f*3.6,.2,1)*(1-.35*sst(.93,1,u))];});});
  // 帯
  part('obi',3,14,72,2,function(u,th){var p=sup(th,2.4);var f=.022*(rid(u*9.4+.35*fbm(th*2,1))-.5)+.012*fbm(th*3,u*3);var b=Math.sin(u*3.1416);var k=1+f+.05*Math.pow(b,.35);return [p[0]*k,p[1]*k,clamp(.7+f*9,.2,1)];});
  // 袴（左右）
  ['L','R'].forEach(function(s,q){part('leg'+s,6,72,150,1,function(u,th){var p=sup(th,2.2);
    var w=th+.16*fbm(u*1.8+q*5,th*.8)+(q?1:-1)*.10*u;var pl=rid(w*4.5+.4);var a=lerp(.10,.17,u);var f=a*(pl-.5)+.05*fbm(th*1.4+q*9,u*3.1)*u+.030*(rid(u*6+2.4*fbm(th*1.1+q,u*2))-.5)*sst(.25,.6,u);
    var k=1+f;return [p[0]*k,p[1]*k,clamp(.62+f*2.7,.12,1)];});});
  // 笠（深編笠）
  part('hat',7,70,110,3,function(u,th){var p=sup(th,2);var k=1+.006*Math.sin(th*46)*Math.cos(u*150)+.012*fbm(th*2.2,u*5);return [p[0]*k,p[1]*k,.8-.5*sst(.96,1,u)];});
  part('hatin',4,10,48,6,function(u,th){var p=sup(th,2);return [p[0],p[1],.15];});
  // 首と襟
  part('neck',3,8,28,4,function(u,th){return sup(th,2).concat(.35);});
  ['L','R'].forEach(function(s,q){part('eri'+s,8,48,14,0,function(u,th){var p=sup(th,3.4);var k=1+.03*fbm(u*9+q*4,th);return [p[0]*k,p[1]*k,.95];});part('juban'+s,8,40,10,5,function(u,th){return sup(th,3).concat(.8);});});
  // 前腕
  ['L','R'].forEach(function(s,q){part('arm'+s,6,30,30,4,function(u,th){var p=sup(th,2);var f=.03*fbm(th*1.5+q*3,u*4)+(u>.68?.035*(rid(u*46+.6*Math.sin(th*2+q))-.5):0);return [p[0]*(1+f),p[1]*(1+f),clamp(.8+f*5,.3,1)];});});
  // 脚絆と足
  ['L','R'].forEach(function(s,q){part('shin'+s,4,20,24,2,function(u,th){var p=sup(th,2);var k=1+.03*(rid(u*26+.5*Math.sin(th))-.5);return [p[0]*k,p[1]*k,.6];});part('foot'+s,5,18,24,2,function(u,th){var p=sup(th,2.4);var k=Math.sqrt(clamp(1-Math.pow(u*2-1,6),0,1));return [p[0]*k,p[1]*k,.6];});});
  // 鞘・帯の結び目と垂れ
  part('saya',6,40,20,7,function(u,th){var p=sup(th,2.3);var k=u>.985?.7:1;return [p[0]*k,p[1]*k,1];});
  part('knot',4,16,26,2,function(u,th){var p=sup(th,2.6);var k=(1+.09*fbm(th*2,u*5))*Math.sqrt(clamp(1-Math.pow(u*2-1,4),0,1));return [p[0]*k,p[1]*k,.85];});
  ['L','R'].forEach(function(s,q){part('cord'+s,6,30,12,2,function(u,th){return sup(th,3).concat(.9);});});
}
var RD=null;
function ring(name,i,C,A,B){var o=(parts[name].base+i)*12;RD.set([C[0],C[1],C[2],0,A[0],A[1],A[2],0,B[0],B[1],B[2],0],o);}

/* 刀：断面を並べる。局所座標は y=切先の方向、z=刃の方向 */
var BL=.735;
function buildBlade(){
  var v=[],ix=[],n=64,w=.0365,th=.0100;
  function prof(s){var kiss=sst(1-.052,1,s),ww=w*(1-.16*s),q=ww/2;var sori=.0175*4*s*(1-s);var top=-q+sori,ed=q+sori;
    var k=clamp((s-(1-.050))/.050,0,1);var edge=lerp(ed,top+.0004,1-Math.sqrt(Math.max(0,1-Math.pow(k,2.1))));var rg=lerp(top+ww*.36,top+.0002,Math.pow(k,1.6));var t=th/2*(1-.25*s)*(1-.72*k);return {y:s*BL,top:top,rg:rg,ed:edge,t:t};}
  function SS(i){return i<44?i/44*.948:.948+.052*Math.sin((i-44)/20*1.5708);}
  function face(sx,za,zb,ta,tb,q0,q1){var b0=v.length/10;for(var i=0;i<=n;i++){var s=SS(i),p=prof(s),p2=prof(Math.min(1,s+.004)),p1=prof(Math.max(0,s-.004));
      var a=[sx*p[ta],p.y,p[za]],b=[sx*p[tb],p.y,p[zb]];if(ta==='t0')a[0]=0;if(tb==='t0')b[0]=0;if(ta==='tm')a[0]=sx*p.t*.72;if(tb==='tm')b[0]=sx*p.t*.72;
      var dy=[0,(p2.y-p1.y)||1e-4,(p2[za]-p1[za])],n0=nrm(cross(sub(b,a),dy));if(n0[0]*sx<0)n0=mul(n0,-1);if(!isFinite(n0[0]))n0=[sx,0,0];
      v.push(a[0],a[1],a[2],n0[0],n0[1],n0[2],s,q0,0,0, b[0],b[1],b[2],n0[0],n0[1],n0[2],s,q1,0,0);if(i<n){var o=b0+i*2;ix.push(o,o+1,o+2,o+1,o+3,o+2);}}}
  [1,-1].forEach(function(sx){face(sx,'top','rg','tm','t',0,.36);face(sx,'rg','ed','t','t0',.36,1);});
  (function(){var b0=v.length/10;for(var i=0;i<=n;i++){var s=SS(i),p=prof(s);v.push(p.t*.72,p.y,p.top,0,0,-1,s,0,0,0,-p.t*.72,p.y,p.top,0,0,-1,s,0,0,0);if(i<n){var o=b0+i*2;ix.push(o,o+1,o+2,o+1,o+3,o+2);}}})();
  // 鍔・はばき・柄・頭
  function lathe(ys,rx,rz,m,nt,zo){var b0=v.length/10,k=ys.length;for(var i=0;i<k;i++)for(var j=0;j<=nt;j++){var a=j/nt*6.2831853,c=Math.cos(a),s=Math.sin(a);var i0=Math.max(0,i-1),i1=Math.min(k-1,i+1);var dr=((rx[i1]-rx[i0])+(rz[i1]-rz[i0]))/2,dy=ys[i1]-ys[i0]||1e-5;var nn=nrm([c/rx[i]*.02,-dr/Math.abs(dy||1e-5)*Math.sign(dy)*.9,s/rz[i]*.02]);
      v.push(c*rx[i],ys[i],s*rz[i]+(zo||0),nn[0],nn[1],nn[2],ys[i],a,m,0);}
    for(i=0;i<k-1;i++)for(j=0;j<nt;j++){var o=b0+i*(nt+1)+j;ix.push(o,o+nt+1,o+1,o+1,o+nt+1,o+nt+2);}}
  lathe([-.0045,-.0045,-.0036,.0010,.0018,.0018],[.012,.0375,.0392,.0392,.0375,.008],[.014,.0400,.0418,.0418,.0400,.012],2,56);
  lathe([.0018,.0020,.026,.028,.0282],[.0052,.0066,.0060,.0054,.003],[.0170,.0195,.0190,.0180,.017],3,24,-.001);
  var ys=[],rx=[],rz=[];for(var i=0;i<=60;i++){var s=i/60;ys.push(-.0045-.262*s);var g=1-.10*Math.sin(s*3.1416);rx.push(.0138*g);rz.push(.0190*g);}lathe(ys,rx,rz,1,40);
  lathe([-.2660,-.2665,-.279,-.2835,-.2836],[.0135,.0150,.0148,.0100,.0005],[.0185,.0202,.0200,.0145,.0005],2,30);
  return {v:new Float32Array(v),i:new Uint16Array(ix)};
}
var HD='#version 300 es\nprecision highp float;precision highp int;precision highp sampler2D;precision highp sampler2DShadow;\n';
var LOFT=`layout(location=0) in vec3 aR;layout(location=1) in vec2 aP;layout(location=2) in vec4 aD;layout(location=3) in vec4 aM;uniform sampler2D Rg;uniform mat4 VP;
vec3 g(int c,float r){return texelFetch(Rg,ivec2(c,int(r)),0).xyz;}
void loft(out vec3 p,out vec3 n){float f=min(floor(aR.x),aR.z-1.),u=aR.x-f;float r0=max(f-1.,aR.y),r1=f,r2=f+1.,r3=min(f+2.,aR.z);
 vec4 w=.5*vec4(-u+2.*u*u-u*u*u,2.-5.*u*u+3.*u*u*u,u+4.*u*u-3.*u*u*u,-u*u+u*u*u),d=.5*vec4(-1.+4.*u-3.*u*u,-10.*u+9.*u*u,1.+8.*u-9.*u*u,-2.*u+3.*u*u);
 vec3 C=vec3(0),A=C,B=C,dC=C,dA=C,dB=C;for(int i=0;i<4;i++){float r=i==0?r0:i==1?r1:i==2?r2:r3;vec3 c=g(0,r),a=g(1,r),b=g(2,r);C+=c*w[i];A+=a*w[i];B+=b*w[i];dC+=c*d[i];dA+=a*d[i];dB+=b*d[i];}
 p=C+A*aP.x+B*aP.y;vec3 tt=A*aD.x+B*aD.y,tu=dC+dA*aP.x+dB*aP.y+A*aD.z+B*aD.w;n=cross(tt,tu);if(dot(n,p-C)<0.)n=-n;n=normalize(n+1e-9);}
`;
var VS={full:'out vec2 uv;void main(){vec2 p=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2));uv=p;gl_Position=vec4(p*2.-1.,0,1);}'};
VS.dBody=LOFT+'void main(){vec3 p,n;loft(p,n);gl_Position=VP*vec4(p,1);}';
VS.dRigid='layout(location=0) in vec3 a;uniform mat4 VP,M;uniform float sc;void main(){gl_Position=VP*(M*vec4(a*sc,1));}';
VS.body=LOFT+'uniform mat4 LP;out vec3 P,Nn;out vec4 m;out vec4 lp;void main(){loft(P,Nn);m=aM;lp=LP*vec4(P+Nn*.006,1);gl_Position=VP*vec4(P,1);}';
VS.blade='layout(location=0) in vec3 a;layout(location=1) in vec3 b;layout(location=2) in vec4 c;uniform mat4 VP,M,LP;out vec3 P,Nn,Ty,L;out vec4 m;void main(){P=(M*vec4(a,1)).xyz;Nn=mat3(M)*b;Ty=mat3(M)*vec3(0,1,0);m=c;L=a;gl_Position=VP*vec4(P,1);}';
VS.skin='layout(location=0) in vec3 a;layout(location=1) in vec3 b;layout(location=2) in vec2 c;uniform mat4 VP,M,LP;uniform float sc;out vec3 P,Nn,L,Ln;out vec2 m;out vec4 lp;void main(){L=a*sc;Ln=b;P=(M*vec4(L,1)).xyz;Nn=mat3(M)*b;m=vec2(c.x/255.,c.y);lp=LP*vec4(P+normalize(Nn)*.006,1);gl_Position=VP*vec4(P,1);}';
VS.trail='layout(location=0) in vec4 a;uniform mat4 VP;out float k;void main(){k=a.w;gl_Position=VP*vec4(a.xyz,1);}';
VS.spark='layout(location=0) in vec4 a;layout(location=1) in vec4 b;uniform mat4 VP;uniform float asp;out vec2 q;out vec2 c;void main(){vec2 k=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;vec4 p=VP*vec4(a.xyz,1);vec2 v=b.xy;float s=length(v);vec2 d=s>.01?v/s:vec2(0,1);float l=a.w*(b.z<.5?1.6:b.z<1.5?2.:5.)+s*(b.z>1.5?.012:.004);vec2 o=d*k.y*(l+a.w)+vec2(-d.y,d.x)*k.x*a.w*2.2;p.xy+=o*vec2(1./asp,1.)*1.7;q=k;c=b.zw;gl_Position=p;}';
/* 共通の光：左手前のかがり火（影つき）、うしろの月、夜空 */
var LIGHT=`uniform vec3 eye,fire;uniform float fl,t,cut;uniform sampler2DShadow Sh;uniform sampler2D N,BD;uniform vec2 res,bgk,bgo;
const vec3 FC=vec3(1.,.47,.17),MC=vec3(.62,.78,1.),MD=vec3(.11,.42,-.90);
float shad(vec4 lp){vec3 q=lp.xyz/lp.w*.5+.5;if(q.x<0.||q.x>1.||q.y<0.||q.y>1.||q.z>1.)return 1.;float s=0.;float a=fract(sin(dot(gl_FragCoord.xy,vec2(12.99,78.23)))*43758.5)*6.28;mat2 R=mat2(cos(a),sin(a),-sin(a),cos(a));vec2 o[6]=vec2[6](vec2(.2,.1),vec2(-.6,.5),vec2(.5,-.8),vec2(-.3,-.7),vec2(.9,.4),vec2(-.95,-.1));for(int i=0;i<6;i++)s+=texture(Sh,vec3(q.xy+R*o[i]*.0060,q.z-.0009));return mix(.26,1.,s/6.);}
vec3 skyc(vec3 d){float h=clamp(d.y,0.,1.);vec3 c=mix(vec3(.055,.078,.125),vec3(.012,.020,.045),sqrt(h));float m=max(dot(d,normalize(MD)),0.);c+=MC*(pow(m,6.)*.10+pow(m,60.)*.5);if(d.y<0.)c=mix(c,vec3(.020,.017,.012),smoothstep(0.,-.25,d.y));return c;}
vec4 outc(vec3 c,vec3 P){float a=1.;vec2 q=gl_FragCoord.xy/res*2.-1.;vec2 b=q*bgk+bgo+.5;b.y=1.-b.y;float d=texture(BD,b).r;d*=d*30.;a=smoothstep(-.70,-.40,d+P.z);
 float fog=1.-exp(-max(0.,-P.z-1.)*.05);c=mix(c,vec3(.028,.038,.060),fog);return vec4(sqrt(clamp(c/4.,0.,1.))*a,a);}
`;
var SHB=`in vec3 P,Nn;in vec4 m;in vec4 lp;out vec4 o;
vec3 lit(vec3 al,vec3 n,vec3 v,float ao,float rough,float spec,float trans,float fuzz){
 vec3 lf=fire-P;float d2=dot(lf,lf);vec3 l=lf/sqrt(d2);float s=shad(lp);float nl=dot(n,l);float w=clamp((nl+.12)/1.12,0.,1.);vec3 h=normalize(l+v);
 float att=5.2*fl/(d2+.25);vec3 c=al*FC*w*s*att*mix(.55,1.,ao);c+=FC*spec*pow(max(dot(n,h),0.),rough)*s*att*step(0.,nl);
 vec3 ml=normalize(MD);float mn=dot(n,ml),fr=pow(1.-clamp(dot(n,v),0.,1.),3.);c+=al*MC*(max(mn,0.)*1.5+trans*max(-mn,0.)*.5)*ao;c+=MC*fr*smoothstep(-.35,.6,mn)*(.10+fuzz)*ao*ao*smoothstep(.2,.5,ao);
 vec3 am=mix(vec3(.030,.026,.022),vec3(.075,.10,.155),n.y*.5+.5);c+=al*am*ao*ao*1.5;c+=al*vec3(.09,.040,.016)*fl*max(-n.y*.5+.5,0.)*ao;return c;}
`;
var FS={};
FS.dBody='void main(){}';FS.dRigid=FS.dBody;
FS.body=LIGHT+SHB+`void main(){vec3 v=normalize(eye-P),n=normalize(Nn);if(!gl_FrontFacing&&m.z<-1.)n=-n;if(dot(n,v)<-.2)n=-n;float th=m.x,u=m.y,ao=m.w;int k=int(m.z+.5);
 vec2 q=vec2(th*1.3,u*4.);vec4 a=texture(N,q*.5),b=texture(N,q*2.7+.3);vec3 dx=dFdx(P),dy=dFdy(P);vec3 al;float ro=18.,sp=.012,tr=.25,fz=.10;
 float bump=0.;
 if(k==0){al=mix(vec3(.020,.028,.052),vec3(.050,.066,.110),a.g*.8+.2*b.a);al*=.75+.5*b.b;float wv=texture(N,vec2(th*40.,u*150.)).a;al*=.80+.4*wv;bump=(b.b*.6+wv*.25)*.0016;}
 else if(k==1){float st=smoothstep(.62,.9,sin(th*110.)*.5+.5);al=mix(vec3(.040,.038,.040),vec3(.095,.090,.088),.35*st+.4*a.g);al*=.7+.5*b.b;float dust=smoothstep(.60,1.,u+.25*(a.r-.5));al=mix(al,vec3(.13,.10,.070),dust*.45);bump=b.b*.0014;}
 else if(k==2){al=mix(vec3(.050,.030,.018),vec3(.115,.070,.038),a.g);al*=.7+.6*texture(N,vec2(th*9.,u*60.)).a;bump=b.a*.001;}
 else if(k==3){ // 編笠：斜めに編んだ藁
  float A=th*30.+u*96.,B=th*30.-u*96.;float ov=step(0.,sin(A*.5)*sin(B*.5));float s1=abs(sin(A)),s2=abs(sin(B));float e=mix(s1,s2,ov);float fib=texture(N,ov>.5?vec2(B*.9,A*.05):vec2(A*.9,B*.05)).a;
  al=mix(vec3(.16,.105,.052),vec3(.40,.29,.155),e*.65+.35*fib);al*=(.55+.75*a.g)*.66;al*=.45+.55*smoothstep(.05,.45,e);al=mix(al,vec3(.07,.045,.025),smoothstep(.915,.935,u)*(1.-smoothstep(.975,.99,u))*.6);
  if(u<.05)al*=.6;bump=e*.0022+fib*.0006;ro=26.;sp=.05;tr=.1;}
 else if(k==4){al=vec3(.42,.235,.15)*(.8+.4*a.g);ro=22.;sp=.03;tr=0.;fz=.05;if(u>.68){al=mix(vec3(.030,.038,.062),vec3(.060,.072,.105),b.b);bump=b.a*.0012;}}
 else if(k==5){al=vec3(.38,.37,.34)*(.75+.4*a.g);}
 else if(k==6){o=outc(vec3(.0035,.003,.003),P);return;}
 else{al=vec3(.010,.008,.008);ro=130.;sp=.9;tr=0.;fz=.02;}
 bump*=smoothstep(.12,.6,dot(n,v));vec3 r1=cross(dy,n),r2=cross(n,dx);float det=dot(dx,r1);vec3 sg=sign(det)*(dFdx(bump)*r1+dFdy(bump)*r2);n=normalize(abs(det)*n-sg*.72);
 vec3 c=lit(al,n,v,ao,ro,sp,tr,fz);c=min(c,vec3(1.1));if(k==7)c+=skyc(reflect(-v,n))*.22;
 if(k==1||k==0)c*=mix(1.,.45,smoothstep(.35,0.,P.y));o=outc(c,P);}`;
FS.blade=LIGHT+`in vec3 P,Nn,Ty,L;in vec4 m;uniform float glint;out vec4 o;
vec3 env(vec3 d,float r){vec3 c=skyc(d)*2.1;vec3 lf=normalize(fire-P);float f=max(dot(d,lf),0.);c+=FC*fl*(pow(f,mix(260.,14.,r))*mix(9.,1.5,r)+pow(f,8.)*.32);float g=smoothstep(.25,-.05,abs(d.y-.02));c+=vec3(.11,.13,.16)*g;return c;}
void main(){vec3 v=normalize(eye-P),n=normalize(Nn);if(dot(n,v)<0.)n=-n;int k=int(m.z+.5);vec3 c;
 if(k==0){float s=m.x,q=m.y;vec4 a=texture(N,vec2(s*7.,q*.35)),b=texture(N,vec2(s*46.,q*2.2)),e=texture(N,vec2(s*2.,q*9.));
  // 研ぎ：長手方向のごく細い筋と地鉄
  float nk=smoothstep(2.4,1.1,-P.z);vec3 sd=normalize(cross(n,Ty));n=normalize(n+sd*(((e.a-.5)*.035+(a.g-.5)*.035)*nk)+Ty*(b.b-.5)*.018*nk);
  vec3 r=reflect(-v,n);float hw=.705+.050*sin(s*46.+3.*a.r)+.030*sin(s*97.+1.)+.05*(a.g-.5);if(s>.945)hw=mix(hw,.86,smoothstep(.945,.985,s));
  float ha=smoothstep(hw-.030,hw+.022,q);float nie=smoothstep(.10,.0,abs(q-hw))*smoothstep(.45,.8,b.a);
  float fr=.60+.40*pow(1.-max(dot(n,v),0.),5.);vec3 ji=env(r,.10)*vec3(.80,.86,.93)*fr*(.80+.35*(b.g-.5)*(1.-step(q,.36)));
  vec3 lf=fire-P;float d2=dot(lf,lf);float nl=max(dot(n,normalize(lf)),0.);vec3 fro=(env(n,.9)*.55+env(r,.55)*.55)*vec3(.98,1.,1.04)+FC*nl*fl*.9/(d2+.3)+vec3(.045,.055,.07);
  c=mix(ji,fro*1.25,ha*.86);c+=nie*vec3(.5,.55,.62)*(.15+length(fro)*.35);
  if(q<.37)c*=.82;c+=smoothstep(.965,1.,q)*vec3(.55,.62,.72)*(.5+nl);c+=smoothstep(.018,.0,abs(q-.36))*vec3(.22,.25,.30);
  if(glint>=0.){float gd=(s-glint)*BLN;c+=vec3(1.,.98,.94)*(exp(-gd*gd*700.)*3.2+exp(-gd*gd*60.)*.35);}
 }else{vec3 al,r=reflect(-v,n);float sp=.3,ro=.35;
  if(k==1){float y=-m.x*118.,a=m.y;float w=a*2.;float d1=abs(fract((y+w/3.1416*1.0)*.5)-.5)*2.,d2=abs(fract((y-w/3.1416*1.0)*.5)-.5)*2.;float ito=max(smoothstep(.30,.42,d1),smoothstep(.30,.42,d2));al=mix(vec3(.26,.245,.21),vec3(.018,.020,.030),ito);al*=.7+.6*texture(N,vec2(y*1.3,a*3.)).a;sp=.05;ro=.9;}
  else if(k==2){al=vec3(.055,.048,.042);sp=.42;ro=.45;}
  else{al=vec3(.40,.25,.09);sp=.7;ro=.35;}
  vec3 lf=fire-P;float d2=dot(lf,lf);c=al*FC*max(dot(n,normalize(lf)),0.)*5.*fl/(d2+.25)+al*vec3(.08,.10,.15)+env(r,ro)*sp*(k==3?vec3(1.,.72,.34):vec3(1));}
 o=outc(c,P);if(P.z>-1.5)o.a=1.,o.rgb=sqrt(clamp(c/4.,0.,1.));}`.replace('BLN','.735');
FS.skin=LIGHT+SHB.replace('in vec4 m;in vec4 lp;','in vec3 L,Ln;in vec2 m;in vec4 lp;uniform float near;')+`
void main(){vec3 v=normalize(eye-P),n=normalize(Nn);if(dot(n,v)<-.1)n=-n;float ao=m.x;vec3 w=abs(normalize(Ln));w/=w.x+w.y+w.z;
 vec3 q=L*22.;vec4 a=texture(N,q.zy)*w.x+texture(N,q.xz)*w.y+texture(N,q.xy)*w.z;q=L*120.;vec4 b=texture(N,q.zy)*w.x+texture(N,q.xz)*w.y+texture(N,q.xy)*w.z;vec3 dx=dFdx(P),dy=dFdy(P);float bump;vec3 al,c;
 if(m.y>1.3){al=mix(vec3(.055,.035,.022),vec3(.13,.085,.052),a.g);if(near<.5)al=mix(vec3(.028,.036,.060),vec3(.058,.070,.105),a.g);al*=.6+.8*texture(N,vec2(atan(L.z,L.x)*14.,L.y*170.)).a;bump=(a.b*.8+b.a*.5)*.0011;if(near<.5)al*=1.-.55*smoothstep(1.75,1.35,m.y);}
 else{al=mix(vec3(.43,.235,.150),vec3(.60,.365,.245),a.g*.7+b.b*.3);al=mix(al,vec3(.50,.17,.115),.35*smoothstep(.55,.15,ao));bump=(b.b*.7+b.a*.35)*.00030;
  // 関節のしわ
  float wr=sin(L.y*1500.+a.r*5.)*exp(-pow((L.y-.027)/.0035,2.))+sin(L.y*1500.+a.g*5.)*exp(-pow((L.y-.079)/.004,2.));bump+=wr*.00022*near;if(near<.5){float an=atan(L.x,L.z);bump+=-.0007*(exp(-pow((an-.02)/.035,2.))+exp(-pow((an-.13)/.03,2.))*.6+exp(-pow((an+1.3)/.04,2.)));al*=mix(.62,1.,smoothstep(.15,.6,ao));}}
 vec3 r1=cross(dy,n),r2=cross(n,dx);float det=dot(dx,r1);vec3 sg=sign(det)*(dFdx(bump)*r1+dFdy(bump)*r2);vec3 n2=normalize(abs(det)*n-sg*.8);
 if(m.y>1.3)c=lit(al,n2,v,ao,16.,.01,.25,.10);else{float nail=smoothstep(.35,.8,m.y);al=mix(al,vec3(.66,.44,.345),nail*.6);
  vec3 lf=fire-P;float d2=dot(lf,lf);vec3 l=lf/sqrt(d2);float s=near>.5?1.:shad(lp);float nl=dot(n2,l);float at=(near>.5?2.1:5.2)*fl/(d2+.25);
  vec3 wd=clamp((vec3(nl)+vec3(.42,.20,.12))/vec3(1.42,1.20,1.12),0.,1.);wd*=wd;c=al*FC*wd*at*s*mix(.35,1.,ao);vec3 h=normalize(l+v);c+=FC*at*s*step(0.,nl)*(.045+.30*nail)*pow(max(dot(n2,h),0.),mix(26.,110.,nail));
  vec3 ml=normalize(MD);float fr=pow(1.-clamp(dot(n2,v),0.,1.),2.5);c+=MC*(al*max(dot(n2,ml),0.)*.8+fr*.13*smoothstep(-.3,.6,dot(n2,ml)))*ao;
  c+=al*mix(vec3(.045,.030,.024),vec3(.10,.125,.18),n2.y*.5+.5)*ao*1.7;}
 o=near>.5?vec4(sqrt(clamp(c/4.,0.,1.)),1):outc(c,P);}`;
FS.trail='in float k;out vec4 o;void main(){float a=abs(k);float e=smoothstep(-1.,1.,k/max(a,1e-3));o=vec4(vec3(.62,.74,.95)*a*a*e*e*(1.-.9*smoothstep(.93,1.,e))*.17,0);}';
FS.spark='in vec2 q;in vec2 c;uniform float t;out vec4 o;void main(){float r=exp(-dot(q,q)*3.5);vec3 k=c.x<.5?vec3(1.,.42,.10)*1.3:c.x<1.5?vec3(.42,.30,.17)*.55:vec3(1.,.86,.62)*1.5;o=vec4(k*r*c.y,0);}';
FS.comp=`uniform sampler2D A,L,C,D,Sk,N;uniform vec2 k,o,tt;uniform float t,fl,root,asp;in vec2 uv;out vec4 c;
float fb(vec2 p){return texture(N,p).r*.6+texture(N,p*2.3+.2).g*.4;}
void main(){vec2 q=uv*2.-1.;vec2 b=q*k+o+.5;b.y=1.-b.y;vec2 d=vec2((b.x-.5)*.80,(.5-b.y)*1.30);
 // 風：ゆれやすい穂先ほど動く
 float dep0=texture(D,b).r;vec4 s0=texture(Sk,b);float gs=fb(vec2(d.x*.35+t*.05,.3+t*.012));float sw=s0.g*(sin(t*1.5+d.x*7.+dep0*9.)*.5+sin(t*2.7+d.x*15.)*.22+(gs-.5)*2.6);vec2 bw=b+vec2(-sw*.0050,abs(sw)*.0011)*(1.2-dep0);
 vec3 l=texture(L,bw).rgb;l*=l*vec3(.25,.7,.8);vec3 al=texture(C,bw).rgb;al*=al*3.;float dep=texture(D,bw).r;dep*=dep*30.;float sky=texture(Sk,bw).r;
 // 夜空と月
 vec2 mo=vec2(.052,.222);float md=length(d-mo),R=.122;float el=(d.y+.45)/1.1;vec3 sk=mix(vec3(.026,.042,.084),vec3(.002,.005,.016),pow(clamp(el,0.,1.),.7));
 float hal=exp(-md*5.0)*.17+exp(-max(md-R,0.)*24.)*.24;float cl=fb(vec2(d.x*.55+t*.0035,d.y*1.5+.1));cl=smoothstep(.42,.80,cl)*smoothstep(.62,.0,abs(d.y-.26));
 float st=step(.99935,fract(sin(dot(floor(d*520.),vec2(12.9898,78.233)))*43758.5));sk+=st*.25*smoothstep(.25,.6,el)*(1.-smoothstep(.5,.1,md))*(.6+.4*sin(t*2.+d.x*900.));
 vec2 mu=(d-mo)/R;float mr=length(mu);float disc=smoothstep(1.,1.-.018,mr);float ma=smoothstep(.34,.70,texture(N,mu*.115+vec2(.31,.62)).r*.7+texture(N,mu*.30+vec2(.1,.4)).g*.3);float cr=texture(N,mu*.9+.2).b;
 vec3 mc=vec3(1.,.955,.86)*(1.18-.80*ma)*(.86+.28*cr)*(1.-.22*mr*mr*mr);sk=mix(sk,mc*vec3(1.,.97,.92)*.95,disc);sk+=vec3(.62,.74,.95)*hal*(1.-disc);
 sk=mix(sk,vec3(.080,.100,.145)*(.22+2.4*exp(-md*3.8)),cl*.66);
 // すすき野
 float fg=1.-exp(-max(dep-2.,0.)*.052);vec3 g=al*(l.r*vec3(1.,.47,.17)*fl*3.4+l.g*vec3(.62,.78,1.)*1.55+l.b*vec3(.24,.34,.58)*.30);
 float ht=exp(-max(md-.05,0.)*2.4);g=mix(g,vec3(.034,.048,.078)*(.45+1.7*ht),fg);
 vec3 co=mix(g,sk,sky);
 // 足元の影
 vec2 ff=vec2(d.x*2.4+.0,(d.y+.445+(root+2.72)*.13)*7.);if(sky<.5)co*=1.-.62*exp(-dot(ff,ff)*1.6);
 // 地をはう霧（侍のうしろ）
 float mi=fb(vec2(d.x*.8-t*.016,d.y*2.6+t*.004))*smoothstep(-.30,-.10,d.y)*smoothstep(.16,-.07,d.y);co=mix(co,vec3(.055,.070,.100)*(.5+1.5*ht),mi*.42);
 vec4 a=texture(A,uv);vec3 ac=a.rgb/max(a.a,1e-3);ac=ac*ac*4.;co=mix(co,ac,a.a);
 float m2=fb(vec2(d.x*1.1+t*.03,d.y*3.+.5))*smoothstep(-.25,-.62,d.y);co=mix(co,vec3(.05,.053,.062),m2*.10);
 c=vec4(sqrt(clamp(co/4.,0.,1.)),1);}`;
FS.bright='uniform sampler2D A;uniform vec2 px;in vec2 uv;out vec4 o;void main(){vec3 s=vec3(0);for(int y=0;y<2;y++)for(int x=0;x<2;x++){vec3 c=texture(A,uv+(vec2(x,y)*2.-1.)*px).rgb;c=c*c*4.;s+=c*smoothstep(.55,1.6,max(c.r,max(c.g,c.b)));}o=vec4(sqrt(clamp(s/16.,0.,1.)),1);}';
FS.blur='uniform sampler2D A;uniform vec2 d;in vec2 uv;out vec4 o;void main(){vec3 s=vec3(0);float w=0.;for(int i=-6;i<=6;i++){float k=exp(-float(i*i)/14.);vec3 c=texture(A,uv+d*float(i)).rgb;s+=c*c*k;w+=k;}o=vec4(sqrt(s/w),1);}';
FS.final=`uniform sampler2D A,B;uniform float t,dim,flash,red,split,asp;in vec2 uv;out vec4 o;
void main(){vec2 u=uv;vec2 a=vec2(.44,1.12),b=vec2(.60,-.12);vec2 ab=(b-a)*vec2(asp,1),n=normalize(vec2(-ab.y,ab.x)),p=(u-a)*vec2(asp,1);float sd=dot(p,n);vec2 td=normalize(ab)/vec2(asp,1);
 if(split>0.){u=(u-.5)*(1.-.075*split)+.5;u+=td*sign(sd)*.030*split+n/vec2(asp,1)*-sign(sd)*.004*split;}
 vec3 c=texture(A,u).rgb;c=c*c*4.;vec3 g=texture(B,u).rgb;c+=g*g*4.*.55;
 vec2 q=uv-.5;c*=1.-1.15*dot(q*vec2(.9,1.),q*vec2(.9,1.));
 c*=1.-dim*.86;c+=flash*vec3(1.,.95,.86)*(.03+1.3*exp(-dot((uv-vec2(.5,.27))*vec2(asp,1.),(uv-vec2(.5,.27))*vec2(asp,1.))*75.));
 if(red>0.){c=mix(c,c*vec3(1.15,.34,.28)+vec3(.045,.001,.0),red*.8);}
 if(split>0.){float al=clamp(dot(p,normalize(ab))/length(ab),0.,1.);float tp=pow(max(4.*al*(1.-al),0.),.6);float w=.0006+.0042*split*split*tp;c+=vec3(1.,.88,.80)*exp(-sd*sd/(w*w))*split*tp*1.5+vec3(.8,.04,.02)*exp(-abs(sd)/.012)*split*split*.5*tp;}
 c=1.-exp(-c*1.55);c=pow(c,vec3(1./2.2));c=mix(c,c*c*(3.-2.*c),.62);c=pow(c,vec3(1.10));c+=(fract(sin(dot(gl_FragCoord.xy+t*37.,vec2(12.9898,78.233)))*43758.5)-.5)*.022;o=vec4(c,1);}`;
/* ---------- GL ---------- */
function sh(t,s){var o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))console.log(gl.getShaderInfoLog(o),s.slice(0,200));return o;}
function prog(n,v,f){var p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,HD+v));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,HD+f));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))console.log(n,gl.getProgramInfoLog(p));
  var u={},c=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS)||0;for(var i=0;i<c;i++){var a=gl.getActiveUniform(p,i).name;u[a.replace('[0]','')]=gl.getUniformLocation(p,a);}P[n]={p:p,u:u};}
function use(n,uni,tex){var p=P[n];gl.useProgram(p.p);var i=0,k;for(k in tex)if(p.u[k]){gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,tex[k]);gl.uniform1i(p.u[k],i++);}
  gl.activeTexture(gl.TEXTURE0);
  for(k in uni){var l=p.u[k];if(!l)continue;var v=uni[k];if(typeof v==='number')gl.uniform1f(l,v);else if(v.length===2)gl.uniform2fv(l,v);else if(v.length===3)gl.uniform3fv(l,v);else if(v.length===4)gl.uniform4fv(l,v);else if(v.length===16)gl.uniformMatrix4fv(l,false,v);}
}
function mesh(data,idx,attrs,stride){var a=gl.createVertexArray();gl.bindVertexArray(a);var b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);
  attrs.forEach(function(t,i){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,t[0],t[1],t[2],stride,t[3]);});
  var e=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,e);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,idx,gl.STATIC_DRAW);gl.bindVertexArray(null);return {a:a,n:idx.length,t:idx instanceof Uint32Array?gl.UNSIGNED_INT:gl.UNSIGNED_SHORT};}
function draw(m){gl.bindVertexArray(m.a);gl.drawElements(gl.TRIANGLES,m.n,m.t,0);}
function full(){gl.bindVertexArray(M.nul);gl.drawArrays(gl.TRIANGLES,0,3);}
function texp(f,w){gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,f);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,f);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,w||gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,w||gl.CLAMP_TO_EDGE);}
function rt(w,h){var t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);texp(gl.LINEAR);var f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);return {t:t,f:f,w:w,h:h};}
function noiseTex(){var N=256,d=new Uint8Array(N*N*4);function lay(c,g0){var acc=new Float32Array(N*N),am=1,su=0;for(var g=g0;g<=128;g*=2){var q=new Float32Array(g*g);for(var i=0;i<q.length;i++)q[i]=hsh(i*1.37+c*91,g*3.1+c);for(var y=0;y<N;y++)for(var x=0;x<N;x++){var fx=x*g/N,fy=y*g/N,ix=fx|0,iy=fy|0,a=fx-ix,b=fy-iy;a=a*a*(3-2*a);b=b*b*(3-2*b);var x2=(ix+1)%g,y2=(iy+1)%g;acc[y*N+x]+=am*((q[iy*g+ix]*(1-a)+q[iy*g+x2]*a)*(1-b)+(q[y2*g+ix]*(1-a)+q[y2*g+x2]*a)*b);}su+=am;am*=.55;}for(i=0;i<N*N;i++)d[i*4+c]=clamp((acc[i]/su-.5)*1.8+.5,0,1)*255;}
  lay(0,4);lay(1,8);lay(2,16);lay(3,64);var t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,N,N,0,gl.RGBA,gl.UNSIGNED_BYTE,d);gl.generateMipmap(gl.TEXTURE_2D);texp(gl.LINEAR,gl.REPEAT);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);return t;}
function targets(){
  ['act','actD','post','b1','b2','b3'].forEach(function(k){if(T[k]){gl.deleteTexture(T[k].t);gl.deleteFramebuffer(T[k].f);}});if(T.ms){gl.deleteFramebuffer(T.ms.f);gl.deleteRenderbuffer(T.ms.c);gl.deleteRenderbuffer(T.ms.d);}
  T.act=rt(W,H);T.post=rt(W,H);T.b1=rt(W>>2,H>>2);T.b2=rt(W>>3,H>>3);T.b3=rt(W>>3,H>>3);
  var f=gl.createFramebuffer(),c=gl.createRenderbuffer(),d=gl.createRenderbuffer(),n=Math.min(4,gl.getParameter(gl.MAX_SAMPLES));gl.bindFramebuffer(gl.FRAMEBUFFER,f);
  gl.bindRenderbuffer(gl.RENDERBUFFER,c);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,n,gl.RGBA8,W,H);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.RENDERBUFFER,c);
  gl.bindRenderbuffer(gl.RENDERBUFFER,d);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,n,gl.DEPTH_COMPONENT24,W,H);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,d);T.ms={f:f,c:c,d:d};
}
function init(canvas){
  cv=canvas;gl=cv.getContext('webgl2',{alpha:false,antialias:false,depth:false,powerPreference:'high-performance',preserveDrawingBuffer:/[?&]film/.test(location.search)});if(!gl)return false;
  setup();
  cv.addEventListener('webglcontextlost',function(e){e.preventDefault();ready=false;});
  cv.addEventListener('webglcontextrestored',function(){T={};P={};M={};setup();resize(cv.width,cv.height);});
  return true;
}
function setup(){
  ready=false;for(var n in FS)prog(n,VS[n]||VS.full,FS[n]);
  M.nul=gl.createVertexArray();RINGS=0;parts={};vb=[];ib=[];buildBody();RD=new Float32Array(160*3*4);
  var F=gl.FLOAT;M.body=mesh(new Float32Array(vb),new Uint32Array(ib),[[3,F,false,0],[2,F,false,12],[4,F,false,20],[4,F,false,36]],56);vb=[];ib=[];
  var b=buildBlade();M.blade=mesh(b.v,b.i,[[3,F,false,0],[3,F,false,12],[4,F,false,24]],40);
  T.ring=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,T.ring);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA32F,3,160,0,gl.RGBA,gl.FLOAT,null);texp(gl.NEAREST);
  T.noise=noiseTex();
  var t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.DEPTH_COMPONENT24,1024,1024,0,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,null);texp(gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE);
  var f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,t,0);gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);T.sh={t:t,f:f};
  M.trail={a:gl.createVertexArray(),b:gl.createBuffer()};gl.bindVertexArray(M.trail.a);gl.bindBuffer(gl.ARRAY_BUFFER,M.trail.b);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,4,F,false,0,0);gl.bindVertexArray(null);
  M.spk={a:gl.createVertexArray(),b:gl.createBuffer()};gl.bindVertexArray(M.spk.a);gl.bindBuffer(gl.ARRAY_BUFFER,M.spk.b);for(var i=0;i<2;i++){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,4,F,false,32,i*16);gl.vertexAttribDivisor(i,1);}gl.bindVertexArray(null);
  var left=6;function done(){if(--left===0)ready=true;}
  [['bgA','bg-light.webp'],['bgC','bg-color.webp'],['bgD','bg-depth.webp'],['bgS','bg-sky.webp']].forEach(function(a){var im=new Image();im.onload=function(){var t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,im);texp(gl.LINEAR);T[a[0]]=t;done();};im.src=BASE+a[1];});
  [['hand','hand.bin'],['fist','fist.bin']].forEach(function(a){fetch(BASE+a[1]).then(function(r){return r.arrayBuffer();}).then(function(b){var d=new Int32Array(b,0,2),n=d[0],t=d[1];M[a[0]]=mesh(new Uint8Array(b,8,n*12),new Uint16Array(b.slice(8+n*12)),[[3,gl.SHORT,false,0],[3,gl.BYTE,true,6],[2,gl.UNSIGNED_BYTE,false,9]],12);done();});});
}
function resize(w,h){W=Math.max(8,w|0);H=Math.max(8,h|0);cv.width=W;cv.height=H;if(gl)targets();}

/* ---------- 構え ---------- */
var CAM=[0,1.05,0],PITCH=.105,TY=.6,FIRE=[-1.30,1.32,-.62];
function ik(S,Wr,a,b,pole){var d=sub(Wr,S),l=len(d);var L=Math.min(l,(a+b)*.998);var x=nrm(d);var ca=clamp((a*a+L*L-b*b)/(2*a*L),-1,1),sa=Math.sqrt(1-ca*ca);var p=nrm(sub(pole,mul(x,dot(pole,x))));return add(S,add(mul(x,a*ca),mul(p,a*sa)));}
/* s: step 0-1（踏み込み）/ raise 0-1（フェイント）/ e 0-1-（振り下ろし）/ t 秒 */
function pose(s){
  var t=s.t,br=Math.sin(t*1.7)*.006,e=s.e,e1=clamp(e,0,1),ov=clamp(e-1,0,.62),st=s.step,ra=s.raise;
  var q;var root=[.02,0,lerp(-2.72,-2.06,st)];
  var lean=lerp(-.045,.10,st)-ra*.19+.26*e1+.10*ov,crouch=.035+.055*st-.045*ra+.07*e1,tw=lerp(.10,-.05,st)*(1-e1)-.06*ra;
  var pel=[root[0],.965-crouch,root[2]];
  var up=[0,Math.cos(lean),Math.sin(lean)],fw=[Math.sin(tw),-Math.sin(lean)*Math.cos(tw),Math.cos(lean)*Math.cos(tw)];fw=nrm(sub(fw,mul(up,dot(fw,up))));var rt_=cross(up,fw); // rt_ = 画面の右
  function B(x,y,z){return add(add(add(pel,mul(rt_,x)),mul(up,y)),mul(fw,z));}
  var lift=1-e1;
  // 肩：腕を上げると上がる
  var shY=.425+.045*lift+br,shL=B(-.200,shY,.015+.05*e1),shR=B(.200,shY,.015+.05*e1);
  // 刀
  var c0=B(0,.44,0);
  var ph=lerp(1.60+.05*ra,-.47,e<1?e:1+ov*.35);var rad=lerp(.535,.635,e1)+.075*ra;
  var ps=e<1?lerp(2.28+.34*ra,-.40,Math.pow(e,.86)*(e<.18?e/.18*.6+.4*(e/.18):1)):-.40-ov*1.5;
  if(e<=0)ps=2.28+.34*ra;
  var side=1-sst(.0,.30,e);
  var tsu=add(c0,[-.03*side,Math.sin(ph)*rad,Math.cos(ph)*rad]);tsu[1]+=.01*Math.sin(t*1.7+.6);
  var y=nrm([-.62*side*(1-.25*st)+.012,Math.sin(ps),Math.cos(ps)]),z=[0,-Math.cos(ps),Math.sin(ps)];
  if(s.tr){tsu[0]+=.004*s.tr*Math.sin(t*61);tsu[1]+=.004*s.tr*Math.sin(t*83);y=nrm([y[0]+.008*s.tr*Math.sin(t*71),y[1]+.006*s.tr*Math.sin(t*97),y[2]]);}
  z=nrm(sub(z,mul(y,dot(y,z))));var x=cross(y,z);var ro=lerp(.10,.17,e1);var x2=add(mul(x,Math.cos(ro)),mul(z,Math.sin(ro)));z=add(mul(z,Math.cos(ro)),mul(x,-Math.sin(ro)));x=x2;
  s.hit=Math.max(s.hit,sst(.45,1,e));if(s.hit){ // 挟んだ刀は、手の高さにぴったり合わせる
    var tip=add(tsu,mul(y,BL-.150)),vp=ov>0?[0,-ov*.55,ov*.10]:[0,0,0];var w=s.hit;var d=sub(add(s.palm,vp),tip);tsu=add(tsu,mul(d,.42*w));y=nrm(sub(add(tip,mul(d,w)),tsu));z=nrm(sub(z,mul(y,dot(y,z))));x=cross(y,z);}
  var K={o:tsu,x:x,y:y,z:z};
  function kp(a,b,c){return add(add(add(tsu,mul(x,a)),mul(y,b)),mul(z,c));}
  // 手首（侍の右手＝画面の左が鍔ぎわ）
  var wL=kp(-.080,-.075,-.088),wR=kp(.080,-.222,-.088);
  var eL=ik(shL,wL,.285,.265,add(mul(rt_,-lerp(1,.45,e1)),add(mul(fw,.35*lift+.05),mul(up,-.35-.6*e1)))),eR=ik(shR,wR,.285,.265,add(mul(rt_,lerp(1,.45,e1)),add(mul(fw,.35*lift+.05),mul(up,-.35-.6*e1))));
  // --- 輪 ---
  var ys=[.505,.455,.38,.27,.13,.02],ax=[.070,.165,.222,.214,.196,.176],az=[.064,.092,.122,.134,.128,.116],oz=[-.012,-.010,.0,.008,.006,.0];
  for(var i=0;i<6;i++)ring('torso',i,B(0,ys[i]+(i<3?.02*lift:0),oz[i]),mul(rt_,ax[i]),mul(fw,az[i]));
  [['L',shL,eL,wL,-1],['R',shR,eR,wR,1]].forEach(function(a){
    var S=a[1],E=a[2],Wr=a[3],sg=a[4];var d1=nrm(sub(E,S)),d2=nrm(sub(Wr,E)),l1=len(sub(E,S)),l2=len(sub(Wr,E));
    var cb=dot(d1,d2),L=l1+l2*lerp(.56,-.16,sst(.80,-.05,cb));
    for(var i=0;i<7;i++){var u=i/6,l=-.055+u*(L+.055),q,ax_;if(l<l1){q=mad(S,d1,l);}else q=mad(E,d2,l-l1);ax_=nrm(vl(d1,d2,.5*sst(l1-.16,l1+.16,l)+.5*sst(l1-.02,l1+.20,l)));
      var g=[0,-1,0];var gp=sub(g,mul(ax_,dot(g,ax_)));var sn=len(gp);var out=nrm(sub(add(mul(rt_,sg*.8),mul(fw,-.5)),mul(ax_,dot(add(mul(rt_,sg*.8),mul(fw,-.5)),ax_))));gp=nrm(add(gp,mul(out,.55*(1-sn)+.05)));
      var a2=nrm(cross(ax_,gp));var rb=lerp(.090,lerp(.128,.178,sn),sst(0,1,u)),ra_=lerp(.084,.080,u)+.026*(1-sn)*u;var dr=(rb-.070)*sst(0,.7,u);
      var sw=.012*Math.sin(t*1.9+u*3+sg)*u+.05*u*(s.vel||0)*0;var C=add(add(q,mul(gp,dr)),mul(fw,sw));if(i===0)C=add(C,mul(rt_,-sg*.02));
      ring('sleeve'+a[0],i,C,mul(a2,ra_),mul(gp,rb));}
    var rr=[.052,.050,.049,.041,.034,.031];for(i=0;i<6;i++){var u2=(i-2)/3,q2=i<2?mad(E,d1,i?-.035:-.15):vl(mad(E,d2,.02),mad(Wr,d2,.004),u2),dd=nrm(vl(d1,d2,[0,.35,.85,1,1,1][i])),s1=nrm(cross(dd,fw)),s2=cross(dd,s1);ring('arm'+a[0],i,q2,mul(s1,rr[i]),mul(s2,rr[i]*(.92+.08*u2)));}
  });
  [[.085,.180,.121],[.035,.182,.124],[-.030,.184,.126]].forEach(function(a,i){ring('obi',i,B(0,a[0],.002),mul(rt_,a[1]),mul(fw,a[2]));});
  // 袴：踏み込むと前足が出る
  var fz=lerp(.10,.34,st),bz=lerp(-.10,-.26,st);
  [['L',-1,fz,-.17],['R',1,bz,.19]].forEach(function(a){var ft=[root[0]+a[3],.0,root[2]+a[2]],hp=B(a[1]*.078,.0,0);var kn=add(vl(hp,ft,.48),[a[1]*.02,0,.07+.05*st]);
    var us=[0,.18,.42,.66,.86,1],wx=[.100,.128,.150,.172,.192,.205],wz=[.108,.130,.150,.172,.192,.206];
    for(var i=0;i<6;i++){var u=us[i]*.945;var q=u<.48?vl(hp,kn,u/.48):vl(kn,ft,(u-.48)/.52);q=vl(q,add(vl(hp,ft,u),[0,0,.03]),.45);q[0]+=.010*Math.sin(t*1.3+u*3+a[1])*u;q[2]+=.012*Math.sin(t*1.1+u*4)*u;ring('leg'+a[0],i,q,mul(vl(rt_,[1,0,0],u),wx[i]),mul(vl(fw,[0,0,1],u),wz[i]));}
    for(i=0;i<4;i++){q=vl(add(ft,[0,.24,-.01]),add(ft,[0,.05,-.01]),i/3);ring('shin'+a[0],i,q,[.043-.004*i,0,0],[0,0,.047-.003*i]);}
    for(i=0;i<5;i++){q=add(ft,[a[1]*.012*i,.035-.004*i,-.07+.058*i]);ring('foot'+a[0],i,q,[.040+.004*(i===3),0,0],[0,.030-.004*i,.006]);}
  });
  // 首・笠
  var hn=lean*.4-.05*ra;var hu=nrm([0,Math.cos(hn),Math.sin(hn)+.10]),hf=nrm(cross([1,0,0],hu)),hc=B(0,.50+.012*lift,.012);hf=mul(hf,1);
  for(i=0;i<3;i++)ring('neck',i,mad(hc,hu,-.06+.06*i),[.054,0,0],mul(hf,.056));
  var hy=[.360,.352,.310,.232,.140,.050,.010],hr=[.010,.044,.098,.142,.171,.194,.216];for(i=0;i<7;i++)ring('hat',i,mad(mad(hc,hu,hy[i]),hf,.012),[hr[i],0,0],mul(hf,hr[i]));
  for(i=0;i<4;i++)ring('hatin',i,mad(mad(hc,hu,.016+.03*i),hf,.012),[[.204,.186,.165,.02][i],0,0],mul(hf,[.204,.186,.165,.02][i]));
  // 襟：首の後ろから胸で合わさって帯へ
  [['L',-1,0],['R',1,1]].forEach(function(a){var g=a[1],k=a[2]?.008:.0;
    var pt=a[2]?[[.026,.525,-.064],[.074,.505,-.018],[.084,.455,.068],[.064,.395,.118],[.026,.325,.142],[-.020,.245,.146],[-.066,.165,.142],[-.104,.090,.122]]
      :[[-.026,.525,-.064],[-.074,.505,-.018],[-.084,.455,.068],[-.066,.398,.116],[-.042,.350,.133],[-.014,.300,.138],[.012,.250,.134],[.034,.200,.112]];
    for(var i=0;i<8;i++){var p=pt[i],pn=pt[Math.min(7,i+1)],pp=pt[Math.max(0,i-1)];var c=B(p[0],p[1]+(i<4?.02*lift:0),p[2]);var tg=nrm(sub(B(pn[0],pn[1],pn[2]),B(pp[0],pp[1],pp[2])));var n=nrm(i<2?add(mul(up,.8),mul(rt_,g*.6)):add(fw,mul(rt_,g*.35*(1-i/7))));n=nrm(sub(n,mul(tg,dot(n,tg))));var w=nrm(cross(tg,n));
      ring('eri'+a[0],i,add(c,mul(n,.004)),mul(w,.026),mul(n,.0070));ring('juban'+a[0],i,add(add(c,mul(n,-.001)),mul(w,(dot(w,rt_)*g>0?-1:1)*(i>4?.002:.017))),mul(w,i>4?.010:.018),mul(n,.0045));}
  });
  // 鞘・結び目
  var s0=B(.165,.060,.12),s1_=B(.44,-.26,-.50);for(i=0;i<6;i++){var u3=i/5;q=vl(s0,s1_,u3);q=add(q,mul(up,-.030*Math.sin(u3*3.14)));var sd=nrm(sub(s1_,s0)),n1=nrm(cross(sd,up)),n2=cross(sd,n1);ring('saya',i,q,mul(n1,.0145-.002*u3),mul(n2,.0215-.003*u3));}
  for(i=0;i<4;i++){ring('knot',i,B(-.045+.03*i,.030,.128),mul(up,.021),mul(fw,.018));}
  [['L',-1],['R',1]].forEach(function(a){for(var i=0;i<6;i++){var u=i/5;var q=B(a[1]*(.014+.030*u),.020-.27*u,.140+.030*Math.sin(u*2.4)+.012*Math.sin(t*2.1+u*3+a[1])*u);ring('cord'+a[0],i,q,mul(rt_,.0105),mul(fw,.0035));}});
  return K;
}
/* ---------- 火の粉・すすきの穂の飛び散り ---------- */
var sp=[],trail=[],lastT=0;
function spawn(n,kind,o){for(var i=0;i<n;i++){var a=Math.random()*6.283;if(kind===0)sp.push({k:0,p:[-1.0+Math.random()*.5,.2+Math.random()*.9,-1.0-Math.random()*.9],v:[.25+Math.random()*.5,.35+Math.random()*.5,-.1],l:1.5+Math.random()*2,a:0,s:.0022+Math.random()*.002});
  else if(kind===1)sp.push({k:1,p:[o[0]+Math.cos(a)*.16,.02+Math.random()*.05,o[2]+Math.sin(a)*.12],v:[Math.cos(a)*(.4+Math.random()*1.1),.5+Math.random()*1.4,.5+Math.sin(a)*.6+Math.random()*.6],l:.5+Math.random()*.6,a:0,s:.003+Math.random()*.005});
  else sp.push({k:2,p:[o[0]+(Math.random()-.5)*.03,o[1]+(Math.random()-.5)*.05,o[2]],v:[Math.cos(a)*(.4+Math.random()*1.4),Math.sin(a)*(.4+Math.random()*1.4)+.4,.2],l:.18+Math.random()*.35,a:0,s:.0012+Math.random()*.0012});}
  if(sp.length>160)sp.splice(0,sp.length-160);}
function stepSp(dt){for(var i=0;i<sp.length;i++){var q=sp[i];q.a+=dt;if(q.k===0){q.v[0]+=(Math.sin(q.p[1]*5+q.l*9)*.5-q.v[0]*.4)*dt;}else{q.v[1]-=(q.k===1?3.2:4.5)*dt;q.v=mul(q.v,1-1.6*dt);}q.p=mad(q.p,q.v,dt);}sp=sp.filter(function(q){return q.a<q.l&&q.p[1]>-.02;});}

/* ---------- 1コマ描く ---------- */
var prev={step:0,ok:0,cut:0};
function render(s){
  if(!gl||!ready)return false;
  var t=s.t,dt=clamp(t-lastT,0,.05);lastT=t;
  var zoom=1+.045*s.step+.09*clamp(s.e,0,1)*clamp(s.e,0,1)+.02*s.raise+(s.zoom||0);
  var sk=s.shake||0,ox=sk*.012*Math.sin(t*91),oy=sk*.012*Math.sin(t*77+1);
  var ty=TY/zoom,tx=ty*W/H,cp=Math.cos(PITCH),spn=Math.sin(PITCH);
  var F=nrm([ox,spn+oy,-cp]);var view=lookM(CAM,F,[0,1,0]),pr=persp(tx,ty,.08,12),VP=mm(pr,view);
  var R=nrm(cross(F,[0,1,0])),U=cross(R,F);
  // 画面の位置 → 手の位置（奥行きは固定）
  var D=.70;function at(px,py){var d=add(add(mul(F,1),mul(R,(px*2-1)*tx)),mul(U,(1-py*2)*ty));return mad(CAM,d,D);}
  s.palm=at(.5,s.handY-.012);
  trail=[];if(s.eAt&&s.e>.004&&!s.hold){for(var i=0;i<=13;i++){var ms=(1-i/13)*46;var sv={};for(var kk in s)sv[kk]=s[kk];sv.e=s.eAt(ms);sv.hit=0;var k0=pose(sv);trail.push([mad(k0.o,k0.y,.10),mad(k0.o,k0.y,BL),i/13]);}}
  var K=pose(s);
  // 演出の種
  if(s.step>.9&&prev.step<=.9)spawn(34,1,[-.15,0,-1.72]);prev.step=s.step;
  if(!s.ok)sp=sp.filter(function(q){return q.k!==2;});if(s.ok&&!prev.ok)spawn(26,2,s.palm);prev.ok=s.ok;
  if(Math.random()<dt*5)spawn(1,0);stepSp(dt);
  gl.bindTexture(gl.TEXTURE_2D,T.ring);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,3,160,gl.RGBA,gl.FLOAT,RD);
  var fl=.86+.09*Math.sin(t*9.1)*Math.sin(t*5.3+1)+.07*Math.sin(t*17.7+2);
  // 影
  var ctr=[0,1.12,K.o[2]*.4-1.35+(s.step*.1)],LF=nrm(sub(ctr,FIRE)),lv=lookM(FIRE,LF,[0,1,0]),LP=mm(persp(.78,.78,.35,5),lv);
  var MK=mat4(K.x,K.y,K.z,K.o);
  function fists(){var a=mat4(mul(K.x,-1),K.y,K.z,mad(K.o,K.y,-.066)),b=mat4(K.x,K.y,K.z,mad(K.o,K.y,-.213));return [a,b];}
  var fi=fists();
  function hands(){var off=s.offY,out=[];[['L',-1],['R',1]].forEach(function(a){var g=a[1],c=s.close[a[0]];var xo=lerp(.30,.0,s.slide[a[0]]*.62);var px=.5+g*xo,py=s.handY+(-g<0?off:-off)*1;var p=at(px,py);var q=add(s.palm,mul(R,g*.0030));q=add(q,mul(U,g*-.006));p=vl(p,q,c);
      p=add(p,mul(R,g*.0));var rol=lerp(.30,.035,c),yaw=lerp(-.42,-.16,c);// 開いているときは手のひらを少しこちらへ
      var X=mul(R,-g),Y=nrm(add(U,mul(R,g*rol*.55))),Z=mul(F,-1);X=nrm(sub(X,mul(Y,dot(X,Y))));Z=nrm(cross(X,Y));if(dot(Z,F)>0)Z=mul(Z,-1);
      var Xr=add(mul(X,Math.cos(yaw)),mul(Z,-Math.sin(yaw))),Zr=add(mul(Z,Math.cos(yaw)),mul(X,Math.sin(yaw)));
      var sz=.98,jr=(s.tr||0)*.0016;p=add(p,[jr*Math.sin(t*67+g),jr*Math.sin(t*59+g),0]);p=add(p,mul(Y,-.035));
      out.push([mat4(mul(Xr,sz),mul(Y,sz),mul(Zr,sz),p),g]);});return out;}
  var hd=hands();
  gl.enable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.disable(gl.CULL_FACE);gl.depthMask(true);
  gl.bindFramebuffer(gl.FRAMEBUFFER,T.sh.f);gl.viewport(0,0,1024,1024);gl.clear(gl.DEPTH_BUFFER_BIT);gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(2.5,6);
  use('dBody',{VP:LP},{Rg:T.ring});draw(M.body);use('dRigid',{VP:LP,M:MK,sc:1},{});draw(M.blade);fi.forEach(function(m){use('dRigid',{VP:LP,M:m,sc:1e-5},{});draw(M.fist);});
  gl.disable(gl.POLYGON_OFFSET_FILL);
  // 侍・刀・手
  gl.bindFramebuffer(gl.FRAMEBUFFER,T.ms.f);gl.viewport(0,0,W,H);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  var un={VP:VP,LP:LP,eye:CAM,fire:FIRE,fl:fl,t:t,res:[W,H],bgk:[tx/.40*.5,ty/.65*.5],bgo:[ox/.40*.5,oy/.65*.5],glint:s.glint===undefined?-1:s.glint,cut:s.red||0},tx_={Rg:T.ring,N:T.noise,Sh:T.sh.t,BD:T.bgD};
  use('body',un,tx_);draw(M.body);
  un.M=MK;un.sc=1;use('blade',un,tx_);draw(M.blade);
  un.sc=1e-5;fi.forEach(function(m,i){un.M=m;un.near=0;use('skin',un,tx_);draw(M.fist);});
  hd.forEach(function(h){un.M=h[0];un.near=1;use('skin',un,tx_);draw(M.hand);});
  gl.bindFramebuffer(gl.READ_FRAMEBUFFER,T.ms.f);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,T.act.f);gl.blitFramebuffer(0,0,W,H,0,0,W,H,gl.COLOR_BUFFER_BIT,gl.NEAREST);
  gl.disable(gl.DEPTH_TEST);gl.depthMask(false);
  // 背景と重ねる
  gl.bindFramebuffer(gl.FRAMEBUFFER,T.post.f);gl.viewport(0,0,W,H);
  var ft=[-.14,0,lerp(-2.72,-2.06,s.step)];
  use('comp',{t:t,fl:fl,k:[tx/.40*.5,ty/.65*.5],o:[ox/.40*.5,oy/.65*.5],tt:[tx,ty],root:ft[2],asp:W/H},{A:T.act.t,L:T.bgA,C:T.bgC,D:T.bgD,Sk:T.bgS,N:T.noise});full();
  // 刀の軌跡
  gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);
  var d;if(trail.length){d=[];trail.forEach(function(q){var a=Math.max(q[2],.001);d.push(q[0][0],q[0][1],q[0][2],-a,q[1][0],q[1][1],q[1][2],a);});gl.bindVertexArray(M.trail.a);gl.bindBuffer(gl.ARRAY_BUFFER,M.trail.b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(d),gl.DYNAMIC_DRAW);use('trail',{VP:VP},{});gl.drawArrays(gl.TRIANGLE_STRIP,0,d.length/4);}
  if(sp.length){d=new Float32Array(sp.length*8);sp.forEach(function(q,i){var a=q.a/q.l;d.set([q.p[0],q.p[1],q.p[2],q.s,q.v[0],q.v[1],q.k,Math.min(1,q.a*9)*(1-a)],i*8);});gl.bindVertexArray(M.spk.a);gl.bindBuffer(gl.ARRAY_BUFFER,M.spk.b);gl.bufferData(gl.ARRAY_BUFFER,d,gl.DYNAMIC_DRAW);use('spark',{VP:VP,asp:W/H,t:t},{});gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,sp.length);}
  gl.disable(gl.BLEND);
  // にじみ
  gl.bindFramebuffer(gl.FRAMEBUFFER,T.b1.f);gl.viewport(0,0,T.b1.w,T.b1.h);use('bright',{px:[1/W,1/H]},{A:T.post.t});full();
  gl.bindFramebuffer(gl.FRAMEBUFFER,T.b2.f);gl.viewport(0,0,T.b2.w,T.b2.h);use('blur',{d:[1.6/T.b2.w,0]},{A:T.b1.t});full();
  gl.bindFramebuffer(gl.FRAMEBUFFER,T.b3.f);use('blur',{d:[0,1.6/T.b2.h]},{A:T.b2.t});full();
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,W,H);
  use('final',{t:t,dim:s.dim||0,flash:s.flash||0,red:s.red||0,split:s.split||0,asp:W/H},{A:T.post.t,B:T.b3.t});full();
  gl.bindVertexArray(null);return true;
}
return {init:init,resize:resize,render:render,ready:function(){return ready;},size:function(){return [W,H];}};
})();
