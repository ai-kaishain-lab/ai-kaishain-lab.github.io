// コース（カウンター）と街・海・山の形を作る。単位はm。グラスの高さを0.92mとした、少し大きめの世界
window.WORLD=(()=>{
const V={add:(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],sub:(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],dot:(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],
 cross:(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],len:a=>Math.hypot(a[0],a[1],a[2]),norm:a=>{const l=Math.hypot(a[0],a[1],a[2])||1;return[a[0]/l,a[1]/l,a[2]/l]},mix:(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t]};
const rot=(v,k,a)=>{const c=Math.cos(a),s=Math.sin(a),x=V.cross(k,v),d=V.dot(k,v)*(1-c);return[v[0]*c+x[0]*s+k[0]*d,v[1]*c+x[1]*s+k[1]*d,v[2]*c+x[2]*s+k[2]*d]};
let seed=7;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};const reseed=n=>{seed=n};
const HW=3.5; // カウンターの半分の幅

// ===== コース。L:長さ y:右へ曲がる角度 p:上向き b:傾き(山なり) tw:ひねり dr:横ずれ gap:途切れ k:一定の曲がり tag:区間名 =====
const SEGA=[
 {L:120,tag:'bar'},{L:90,p:-14},{L:50},{L:90,p:14},
 {L:170,y:38,b:26,tag:'city'},{L:210,y:-76,b:-30},{L:90,y:38,b:18},
 {L:40},{L:104,tag:'office'},{L:50,tag:'loopin'},{L:430,p:360,dr:15,k:.55,tag:'loop'},{L:60},
 {L:46,p:15,tag:'ramp'},{L:92,p:-30,gap:1,tag:'gap'},{L:50,p:15},
 {L:500,tag:'goal0'},{L:40,end:0},
 {L:120,p:-30,tag:'dive'},{L:230,tag:'under0'},{L:120,p:30,tag:'under'},
 {L:190,y:44,b:30},{L:230,y:-88,b:-34},{L:170,y:44,b:26},{L:170,y:26,b:18,tag:'whale'},{L:170,y:-26,b:-18},{L:50},
 {L:110,p:32,tag:'rise'},{L:95},{L:110,p:-32},{L:60},
 {L:56,p:17,tag:'ramp2'},{L:120,p:-34,gap:1,tag:'gap2'},{L:60,p:17},{L:60},
 {L:120,p:16,tag:'climb'},{L:180},{L:220,y:42,b:24},{L:240,y:-84,b:-26},{L:200,y:42,p:4,b:20,tag:'cloud'},
 {L:160,tag:'dawn'},
 {L:46,p:12,tag:'ramp3'},{L:110,p:-26,gap:1,tag:'gap3'},{L:60,p:14},
 {L:120,p:-8},{L:470,tag:'goal1'},{L:80,p:-12},{L:46,end:1}
];
// 3つ目：店→真上へ→宇宙→月を一周→小惑星帯→土星→ワープ→隣の星
const SEGB=[
 {L:140,tag:'bar'},{L:210,p:84,tag:'up'},{L:900,tag:'climbB'},{L:330,p:-84,tag:'orbit'},
 {L:330},{L:200,y:36,b:30},{L:240,y:-72,b:-34},{L:200,y:36,b:26},{L:120,tag:'moonin'},
 {L:980,p:360,dr:30,k:1,tag:'moon'},{L:160},
 {L:240,tag:'belt'},{L:180,y:-30,b:-26},{L:200,y:30,b:26},
 {L:50,p:14,tag:'ramp'},{L:130,p:-28,gap:1,tag:'gap'},{L:60,p:14},
 {L:260,tag:'saturn'},{L:300,y:26,p:-6,b:34},{L:300,y:-26,p:6,b:-34},{L:220,tag:'gate'},
 {L:1000,tag:'warp'},{L:420,tag:'alien'},
 {L:220,p:-34,tag:'land'},{L:330},{L:220,p:34,tag:'alien2'},
 {L:200,y:44,b:30},{L:240,y:-88,b:-32},{L:200,y:44,b:26},
 {L:56,p:15,tag:'ramp2'},{L:130,p:-30,gap:1,tag:'gap2'},{L:60,p:15},
 {L:570,tag:'goal2'},{L:40,end:2}
];
const h2=(x,y)=>{const n=Math.sin(x*127.1+y*311.7)*43758.5453;return n-Math.floor(n)};
const vn=(x,y)=>{const a=Math.floor(x),b=Math.floor(y);let u=x-a,v=y-b;u=u*u*(3-2*u);v=v*v*(3-2*v);return(h2(a,b)*(1-u)+h2(a+1,b)*u)*(1-v)+(h2(a,b+1)*(1-u)+h2(a+1,b+1)*u)*v};
// ===== はげしめ：ジェットコースターの動きを入れたコース。動きの間には、まっすぐな休みを挟む =====
const HARDA=[
 {L:120,tag:'bar'},{L:110,p:-52,tag:'drop'},{L:26},{L:150,p:64,tag:'pull'},{L:60},{L:100,p:-12},
 {L:150,y:42,b:34,tag:'city'},{L:220,y:-84,b:-42},{L:130,y:42,b:30},{L:60,tag:'twin0'},
 {L:300,tw:720,tag:'twist0'},{L:90},{L:104,tag:'office'},{L:50,tag:'loopin'},{L:400,p:360,dr:15,k:.5,tag:'loop'},{L:80},
 {L:46,p:15,tag:'ramp'},{L:92,p:-30,gap:1,tag:'gap'},{L:50,p:15},
 {L:500,tag:'goal0'},{L:40,end:0},
 {L:120,p:-40,tag:'dive'},{L:30,tag:'under0'},{L:130,p:40,tag:'under'},
 {L:190,y:44,b:34},{L:210,y:-44,b:-34,tag:'whale'},{L:70,tag:'twin'},{L:380,tw:720,tag:'twist'},{L:80},
 {L:120,p:38,tag:'rise'},{L:20},{L:130,p:-38},
 {L:90,p:24,tag:'hill0'},{L:150,p:-48,tag:'hill1'},{L:150,p:48},{L:150,p:-48,tag:'hill2'},{L:90,p:24},{L:70},
 {L:56,p:17,tag:'ramp2'},{L:120,p:-34,gap:1,tag:'gap2'},{L:60,p:17},{L:60},
 {L:120,p:16,tag:'climb'},{L:180},{L:220,y:42,b:34},{L:240,y:-84,b:-38},{L:200,y:42,p:4,b:30,tag:'cloud'},
 {L:130,tag:'dawn'},{L:460,tw:-1080,tag:'twist2'},{L:100},
 {L:46,p:12,tag:'ramp3'},{L:110,p:-26,gap:1,tag:'gap3'},{L:60,p:14},
 {L:120,p:-8},{L:470,tag:'goal1'},{L:80,p:-12},{L:46,end:1}
];
const HARDB=[
 {L:140,tag:'bar'},{L:210,p:84,tag:'up'},{L:200,tag:'climbB'},{L:480,tw:1080,tag:'twist0'},{L:220},{L:330,p:-84,tag:'orbit'},
 {L:250},{L:200,y:40,b:36},{L:240,y:-80,b:-42},{L:200,y:40,b:34},{L:120,tag:'moonin'},
 {L:980,p:360,dr:30,k:1,tag:'moon'},{L:140},
 {L:420,tw:-1080,tag:'belt'},{L:110},{L:180,y:-30,b:-30},{L:200,y:30,b:30},
 {L:50,p:14,tag:'ramp'},{L:130,p:-28,gap:1,tag:'gap'},{L:60,p:14},
 {L:130,tag:'saturn'},{L:170,p:-32,tag:'ring1'},{L:90},{L:290,p:64,tag:'ring2'},{L:90},{L:170,p:-32},{L:200,tag:'gate'},
 {L:1000,tag:'warp',tw:1440},{L:330,tag:'alien'},
 {L:170,p:-70,tag:'land'},{L:110},{L:260,p:70,tag:'alien2'},{L:110},
 {L:90,p:-10},{L:680,y:360,b:64,k:.8,tag:'helix'},{L:90,p:10},{L:120},
 {L:56,p:15,tag:'ramp2'},{L:130,p:-30,gap:1,tag:'gap2'},{L:60,p:15},
 {L:570,tag:'goal2'},{L:40,end:2}
];
// カーブと傾きの強さ。ひかえめは弱める
function make(SEG,C,hard){const KY=hard?1:.8,KB=hard?.8:.38;SEG=SEG.map(g=>({...g,y:g.y&&g.y*KY,b:g.b&&g.b*KB}));
const P=[],F=[],U0=[],BK=[],GAP=[],E=[],TAGS=[];
{let p=[0,150,0],f=[0,0,1],u=[0,1,0],s=0,bk0=0;
 const push=(b,g)=>{P.push(p);F.push(f);U0.push(u);BK.push(b);GAP.push(g)};push(0,0);
 for(const g of SEG){g.s=s;if(g.tag)TAGS.push([g.tag,s,s+g.L]);const r0=V.cross(f,u);
  for(let i=1;i<=g.L;i++){const t=(i-.5)/g.L,w=(1-(1-(g.k||0))*Math.cos(t*2*Math.PI))/g.L;const D=Math.PI/180;
   if(g.y){const a=-g.y*D*w,ax=[0,1,0];f=rot(f,ax,a);u=rot(u,ax,a);}
   if(g.p){const r=V.cross(f,u);f=rot(f,r,g.p*D*w);u=rot(u,r,g.p*D*w);}
   f=V.norm(f);p=V.add(p,f);if(g.dr)p=V.add(p,r0,g.dr*w);
   const q=i/g.L,b=(g.b||0)*D*Math.sin(Math.PI*q)**2+(g.tw||0)*D*(q-.72*Math.sin(2*Math.PI*q)/(2*Math.PI));push(b,g.gap?1:0);}
  s+=g.L;if(g.end!=null)E[g.end]=s;}
}
const N=P.length;const Rt=[],Up=[];
for(let i=0;i<N;i++){const r=V.norm(V.cross(F[i],U0[i])),u=V.cross(r,F[i]),c=Math.cos(BK[i]),s=Math.sin(BK[i]);Up.push([u[0]*c+r[0]*s,u[1]*c+r[1]*s,u[2]*c+r[2]*s]);Rt.push([r[0]*c-u[0]*s,r[1]*c-u[1]*s,r[2]*c-u[2]*s]);}
function at(s){if(s<0){return{p:V.add(P[0],F[0],s),f:F[0],u:Up[0],r:Rt[0],gap:0}}s=Math.min(s,N-1.001);const i=s|0,t=s-i,m=A=>V.mix(A[i],A[i+1],t);return{p:m(P),f:V.norm(m(F)),u:V.norm(m(Up)),r:V.norm(m(Rt)),gap:GAP[i]}}
const lvl=s=>{const i=Math.max(0,Math.min(N-1,s|0));return U0[i]}; // ひねりを除いた上向き
const loc=(s,x,y)=>{const a=at(s);return V.add(V.add(a.p,a.r,x),a.u,y)};
const tag=n=>TAGS.find(t=>t[0]===n);
const curv=s=>{const a=at(s-4),b=at(s+4),d=V.sub(b.f,a.f),m=at(s);return[V.dot(d,m.r)/8,V.dot(d,m.u)/8]};
// カメラが引いていく道：コースをならして少し持ち上げる
const BACK=[];{const W=170;for(let i=0;i<N;i+=10){let a=[0,0,0],n=0;for(let j=-W;j<=W;j+=17){const q=P[Math.max(0,Math.min(N-1,i+j))];a=V.add(a,q);n++}a=a.map(v=>v/n);const h=Math.min(1,i/300);a[1]+=34*h+4;BACK.push(a)}}
const COAST=C?1e9:P[E[0]][2]+70,EK=C?2:1,SUM=P[E[EK]].slice();
const CELL=40,grid=new Map();for(let i=0;i<N;i+=3){const k=(P[i][0]/CELL|0)+','+(P[i][2]/CELL|0);if(!grid.has(k))grid.set(k,[]);grid.get(k).push(i)}
function near(x,z,rad){const out=[];const a=Math.ceil(rad/CELL);const cx=x/CELL|0,cz=z/CELL|0;for(let i=-a;i<=a;i++)for(let j=-a;j<=a;j++){const g=grid.get((cx+i)+','+(cz+j));if(g)for(const q of g)if(Math.hypot(P[q][0]-x,P[q][2]-z)<rad)out.push(q)}return out}
let mountain=()=>-30,ground=()=>0;
if(!C){
// ===== 山：コースの高さに沿う形 =====
const RM=2300;const prof=new Float32Array(RM/10+1).fill(-1);
{const g3=tag('gap3');for(let i=tag('climb')[1]+60;i<=E[1];i++){if(i>g3[1]-40&&i<g3[2]+40)continue;const r=Math.hypot(P[i][0]-SUM[0],P[i][2]-SUM[2]),k=Math.min(prof.length-1,r/10|0);const y=P[i][1]-13;if(prof[k]<0||y<prof[k])prof[k]=y}
 let last=SUM[1]-13;for(let k=0;k<prof.length;k++){if(prof[k]<0)prof[k]=NaN}
 const pts=[];prof.forEach((v,k)=>{if(v===v)pts.push([k,v])});const maxk=pts[pts.length-1][0];
 for(let k=0;k<prof.length;k++){if(k>maxk){prof[k]=Math.max(-30,pts[pts.length-1][1]-(k-maxk)*4);continue}let a=pts[0],b=pts[0];for(const q of pts){if(q[0]<=k)a=q;if(q[0]>=k){b=q;break}}prof[k]=a[0]===b[0]?a[1]:a[1]+(b[1]-a[1])*(k-a[0])/(b[0]-a[0])}
 for(let n=0;n<6;n++)for(let k=1;k<prof.length-1;k++)prof[k]=(prof[k-1]+prof[k]*2+prof[k+1])/4;
}
mountain=(x,z)=>{const dx=x-SUM[0],dz=z-SUM[2],r=Math.hypot(dx,dz);if(r>RM-20)return -30;const k=r/10,i=k|0;let h=prof[i]+(prof[i+1]-prof[i])*(k-i);
 const a=Math.atan2(dx,dz);const rid=(vn(Math.cos(a)*7+20,Math.sin(a)*7+r*.0012)-.5)*r*.10+(vn(x*.012,z*.012)-.5)*38*Math.min(1,r/200)+(vn(x*.045,z*.045)-.5)*12*Math.min(1,r/90);h+=rid;{const t=Math.max(0,Math.min(1,(RM-50-r+(vn(Math.cos(a)*9+3,Math.sin(a)*9)-.5)*150)/430)),q=t*t*(3-2*t);h=-34+(h+34)*q}
 for(const q of near(x,z,96)){if(P[q][1]<4)continue;const d=Math.hypot(P[q][0]-x,P[q][2]-z);h=Math.min(h,P[q][1]-10+Math.max(0,d-26)*.8)}return h};
ground=(x,z,y=9)=>z<COAST?0:y<3?SEA:Math.max(mountain(x,z),-2);
}
const SW={C,P,F,Up,N,E,TAGS,at,lvl,loc,tag,curv,BACK,COAST,SUM,near,mountain,ground};return SW}
const RM=2300,SEA=-92;let A,B;
let cur=A;const use=w=>{cur=w};
function build(SW){const{C,P,F,Up,N,E,TAGS,at,loc,tag,BACK,COAST,SUM,near,mountain,ground}=SW;
// ===== 部品 =====
class Mesh{constructor(q=1){this.v=[];this.i=[];this.n=0;this.q=q}
 sg(s){return this.q<1?Math.max(4,Math.round(s*this.q)):s}
 vert(p,n,c,m){this.v.push(p[0],p[1],p[2],n[0],n[1],n[2],c[0],c[1],c[2],m[0],m[1]);return this.n++}
 quad(a,b,c,d,n,col,m){const k=this.vert(a,n,col,m);this.vert(b,n,col,m);this.vert(c,n,col,m);this.vert(d,n,col,m);this.i.push(k,k+1,k+2,k,k+2,k+3)}
 // f: 局所座標→世界の変換 {o,x,y,z}
 box(T,c,h,col,m=[0,.2]){const[X,Y,Z]=[T.x,T.y,T.z],w=(x,y,z)=>V.add(V.add(V.add(T.o,X,c[0]+x*h[0]),Y,c[1]+y*h[1]),Z,c[2]+z*h[2]);const ng=a=>a.map(v=>-v);
  this.quad(w(-1,-1,1),w(1,-1,1),w(1,1,1),w(-1,1,1),Z,col,m);this.quad(w(1,-1,-1),w(-1,-1,-1),w(-1,1,-1),w(1,1,-1),ng(Z),col,m);this.quad(w(1,-1,1),w(1,-1,-1),w(1,1,-1),w(1,1,1),X,col,m);this.quad(w(-1,-1,-1),w(-1,-1,1),w(-1,1,1),w(-1,1,-1),ng(X),col,m);this.quad(w(-1,1,1),w(1,1,1),w(1,1,-1),w(-1,1,-1),Y,col,m);this.quad(w(-1,-1,-1),w(1,-1,-1),w(1,-1,1),w(-1,-1,1),ng(Y),col,m)}
 // 回転体 prof:[[r,y,col?,mat?]...]
 lathe(T,c,pr,seg,col,m=[0,.5]){seg=this.sg(seg);const k0=this.n;for(let j=0;j<pr.length;j++){const a=pr[Math.max(0,j-1)],b=pr[Math.min(pr.length-1,j+1)];let nr=b[1]-a[1],ny=-(b[0]-a[0]);const l=Math.hypot(nr,ny)||1;nr/=l;ny/=l;for(let i=0;i<=seg;i++){const t=i/seg*Math.PI*2,x=Math.cos(t),z=Math.sin(t);const L=[c[0]+pr[j][0]*x,c[1]+pr[j][1],c[2]+pr[j][0]*z];this.vert(V.add(V.add(V.add(T.o,T.x,L[0]),T.y,L[1]),T.z,L[2]),V.norm(V.add(V.add(V.add([0,0,0],T.x,nr*x),T.y,ny),T.z,nr*z)),pr[j][2]||col,pr[j][3]||m)}}
  for(let j=0;j<pr.length-1;j++)for(let i=0;i<seg;i++){const a=k0+j*(seg+1)+i,b=a+seg+1;this.i.push(a,b,a+1,a+1,b,b+1)}}
 // 断面の輪 [x,y,z,横半径,前後半径,色?,質感?] をなめらかにつなぐ
 loft(T,rs,seg,col,m=[0,.15],pw=.86){seg=this.sg(seg);const Q=rs.map(q=>{const a=[];for(let i=0;i<=seg;i++){const t=i/seg*Math.PI*2,c=Math.cos(t),s=Math.sin(t),f=v=>Math.sign(v)*Math.pow(Math.abs(v),pw);const L=[q[0]+q[3]*f(c),q[1],q[2]+q[4]*f(s)];a.push(V.add(V.add(V.add(T.o,T.x,L[0]),T.y,L[1]),T.z,L[2]))}return a});const k0=this.n,N=rs.length;for(let j=0;j<N;j++)for(let i=0;i<=seg;i++){const u=V.sub(Q[j][(i+1)%seg],Q[j][(i-1+seg)%seg]),w=V.sub(Q[Math.min(N-1,j+1)][i],Q[Math.max(0,j-1)][i]);let n=V.cross(u,w);const c=V.add(V.add(V.add(T.o,T.x,rs[j][0]),T.y,rs[j][1]),T.z,rs[j][2]),o=V.sub(Q[j][i],c);if(V.len(n)<1e-7)n=V.add(T.y.map(v=>v*(j?1:-1)),o,.01);if(V.dot(n,o)<0&&V.len(o)>.02)n=n.map(v=>-v);this.vert(Q[j][i],V.norm(n),rs[j][5]||col,rs[j][6]||m)}for(let j=0;j<N-1;j++)for(let i=0;i<seg;i++){const a=k0+j*(seg+1)+i,b=a+seg+1;this.i.push(a,b,a+1,a+1,b,b+1)}}
 // 曲がる管。pp:[x,y,z,半径]の列
 tube(T,pp,seg,col,m=[0,.15]){if(this.q<1){seg=this.sg(seg);if(pp.length>6)pp=pp.filter((_,i)=>i%2===0||i===pp.length-1)}const N=pp.length,k0=this.n,w=q=>V.add(V.add(V.add(T.o,T.x,q[0]),T.y,q[1]),T.z,q[2]),Q=pp.map(w);let x=null;for(let j=0;j<N;j++){const t=V.norm(V.sub(Q[Math.min(N-1,j+1)],Q[Math.max(0,j-1)]));if(!x){x=V.cross(t,T.z);if(V.len(x)<.15)x=V.cross(t,T.x)}x=V.norm(V.add(x,t,-V.dot(x,t)));const y=V.cross(t,x);for(let i=0;i<=seg;i++){const a=i/seg*Math.PI*2,n=V.add(x.map(v=>v*Math.cos(a)),y,Math.sin(a));this.vert(V.add(Q[j],n,pp[j][3]),n,col,m)}}for(let j=0;j<N-1;j++)for(let i=0;i<seg;i++){const a=k0+j*(seg+1)+i,b=a+seg+1;this.i.push(a,b,a+1,a+1,b,b+1)}}
 // 太さの変わる丸い棒（楕円にもできる）
 cap(T,a,b,ra,rb,col,m=[0,.15],sq=1,seg=10){const A=V.add(V.add(V.add(T.o,T.x,a[0]),T.y,a[1]),T.z,a[2]),B=V.add(V.add(V.add(T.o,T.x,b[0]),T.y,b[1]),T.z,b[2]);const d=V.sub(B,A),L=V.len(d)||1e-4,y=V.norm(d);let x=V.cross(y,T.z);if(V.len(x)<.1)x=V.cross(y,T.y);x=V.norm(x);const z=V.cross(x,y);const nr=this.q<1||seg<8?2:3,pr=[];if(this.q<1&&Math.max(ra,rb)<.10)return;for(let i=0;i<=nr;i++){const t=-Math.PI/2+i/nr*Math.PI/2;pr.push([ra*Math.cos(t)+1e-3,ra*Math.sin(t)])}for(let i=0;i<=nr;i++){const t=i/nr*Math.PI/2;pr.push([rb*Math.cos(t)+1e-3,L+rb*Math.sin(t)])}this.lathe({o:A,x,y,z:z.map(v=>v*sq)},[0,0,0],pr,seg,col,m)}
}
const frame=s=>{const a=at(s);return{o:a.p,x:a.r,y:a.u,z:a.f}};
const WT={o:[0,0,0],x:[1,0,0],y:[0,1,0],z:[0,0,1]};
const flip=(T,x)=>({o:V.add(T.o,T.x,x),x:T.x,y:T.y,z:T.z});

// カウンター
function track(){const v=[],idx=[],step=1.5;let n=0;const M=Math.floor((N-1)/step);const rng=[];
 const cs=[[-HW,0,0],[HW,0,0],[HW,0,1],[HW,-.55,1],[HW,-.55,2],[-HW,-.55,2],[-HW,-.55,3],[-HW,0,3]];const ns=[[0,1],[1,0],[0,-1],[-1,0]];
 for(let i=0;i<=M;i++){const s=i*step,a=at(s);for(const c of cs){const p=V.add(V.add(a.p,a.r,c[0]),a.u,c[1]),q=ns[c[2]],m=V.add(a.r.map(k=>k*q[0]),a.u,q[1]);v.push(...p,...m,c[0],s,c[2],...a.f)}
  if(i<M&&!at(s+step/2).gap)for(let k=0;k<4;k++){const o=n+k*2,t=o+8;idx.push(o,o+1,t+1,o,t+1,t)}n+=8;rng.push(idx.length)}
 return{v,idx,upto:s=>rng[Math.min(M,Math.max(0,Math.floor(s/step)-1))]}}

// 座っている客（10倍の大きさ）。side: +1右 -1左
const SUIT=[[.05,.06,.10],[.10,.10,.11],[.13,.09,.06],[.06,.09,.09],[.16,.05,.07],[.20,.18,.15]],HAIR=[[.02,.015,.012],[.06,.05,.045],[.22,.21,.20],[.05,.025,.015]];
function stool(m,T,X,s){m.lathe(T,[X,-4.6,0],[[1.5,0],[1.7,.25],[1.55,.6],[.01,.62]],10,[.22,.03,.035],[0,.5]);if(C&&s>140){m.box(T,[X,-9,0],[.2,4.4,.2],[.35,.30,.22],[0,.8]);return}
 const b=V.add(V.add(T.o,T.x,X),T.y,-4.6),gy=s<70?b[1]-6.2:ground(b[0],b[2],b[1]),h=(b[1]-gy)/2;if(h>0)m.box({...WT,o:[b[0],gy+h,b[2]]},[0,0,0],[.2,h,.2],[.35,.30,.22],[0,.8])}
const turn=(T,y,a)=>{const c=Math.cos(a),s=Math.sin(a);return{o:V.add(T.o,T.y,y),x:V.add(T.x.map(v=>v*c),T.z,-s),y:T.y,z:V.add(T.z.map(v=>v*c),T.x,s)}};
const SKIN=[[.56,.35,.24],[.50,.30,.20],[.60,.39,.28]];
function bust(m,H,p){const g=[100,.14],k=p.vest||p.suit,dk=k.map(v=>v*.55),sk=p.skin,L=p.lean||0,hw=p.fem?.84:1,z=y=>L*Math.max(0,(y+3.2)/5.1)**1.3;
 m.loft(H,[[0,-3.5,z(-3.5),.9*hw,.7],[0,-3.2,z(-3.2),1.42,1.12],[0,-2.2,z(-2.2),1.36*(p.fem?.92:1),1.04],[0,-1.1,z(-1.1),1.22*(p.fem?.80:1),.92],[0,.2,z(.2),1.50*hw,1.04],[0,1.1,z(1.1),1.70*hw,1.02],[0,1.7,z(1.7),1.72*hw,.86],[0,2.08,z(2.08),1.35*hw,.66],[0,2.35,z(2.35),.72,.52],[0,2.5,z(2.5),.5,.46]],p.seg||18,k,g);
 const F=(x,y,d)=>[x,y,z(y)+d];
 if(p.vest)for(let i=0;i<4;i++)m.cap(H,F(0,-.2-i*.62,1.04),F(0,-.2-i*.62,1.12),.075,.06,[.6,.5,.3],[0,1],1,6);
 if(!p.fem){const wh=[.78,.77,.74];if(!p.vest){m.cap(H,F(0,2.15,.42),F(0,.1,.99),.44,.10,wh,g,.5,8)}else m.cap(H,F(0,2.15,.44),F(0,.35,1.00),.58,.12,wh,g,.5,10);
  if(p.bow){for(const q of[-1,1])m.cap(H,F(q*.08,2.28,.66),F(q*.42,2.30,.60),.09,.20,[.03,.02,.02],[0,.5],.6,8)}else{m.cap(H,F(0,2.22,.68),F(0,2.10,.74),.15,.13,p.tie,[0,.5],.7,8);m.cap(H,F(0,2.05,.74),F(0,.35,1.16),.11,.19,p.tie,[0,.5],.5,8)}
  m.loft(H,[[0,2.18,z(2.18)-.02,.70,.64],[0,2.56,z(2.56)+.02,.535,.545],[0,2.58,z(2.58)+.02,.47,.48],[0,2.40,z(2.4)+.02,.44,.45]],p.seg||18,wh,g);
  m.loft(H,[[0,2.02,z(2.02)-.10,.98,.74],[0,2.44,z(2.44)-.12,.66,.56],[0,2.46,z(2.46)-.12,.60,.50],[0,2.25,z(2.25)-.1,.55,.45]],p.seg||18,k,g);
  for(const q of[-1,1]){m.cap(H,F(q*.34,2.44,.46),F(q*.20,2.16,.70),.13,.06,wh,g,.6,8);if(!p.vest)m.cap(H,F(q*.56,2.20,.42),F(q*.13,.15,1.08),.20,.09,dk,[0,.2],.45,8)}}
 // 顔
 const zc=z(2.5)+(p.fwd||.12),T=turn({...H,o:V.add(H.o,H.z,zc)},0,p.yaw||0),fw=p.fem?.92:1;
 m.loft(H,[[0,2.35,z(2.35),.47,.45],[0,2.9,zc*.6+z(2.5)*.4,.40,.41],[0,3.35,zc,.42,.44]],12,sk.map(v=>v*.86),g);
 m.loft(T,[[0,3.05,.30,.06,.08],[0,3.10,.28,.24*fw,.26],[0,3.28,.20,.46*fw,.48],[0,3.58,.10,.62*fw,.68],[0,3.95,.05,.70*fw,.78],[0,4.30,.02,.735*fw,.80],[0,4.65,-.02,.72,.80],[0,4.95,-.06,.58,.66],[0,5.15,-.08,.32,.38],[0,5.22,-.08,.02,.02]],18,sk,[0,.22]);
 m.cap(T,[0,4.22,.78],[0,3.92,.94],.075,.125,sk,[0,.25],1,8);for(const q of[-1,1]){m.cap(T,[q*.74*fw,4.20,-.04],[q*.76*fw,3.98,-.02],.13,.10,sk.map(v=>v*.9),g,.6,8);m.cap(T,[q*.17,4.22,.765],[q*.38,4.22,.70],.095,.085,[.82,.80,.76],[0,.9],.45,8);m.cap(T,[q*.27,4.22,.79],[q*.275,4.22,.795],.075,.075,[.02,.012,.01],[0,1],1,8);m.cap(T,[q*.13,4.45,.80],[q*.44,4.47,.67],.045,.035,p.hair,g,1,6)}
 m.cap(T,[-.19,3.58,.755],[.19,3.58,.755],.05,.05,p.fem?[.55,.07,.09]:[.30,.12,.09],[0,.4],.7,6);if(p.hige)for(const q of[-1,1])m.cap(T,[q*.03,3.74,.84],[q*.30,3.68,.74],.085,.05,p.hair,[0,.3],1,8);
 // 髪
 const hc=p.hair,hm=[0,.42];if(p.style==='bald'){m.loft(T,[[0,3.85,-.20,.62,.60],[0,4.15,-.20,.775,.74],[0,4.45,-.24,.77,.72],[0,4.62,-.28,.68,.62]],16,hc,hm);m.cap(T,[-.5,5.0,.10],[.45,5.14,.08],.05,.05,hc,hm,1,6)}
 else{m.loft(T,[[0,p.fem?3.3:3.72,-.24,.50,.46],[0,p.fem?3.7:4.0,-.24,.745*fw+.02,.70],[0,4.35,-.16,.80,.83],[0,4.72,-.08,.805,.90],[0,5.02,-.06,.70,.82],[0,5.27,-.08,.44,.54],[0,5.36,-.08,.02,.02]],18,hc,hm);
  if(p.style==='part'){m.cap(T,[-.35,4.98,.62],[.52,4.86,.56],.20,.24,hc,hm,.8,10);m.cap(T,[.50,4.80,.48],[.72,4.45,.20],.20,.10,hc,hm,.8,8)}else if(p.style==='short'){for(let i=-2;i<3;i++)m.cap(T,[i*.24,5.05,.35],[i*.27+.05,4.82,.80-Math.abs(i)*.05],.18,.08,hc,hm,1,7)}
  else if(p.style==='bun'){m.cap(T,[0,4.75,-.92],[0,4.95,-1.0],.40,.42,hc,hm,1,12);m.cap(T,[-.5,4.95,.50],[.5,4.95,.50],.20,.20,hc,hm,1,10)}
  else if(p.style==='bob'){for(const q of[-1,1])m.cap(T,[q*.64,4.6,.05],[q*.70,3.4,.10],.28,.24,hc,hm,1,10);m.cap(T,[0,4.4,-.45],[0,3.35,-.42],.62,.55,hc,hm,1,12);m.cap(T,[-.48,4.86,.62],[.48,4.86,.62],.17,.17,hc,hm,1,10)}
  else if(p.style==='long'){for(const q of[-1,1])m.cap(T,[q*.66,4.5,.02],[q*.74,2.2,.20],.25,.14,hc,hm,1,10);m.cap(T,[0,4.4,-.45],[0,1.2,-.75],.64,.34,hc,hm,1,12);m.cap(T,[.1,5.02,.50],[.62,4.55,.50],.20,.13,hc,hm,1,8);m.cap(T,[-.1,5.02,.50],[-.62,4.55,.50],.20,.13,hc,hm,1,8)}}
 if(p.megane){for(const q of[-1,1]){m.lathe({o:V.add(V.add(V.add(T.o,T.x,q*.29),T.y,4.20),T.z,.86),x:T.x,y:T.z,z:T.y},[0,0,0],[[.20,0],[.235,.02],[.20,.04]],12,[.03,.03,.03],[0,.9]);m.cap(T,[q*.52,4.24,.84],[q*.78,4.24,.0],.025,.025,[.03,.03,.03],[0,.9],1,5)}m.cap(T,[-.08,4.24,.90],[.08,4.24,.90],.025,.025,[.03,.03,.03],[0,.9],1,5)}
 if(p.hat){m.loft(T,[[0,4.72,-.04,1.28,1.36],[0,4.80,-.04,1.30,1.38],[0,4.84,-.04,.84,.92],[0,5.4,-.04,.78,.86],[0,5.62,-.04,.52,.66],[0,5.55,-.04,.02,.02]],18,p.hat,[0,.2]);m.loft(T,[[0,4.84,-.04,.87,.95],[0,5.06,-.04,.85,.93]],18,[.03,.02,.02],[0,.4])}}
// 腕：肩→ひじ→手。袖口と手を付ける
function armTo(m,H,sh,el,ha,p,w=1){const g=p.bare?[0,.14]:[100,.14],c=p.bare?p.skin:p.sleeve||p.suit;m.cap(H,sh,el,.50*w,.37*w,c,g);const d=V.norm(V.sub(ha,el)),cu=V.add(ha,d,-.34);m.cap(H,el,cu,.36*w,.27*w,c,g);if(!p.bare)m.cap(H,cu,V.add(cu,d,.14),.245*w,.235*w,[.78,.77,.74],g,1,8);const f=V.add(ha,d,.42);m.cap(H,ha,f,.23*w,.17*w,p.skin,[0,.2],.72,8);m.cap(H,V.add(ha,[sh[0]>0?-.16:.16,.06,0]),V.add(f,[sh[0]>0?-.26:.26,.06,-.05]),.08*w,.065*w,p.skin,[0,.2],1,6)}
const TIE=[[.45,.04,.06],[.05,.10,.35],[.40,.28,.06],[.06,.22,.14],[.25,.05,.25]],DRESS=[[.42,.04,.07],[.05,.10,.26],[.05,.20,.16],[.34,.16,.05],[.20,.05,.22],[.10,.09,.10]];
// 質感の番号 1岩 2雪 3ぬめり 4スライム 5結晶 6金属 7葉 8きのこの笠 9海の生き物 10布
const K=(k,e=0,g=.2)=>[k*10+e,g];
const spl=(p,n)=>{const o=[];for(let i=0;i<p.length-1;i++){const a=p[Math.max(0,i-1)],b=p[i],c=p[i+1],d=p[Math.min(p.length-1,i+2)];for(let k=0;k<n;k++){const t=k/n,t2=t*t,t3=t2*t;o.push(b.map((_,q)=>.5*(2*b[q]+(c[q]-a[q])*t+(2*a[q]-5*b[q]+4*c[q]-d[q])*t2+(3*b[q]-a[q]-3*c[q]+d[q])*t3)))}}o.push(p[p.length-1]);return o};
const sub=(T,x,y,z)=>({...T,o:V.add(V.add(V.add(T.o,T.x,x),T.y,y),T.z,z)});
const ball=(m,T,x,y,z,R,c,mt,sg=12,sq=1)=>{if(m.q<1&&R<.10)return;const n=m.q<1?4:sg<=6?4:sg<=8?5:sg<=12?7:9,pr=[];for(let i=0;i<=n;i++){const t=-Math.PI/2+i/n*Math.PI;pr.push([R*Math.cos(t)+1e-3,R*Math.sin(t)])}m.lathe({o:V.add(V.add(V.add(T.o,T.x,x),T.y,y),T.z,z),x:T.x,y:T.y,z:T.z.map(v=>v*sq)},[0,0,0],pr,sg,c,mt)};
const rbox=(m,T,c,h,col,mt,e=.16)=>{const[x,y,z]=c,[a,b,d]=h,q=Math.min(a,b,d)*e*2;m.loft(T,[[x,y-b,z,.01,.01],[x,y-b,z,a-q,d-q],[x,y-b+q*.3,z,a-q*.3,d-q*.3],[x,y-b+q,z,a,d],[x,y+b-q,z,a,d],[x,y+b-q*.3,z,a-q*.3,d-q*.3],[x,y+b,z,a-q,d-q],[x,y+b,z,.01,.01]],20,col,mt,.24)};
function drink(m,H,x,z,c){m.lathe(sub(H,x,0,z),[0,0,0],[[.24,0],[.27,.04],[.27,.42,c,[.45,.9]],[.28,.44,[.6,.6,.6],[.10,1]],[.29,.70,[.7,.7,.7],[.12,1]],[.24,.70,[.7,.7,.7],[.10,1]],[.22,.44,c,[.5,.9]],[.01,.44,c,[.5,.9]]],12,c,[.35,.9])}
const OTHER={
 // 雪だるま
 yuki(m,H){const w=[.84,.88,.96],M=K(2,0,.15),g=[0,.14];const snow=(y,z,R,sy)=>{const o=rnd()*9,p=[];for(let i=0;i<=9;i++){const b=i/9*Math.PI,q=1+.05*(vn(i*.9+o,2)-.5);p.push([0,y-Math.cos(b)*R*sy,z,Math.sin(b)*R*q+.01,Math.sin(b)*R*q+.01])}m.loft(H,p,20,w,M,1)};
  snow(-2.3,0,2.15,.94);snow(.95,.35,1.62,.95);snow(3.45,.65,1.22,.96);
  for(const q of[-1,1]){ball(m,H,q*.40,3.75,1.72,.15,[.015,.015,.018],K(1,0,.5),8);m.cap(H,[q*.22,4.12,1.72],[q*.58,4.20,1.58],.045,.03,[.10,.06,.035],K(7),1,5)}
  m.tube(H,[[0,3.45,1.75,.20],[.02,3.45,2.05,.17],[.0,3.41,2.45,.115],[.04,3.42,2.85,.05],[.04,3.42,2.95,.01]],9,[.95,.33,.05],K(1,.12,.2));
  for(let i=-3;i<4;i++)ball(m,H,i*.15,2.98-.035*(9-i*i)*.5,1.80-Math.abs(i)*.03,.055,[.02,.02,.02],g,6);for(let i=0;i<3;i++)ball(m,H,0,1.65-i*.62,1.88+[0,.11,.02][i],.13,[.02,.02,.025],K(1,0,.4),8);
  const sc=[[.62,.05,.07],[.05,.22,.42],[.10,.32,.14]][VI%3],ring=[];for(let i=0;i<=16;i++){const a=i/16*6.2832;ring.push([Math.cos(a)*1.02,2.46+.07*Math.sin(a*3),.55+Math.sin(a)*1.02,.27])}m.tube(H,ring,8,sc,K(10));m.loft(H,[[.62,2.35,1.55,.30,.13],[.72,1.6,1.95,.33,.10],[.66,.9,2.05,.36,.09],[.66,.88,2.05,.01,.01]],10,sc,K(10));
  const tw=[.13,.08,.05];for(const q of[-1,1]){const h=[q*.85,.55,3.25];m.tube(H,spl([[q*1.35,1.35,.5,.11],[q*2.1,1.0,1.7,.09],h.concat(.07)],4),6,tw,K(1));for(const[a,b]of[[.35,.25],[-.3,.3],[0,-.05]])m.cap(H,h,[h[0]+a,h[1]+b,h[2]+.45],.055,.02,tw,K(1),1,5)}
  const hr=rnd();if(hr<.6){const bk=[.025,.025,.03],T=sub(H,0,4.38,.55);m.lathe(T,[0,0,0],[[.01,.0],[1.32,.0],[1.38,.05],[1.34,.12],[.84,.13],[.80,.20],[.86,1.45],[.82,1.53],[.01,1.55]],20,bk,K(10,0,.35));m.lathe(T,[0,.14,0],[[.84,0],[.86,.05],[.87,.28],[.85,.33]],20,sc,K(10))}else{const T=sub(H,0,4.25,.5);m.lathe({...T,y:V.norm(V.add(T.y,T.x,.16))},[0,0,0],[[1.06,0],[1.10,.05],[.80,1.25],[.01,1.26]],18,[.48,.10,.09],K(6,0,.5))}},
 // たこ
 tako(m,H){const c=[[.66,.13,.08],[.52,.09,.16],[.72,.26,.07]][VI%3],M=K(3,.16,.75),pale=[.92,.62,.52];
  m.loft(H,[[0,-3.9,-.1,1.35,1.2],[0,-2.4,0,1.55,1.35],[0,-.9,.25,1.62,1.45],[0,.2,.45,1.28,1.22],[0,1.1,.45,1.22,1.16],[0,1.9,.25,1.26,1.20],[0,2.7,-.15,1.48,1.50],[0,3.7,-.65,1.86,1.88],[0,4.7,-1.10,1.82,1.84],[0,5.5,-1.48,1.36,1.38],[0,6.0,-1.72,.72,.74],[0,6.14,-1.78,.02,.02]],18,c,M,1);
  for(const q of[-1,1]){ball(m,H,q*.86,1.72,1.02,.60,c,M,12);ball(m,H,q*.98,1.78,1.30,.40,[.92,.66,.16],[.12,1],12);rbox(m,H,[q*1.03,1.78,1.66],[.24,.075,.06],[.005,.005,.005],[0,1]);m.cap(H,[q*.55,2.22,1.30],[q*1.30,2.06,1.30],.20,.17,c,M,1,8)}
  m.tube(H,spl([[.75,.55,1.25,.30],[1.05,.45,1.65,.26],[1.15,.62,1.95,.28]],3),9,c,M);
  for(let i=0;i<8;i++){const q=i<4?-1:1,k=i%4,up=k<3,x0=q*(.25+k*.38),j=rnd()*.5;let p;if(up){const e=[q*(.55+k*1.0+j),.30,3.3+(2-k)*.55],w=q*(k===0?-1:1);p=[[x0,-.7,.9,.62],[x0*1.5,.15,2.0,.54],[q*(.5+k*.8),.52,2.75,.44],e.concat(.32),[e[0]+w*.55,.24,e[2]+.45,.22],[e[0]+w*.95,.34,e[2]+.15,.15],[e[0]+w*.75,.62,e[2]-.15,.10],[e[0]+w*.50,.50,e[2]+.05,.05]]}else p=[[x0,-1.8,.4,.58],[q*1.8,-3.2,1.1,.46],[q*1.7,-5.2,.5,.32],[q*2.1,-6.9,.9,.18],[q*2.7,-7.3,1.1,.09],[q*2.8,-6.9,1.0,.03]];
   const z=spl(p,3);m.tube(H,z,8,c,M);if(up&&m.q===1)for(let a=4;a<z.length-3;a+=1){const f=a%2?1:-1;const t=z[a],R=t[3];m.lathe({o:V.add(V.add(V.add(H.o,H.x,t[0]+f*R*.72),H.y,t[1]-R*.55),H.z,t[2]),x:H.z,y:V.norm(V.add(H.x.map(v=>v*f),H.y,-.5)),z:H.y},[0,0,0],[[R*.34,-.04],[R*.36,.06],[R*.18,.02]],6,pale,M)}}
  if(rnd()<.45){const o=[];for(let i=0;i<=20;i++){const a=i/20*6.2832;o.push([Math.cos(a)*1.50,2.55+.10*Math.sin(a*9),-.08+Math.sin(a)*1.50,.16])}m.tube(H,o,7,[.80,.79,.76],K(10));for(const q of[-1,1])m.cap(H,[.9,2.6,1.15],[.9+q*.35,2.95+q*.1,1.4],.13,.18,[.12,.2,.5],K(10),1,7)}
  drink(m,H,rnd()<.5?-1.9:1.9,3.0,[.95,.80,.40])},
 // 宇宙飛行士
 uchu(m,H){const w=[.72,.73,.76],M=K(10,0,.18),gr=[.20,.21,.24],or=[.80,.28,.05],g=[0,.3];
  m.loft(H,[[0,-3.6,0,1.35,1.2],[0,-2.9,0,1.62,1.42],[0,-1.4,.12,1.55,1.35],[0,-1.2,.13,1.64,1.44],[0,-.9,.15,1.60,1.40],[0,.6,.35,1.80,1.50],[0,1.7,.50,1.78,1.42],[0,2.3,.58,1.35,1.2],[0,2.6,.60,1.05,1.0]],20,w,M);
  m.lathe(sub(H,0,2.45,.6),[0,0,0],[[1.12,0],[1.22,.08],[1.22,.24],[1.12,.32]],22,[.55,.57,.62],K(6,0,.9));
  const hz=.72;m.loft(H,[[0,2.75,hz,1.05,1.0],[0,3.1,hz,1.38,1.36],[0,3.8,hz,1.52,1.52],[0,4.5,hz,1.38,1.40],[0,5.0,hz-.05,.92,.95],[0,5.24,hz-.08,.02,.02]],22,w,[0,.55],1);
  m.loft(H,[[0,2.98,hz+.80,.02,.02],[0,3.02,hz+.78,.52,.58],[0,3.25,hz+.66,.98,.98],[0,3.8,hz+.58,1.18,1.22],[0,4.35,hz+.60,1.00,1.02],[0,4.62,hz+.66,.55,.66],[0,4.70,hz+.7,.02,.02]],28,[.90,.52,.12],K(6,0,1),1);
  {const o=[];for(let i=0;i<=24;i++){const a=i/24*6.2832,x=Math.cos(a)*1.24,y=Math.sin(a)*.86;o.push([x,3.84+y,hz+.50+Math.sqrt(Math.max(0,1.28*1.28-x*x*.75-y*y*.9))*.66,.10])}m.tube(H,o,6,[.50,.52,.56],K(6,0,.8))}
  for(const q of[-1,1]){m.cap(H,[q*1.50,3.85,hz],[q*1.66,3.85,hz],.34,.30,gr,g,1,10);m.cap(H,[q*1.6,4.35,hz+.5],[q*1.6,4.35,hz+.9],.17,.17,[.9,.9,.85],[q>0?2.4:.4,.6],1,8)}
  rbox(m,H,[0,.8,-1.75],[1.45,2.3,.75],[.62,.63,.67],[0,.35]);rbox(m,H,[0,2.2,-2.45],[.95,.45,.12],gr,g);m.cap(H,[-.7,-.9,-2.5],[-.7,1.2,-2.5],.22,.22,[.55,.57,.6],K(6,0,.9),1,10);m.cap(H,[.7,-.9,-2.5],[.7,1.2,-2.5],.22,.22,or,[0,.5],1,10);
  for(const q of[-1,1])m.tube(H,spl([[q*.95,.4,-1.0,.13],[q*1.75,.1,.2,.13],[q*1.25,.2,1.55,.13],[q*.75,.55,1.85,.13]],4),7,gr,K(10));
  rbox(m,H,[0,.55,1.85],[.78,.55,.22],[.52,.54,.58],[0,.5]);for(let i=0;i<3;i++)ball(m,H,-.45+i*.3,.82,2.08,.075,[[1,.15,.1],[.2,1,.4],[1,.75,.1]][i],[2.6,.3],6);rbox(m,H,[.02,.42,2.08],[.5,.16,.03],[.15,.7,.9],[1.1,.5]);
  rbox(m,H,[-1.0,1.45,1.72],[.30,.20,.04],[.75,.05,.06],g);ball(m,H,-1.0,1.45,1.77,.11,[.9,.9,.9],g,8);
  for(const q of[-1,1]){const a=[q*1.75,1.55,.5],e=[q*2.3,.45,2.1],h=[q*(.75+rnd()*.5),.52,3.3];m.cap(H,a,e,.66,.52,w,M,1,12);m.cap(H,e,h,.54,.42,w,M,1,12);const d=V.norm(V.sub(h,e));for(const[t,c]of[[.42,or],[1.18,gr]]){const p=V.add(e,d,t);m.cap(H,p,V.add(p,d,.14),.56,.54,c,g,1,12)}m.cap(H,h,V.add(h,d,.45),.42,.32,gr,K(10),.8,10);for(let f=-1;f<2;f++){const b=V.add(h,d,.55);m.cap(H,[b[0]+f*.19,b[1]-.02,b[2]],[b[0]+f*.21-q*.06,b[1]-.16,b[2]+.32],.12,.10,gr,K(10),1,6)}m.cap(H,[h[0]-q*.3,h[1]+.05,h[2]+.1],[h[0]-q*.48,h[1]+.06,h[2]+.42],.12,.10,gr,K(10),1,6);
   m.cap(H,[q*.75,-3.2,.2],[q*.85,-3.3,2.1],.85,.70,w,M,1,12);m.cap(H,[q*.85,-3.4,2.1],[q*.85,-6.4,1.8],.66,.55,w,M,1,12);m.cap(H,[q*.85,-6.9,1.6],[q*.9,-7.1,2.6],.50,.46,gr,g,.8,10)}
  drink(m,H,-1.7,3.15,[.35,.75,1])},
 // グレイ型
 grey(m,H){const c=[[.34,.52,.42],[.40,.46,.56],[.52,.44,.34]][VI%3],M=K(3,.03,.45),d=c.map(v=>v*.8);
  m.loft(H,[[0,-3.5,0,.80,.66],[0,-2.4,.05,.72,.60],[0,-1.2,.15,.60,.52],[0,.1,.35,.78,.60],[0,1.1,.5,.98,.64],[0,1.65,.6,.88,.55],[0,2.0,.66,.42,.38],[0,2.5,.78,.28,.28],[0,3.0,.92,.30,.30]],16,c,M);
  m.loft(H,[[0,2.72,1.30,.02,.02],[0,2.82,1.28,.24,.22],[0,3.15,1.16,.52,.56],[0,3.65,1.02,.84,.90],[0,4.25,.84,1.16,1.22],[0,4.9,.62,1.36,1.46],[0,5.55,.42,1.26,1.38],[0,6.05,.30,.82,.92],[0,6.28,.25,.02,.02]],22,c,M,1);
  for(const q of[-1,1]){const T=sub(H,q*.56,3.98,1.72),a=q*.55,X=V.norm(V.add(V.add(H.x.map(v=>v*Math.cos(a)),H.y,q*.45),H.z,-Math.sin(a))),Z=V.norm(V.add(V.add(H.z.map(v=>v*Math.cos(a)),H.x,Math.sin(a)),H.y,-.12));m.loft({...T,x:X,y:V.cross(Z,X),z:Z},[[0,-.30,0,.02,.02],[0,-.22,0,.34,.14],[0,0,0,.56,.22],[0,.20,0,.38,.16],[0,.30,0,.02,.02]],14,[.006,.006,.01],[0,1.3],1);m.cap(H,[q*.07,3.36,1.66],[q*.07,3.30,1.68],.03,.03,d.map(v=>v*.3),[0,.1],1,5)}
  m.cap(H,[-.15,3.02,1.52],[.15,3.02,1.52],.03,.03,d.map(v=>v*.35),[0,.2],1,5);
  for(const q of[-1,1]){const h=[q*(.55+rnd()*.5),.62,3.15];m.tube(H,spl([[q*.85,1.45,.55,.26],[q*1.55,.3,1.5,.17],[q*1.45,.55,2.4,.15],h.concat(.12)],4),8,c,M);for(let f=-1;f<3;f++)m.tube(H,[[h[0],h[1],h[2],.10],[h[0]+f*.16,h[1]-.02,h[2]+.35,.065],[h[0]+f*.20,h[1]-.22,h[2]+.68,.055],[h[0]+f*.20,h[1]-.34,h[2]+.74,.04]],6,c,M);m.tube(H,spl([[q*.4,-3.2,.2,.42],[q*.6,-3.2,1.9,.27],[q*.55,-5.4,1.7,.18],[q*.55,-7.0,1.8,.15]],3),8,c,M)}
  m.loft(H,[[0,-1.5,.13,.68,.60],[0,-1.2,.15,.70,.62],[0,-.95,.18,.68,.60]],16,[.45,.47,.55],K(6,0,.9));ball(m,H,0,-1.2,.80,.15,[.3,1,.8],[2.6,.5],8);
  drink(m,H,1.55,3.1,[.20,.95,.45])},
 // ぷるぷる
 puru(m,H){const c=[[.50,.16,.85],[.10,.60,.62],[.85,.30,.50],[.45,.68,.12]][VI%4],M=K(4,.18,.95),o=rnd()*9,p=[];
  for(const[y,z,R]of[[-3.98,0,1.6],[-3.9,0,2.25],[-3.5,0,2.42],[-2.6,.1,2.12],[-1.2,.25,1.86],[.3,.4,1.80],[1.6,.5,1.74],[2.8,.45,1.58],[3.7,.35,1.25],[4.4,.2,.78],[4.9,-.05,.42],[5.25,-.35,.24],[5.4,-.6,.12],[5.42,-.68,.01]]){const q=1+.05*Math.sin(y*2.3+o);p.push([0,y,z,R*q,R*q])}m.loft(H,p,22,c,M,1);
  const n=1+(rnd()*3|0);for(let i=0;i<n;i++){const x=(i-(n-1)/2)*.95,y=2.55+(n===3&&i===1?.55:0),R=n===1?.62:.42;m.tube(H,[[x,y-.25,1.5,.26],[x,y,2.0,R*.8]],10,c,M);ball(m,H,x,y,2.25,R,[.92,.92,.84],[.15,1],14);ball(m,H,x+.04,y-.02,2.25+R*.62,R*.56,[[.9,.5,.05],[.1,.5,.8],[.6,.1,.1]][rnd()*3|0],[.2,1],10);ball(m,H,x+.05,y-.02,2.25+R*.86,R*.32,[.004,.004,.006],[0,1.2],8)}
  m.tube(H,spl([[-.62,1.45,2.16,.05],[-.3,1.24,2.30,.075],[0,1.18,2.33,.08],[.3,1.24,2.30,.075],[.62,1.45,2.16,.05]],3),7,c.map(v=>v*.10),[0,.5]);
  for(const q of[-1,1])m.tube(H,spl([[q*1.4,.9,1.0,.55],[q*1.9,.5,2.2,.42],[q*1.2,.45,3.1,.36],[q*.85,.32,3.5,.30],[q*.8,.28,3.7,.05]],3),10,c,M);
  for(let i=0;i<6;i++){const a=i*1.05+o,R=2.35;m.tube(H,[[Math.cos(a)*R,-3.5,Math.sin(a)*R,.34],[Math.cos(a)*R*1.06,-4.3-rnd()*.6,Math.sin(a)*R*1.06,.22],[Math.cos(a)*R*1.07,-5.2-rnd()*.9,Math.sin(a)*R*1.07,.20],[Math.cos(a)*R*1.07,-6.2,Math.sin(a)*R*1.07,.02]],7,c,M)}
  drink(m,H,-1.75,3.15,[1,.45,.75])},
 // ロボット
 robo(m,H){const c=[[.34,.40,.46],[.52,.22,.10],[.26,.42,.26],[.50,.44,.30]][VI%4],M=K(6,0,.75),d=[.10,.11,.13],ch=[.66,.68,.72],g=[0,.5],ye=[.90,.55,.06];
  rbox(m,H,[0,-.7,.1],[1.55,2.15,1.2],c,M);rbox(m,H,[0,-3.2,.05],[1.2,.5,.95],d,g);rbox(m,H,[0,.35,1.32],[1.05,.72,.07],ch,M);
  for(let i=0;i<4;i++)rbox(m,H,[0,-1.25-i*.25,1.30],[.85,.07,.06],d,g);ball(m,H,-.62,.55,1.40,.20,[1,.25,.08],[2.6,.6],10);ball(m,H,-.1,.62,1.40,.11,[.2,1,.4],[2.6,.6],8);rbox(m,H,[.5,.55,1.40],[.34,.22,.04],[.15,.65,.9],[1.3,.6]);for(let i=0;i<4;i++)m.box(H,[.26+i*.16,.05,1.41],[.05,.09+.05*(i%2),.03],ye,[1.2,.3]);
  for(const x of[-1.3,1.3])for(const y of[-2.55,1.2])ball(m,H,x,y,1.30,.09,ch,M,6);
  m.lathe(sub(H,0,1.45,.1),[0,0,0],[[.55,0],[.62,.08],[.48,.16],[.60,.28],[.48,.38],[.60,.50],[.48,.62],[.60,.74],[.5,.85]],14,d,K(6,0,.6));
  rbox(m,H,[0,3.45,.15],[1.38,1.12,1.15],c,M);rbox(m,H,[0,3.62,1.26],[1.16,.62,.12],[.015,.02,.03],[0,1]);
  const ex=rnd();for(const q of[-1,1]){if(ex<.5){m.lathe({...H,o:V.add(V.add(V.add(H.o,H.x,q*.55),H.y,3.66),H.z,1.37),y:H.z,z:H.y},[0,0,0],[[.34,0],[.34,.07],[.24,.08]],16,ch,M);ball(m,H,q*.55,3.66,1.36,.24,[.25,.9,1],[2.6,.5],12,.5)}else rbox(m,H,[q*.52,3.66,1.38],[.28,.16,.03],[.25,1,.55],[2.6,.3]);m.cap(H,[q*1.38,3.5,.1],[q*1.62,3.5,.1],.42,.36,d,K(6,0,.7),1,12);ball(m,H,q*1.72,3.5,.1,.22,ye,[0,.6],8)}
  for(let i=-3;i<4;i++)m.box(H,[i*.18,2.72,1.30],[.055,.14,.03],d,g);
  m.tube(H,[[.6,4.5,-.1,.10],[.62,5.3,-.15,.05],[.64,6.2,-.2,.035]],6,ch,M);ball(m,H,.64,6.28,-.2,.20,[1,.18,.1],[3,.3],10);
  for(const q of[-1,1]){ball(m,H,q*1.80,.85,.15,.62,ye,[0,.55],14);const e=[q*2.35,-.15,1.7],h=[q*(.95+rnd()*.3),.46,2.85];m.cap(H,[q*1.95,.75,.2],e,.30,.28,ch,M,1,10);ball(m,H,...e,.46,d,K(6,0,.7),12);m.cap(H,e,h,.40,.34,c,M,1,12);m.cap(H,h,[h[0],h[1],h[2]+.22],.38,.36,d,g,.8,10);for(const f of[-1,1])m.tube(H,[[h[0]+f*.25,h[1],h[2]+.3,.13],[h[0]+f*.42,h[1]-.02,h[2]+.62,.12],[h[0]+f*.20,h[1]-.10,h[2]+.95,.09]],7,ch,M);m.cap(H,[q*.65,-3.3,.2],[q*.7,-3.4,2.0],.44,.40,ch,M,1,10);ball(m,H,q*.7,-3.4,2.0,.55,d,K(6,0,.7),12);m.cap(H,[q*.7,-3.6,2.0],[q*.7,-6.2,1.8],.42,.48,c,M,1,10);rbox(m,H,[q*.72,-6.95,2.1],[.55,.30,.95],d,g)}
  drink(m,H,-1.85,3.15,[.95,.65,.10])}
};
function hito(m,H,side){const g=[100,.12];
 // 人：前を向いた枠を作り、カウンターの方へ向ける
 const fem=rnd()<.34,p={fem,suit:fem?DRESS[rnd()*DRESS.length|0]:SUIT[rnd()*SUIT.length|0],hair:HAIR[rnd()*HAIR.length|0],skin:SKIN[rnd()*3|0],tie:TIE[rnd()*5|0],lean:.55+rnd()*.7,yaw:(rnd()-.35)*-side*.9,bare:fem&&rnd()<.6,megane:!fem&&rnd()<.34,style:fem?['bob','long','bun'][rnd()*3|0]:['part','short','bald','part'][rnd()*4|0]};if(!fem&&rnd()<.13)p.hat=[.10,.08,.06];
 bust(m,H,p);const zs=p.lean*.9,w=fem?.78:1;
 for(const q of[-1,1])armTo(m,H,[q*1.55*w,1.55,zs],[q*(1.95+rnd()*.3),.38,2.62],[q*(.55+rnd()*.5),.40,3.25],p,w);
 // 手元の一杯
 const dq=rnd()<.5?-1:1,dz=3.22,c=[[1,.55,.12],[.75,.10,.14],[.95,.80,.40],[.20,.70,.40]][rnd()*4|0];if(rnd()<.8)m.lathe({...H,o:V.add(V.add(H.o,H.x,dq*1.55),H.z,dz)},[0,0,0],[[.24,0],[.27,.04],[.27,.42,c,[.45,.9]],[.28,.44,[.6,.6,.6],[.10,1]],[.29,.70,[.7,.7,.7],[.12,1]],[.24,.70,[.7,.7,.7],[.10,1]],[.22,.44,c,[.5,.9]],[.01,.44,c,[.5,.9]]],12,c,[.35,.9]);
 const pk=fem?p.skin:p.suit.map(v=>v*.6);for(const q of[-1,1]){m.cap(H,[q*.62,-3.25,.1],[q*.72,-3.35,2.1],.74*(fem?.85:1),.52,fem?p.suit:pk,g);m.cap(H,[q*.72,-3.35,2.1],[q*.70,-7.0,1.7],.46*(fem?.8:1),.30,pk,g);m.cap(H,[q*.70,-7.35,1.6],[q*.74,-7.45,2.5],.30,.24,[.025,.018,.015],[0,.7],.8,8)}}
const KIND={hito:14,yuki:5,tako:5,uchu:4,grey:4,puru:6,robo:4},PAT=[];
let VI=0;const one=(m,H,ty,i)=>{VI=i;const k0=seed;reseed(1000+i*77+ty.charCodeAt(0)*913+ty.length);for(let j=0;j<4;j++)rnd();ty==='hito'?hito(m,H,i%2?1:-1):OTHER[ty](m,H);reseed(k0)};
// 客の形：[近く用, 遠く用] を種類ごとに数人分
function cast(){const o={};for(const ty of C?['hito','uchu','robo','grey','puru','tako']:['hito','tako','yuki'])o[ty]=Array.from({length:KIND[ty]},(_,i)=>[1,.5].map(q=>{const m=new Mesh(q);one(m,WT,ty,i);return m}));return o}
function patron(m,s,side,ty='hito',full){const T=frame(s),X=side*(HW+2.7),tz=(rnd()-.5)*1.4;stool(m,T,X,s);let i=rnd()*KIND[ty]|0;if(ty==='hito')i=(i&~1)|(side>0?1:0);const H=turn({o:V.add(V.add(T.o,T.x,X),T.z,tz*.3),x:T.z.map(v=>v*side),y:T.y,z:T.x.map(v=>-v*side)},0,(rnd()-.5)*.22);if(full)one(m,H,ty,i);else PAT.push({s,ty,i,H})}

// 店のマスター（カウンターの内側で、グラスを拭いている）
function master(m,T0){const H={o:V.add(V.add(T0.o,T0.x,-6.3),T0.y,.95),x:V.norm(V.add(T0.z.map(v=>-v),T0.x,-.5)),y:T0.y,z:null};H.z=V.norm(V.cross(H.x,H.y));if(V.dot(H.z,T0.x)<0)H.z=H.z.map(v=>-v);
 const p={suit:[.72,.71,.68],vest:[.035,.03,.035],sleeve:[.72,.71,.68],hair:[.48,.47,.46],skin:SKIN[1],bow:1,hige:1,style:'part',lean:.10,yaw:.12,fwd:.22,seg:20};bust(m,H,p);
 armTo(m,H,[1.55,1.5,.1],[1.95,-.55,.75],[.50,.15,1.75],p);armTo(m,H,[-1.55,1.5,.1],[-1.95,-.60,.75],[-.42,-.05,1.75],p);
 m.lathe({...H,o:V.add(V.add(V.add(H.o,H.x,.12),H.y,.0),H.z,2.1)},[0,0,0],[[.30,0],[.34,.05],[.36,.85,[.75,.80,.85],[.18,1]],[.31,.85,[.75,.80,.85],[.18,1]],[.28,.1],[.01,.1]],14,[.65,.70,.75],[.14,1]);m.cap(H,[-.25,.1,2.15],[-.1,-.9,2.2],.30,.16,[.85,.84,.80],[.04,.1],.5,8);
 m.loft(H,[[0,-9.5,-.05,1.2,.9],[0,-6,0,1.25,.95],[0,-3.3,0,1.36,1.05]],14,[.03,.03,.035],[0,.2]);m.loft(H,[[0,-7.0,.16,1.22,.96],[0,-3.0,.10,1.42,1.12],[0,-2.5,.06,1.42,1.12]],14,[.05,.045,.05],[0,.2])}

// 立体のなめらかなノイズ
const h3=(x,y,z)=>{const n=Math.sin(x*127.1+y*311.7+z*74.7)*43758.5453;return n-Math.floor(n)};
const vn3=(x,y,z)=>{const a=Math.floor(x),b=Math.floor(y),c=Math.floor(z);let u=x-a,v=y-b,w=z-c;u=u*u*(3-2*u);v=v*v*(3-2*v);w=w*w*(3-2*w);const q=(k)=>(h3(a,b,k)*(1-u)+h3(a+1,b,k)*u)*(1-v)+(h3(a,b+1,k)*(1-u)+h3(a+1,b+1,k)*u)*v;return q(c)*(1-w)+q(c+1)*w};
// 岩：いびつな塊を平らに割り、くぼみを付ける
function rock(m,c,R,col,mt=K(1,0,.1),sq=[1,1,1],det=1){const nu=Math.round(Math.min(30,14+R*.9)*det),nv=Math.round(nu*.62),o=rnd()*50,cutp=[],dent=[],D=()=>{const a=rnd()*6.283,z=rnd()*2-1,q=Math.sqrt(1-z*z);return[q*Math.cos(a),z,q*Math.sin(a)]};for(let i=0;i<8;i++)cutp.push([D(),.70+rnd()*.28]);for(let i=0;i<6;i++)dent.push([D(),.20+rnd()*.34,.05+rnd()*.07]);
 const G=[];for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const a=(i%nu)/nu*Math.PI*2,b=j/nv*Math.PI,n=[Math.sin(b)*Math.cos(a),Math.cos(b),Math.sin(b)*Math.sin(a)];let d=.80+.42*vn3(n[0]*1.5+o,n[1]*1.5,n[2]*1.5);for(const[p,h]of cutp){const k=V.dot(n,p);if(k>.25)d=Math.min(d,h/k)}for(const[p,w,e]of dent){const t=Math.acos(Math.min(1,V.dot(n,p)))/w;if(t<1.5)d+=e*(t<1?-(1-t*t)*1.3:0)+e*.55*Math.exp(-Math.pow((t-1)*4.5,2))}d+=.10*(vn3(n[0]*4+o,n[1]*4,n[2]*4)-.5)+.05*(vn3(n[0]*9+o,n[1]*9,n[2]*9)-.5);G.push([c[0]+n[0]*R*d*sq[0],c[1]+n[1]*R*d*sq[1],c[2]+n[2]*R*d*sq[2]])}
 const k0=m.n,g=(i,j)=>G[Math.max(0,Math.min(nv,j))*(nu+1)+((i+nu)%nu)],t=.85+.3*rnd();for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const p=G[j*(nu+1)+i];let n=j===0||j===nv?[0,j?-1:1,0]:V.norm(V.cross(V.sub(g(i+1,j),g(i-1,j)),V.sub(g(i,j+1),g(i,j-1))));if(V.dot(n,V.sub(p,c))<0)n=n.map(v=>-v);m.vert(p,n,col.map(v=>v*t),mt)}
 for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=k0+j*(nu+1)+i,b=a+nu+1;m.i.push(a,b,a+1,a+1,b,b+1)}}
