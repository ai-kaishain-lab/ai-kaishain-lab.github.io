// 店内の絵（計算で描いた背景・客・ふきん）と、その場で屈折計算するグラスを重ねて表示する
(()=>{
const CAM=[.30,.62,-1.0],PITCH=.272,TV=.3698,TH=.2080,SP=Math.sin(PITCH),CP=Math.cos(PITCH);
const cv=document.getElementById('gl');
const gl=cv.getContext('webgl',{alpha:false,antialias:false,powerPreference:'high-performance'});
const BAR=window.BAR={ok:false,view:{x:.5,y:.5,z:1},
  // ワールド座標(m) → 画面の割合(0〜1)
  uv(X,Y,Z){const dx=X-CAM[0],dy=Y-CAM[1],dz=Z-CAM[2],zc=-dy*SP+dz*CP,yc=dy*CP+dz*SP;return[.5+dx/(zc*TH)/2,.5-yc/(zc*TV)/2,zc]},
  scr(X,Y,Z){const p=BAR.uv(X,Y,Z),v=BAR.view;return[(p[0]-v.x)*v.z+.5,(p[1]-v.y)*v.z+.5,v.z/p[2]]}};
const COMMON=`precision highp float;
const vec3 CAM=vec3(.30,.62,-1.0);const float SP=${SP.toFixed(6)},CP=${CP.toFixed(6)},TV=.3698,TH=.2080;
vec3 rayDir(vec2 uv){vec2 p=vec2(uv.x*2.-1.,1.-uv.y*2.);return vec3(p.x*TH,-SP+p.y*TV*CP,CP+p.y*TV*SP);}
vec2 proj(vec3 P){vec3 d=P-CAM;float zc=-d.y*SP+d.z*CP;return vec2(.5+d.x/(zc*TH)*.5,.5-(d.y*CP+d.z*SP)/(zc*TV)*.5);}
vec3 lin(vec3 c){return pow(c,vec3(2.2));}`;
const VS=`attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}`;
// 1枚目：店内＋人の動き＋ふきん＋ピンクの灯り
const FA=COMMON+`varying vec2 v;uniform sampler2D uB,uC,uD,uCd;uniform vec4 uCr;uniform vec3 uCf;uniform float uCs;uniform vec4 uZ;uniform float uZa,uT,uPk,uPo;uniform vec4 uP;uniform vec3 uTint;
float pud(vec2 g){float s=dot(g,uP.zw)-.075*uPk,w=dot(g,vec2(-uP.w,uP.z));float an=atan(w,s);float r=.078*uPk*(1.+.20*sin(an*3.+.7)+.15*sin(an*5.+2.7)+.08*sin(an*9.+1.)+.30*exp(-an*an*9.)*uPk);return 1.-length(vec2(s*.66,w))/max(r,1e-4);}
vec3 cell(sampler2D t,vec2 q,float i,vec2 g){vec2 c=vec2(mod(i,g.x),floor(i/g.x));q=clamp(q,vec2(.004),vec2(.996));return texture2D(t,(c+q)/g).rgb;}
// ふきんの腕：1コマ分のずれを横に送って、なめらかにつなぐ。rgb=色×覆い、a=下地に残す明るさ
vec4 towel(float i,float k){vec2 q=(v+vec2(k*uCs,0.)-uCr.xy)/(uCr.zw-uCr.xy);if(q.y<0.||q.y>1.||q.x>1.)return vec4(0.,0.,0.,1.);q.x=max(q.x,0.);vec3 m=cell(uCd,q,i,vec2(4.,3.));return vec4(cell(uC,q,i,vec2(4.,3.))*m.g,m.b*(1.-m.g));}
void main(){vec3 b=texture2D(uB,v).rgb,c=b;
 if(uCf.x>-.5){vec4 a=towel(uCf.x,-uCf.z),e=towel(min(uCf.x+1.,11.),1.-uCf.z);vec4 m=mix(a,e,smoothstep(.2,.8,uCf.z));c=m.rgb+b*m.a;}
 if(uPk>0.){vec3 d=rayDir(v);float t=-CAM.y/d.y;vec3 P=CAM+d*t;float D=texture2D(uD,v).r*4.+1.;float on=mix(1.-smoothstep(.03,.07,abs(D-t*length(d))),1.,uPo)*smoothstep(-.152,-.146,P.x)*smoothstep(.750,.742,P.x)*step(P.z,1.72);vec2 g=P.xz-uP.xy;float m=pud(g);
  if(m>-.2&&on>0.){float e=.004;float h=smoothstep(0.,.30,m),hx=smoothstep(0.,.30,pud(g+vec2(e,0.))),hz=smoothstep(0.,.30,pud(g+vec2(0.,e)));vec3 n=normalize(vec3(-(hx-h)*.9,1.*e*160.,-(hz-h)*.9));float a=smoothstep(0.,.05,m)*on;
   vec3 L=lin(c);L*=mix(1.,.62,smoothstep(-.10,.0,m)*on*(1.-a));vec3 q=L*(.25+2.4*uTint)+uTint*(.040+.045*h);vec3 H=normalize(normalize(vec3(.3,1.75,1.2)-P)-normalize(d));q+=vec3(1.,.82,.6)*pow(max(dot(n,H),0.),60.)*.85+vec3(1.,.5,.6)*(1.-n.y)*.10;c=pow(mix(L,q,a),vec3(1./2.2));}}
 if(uZa>0.){vec3 d=rayDir(v);float t=-CAM.y/d.y;vec3 P=CAM+d*t;float D=texture2D(uD,v).r*4.+1.;
  float on=1.-smoothstep(.03,.07,abs(D-t*length(d)));
  float dz=abs(P.z-uZ.x),h=uZ.y;float sx=smoothstep(-.106,-.094,P.x)*smoothstep(.706,.694,P.x);
  float inn=smoothstep(h+.004,h-.004,dz)*sx;float w=.0032+.0012*max(P.z,0.);float e=smoothstep(w,w*.35,abs(dz-h))*sx;float ex=smoothstep(w,w*.35,min(abs(P.x+.10),abs(P.x-.70)))*step(dz,h);
  float gl2=exp(-max(dz-h,0.)*26.)*exp(-max(max(-.10-P.x,P.x-.70),0.)*26.)*step(-.15,P.x)*step(P.x,.75)*step(P.z,1.72);float mid=smoothstep(w*.8,w*.2,dz)*sx;
  float pu=.5+.5*sin(uT*3.2);vec3 L=lin(c);float lum=dot(L,vec3(.3,.6,.1));
  L+=on*uZa*(vec3(1.,.13,.38)*(inn*(.10+.03*pu)*(.12+13.*lum)+gl2*.055*(.3+9.*lum))+vec3(1.,.36,.60)*max(e,ex)*(.55+.35*pu)+vec3(1.,.85,.9)*mid*.38);c=pow(L,vec3(1./2.2));}
 gl_FragColor=vec4(c,1.);}`;
// 2枚目：カメラの寄り＋グラス＋レンズの水滴
const FB=COMMON+`varying vec2 v;uniform sampler2D uS,uE,uK,uD,uCd;uniform vec3 uV,uG,uAb;uniform mat3 uR;uniform vec2 uTl;uniform float uUp,uLq,uDk,uGa,uT,uWet,uDim,uFl;uniform vec4 uBx;uniform vec4 uCr;uniform float uCi,uCs;uniform vec3 uTint;
vec3 scn(vec2 u){u=clamp(u,.001,.999);return lin(texture2D(uS,vec2(u.x,1.-u.y)).rgb);}
const float R=.043,RI=.040,H=.092,B=.013,IC=.017;
float ior(float m){return m<.5?1.:m<1.5?1.5:m<2.5?1.345:1.31;}
float med(vec3 p){float r=dot(p.xz,p.xz);if(p.y<0.||p.y>H||r>R*R)return 0.;if(p.y>B&&r<RI*RI){float lq=uLq+dot(uTl,p.xz);
  vec3 q=p-vec3(.004,lq-.004,.003);q=vec3(.8253*q.x-.5646*q.z,q.y+.12*q.x,.5646*q.x+.8253*q.z);if(abs(q.x)<IC&&abs(q.y)<IC*.9&&abs(q.z)<IC)return 3.;return p.y<lq?2.:0.;}return 1.;}
float gT;vec3 gN;vec3 gO,gD;
void tr(float t,vec3 n){if(t>1e-5&&t<gT){vec3 p=gO+gD*t;if(med(p+gD*6e-5)!=med(p-gD*6e-5)){gT=t;gN=n;}}}
void cyl(float r){float a=dot(gD.xz,gD.xz),b=dot(gO.xz,gD.xz),c=dot(gO.xz,gO.xz)-r*r,d=b*b-a*c;if(d<0.||a<1e-8)return;d=sqrt(d);
 for(int i=0;i<2;i++){float t=(-b+(i==0?-d:d))/a;vec3 p=gO+gD*t;vec3 n=normalize(vec3(p.x,0.,p.z));if(r>.0415){float k=.22*sin(atan(p.z,p.x)*14.)*smoothstep(.045,.038,p.y)*step(.004,p.y);n=normalize(n+vec3(-n.z,0.,n.x)*k);}tr(t,n);}}
bool nxt(vec3 o,vec3 d){gO=o;gD=d;gT=1e6;gN=vec3(0.,1.,0.);cyl(R);cyl(RI);float iy=1./(abs(d.y)<1e-6?1e-6:d.y);vec3 up=vec3(0.,1.,0.);
 tr(-o.y*iy,up);tr((B-o.y)*iy,up);tr((H-o.y)*iy,up);
 vec3 ln=vec3(-uTl.x,1.,-uTl.y);tr((uLq-dot(ln,o))/dot(ln,d),normalize(ln));
 vec3 C=vec3(.004,uLq-.004,.003);vec3 n0=vec3(.8253,0.,-.5646),n1=vec3(.12,1.,0.),n2=vec3(.5646,0.,.8253);vec3 oc=o-C;
 float e;e=dot(n0,d);if(abs(e)>1e-5){tr((IC-dot(n0,oc))/e,n0);tr((-IC-dot(n0,oc))/e,n0);}e=dot(n1,d);if(abs(e)>1e-5){tr((IC*.9-dot(n1,oc))/e,normalize(n1));tr((-IC*.9-dot(n1,oc))/e,normalize(n1));}e=dot(n2,d);if(abs(e)>1e-5){tr((IC-dot(n2,oc))/e,n2);tr((-IC-dot(n2,oc))/e,n2);}
 return gT<1e5;}
vec3 env(vec3 o,vec3 d){ // o,d: ワールド
 if(d.y<-.02){float t=-o.y/d.y;vec3 P=o+d*t;if(P.x>-.17&&P.x<.77&&P.z>-2.&&P.z<1.72&&uG.y>-.02){float r=length(P.xz-uG.xz);float u=smoothstep(R*1.25,R*.6,r);return scn(proj(P))*mix(vec3(1.),1.1+4.2*uTint,u)+uTint*.05*u;}return scn(proj(o+d*min(t,1.2)));}
 vec2 e=vec2(fract(atan(d.x,d.z)/6.2831853),acos(clamp(d.y,-1.,1.))/3.14159265);vec3 c=lin(texture2D(uE,e).rgb)*1.3;
 for(int i=0;i<6;i++){vec3 L=normalize(vec3(.3,1.75,-.1+.88*float(i))-o);float s=dot(L,d);c+=vec3(1.,.80,.54)*(smoothstep(.9966,.9984,s)*5.5+smoothstep(.96,1.,s)*.35);}
 c+=vec3(1.,.16,.42)*smoothstep(.90,.96,dot(d,normalize(vec3(.75,.16,.65))))*1.1;c+=vec3(1.,.55,.24)*smoothstep(.80,.97,dot(d,normalize(vec3(-1.,.35,.1))))*.55;return c;}
vec3 fres(float a,float b,float c,out float F,out float k){float e=a/b;k=1.-e*e*(1.-c*c);F=1.;if(k>0.){float s=sqrt(k),r1=(e*c-s)/(e*c+s),r2=(c-e*s)/(c+e*s);F=.5*(r1*r1+r2*r2);}return vec3(e);}
const vec3 PV=vec3(0.,.04,0.);
vec3 toL(vec3 p){return uR*(p-uG-PV)+PV;}vec3 toW(vec3 p){return (p-PV)*uR+PV+uG;}
vec4 glass(vec3 wo,vec3 wd,int N,out float th){ // 屈折を順に追う
 vec3 o=toL(wo),d=uR*wd;th=1e6;vec3 L=vec3(0.),T=vec3(1.);bool any=false;float acc=0.;
 float b=dot(o-vec3(0.,.046,0.),d),c=dot(o-vec3(0.,.046,0.),o-vec3(0.,.046,0.))-.0040;if(b*b<c)return vec4(0.);
 for(int i=0;i<11;i++){if(i>=N)break;if(!nxt(o,d))break;if(!any)th=gT;any=true;vec3 p=o+d*gT;float m0=med(p-d*6e-5),m1=med(p+d*6e-5);if(m0>1.5&&m0<2.5){T*=exp(-uAb*gT);L+=T*uTint*gT*3.6;}if(m0>2.5)L+=T*vec3(.80,.90,1.)*gT*3.2;
  float cs=dot(gN,d);vec3 n=cs<0.?gN:-gN;cs=abs(cs);float F,k;if(i==0&&abs(gN.y)<.5){float e=pow(1.-cs,3.);L+=vec3(1.,.80,.58)*e*(.30+.22*smoothstep(.0,.092,p.y));}float e=fres(ior(m0),ior(m1),cs,F,k).x;
  if(k<=0.)d=normalize(d+n*2.*cs);else{if(m0<.5&&i<5){vec3 r=normalize(d+n*2.*cs);L+=T*F*env(toW(p),r*uR)*(m1>1.5&&gN.y>.8?.35:1.);}T*=1.-F;d=normalize(d*e+n*(e*cs-sqrt(k)));}
  o=p+d*8e-5;}
 if(!any)return vec4(0.);L+=T*env(toW(o),d*uR);return vec4(L,1.);}
float hash(float n){return fract(sin(n*91.17)*4371.3);}
void main(){vec2 s=v;vec3 add=vec3(0.);float wetm=0.;
 if(uWet>0.){for(int i=0;i<18;i++){float f=float(i);float sl=hash(f+3.);vec2 c=vec2(hash(f+.5),hash(f+7.7)*.9+ (sl>.5?1.:.12)*uT*.045*(.5+sl)+.012*sin(uT*2.+f)*(sl>.5?1.:0.));float r=.018+.040*hash(f+1.3)*hash(f+2.9);vec2 q=(v-c)*vec2(1.,1.7778);if(q.y<0.&&sl>.5)q.y*=mix(1.,.38,step(q.y,0.));float l=length(q)/r;if(l<1.){float hgt=sqrt(1.-l*l);s=v-q*vec2(1.,.5625)*(1.4+1.5*(1.-hgt));wetm=uWet*smoothstep(1.,.82,l);add=vec3(1.,.9,.75)*pow(max(0.,1.-length(q/r-vec2(-.35,-.42))*3.2),2.)*.8*uWet+vec3(1.,.7,.4)*smoothstep(.55,1.,l)*max(q.y/r,0.)*.10*uWet;}}}
 vec2 uv=(s-.5)/uV.z+uV.xy;vec3 c=scn(uv);vec3 rd=rayDir(uv);float rl=length(rd);vec3 d=rd/rl;
 if(uGa>0.&&uv.x>uBx.x&&uv.y>uBx.y&&uv.x<uBx.z&&uv.y<uBx.w){
  float D=texture2D(uD,uv).r*4.+1.;vec2 q=(uv-vec2(uCs,0.)-uCr.xy)/(uCr.zw-uCr.xy);if(uCi>.5&&q.y>0.&&q.x<1.&&q.y<1.){float i=uCi-1.;vec2 cc=vec2(mod(i,4.),floor(i/4.));vec3 m=texture2D(uCd,(cc+clamp(q,.01,.99))/vec2(4.,3.)).rgb;if(m.g>.5)D=m.r*4.+1.;}
  float tc=-CAM.y/d.y;vec3 P=CAM+d*tc;bool onC=P.x>-.15&&P.x<.75&&P.z<1.72;vec2 g=P.xz-uG.xz;float r=length(g);
  if(onC&&uG.y>-.002&&uG.y<.2){float vis=(1.-smoothstep(.04,.09,abs(D-tc)))*uGa*smoothstep(.10,.0,uG.y)*uUp;
   if(vis>0.&&abs(g.x)<.17&&abs(g.y)<.17){float dz=mod(uG.z+.10+.44,.88)-.44;float fi=clamp(dz/.11+4.,1.,7.);float i0=floor(fi);vec2 k=clamp(g/.34+.5,.006,.994);vec3 a=texture2D(uK,vec2((i0+k.x)/9.,(uDk+k.y)/3.)).rgb,b2=texture2D(uK,vec2((min(i0+1.,8.)+k.x)/9.,(uDk+k.y)/3.)).rgb;vec3 cr=mix(a*a,b2*b2,fi-i0)*4./.89;
    cr=mix(vec3(1.),pow(cr,vec3(1.7)),smoothstep(.165,.09,r)*vis);
    float ao=1.-.42*exp(-max(r-R,0.)/.010)*vis;vec2 sd=vec2(dot(g,normalize(vec2(1.,-.12))),dot(g,normalize(vec2(.12,1.))));float sh=smoothstep(0.,.02,sd.x)*smoothstep(.26,.02,sd.x)*smoothstep(R*1.25,R*.6,abs(sd.y));c*=cr*ao*(1.-.26*sh*vis)*(1.+.55*vis*exp(-r*r/.012));
    c+=uTint*vec3(1.,.8,.55)*.055*sh*vis*smoothstep(.17,.05,sd.x)*smoothstep(R*.55,0.,abs(sd.y));}
   vec3 rf=vec3(d.x,-d.y,d.z);float th2;if(vis>0.&&r<.30){vec4 m=glass(P+vec3(0.,1e-4,0.),rf,6,th2);if(m.a>0.){float F=.05+.6*pow(1.-rf.y,4.);c=mix(c,c*.72+m.rgb*F*2.2,vis*smoothstep(.16,.02,th2));}}}
  float th;vec4 m=glass(CAM,d,11,th);
  if(m.a>0.){float clip=(uG.y<0.&&onC&&tc<th)?0.:1.;float occ=smoothstep(-.045,-.015,D-th-.0);if(uG.y<0.)occ*=clip;
   vec3 d2=normalize(rayDir(uv+vec2(.00042,.00021)/uV.z));float t2;vec4 m2=glass(CAM,d2,11,t2);c=mix(c,m2.a>0.?.5*(m.rgb+m2.rgb):.5*(m.rgb+c),occ*uGa);}
 }
 c=mix(c,c*(.55+uTint*1.3),wetm*.6)+add;
 vec2 e=v-.5;c*=1.-dot(e,e)*.55;c*=uDim;c+=vec3(1.,.95,.85)*uFl;
 c=pow(max(c,0.),vec3(1./2.2));c+=(fract(sin(dot(gl_FragCoord.xy+fract(uT)*61.,vec2(12.9898,78.233)))*43758.55)-.5)*.022;gl_FragColor=vec4(c,1.);}`;
function sh(t,s){const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(o));return o}
function prog(f){const p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,VS));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,f));gl.bindAttribLocation(p,0,'p');gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(p));const u={};const n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);for(let i=0;i<n;i++){const a=gl.getActiveUniform(p,i).name;u[a]=gl.getUniformLocation(p,a)}return{p,u}}
let A,B,buf,fbo,fbt,fw=0,fh=0;const TX={};
function setup(){A=prog(FA);B=prog(FB);buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);fbo=gl.createFramebuffer();fbt=gl.createTexture();fw=0;for(const k in TX)TX[k].t=null;}
function par(l){gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);}
BAR.load=(k)=>{if(TX[k])return TX[k].pr;const o=TX[k]={im:new Image(),t:null};o.pr=new Promise(r=>{o.im.onload=()=>{o.ok=true;r(true)};o.im.onerror=()=>r(false)});o.im.src='img/'+k;return o.pr};
BAR.img=k=>TX[k]&&TX[k].ok?TX[k].im:null;
let blank;
function tex(unit,k,u){gl.activeTexture(gl.TEXTURE0+unit);const o=TX[k];if(o&&o.ok){if(!o.t){o.t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,o.t);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,o.im);par()}else gl.bindTexture(gl.TEXTURE_2D,o.t)}else{if(!blank){blank=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,blank);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,1,1,0,gl.RGB,gl.UNSIGNED_BYTE,new Uint8Array([8,5,4]));par()}gl.bindTexture(gl.TEXTURE_2D,blank)}gl.uniform1i(u,unit);return !!(o&&o.ok)}
BAR.drop=k=>{const o=TX[k];if(o&&o.t){gl.deleteTexture(o.t);o.t=null}};
const TOW={r:[0,0.40625,0.92593,0.67708],s:0.049104};const ABS=[[1.5,8,34],[5,60,30],[60,14,1.5]],TINT=[[1,.70,.30],[1,.10,.34],[.10,.52,1.1]];
let q=1;BAR.quality=v=>{q=v;BAR.resize()};
BAR.resize=()=>{const r=cv.getBoundingClientRect();if(!r.width)return;const w=Math.round(Math.min(1080,r.width*Math.min(window.devicePixelRatio||1,3))*q);if(gl&&cv.width!==w){cv.width=w;cv.height=Math.round(w*16/9)}};
BAR.draw=o=>{ // o:{r,seq:[who,f],cloth,zone:[z,h,a],glass:{x,y,z,a,rot,axis,tilt,dk},wet,dim,flash,t}
  if(!BAR.ok)return;const v=BAR.view,W=1080,HH=1920;
  if(fw!==W){fw=W;fh=HH;gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,fbt);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,W,HH,0,gl.RGB,gl.UNSIGNED_BYTE,null);par();gl.bindFramebuffer(gl.FRAMEBUFFER,fbo);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,fbt,0)}
  gl.bindFramebuffer(gl.FRAMEBUFFER,fbo);gl.viewport(0,0,W,HH);gl.useProgram(A.p);let u=A.u;
  tex(0,'r'+o.r+'.webp',u.uB);tex(1,'d'+o.r+'.png',u.uD);
  let cf=[-1,0,0],ci=0,cs=0;if(o.r===2&&tex(3,'c.webp',u.uC)&&tex(4,'cd.png',u.uCd)){const f=Math.max(0,Math.min(11,(o.cloth-128)/88*11)),a=Math.min(10,Math.floor(f));cf=[a,0,f-a];ci=Math.round(f)+1;cs=(f-ci+1)*TOW.s;}else{tex(3,'',u.uC);tex(4,'',u.uCd);}
  gl.uniform3fv(u.uCf,cf);gl.uniform4fv(u.uCr,TOW.r);gl.uniform1f(u.uCs,TOW.s);gl.uniform1f(u.uT,o.t%1000);const z=o.zone||[0,0,0];gl.uniform4f(u.uZ,z[0],z[1],0,0);gl.uniform1f(u.uZa,z[2]);const pu=o.puddle;gl.uniform1f(u.uPk,pu?pu[4]:0);gl.uniform1f(u.uPo,0);if(pu)gl.uniform4f(u.uP,pu[0],pu[1],pu[2],pu[3]);gl.uniform3fv(u.uTint,TINT[o.r]);
  gl.drawArrays(gl.TRIANGLES,0,3);
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,cv.width,cv.height);gl.useProgram(B.p);u=B.u;
  gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,fbt);gl.uniform1i(u.uS,0);tex(1,'env.webp',u.uE);tex(2,'caus.webp',u.uK);tex(3,'d'+o.r+'.png',u.uD);tex(4,ci?'cd.png':'',u.uCd);gl.uniform1f(u.uCi,ci);gl.uniform1f(u.uCs,cs);gl.uniform4fv(u.uCr,TOW.r);
  gl.uniform3f(u.uV,v.x,v.y,v.z);const g=o.glass||{x:0,y:0,z:0,a:0,dk:0};gl.uniform3f(u.uG,g.x,g.y,g.z);gl.uniform1f(u.uGa,g.a);gl.uniform1f(u.uDk,g.dk);gl.uniform3fv(u.uAb,ABS[g.dk]);gl.uniform3fv(u.uTint,TINT[g.dk]);
  const a=-(g.rot||0),c=Math.cos(a),s=Math.sin(a),x=(g.axis||[0,1])[0],y=(g.axis||[0,1])[1]; // 水平な軸(x,0,z)まわりの回転
  const k=1-c;gl.uniformMatrix3fv(u.uR,false,[c+x*x*k,y*s,x*y*k, -y*s,c,x*s, x*y*k,-x*s,c+y*y*k]);
  const tl=g.tilt||[0,0];gl.uniform2f(u.uTl,tl[0],tl[1]);gl.uniform1f(u.uLq,g.lq||.040);gl.uniform1f(u.uUp,g.up==null?1:g.up);
  const p=BAR.uv(g.x,g.y+.03,g.z),e=.30/(p[2]*TH*2),f=.30/(p[2]*TV*2);gl.uniform4f(u.uBx,p[0]-e,p[1]-f,p[0]+e,p[1]+f);
  gl.uniform1f(u.uT,o.t%1000);gl.uniform1f(u.uWet,o.wet||0);gl.uniform1f(u.uDim,o.dim==null?1:o.dim);gl.uniform1f(u.uFl,o.flash||0);gl.drawArrays(gl.TRIANGLES,0,3);};
if(gl)try{setup();BAR.ok=true}catch(e){console.error(e)}
cv.addEventListener('webglcontextlost',e=>{e.preventDefault();BAR.ok=false});
cv.addEventListener('webglcontextrestored',()=>{blank=null;setup();BAR.ok=true});
new ResizeObserver(BAR.resize).observe(cv);BAR.resize();
})();