const yawT=(p,yaw)=>({o:p,x:[Math.cos(yaw),0,-Math.sin(yaw)],y:[0,1,0],z:[Math.sin(yaw),0,Math.cos(yaw)]});
// 体の長さ方向(z)に輪をつなぐ
const body=(m,T,rs,seg,c,mt)=>m.loft({o:T.o,x:T.x,y:T.z,z:T.y},rs.map(q=>[q[1]||0,q[0],q[2]||0,q[3],q[4]]),seg,c,mt,1);
function fish(m,p,L,yaw,col,mt){const T=yawT(p,yaw),M=K(9,.10,.7);body(m,T,[[-.44,0,0,.012,.03],[-.34,0,0,.03,.045],[-.12,0,.01,.075,.15],[.10,0,.01,.095,.18],[.28,0,0,.08,.13],[.42,0,-.01,.04,.06],[.47,0,-.015,.004,.005]].map(q=>q.map(v=>v*L)),6,col,M);const Q=(a,b,c,d)=>m.quad(...[a,b,c,d].map(v=>V.add(V.add(V.add(p,T.x,v[0]*L),T.y,v[1]*L),T.z,v[2]*L)),T.x,col.map(v=>v*.8),M);Q([0,0,-.40],[0,.20,-.64],[0,.02,-.52],[0,-.18,-.64]);Q([0,.17,.12],[0,.29,-.02],[0,.20,-.16],[0,.13,-.14]);Q([.09,-.05,.14],[.20,-.13,.0],[.15,-.12,-.02],[.085,-.08,.06]);Q([-.09,-.05,.14],[-.20,-.13,.0],[-.15,-.12,-.02],[-.085,-.08,.06]);}
function kujira(m,p,L,yaw){const T=yawT(p,yaw),c=[.075,.125,.19],M=K(9,0,.35),l=q=>q.map(v=>v*L);
 body(m,T,[[-.46,0,.045,.008,.012],[-.38,0,.040,.022,.030],[-.26,0,.028,.042,.055],[-.12,0,.012,.078,.088],[.02,0,0,.112,.114],[.14,0,-.004,.126,.122],[.25,0,-.004,.122,.112],[.34,0,-.006,.102,.088],[.42,0,-.010,.070,.056],[.47,0,-.014,.036,.028],[.49,0,-.016,.004,.004]].map(l),28,c,M);
 // 尾びれ・胸びれ・背びれ
 const fin=(pts,w)=>m.loft({o:T.o,x:T.z,y:T.x,z:T.y},pts.map(q=>[q[1]*L,q[0]*L,q[2]*L,q[3]*L,w*q[3]*L]),12,c,M,1);
 for(const q of[-1,1]){const S=q<0?{...T,x:T.x.map(v=>-v)}:T;const f2=(pts,w)=>m.loft({o:S.o,x:S.z,y:S.x,z:S.y},pts.map(a=>[a[1]*L,a[0]*L,a[2]*L,a[3]*L,w*a[3]*L]),12,c,M,1);f2([[0,-.44,.045,.055],[.05,-.445,.050,.052],[.10,-.465,.056,.040],[.15,-.50,.064,.022],[.175,-.525,.070,.004]],.16);f2([[.08,.17,-.055,.048],[.14,.15,-.085,.046],[.21,.10,-.120,.036],[.28,.04,-.150,.022],[.315,.0,-.162,.004]],.20);ball(m,S,.098*L,-.018*L,.33*L,.0075*L,[.005,.005,.005],[0,1.2],8);
  m.tube(S,[[.045,-.045,.455,.004],[.088,-.036,.40,.005],[.103,-.030,.35,.004]].map(l),5,c.map(v=>v*.35),[0,.2])}
 m.loft({o:T.o,x:T.z,y:T.y,z:T.x},[[-.13,.080,0,.050,.014],[-.145,.115,0,.030,.008],[-.165,.138,0,.010,.003],[-.168,.140,0,.001,.001]].map(l),10,c,M,1);
 for(let i=0;i<26;i++){const a=-.25+rnd()*1.5,z=.36+rnd()*.09,R=.085-.05*(z-.34)/.11;ball(m,T,Math.cos(a)*R*L*(rnd()<.5?1:-1)*.98,Math.sin(a)*R*.80*L-.01*L,z*L,(.003+rnd()*.003)*L,[.45,.46,.42],K(1),5)}}
// くらげ
function kurage(m,q,z){const T={...WT,o:q},c=[[.62,.42,.95],[.95,.45,.70],[.35,.70,.95]][rnd()*3|0],M=K(4,.35,.8),pr=[];for(let i=0;i<=9;i++){const a=i/9*Math.PI*.56;pr.push([Math.sin(a)*z*1.06+.01,Math.cos(a)*z*.92])}pr.push([z*.96,-.16*z],[z*.70,.06*z],[z*.3,.42*z]);m.lathe(T,[0,0,0],pr,20,c,M);
 for(let j=0;j<4;j++){const a=j*1.571+.4,p=[];for(let i=0;i<9;i++){const t=i/8;p.push([Math.cos(a+t*1.2)*z*(.22+.12*Math.sin(t*9+j)),z*(.35-t*2.3),Math.sin(a+t*1.2)*z*(.22+.12*Math.cos(t*8+j)),z*(.16*(1-t)+.015)*(1+.35*Math.sin(t*26))])}m.tube(T,p,6,c.map(v=>v*.5+.45),M)}
 for(let j=0;j<12;j++){const a=j*.5236,l=1.8+rnd()*1.8,p=[];for(let i=0;i<7;i++){const t=i/6;p.push([Math.cos(a)*z*(.95-.18*t)+Math.sin(t*6+j)*z*.10,-z*(.1+l*t),Math.sin(a)*z*(.95-.18*t)+Math.cos(t*5+j)*z*.10,z*.026*(1-t*.8)])}m.tube(T,p,4,c,M)}}
// 海底のもの
function coral(m,o,h,k){const pal=[[.90,.28,.22],[.95,.55,.18],[.80,.30,.62],[.35,.55,.85],[.85,.75,.35]],c=pal[rnd()*5|0],T={...WT,o};if(k===0){const go=(p,d,l,R,n)=>{const q=V.add(p,d,l);m.tube(T,[p.concat(R),V.add(V.mix(p,q,.5),[(rnd()-.5)*l*.2,0,(rnd()-.5)*l*.2]).concat(R*.85),q.concat(R*.7)],6,c,K(1,.06,.15));if(n)for(let i=0;i<3;i++)go(q,V.norm([d[0]+(rnd()-.5)*1.7,d[1]+.35,d[2]+(rnd()-.5)*1.7]),l*.72,R*.68,n-1);else ball(m,T,...q,R*.95,c.map(v=>Math.min(1,v*1.3+.1)),K(1,.15),6)};go([0,-1,0],[0,1,0],h*.34,h*.07,2)}
 else if(k===1){for(let i=0;i<5;i++){const a=rnd()*6.28,d=h*.22*rnd(),H=h*(.4+rnd()*.6),R=h*(.07+rnd()*.05);m.lathe({...T,o:V.add(o,[Math.cos(a)*d*1.6,-1,Math.sin(a)*d*1.6]),y:V.norm([Math.cos(a)*.25,1,Math.sin(a)*.25])},[0,0,0],[[R*.7,0],[R*.9,H*.5],[R*1.1,H*.93],[R*1.15,H],[R*.8,H],[R*.65,H*.8],[.01,H*.7]],10,c,K(1,.06,.15))}}
 else{const a=rnd()*3.14,x=[Math.cos(a),0,Math.sin(a)],z=[-Math.sin(a),0,Math.cos(a)];for(let i=0;i<9;i++){const t=(i-4)/4.4,p=[];for(let j=0;j<6;j++){const q=j/5;p.push([Math.sin(t*1.15*q*1.1)*h*q,h*q*Math.cos(t*.9*q)-.8,Math.sin(j*1.3+i)*h*.03,h*.022*(1.4-q)])}m.tube({o,x,y:[0,1,0],z},p,5,c,K(1,.08,.15))}}}
function kelp(m,o,h){const n=2+rnd()*3|0;for(let i=0;i<n;i++){const a=rnd()*6.28,w=rnd()*6,p=[],q=V.add(o,[Math.cos(a)*3,0,Math.sin(a)*3]),H=h*(.6+.4*rnd());for(let j=0;j<9;j++){const t=j/8;p.push([Math.sin(t*5+w)*H*.06*t,H*t,Math.cos(t*4+w)*H*.06*t,.32*(1.1-t)])}const c=[.20,.28,.06];m.tube({...WT,o:q},p,5,c,K(7,.02));for(let j=1;j<9;j++)for(const f of[0,2.4]){const b=j*2.1+f+w,t=p[j],d=[Math.cos(b),.25,Math.sin(b)],l=3.4-j*.18,A=V.add(q,t),B=V.add(A,d,l),s=[-d[2]*.5,.25,d[0]*.5];m.quad(A,V.add(V.mix(A,B,.45),s),B,V.add(V.mix(A,B,.45),s,-1),V.norm(V.cross(d,s)),c.map(v=>v*1.25),K(7,.03))}}}
// 針葉樹
function pine(m,o,h){const k=.8+rnd()*.4,c=[.045*k,.085*k,.060*k],M=K(7),n=5,T={...WT,o};m.lathe(T,[0,0,0],[[h*.035,-h*.08],[h*.02,h*.4]],5,[.07,.045,.03],K(1));for(let j=0;j<n;j++){const t=j/n,y=h*(.14+.80*t),R=h*.27*(1-t*.82)*(.9+rnd()*.2),H=h*.30*(1-t*.35),k0=m.n,g=11,a0=rnd()*6;m.vert(V.add(o,[0,y+H,0]),[0,1,0],c,M);for(let i=0;i<=g;i++){const a=a0+(i%g)/g*6.2832,z=R*(i%g%2?.70:1.08),p=V.add(o,[Math.cos(a)*z,y-(i%g%2?0:h*.035),Math.sin(a)*z]);m.vert(p,V.norm([Math.cos(a),.55,Math.sin(a)]),c,M)}for(let i=0;i<g;i++)m.i.push(k0,k0+1+i,k0+2+i)}}
// 隣の星の結晶・きのこ・草
function crystal(m,o,h,c){const n=5+rnd()*4|0;for(let j=0;j<n;j++){const a=rnd()*6.28,t=j?.25+rnd()*.5:.05,l=h*(j?.35+rnd()*.45:1),w=l*(.085+rnd()*.05),y=V.norm([Math.cos(a)*t,1,Math.sin(a)*t]),x=V.norm(V.cross(y,[.3,.1,1])),z=V.cross(x,y);m.lathe({o:V.add(o,[Math.cos(a)*h*.13*t*2,-h*.05,Math.sin(a)*h*.13*t*2]),x,y,z},[0,0,0],[[w*.75,0],[w,l*.2],[w*.92,l*.78],[.01,l]],6,c,K(5,.18,1))}}
function kinoko(m,o,h,w,c){const b=rnd()*6.28,t=h*.16,T={...WT,o},p=spl([[0,-h*.05,0,h*.095],[Math.cos(b)*t*.4,h*.3,Math.sin(b)*t*.4,h*.058],[Math.cos(b)*t*.2,h*.6,Math.sin(b)*t*.2,h*.050],[0,h*.86,0,h*.062]],3),st=[.50,.42,.52];m.tube(T,p,12,st,K(3,.05,.2));m.lathe(sub(T,0,h*.62,0),[0,0,0],[[h*.055,h*.05],[h*.10,h*.02],[h*.15,-h*.035],[h*.145,-h*.05],[h*.06,h*.02]],14,st,K(3,.08,.2));
 const C=sub(T,0,h*.80,0);m.lathe(C,[0,0,0],[[w*.97,h*.005],[w*1.03,h*.03],[w*1.0,h*.08],[w*.86,h*.17],[w*.62,h*.25],[w*.32,h*.30],[.01,h*.315]],26,c,K(8,.10,.55));const gl=[1,.85,.62];m.lathe(C,[0,0,0],[[h*.05,h*.06],[w*.5,h*.055],[w*.99,h*.006]],26,gl,[.55,0]);for(let i=0;i<26;i++){const a=i/26*6.283,ca=Math.cos(a),sa=Math.sin(a);m.quad(V.add(C.o,[ca*h*.06,h*.055,sa*h*.06]),V.add(C.o,[ca*w*.97,h*.01,sa*w*.97]),V.add(C.o,[ca*w*.72,-h*.035,sa*w*.72]),V.add(C.o,[ca*h*.07,-h*.01,sa*h*.07]),[-sa,0,ca],gl.map(v=>v*.8),[.32,0])}}
function kusa(m,o,h,c){const n=5+rnd()*5|0;for(let i=0;i<n;i++){const a=rnd()*6.28,l=h*(.5+rnd()*.5),d=l*(.25+rnd()*.35),ca=Math.cos(a),sa=Math.sin(a);const p=spl([[0,-.5,0,l*.035],[ca*d*.35,l*.55,sa*d*.35,l*.026],[ca*d*.8,l*.92,sa*d*.8,l*.018],[ca*d*1.25,l*.80,sa*d*1.25,l*.012]],3);m.tube({...WT,o},p,6,[.16,.30,.28],K(3,.03,.4));const e=p[p.length-1];ball(m,{...WT,o},e[0],e[1]-l*.05,e[2],l*.075,c,K(4,1.3,.6),8)}}
const BT=['あちら ↑','お静かに','くじら注意','お手洗い 三km先','足元注意','禁煙','隕石注意','日本語 通じます','きのこは 食べられません','あと少し'];SW.BT=BT;
const BD=(C?[['climbB',70,0],['orbit',470,5],['saturn',20,6],['alien',190,7],['helix',-330,8],['goal2',60,9]]:[['pull',200,0],['city',60,0],['office',-26,1],['whale',-60,2],['climb',200,3],['ramp3',-60,4],['goal1',60,9]]).filter(b=>tag(b[0])).map(b=>[tag(b[0])[1]+b[1],b[2]]).filter(b=>b[0]>90&&b[0]<N-60);
function boards(){const v=[];for(const[s,i]of BD){const T=frame(s),u0=(i%2)/2+.004,u1=u0+.492,v0=(i/2|0)/8+.003,v1=v0+.119;const q=(x,y,u,w)=>v.push(...V.add(V.add(V.add(T.o,T.x,x),T.y,y),T.z,0),u,w);q(-3.4,5.9,u0,v1);q(3.4,5.9,u1,v1);q(3.4,7.5,u1,v0);q(-3.4,5.9,u0,v1);q(3.4,7.5,u1,v0);q(-3.4,7.5,u0,v0)}return v}
function solids(full){PAT.length=0;const m=new Mesh();const chunks=[];let c0=0;const cut=s=>{chunks.push({s,a:c0,n:m.i.length-c0});c0=m.i.length};
 reseed(11);const T=n=>tag(n)||[0,1e9,1e9];const inn=(s,n,p=0)=>{const t=tag(n);return t&&s>t[1]-p&&s<t[2]+p};
 const bad=s=>at(s).gap||at(s-14).gap||at(s+14).gap||['loop','twist0','twist','twist2'].some(n=>inn(s,n,4))||W0.hard&&inn(s,'belt',4)||!C&&at(s).u[1]<.975;
 const sea=s=>!C&&s>T('dive')[2]-20&&P[Math.min(N-1,s|0)][1]<-6;
 const kinds=s=>C?(s<140?['hito']:s<T('climbB')[1]+620?['hito']:s<T('gate')[1]?['uchu','uchu','robo']:s<T('warp')[2]?['robo','grey','puru']:['grey','puru','tako','robo']):s<T('dive')[2]?['hito']:sea(s)?['tako']:s>T('cloud')[2]?['yuki']:['hito'];
 const lamps=s=>!at(s).gap;
 for(let c=0;c<N;c+=200){for(let s=c;s<Math.min(N-1,c+200);s+=1){const a=at(s),X=[a.r,a.u,a.f];
   if(!C&&s%80===40&&a.u[1]>.8&&!a.gap&&s>75){const g=ground(a.p[0],a.p[2],a.p[1]);const h=(a.p[1]-.6-g)/2;if(h>0&&h<200)m.box({...WT,o:[a.p[0],g+h,a.p[2]]},[0,0,0],[.7,h,.7],[.10,.07,.06],[0,.4])}
   if(s%36===18&&lamps(s)){const sd=(s/36|0)%2?1:-1,T=frame(s);m.lathe(T,[sd*(HW-.12),0,0],[[.34,0],[.34,.12],[.07,.2],[.06,2.3],[.05,2.35]],8,[.65,.42,.18],[0,.9]);m.lathe(T,[sd*(HW-.12),2.2,0],[[.75,0,[1,.72,.38],[3.2,0]],[.42,.62,[1,.62,.28],[1.7,0]],[.10,.66,[.5,.3,.12],[0,.8]],[.01,.70]],12,[1,.6,.3])}
   const goalPad=E.some(e=>s>e-34&&s<e+20);
   if(s%23===9&&!bad(s)&&!goalPad&&(s<58||s>84)&&!inn(s,'office',6)){const dens=s<60?1:C?(inn(s,'moon')?.62:s>T('alien')[1]?.72:.5):sea(s)?.62:s<E[0]?.62:.42;const ks=kinds(s);for(const sd of[-1,1]){if(s<60&&(sd<0||s<30))continue;if(rnd()<dens)patron(m,s+rnd()*6-3,sd,ks[rnd()*ks.length|0],full)}}
   {const b=BD.find(b=>b[0]===s);if(b){const T=frame(s);for(const q of[-1,1]){m.box(T,[q*3.62,3.6,0],[.13,4.1,.13],[.50,.32,.14],[0,.9]);m.lathe(T,[q*3.62,7.7,0],[[.01,.5],[.22,.3],[.22,.1],[.1,0]],10,[.6,.4,.16],[0,.9])}m.box(T,[0,6.7,.12],[3.5,.86,.10],[.14,.07,.04],[0,.5]);m.box(T,[0,7.62,.05],[3.9,.09,.22],[.30,.18,.08],[0,.7])}}
   if(!C&&inn(s,'goal0',0)&&s%12===0){m.box(frame(s),[11.5,-9.2,0],[3.1,.7,6.05],[.16,.15,.16],[0,.3]);if(s%48===0){const q=loc(s,11.5,-9.9),h=q[1]/2;m.box({...WT,o:[q[0],h,q[2]]},[0,0,0],[1.2,h,1.2],[.12,.115,.12],[0,.2])}}
   if(!C&&inn(s,'office')){const o=T('office'),F0=frame(s),q=s-o[1];if(q===0){const F1=frame(o[1]+52);const B=(x0,x1,y0,y1,z0,z1,c,mt)=>m.box(F1,[(x0+x1)/2,(y0+y1)/2,(z0+z1)/2],[(x1-x0)/2,(y1-y0)/2,(z1-z0)/2],c,mt);B(-17,17,-8.6,-7.9,-52,52,[.16,.17,.20],[0,.35]);B(-17,17,10.5,11.2,-52,52,[.42,.43,.45],[.10,.1]);for(const x of[-11,0,11])for(let z=-46;z<50;z+=13)B(x-1.1,x+1.1,10.2,10.5,z,z+8,[.86,.95,1],[2.2,0]);for(const sd of[-1,1])for(let z=-52;z<=52;z+=13)B(sd*17-.4,sd*17+.4,-8,10.6,z-.5,z+.5,[.35,.36,.38]);for(const z of[-52,52]){B(-17,17,8.6,10.6,z-.5,z+.5,[.30,.31,.34]);B(-17,-16,-8,10,z-.5,z+.5,[.30,.31,.34]);B(16,17,-8,10,z-.5,z+.5,[.30,.31,.34])}}
     if(q%13===6)for(const sd of[-1,1])for(const x of[8.2,13.6]){m.box(F0,[sd*x,-3.4,0],[2.2,.18,3.2],[.55,.52,.47],[0,.4]);m.box(F0,[sd*x,-5.8,0],[1.9,2.2,.2],[.3,.3,.32]);m.box(F0,[sd*x,-1.9,1.3],[1.5,1.0,.12],[.05,.05,.06],[0,.6]);m.box(F0,[sd*x,-1.9,1.15],[1.35,.86,.06],rnd()<.5?[.55,.75,1]:[.75,.95,.85],[1.5,0]);if(rnd()<.72){const k=SUIT[rnd()*6|0],z=-2.4;m.cap(F0,[sd*x,-6,z-.6],[sd*x,-1.6,z],1.0,1.1,k,[0,.1],.8);m.cap(F0,[sd*x-1,-1.8,z],[sd*x+1,-1.8,z],.6,.6,k,[0,.1]);m.cap(F0,[sd*x,.1,z+.2],[sd*x,.5,z+.2],.66,.72,[.02,.015,.012],[0,.3]);for(const e of[-1,1])m.cap(F0,[sd*x+e*1.3,-2,z],[sd*x+e*.7,-3.0,.2],.38,.26,k,[0,.1])}else{for(let j=0;j<4;j++)m.box(F0,[sd*x,-3.0+j*.28,-1.2+rnd()*.3],[.7,.13,.95],[.85,.84,.8])}}}
   if(sea(s)&&s%5===0){const sd=rnd()<.5?-1:1,d=9+rnd()*46,y=-14+rnd()*34;const p=loc(s,sd*d,y);if(p[1]<-5&&p[1]>SEA+3){const k=rnd();if(k<.72){const ya=rnd()*6.28,c=[[.95,.62,.12],[.35,.72,.95],[.85,.88,.92],[.95,.28,.22]][rnd()*4|0];for(let j=0;j<4;j++)fish(m,V.add(p,[(rnd()-.5)*9,(rnd()-.5)*5,(rnd()-.5)*9]),1.6+rnd()*2.2,ya+(rnd()-.5)*.4,c,[.18,.6])}else{const T=WT,q=[p[0],p[1],p[2]],z=1.6+rnd()*2.4;kurage(m,q,z)}}}
   if(sea(s)&&s%4===0){const sd=rnd()<.5?-1:1,d=7+rnd()*rnd()*95,p=loc(s,sd*d,0),o=[p[0],SEA,p[2]],k=rnd();if(o[2]>COAST+60){if(k<.46)coral(m,o,7+rnd()*15,rnd()*3|0);else if(k<.68){{const h=34+rnd()*36;if(!near(o[0],o[2],17).length)kelp(m,o,h)}}else rock(m,V.add(o,[0,1,0]),4+rnd()*rnd()*15,[.20,.20,.17],K(1,0,.1),[1.2,.75,1],.5)}}
   if(!C&&s>T('climb')[1]-260&&s<T('goal1')[1]+300&&!goalPad)for(let j=0;j<2;j++){const sd=rnd()<.5?-1:1,d=15+rnd()*rnd()*230,p=loc(s,sd*d,0),x=p[0],z=p[2],y=mountain(x,z);if(y<5||near(x,z,13).length)continue;const line=245+40*(vn(x*.01,z*.01)-.5),sl=Math.hypot(mountain(x+4,z)-y,mountain(x,z+4)-y)/4;if(y<line&&rnd()<.80&&sl<1.3){const h=(15+rnd()*19)*(y>line-45?.65:1),b=B.near(x,z,16);if(b.some(q=>B.P[q][1]<y+h+6&&B.P[q][1]>y-20))continue;pine(m,[x,y-.5,z],h)}else if(rnd()<(y>line?.16:.10))rock(m,[x,y,z],3+rnd()*rnd()*13,[.20,.20,.215],K(1,0,.1),[1,.8,1],.55)}
   if(!C&&s===Math.round((T('whale')[1]+T('whale')[2])/2)-40)kujira(m,loc(s,30,17),64,.35);
   if(!C&&s===T('under')[2]+120)kujira(m,loc(s,-36,10),46,-.2);
   if(C){const sp=s>T('orbit')[1]+80&&s<T('gate')[1]-20,be=s>T('belt')[1]-260&&s<T('gap')[2]+160;
    if(be&&s%7===0&&!inn(s,'moon')){const a2=rnd()*6.28,d=15+rnd()*rnd()*120,R=2+rnd()*rnd()*17;if(d-R*1.3>10){const c=loc(s,Math.cos(a2)*d,Math.sin(a2)*d);let ok=true;for(let i=0;i<N&&ok;i+=6)if(V.len(V.sub(P[i],c))<R*1.35+9)ok=false;if(ok)rock(m,c,R,[[.30,.26,.22],[.25,.23,.22],[.34,.25,.18]][rnd()*3|0])}}
    if(sp&&!be&&s%170===30&&!inn(s,'moon')){const sd=rnd()<.5?-1:1,F1=frame(s),o=V.add(V.add(F1.o,F1.x,sd*(30+rnd()*24)),F1.y,4+rnd()*20),q={...F1,o};m.box(q,[0,0,0],[2.2,2.2,3.6],[.85,.62,.20],[.05,1]);for(const e of[-1,1]){m.box(q,[e*3.4,0,0],[1.2,.12,.12],[.6,.6,.6],[0,.8]);for(let j=0;j<4;j++)m.box(q,[e*(6+j*3.1),0,0],[1.45,.08,3.2],[.05,.10,.34],[.10,1])}m.lathe({o:V.add(q.o,q.z,3.8),x:q.x,y:q.z,z:q.y},[0,0,0],[[.1,0],[1.1,.3],[2.1,1.0],[2.0,1.05],[.1,.35]],14,[.85,.85,.88],[0,.6])}
    if(s>T('land')[1]+120&&s%9===0){const sd=rnd()<.5?-1:1,d=13+rnd()*rnd()*130,q=loc(s,sd*d,0),y=YA;const k=rnd(),o=[q[0],y-1,q[2]];if(near(o[0],o[2],19).length)continue;if(k<.42){const h=8+rnd()*rnd()*70;if(near(o[0],o[2],14+h*.5).length)continue;crystal(m,o,h,[[.15,.85,.80],[.90,.25,.72],[.40,.42,.98]][rnd()*3|0])}else if(k<.74){const h=11+rnd()*36,w=h*(.35+rnd()*.25);if(near(o[0],o[2],12+w).length)continue;kinoko(m,o,h,w,[[.80,.13,.32],[.16,.42,.80],[.85,.42,.10],[.50,.16,.66]][rnd()*4|0])}else if(k<.90)kusa(m,o,8+rnd()*12,[[1,.55,.25],[.35,1,.85],[1,.35,.75]][rnd()*3|0]);else rock(m,o,4+rnd()*9,[.30,.16,.27],K(1,0,.2),[1,.7,1])}
     if(s===T('warp')[1]||s===T('warp')[2]){const F1=frame(s);const ring=(R,w,c,mt)=>{const k0=m.n;for(let i=0;i<=64;i++){const a2=i/64*6.2832;for(let j=0;j<=8;j++){const b=j/8*6.2832,e=[Math.cos(a2),Math.sin(a2)],rr=R+Math.cos(b)*w;const p=V.add(V.add(V.add(F1.o,F1.x,e[0]*rr),F1.y,e[1]*rr+3),F1.z,Math.sin(b)*w);m.vert(p,V.norm(V.add(V.add(F1.x.map(v=>v*e[0]*Math.cos(b)),F1.y,e[1]*Math.cos(b)),F1.z,Math.sin(b))),c,mt)}}for(let i=0;i<64;i++)for(let j=0;j<8;j++){const a2=k0+i*9+j,b=a2+9;m.i.push(a2,b,a2+1,a2+1,b,b+1)}};ring(17,1.1,[.75,.60,.38],[.1,1]);ring(15.4,.35,[.35,.75,1],[4,0]);ring(18.9,.25,[1,.3,.6],[4,0])}}
  }cut(c)}
 return{m,chunks}}

// 店内（スタート地点のビル）
function room(){const m=new Mesh(),T=frame(0);const w=[.075,.042,.026],d=[.030,.018,.014],b=[.60,.38,.16];
 const B=(x0,x1,y0,y1,z0,z1,c,mt)=>m.box(T,[(x0+x1)/2,(y0+y1)/2,(z0+z1)/2],[(x1-x0)/2,(y1-y0)/2,(z1-z0)/2],c,mt);
 B(-14,20,-11.5,-10.8,-24,62,[.06,.035,.022],[0,.7]);B(-14,20,16,17,-24,62,d);B(-15,-13.6,-11,17,-24,62,w);B(20,21,-11,17,-24,62,w);B(-14,20,-11,17,-25,-24,w);
 B(-14,-3.9,-11,-1.2,58,62,w,[0,.5]);B(3.9,20,-11,-1.2,58,62,w,[0,.5]);B(-14,20,12.5,17,59,62,w);B(-14,-11.5,-2,13,59,62,w);B(17.5,20,-2,13,59,62,w);
 for(const x of[-11.3,-4.2,4.2,11,17.2])B(x-.16,x+.16,-1.2,12.5,60.4,60.9,b,[0,.9]);B(-11.5,17.5,12.2,12.6,60.4,60.9,b,[0,.9]);B(-11.5,-3.9,-1.3,-1.0,57.8,61,b,[0,.9]);B(3.9,17.5,-1.3,-1.0,57.8,61,b,[0,.9]);
 // カウンターの腰板
 B(-3.3,3.3,-10.8,-.5,-20,57,[.10,.05,.028],[0,.4]);B(-3.5,3.5,-.55,0,-20,0,[.12,.055,.03],[0,.9]);
 // 天井から下がる灯り
 for(let z=-8;z<56;z+=12)for(const x of[0,11]){m.box(T,[x,13.4,z],[.05,2.6,.05],[.2,.14,.08]);m.lathe(T,[x,10,z],[[1.5,0,[1,.70,.36],[1.5,0]],[1.1,.9,[1,.6,.25],[.75,0]],[.2,1.3,[.4,.25,.1],[0,.8]],[.01,1.35]],16,[1,.6,.3])}
 master(m,frame(31));
 // 棚の前に並べた瓶とグラス、壁の額と時計
 reseed(41);for(let i=0;i<9;i++){const z=6+i*5.4,c=[[.05,.16,.08],[.30,.12,.03],[.10,.12,.20]][i%3];if(Math.abs(z-31)<5)continue;m.lathe(T,[-10.9,-1.2,z],[[.46,0],[.5,.1],[.5,1.9],[.36,2.3],[.19,2.55],[.18,3.1],[.01,3.2]],12,c,[.06,1])}m.box(T,[-11.2,-6.2,18],[1.6,4.9,37],[.055,.03,.018],[0,.5]);
 for(const[z,w,h,c]of[[8,2.6,1.8,[.10,.12,.16]],[22,1.7,2.3,[.16,.10,.07]],[36,2.8,1.7,[.08,.13,.12]]]){m.box(T,[19.8,7,z],[.12,h+.22,w+.22],[.36,.24,.10],[0,.8]);m.box(T,[19.65,7,z],[.1,h,w],c,[.10,.5])}
 return m}
function shelf(){const T=frame(0),v=[];const q=(x,y,z,u,w)=>v.push(...V.add(V.add(V.add(T.o,T.x,x),T.y,y),T.z,z),u,w);const X=-13.4;q(X,-3,-20,0,0);q(X,-3,56,76,0);q(X,12,56,76,15);q(X,-3,-20,0,0);q(X,12,56,76,15);q(X,12,-20,0,15);return v}

// 主人公。upper=腰から上
function man(){const lo=new Mesh(),up=new Mesh(),g=[0,.14],k=[.045,.052,.095],p={suit:k,hair:[.022,.016,.013],skin:SKIN[0],tie:[.42,.04,.06],style:'short',lean:.05,fwd:.10,seg:24};
 const H={...WT,o:[0,2.9,0]};bust(up,H,p);
 // 上着のすそ・背中の切れ目・背中心の縫い目
 up.loft(H,[[0,-4.3,-.02,1.52,1.18],[0,-3.4,0,1.48,1.15],[0,-2.2,0,1.38,1.06]],24,k,g);up.cap(H,[0,-4.25,-1.19],[0,-3.0,-1.13],.035,.02,[.010,.011,.02],g,1,5);up.cap(H,[0,-2.9,-1.10],[0,1.75,-.92],.018,.014,[.016,.018,.034],g,1,5);
 for(const q of[-1,1]){armTo(up,H,[q*1.62,1.55,0],[q*1.95,-.9,-.05],[q*1.85,-3.0,.35],p);up.cap(H,[q*.55,-2.95,1.02],[q*1.05,-2.95,.84],.05,.05,k.map(v=>v*.5),g,1,6)}
 const d=k.map(v=>v*.8);for(const q of[-1,1]){lo.loft(WT,[[q*.80,-8.3,.05,.40,.46],[q*.79,-7.0,.0,.44,.48],[q*.77,-4.4,.08,.55,.60],[q*.74,-2.4,.05,.70,.78],[q*.66,-.6,0,.82,.98],[q*.55,.3,0,.78,.95]],16,d,g);lo.cap(WT,[q*.80,-8.45,-.15],[q*.86,-8.52,.95],.36,.30,[.02,.016,.014],[0,.9],.75,12)}return{lo,up}}

// 彼女の店（コースの終点）
const YA=C?P[E[2]][1]-15:0;
function kiosk(k){const m=new Mesh(),T=frame(E[k]);const w=[.14,.07,.04],B=(x0,x1,y0,y1,z0,z1,c,mt)=>m.box(T,[(x0+x1)/2,(y0+y1)/2,(z0+z1)/2],[(x1-x0)/2,(y1-y0)/2,(z1-z0)/2],c,mt);
 B(-5.4,-4.45,-9,7.6,-1.6,5,w,[0,.5]);B(4.45,5.4,-9,7.6,-1.6,5,w,[0,.5]);B(-6.6,6.6,7.5,8.1,-3.4,6,[.09,.045,.03],[0,.4]);B(-5.4,5.4,-9,-.6,-.2,5,[.08,.045,.03]);B(-5,5,-9,7.6,4.6,5,w);B(-3.6,3.6,-.55,-.02,-.5,.3,w);
 for(const x of[-4.9,4.9]){m.lathe(T,[x*1.12,4.2,-2.3],[[.05,2.4,[1,.4,.2],[2,0]],[.62,2.2,[1,.30,.14],[2.4,0]],[.86,1.1,[1,.38,.18],[2.9,0]],[.62,.0,[1,.30,.14],[2.4,0]],[.05,-.2,[.1,.05,.03],[0,.3]]],16,[1,.4,.2])}
 if(k===0){const g=T.o;m.box({...WT,o:[g[0],0,g[2]]},[0,(g[1]-10)/2,2],[17,(g[1]-10)/2,17],[.05,.055,.075],[0,.7]);m.box({...WT,o:[g[0],g[1]-9.4,g[2]]},[0,0,2],[17.4,.6,17.4],[.3,.2,.12],[0,.4])}
 if(k===9){reseed(5);for(let i=0;i<16;i++){const a=rnd()*6.28,r=rnd()*16;m.cap({...WT,o:[T.o[0]+Math.cos(a)*r,-8,T.o[2]+4+Math.sin(a)*r]},[0,0,0],[rnd()*3,T.o[1]-13+8-r*1.0-rnd()*4,rnd()*3],9-r*.2,4+rnd()*3,[.09,.085,.09],[0,.35],1,9)}}
 if(k===1){m.box({...WT,o:[T.o[0],T.o[1]-12,T.o[2]]},[0,0,3],[12,3,12],[.55,.56,.62],[0,.2])}
 if(k===2){m.lathe({...WT,o:[T.o[0]+T.z[0]*3,YA-2,T.o[2]+T.z[2]*3]},[0,0,0],[[24,0],[17,3],[13,6.5],[13,7.4],[.01,7.5]],20,[.34,.18,.36],K(1,0,.3));{const X=V.norm([T.x[0],0,T.x[2]]),Z=V.norm([T.z[0],0,T.z[2]]);// 店の横と後ろだけに置く（道の上には置かない）
 [[-19,9,0],[19,7,1],[-25,1,2],[26,0,3],[-14,21,4],[13,22,5],[0,25,1],[-31,14,3],[32,13,4]].forEach(([x,z,c],i)=>{const q=V.add(V.add(T.o,X,x),Z,z);q[1]=YA;crystal(m,q,20+i%3*7,[[.15,.85,.80],[.90,.25,.72],[.4,.42,.98]][c%3])})}}
 if(k===2&&tag('helix')){reseed(6);const h=tag('helix');let c=[0,0,0],n=0;for(let i=h[1];i<h[2];i+=4){c=V.add(c,P[i]);n++}c=[c[0]/n,YA-2,c[2]/n];let rm=1e9;for(let i=h[1];i<h[2];i+=4)rm=Math.min(rm,Math.hypot(P[i][0]-c[0],P[i][2]-c[2]));const w=rm-16,H=205;m.lathe({...WT,o:c},[0,0,0],[[w*.46,0],[w*.32,H*.12],[w*.24,H*.34],[w*.20,H*.80]],26,[.50,.42,.52],[.05,.15]);m.lathe({...WT,o:c},[0,H*.60,0],[[w*.20,14],[w*.34,6],[w*.46,-8],[w*.44,-12],[w*.2,4]],30,[.58,.48,.58],[.08,.15]);m.lathe({...WT,o:c},[0,H*.78,0],[[w*.97,1],[w*1.03,6],[w*.98,H*.10],[w*.84,H*.21],[w*.5,H*.34],[.01,H*.40]],44,[.82,.13,.34],K(8,.10,.6));m.lathe({...WT,o:c},[0,H*.78,0],[[w*.18,10],[w*.5,9],[w*.99,1.2]],44,[1,.85,.62],[.55,0]);for(let i=0;i<44;i++){const a=i/44*6.283,ca=Math.cos(a),sa=Math.sin(a),O=[c[0],c[1]+H*.78,c[2]];m.quad(V.add(O,[ca*w*.2,9,sa*w*.2]),V.add(O,[ca*w*.97,2,sa*w*.97]),V.add(O,[ca*w*.72,-5,sa*w*.72]),V.add(O,[ca*w*.22,-1,sa*w*.22]),[-sa,0,ca],[.8,.66,.48],[.30,0])}for(let j=0;j<15;j++){const a2=j*2.4,q=.25+.55*((j*.618)%1);rock(m,V.add(c,[Math.cos(a2)*w*q,H*(1.18-.36*q*q*1.15),Math.sin(a2)*w*q]),w*(.07+.05*((j*.37)%1)),[1,.92,.8],[.45,.3],[1,.45,1])}}
 const v=[],q=(x,y,u,w)=>v.push(...V.add(V.add(V.add(T.o,T.x,x),T.y,y),T.z,.15),u,w);const W=4.46,H=W*2*710/900;q(-W,-.12,0,1);q(W,-.12,1,1);q(W,H-.12,1,0);q(-W,-.12,0,1);q(W,H-.12,1,0);q(-W,H-.12,0,0);return{m,panel:v}}

// ===== 街 =====
const SIGNS=SW.SIGNS=['酒場','スナック霧','麻雀','サウナ','居酒屋','喫茶','ホルモン','カラオケ','焼鳥','寿司','バー月','純喫茶'];
function city(){const gs=tag('goal0'),of=tag('office'),ofc=P[(of[1]+of[2])>>1];const v=[],idx=[];let n=0;const sg=[];reseed(23);const boxes=[];
 const bpt=BACK.filter(p=>p[2]<COAST+80);
 for(let gx=-19;gx<=19;gx++)for(let gz=-9;gz<COAST/46-.6;gz++){const x=gx*46+(rnd()-.5)*8,z=gz*46+(rnd()-.5)*8,w=12+rnd()*7,d=12+rnd()*7;if(Math.abs(x)<34&&z>-60&&z<82)continue;if(rnd()<.05)continue;
  const cd=Math.abs(gx)/19;let h=35+rnd()*70+(rnd()<.45?rnd()*130:0)*(1-cd*.6);const R=Math.hypot(w,d)+9;let top=1e9,close=1e9;
  for(const q of near(x,z,R)){top=Math.min(top,P[q][1]-16)}for(const q of near(x,z,R+13))if(q>gs[1]-20&&q<gs[2])top=Math.min(top,P[q][1]-26);if(B.near(x,z,R+6).length)top=Math.min(top,(z<70?1e9:B.near(x,z,R+6).reduce((a,q)=>Math.min(a,B.P[q][1]),1e9)-16));if(Math.abs(x-ofc[0])<w+20&&Math.abs(z-ofc[2])<d+56)continue;for(const q of near(x,z,R+34)){close=Math.min(close,Math.hypot(P[q][0]-x,P[q][2]-z))}
  for(const q of bpt)if(Math.hypot(q[0]-x,q[2]-z)<R+4)top=Math.min(top,q[1]-10);
  if(Math.hypot(P[E[0]][0]-x,P[E[0]][2]-z)<48)continue;if(close<80&&top>1e8)h=Math.max(h,120+rnd()*90);h=Math.min(h,top);if(h<14)continue;boxes.push([x,z,w,d,h,close])}
 const face=(a,b,c,e,nn,uw,uh,sd,st)=>{const q=[[a,0,0],[b,uw,0],[c,uw,uh],[e,0,uh]];for(const[p,u,w]of q)v.push(...p,...nn,u,w,sd,st);idx.push(n,n+1,n+2,n,n+2,n+3);n+=4};
 const bx=(x,z,w,d,y0,y1,sd,st)=>{const h=y1-y0;face([x-w,y0,z+d],[x+w,y0,z+d],[x+w,y1,z+d],[x-w,y1,z+d],[0,0,1],w*2,h,sd,st);face([x+w,y0,z-d],[x-w,y0,z-d],[x-w,y1,z-d],[x+w,y1,z-d],[0,0,-1],w*2,h,sd+.13,st);face([x+w,y0,z+d],[x+w,y0,z-d],[x+w,y1,z-d],[x+w,y1,z+d],[1,0,0],d*2,h,sd+.29,st);face([x-w,y0,z-d],[x-w,y0,z+d],[x-w,y1,z+d],[x-w,y1,z-d],[-1,0,0],d*2,h,sd+.41,st);face([x-w,y1,z+d],[x+w,y1,z+d],[x+w,y1,z-d],[x-w,y1,z-d],[0,1,0],0,0,sd,9)};
 for(const[x,z,w,d,h,cl]of boxes){const sd=rnd(),st=rnd()*4|0;bx(x,z,w,d,0,h,sd,st);if(h>60&&rnd()<.6)bx(x+(rnd()-.5)*4,z,w*.55,d*.55,h,h+4+rnd()*7,sd,8);if(h>150)bx(x,z,.35,.35,h,h+22,sd,7);
  if(cl<46&&rnd()<.85){ // 袖看板：コースから見える面に付ける
   let q=near(x,z,60)[0];if(q!=null){const py=P[q][1],i=rnd()*SIGNS.length|0,H=13+rnd()*8,W=H/4;const y=Math.min(h-H-2,py-6+rnd()*14);if(y>20){const sx=P[q][0]>x?1:-1;const X=x+sx*(w+.3),z0=z-d+1;sg.push([[X,y,z0],[X+sx*W*1.0,y,z0],H,i,sx])}}}}
 bx(ofc[0],ofc[2],17.4,52,0,ofc[1]-8.6,.52,1);bx(ofc[0],ofc[2],17.4,52,ofc[1]+11.2,ofc[1]+74,.52,1);
 // 店のビル
 bx(3*-1,19,18.2,44,0,138,.37,1);bx(-3,19,18.2,44,167.2,196,.37,1);
 const sv=[];for(const[a,b,H,i,sx]of sg){const c=i%8/8,r=(i/8|0)/2,u0=c+.004,u1=c+.121,v0=r+.004,v1=r+.496;const L=sx>0?[a,b]:[b,a];
  for(const zf of[0,.5]){const A=[L[0][0],L[0][1],L[0][2]-.01+zf],B=[L[1][0],L[1][1],L[1][2]-.01+zf];const uu=zf?[u0,u1]:[u1,u0];const p=[[A,uu[0],v1],[B,uu[1],v1],[[B[0],B[1]+H,B[2]],uu[1],v0],[A,uu[0],v1],[[B[0],B[1]+H,B[2]],uu[1],v0],[[A[0],A[1]+H,A[2]],uu[0],v0]];for(const[q,u,w]of p)sv.push(...q,u,w)}}
 return{v,idx,signs:sv}}

function terrain(){const v=[],idx=[],A=220,Rn=170;const TH=Math.atan2(P[tag('cloud')[1]][0]-SUM[0],P[tag('cloud')[1]][2]-SUM[2]);const rs=[];for(let i=0;i<=Rn;i++)rs.push(4+(RM-30)*Math.pow(i/Rn,1.35));const H=[];
 for(let i=0;i<=Rn;i++)for(let j=0;j<=A;j++){const t=j/A*2-1,a=TH+Math.PI*Math.sign(t)*Math.pow(Math.abs(t),1.8),x=SUM[0]+Math.sin(a)*rs[i],z=SUM[2]+Math.cos(a)*rs[i];H.push([x,mountain(x,z),z])}
 const g=(i,j)=>H[Math.max(0,Math.min(Rn,i))*(A+1)+((j+A)%A)];
 for(let i=0;i<=Rn;i++)for(let j=0;j<=A;j++){const p=H[i*(A+1)+j],a=V.sub(g(i+1,j),g(i-1,j)),b=V.sub(g(i,j+1),g(i,j-1));let q=V.norm(V.cross(b,a));if(q[1]<0)q=q.map(k=>-k);v.push(...p,...q)}
 for(let i=0;i<Rn;i++)for(let j=0;j<A;j++){const a=i*(A+1)+j,b=a+A+1;idx.push(a,b,a+1,a+1,b,b+1)}const pk=(cx,cz,R,H,sd)=>{const n=46,k0=v.length/6,G=[];for(let i=0;i<=n;i++)for(let j=0;j<=n;j++){const x=(i/n*2-1)*R,z=(j/n*2-1)*R,r=Math.hypot(x,z)/R,w=Math.max(0,1-r);let h=0,a=.5,f=2.2/R;for(let o=0;o<4;o++){h+=a*(1-Math.abs(2*vn(x*f+sd+o*7,z*f+sd)-1));a*=.5;f*=2.1}G.push([cx+x,-60+H*Math.pow(w,.82)*(.42+.85*h),cz+z])}const q=(i,j)=>G[Math.max(0,Math.min(n,i))*(n+1)+Math.max(0,Math.min(n,j))];for(let i=0;i<=n;i++)for(let j=0;j<=n;j++){let a=V.norm(V.cross(V.sub(q(i,j+1),q(i,j-1)),V.sub(q(i+1,j),q(i-1,j))));if(a[1]<0)a=a.map(k=>-k);v.push(...G[i*(n+1)+j],...a)}for(let i=0;i<n;i++)for(let j=0;j<n;j++){const a=k0+i*(n+1)+j,b=a+n+1;idx.push(a,b,a+1,a+1,b,b+1)}};
 for(const[x,z,R,H]of[[-1900,2300,900,620],[1750,2700,1000,740],[-900,3600,1100,700],[700,4100,1000,620],[-2900,3300,1300,900],[2900,3900,1400,900],[-2500,300,800,560],[2500,700,900,600],[100,5600,1500,860]])pk(SUM[0]+x,SUM[2]+z,R,H,x*.01+50);return{v,idx}}

// 小物（原点に置いた形）
function props(){const o={};const M=f=>{const m=new Mesh();f(m);return m};
 o.nuts=M(m=>{m.lathe(WT,[0,0,0],[[.5,0],[.62,.08],[1.02,.5],[1.08,.52],[1.0,.50],[.8,.34],[.01,.32]],20,[.62,.58,.50],[0,.9]);reseed(3);for(let i=0;i<22;i++){const a=rnd()*6.28,r=Math.sqrt(rnd())*.72;m.cap(WT,[Math.cos(a)*r,.42+rnd()*.16,Math.sin(a)*r],[Math.cos(a)*r+.1,.50+rnd()*.1,Math.sin(a)*r+.08],.12,.10,[.52,.27,.09],[0,.4],1,7)}});
 o.beer=M(m=>{m.lathe(WT,[0,0,0],[[.55,0],[.58,.1],[.56,1.25,[1,.55,.10],[.55,.9]],[.58,1.27,[1,.93,.78],[.35,.2]],[.60,1.5,[1,.95,.85],[.35,.2]],[.35,1.62,[1,.95,.85],[.35,.2]],[.01,1.64]],20,[.95,.48,.07],[.5,.95]);const h=[[.55,.3],[1,.4],[1.05,.8],[.9,1.15],[.55,1.2]];for(let i=0;i<4;i++)m.cap(WT,[h[i][0],h[i][1],0],[h[i+1][0],h[i+1][1],0],.1,.1,[.75,.65,.5],[.1,.9],1,8)});
 o.bottle=M(m=>m.lathe(WT,[0,0,0],[[.46,0],[.5,.1],[.5,.5,[.62,.52,.32],[.12,.2]],[.51,.52,[.7,.6,.38],[.12,.2]],[.51,1.5,[.7,.6,.38],[.12,.2]],[.5,1.52],[.5,1.9],[.36,2.3],[.19,2.55],[.18,3.1],[.21,3.12,[.5,.1,.08],[0,.6]],[.21,3.4,[.5,.1,.08],[0,.6]],[.01,3.42]],18,[.05,.16,.08],[.05,1]));
 o.drop=M(m=>m.lathe(WT,[0,0,0],[[.01,-.3],[.17,-.25],[.27,-.08],[.24,.10],[.12,.3],[.01,.52]],14,[1,1,1],[1.6,.9]));
 o.rival=M(m=>m.lathe(WT,[0,0,0],[[.40,0],[.43,.05],[.42,.60,[.2,.9,.45],[.9,.9]],[.43,.62,[.6,.8,.7],[.12,1]],[.44,.92,[.8,.9,.9],[.25,1]],[.38,.92,[.8,.9,.9],[.2,1]],[.36,.62,[.3,1,.5],[.8,.9]],[.01,.62,[.3,1,.5],[.8,.9]]],20,[.15,.8,.4],[.8,.95]));
 o.ship=M(m=>{const B=(x0,x1,y0,y1,z0,z1,c,mt)=>m.box(WT,[(x0+x1)/2,(y0+y1)/2,(z0+z1)/2],[(x1-x0)/2,(y1-y0)/2,(z1-z0)/2],c,mt);B(-46,40,0,9,-8,8,[.10,.12,.18],[0,.6]);B(40,52,2,9,-5,5,[.10,.12,.18],[0,.6]);B(-46,50,9,9.6,-8,8,[.7,.7,.72]);B(-34,24,9,14,-6.5,6.5,[.62,.63,.68]);B(-28,14,14,18,-5.5,5.5,[.62,.63,.68]);B(-10,-3,18,25,-2,2,[.6,.08,.06]);for(let i=0;i<19;i++)for(const z of[-6.6,6.6])B(-32+i*3,-30.6+i*3,10.8,12.4,z-.1,z+.1,[1,.75,.42],[2.6,0]);for(let i=0;i<13;i++)for(const z of[-5.6,5.6])B(-26+i*3,-24.6+i*3,15.2,16.8,z-.1,z+.1,[1,.8,.5],[2.6,0])});
 o.cone=M(m=>{const w=[.95,.92,.9],r=[1,.16,.03];m.box(WT,[0,1.3,0],[1.6,.28,.08],r,[.55,.3]);for(let i=-3;i<4;i+=2)m.box(WT,[i*.4,1.3,-.02],[.18,.28,.09],w,[.55,.3]);for(const x of[-1.3,1.3])m.box(WT,[x,.65,0],[.06,.7,.06],[.6,.6,.6]);m.lathe(WT,[0,1.6,0],[[.2,0],[.2,.3,[1,.25,.05],[4,0]],[.01,.42,[1,.25,.05],[4,0]]],10,[1,.25,.05],[4,0])});
 o.rock=M(m=>{reseed(9);rock(m,[0,.8,0],1.05,[.40,.34,.28],K(1,.05,.3),[1,1,1],1.4)});
 o.cry=M(m=>{for(const[x,z,h,a]of[[0,0,2.4,0],[.35,.2,1.5,.5],[-.35,-.1,1.7,-.45],[.05,-.4,1.2,.2]])m.lathe({...WT,o:[x,0,z],y:V.norm([a,1,.1])},[0,0,0],[[.30,0],[.34,h*.2],[.30,h*.74],[.01,h]],6,[.95,.25,.75],K(5,.45,1))});
 o.train=M(m=>{const B=(x0,x1,y0,y1,z0,z1,c,mt)=>m.box(WT,[(x0+x1)/2,(y0+y1)/2,(z0+z1)/2],[(x1-x0)/2,(y1-y0)/2,(z1-z0)/2],c,mt);B(-2.5,2.5,.6,6,-9.6,9.6,[.55,.57,.60],[0,.7]);B(-2.55,2.55,2.0,2.5,-9.6,9.6,[.10,.55,.25],[.2,.5]);B(-2.2,2.2,6,6.5,-9,9,[.35,.36,.38]);for(let i=0;i<5;i++)for(const x of[-2.56,2.56])B(x-.04,x+.04,3.1,5.0,-8.8+i*3.7,-6.0+i*3.7,[1,.92,.74],[2.4,0]);B(-2,2,0,.6,-8,8,[.05,.05,.06])});
 return o}
return{...SW,PAT,cast,BD,frame,boards,solids,track,kiosk,room,shelf,man,city,terrain,props,YA}}
const W0={V,HW,SEA,hard:true,setup(hard){W0.hard=hard;A=make(hard?HARDA:SEGA,0,hard);B=make(hard?HARDB:SEGB,1,hard);Object.assign(A,build(A));Object.assign(B,build(B));W0.A=A;W0.B=B;W0.SIGNS=A.SIGNS;W0.BT=A.BT}};
return W0})();
