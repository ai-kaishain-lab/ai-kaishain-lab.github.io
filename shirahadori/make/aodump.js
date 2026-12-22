// 2つの姿勢（構え・振り下ろし）で全身を組み立て、影の計算用に書き出す
global.window=global;global.location={search:''};require('./scene.js');const S=Shira,_=S._(),fs=require('fs');
const A=_.armor(),nA=A.n,f=new Float32Array(A.v),c=new Int8Array(A.v);const vb=_.vb,ib=_.ib,nB=vb.length/14;
const bl=_.blade();
function grip(){const b=fs.readFileSync('out/grip.bin'),n=b.readInt32LE(0),t=b.readInt32LE(4),w=b.readInt32LE(8),p=[],ix=[];for(let i=0;i<n;i++)p.push([0,2,4].map(k=>b.readInt16LE(12+i*w+k)*1e-5));for(let i=0;i<t;i++)ix.push(b.readUInt16LE(12+n*w+i*2));return {p,ix};}
const G=grip();
function dump(s,out){const z=Object.assign({t:1,raise:0,step:0,e:0,palm:[0,.86,-.72],face:[0,1.07,-.33]},s);const K=S.pose(z),R=_.RD,P=[],N=[];
  for(let i=0;i<nA;i++){const b=Math.round(f[i*10+7])>>5,m=S.BM.subarray(b*16,b*16+16),x=f[i*10],y=f[i*10+1],q=f[i*10+2],nx=c[i*40+32]/127,ny=c[i*40+33]/127,nz=c[i*40+34]/127;for(let k=0;k<3;k++){P.push(m[k]*x+m[4+k]*y+m[8+k]*q+m[12+k]);}for(let k=0;k<3;k++)N.push(m[k]*nx+m[4+k]*ny+m[8+k]*nz);}
  const g=(r,c,k)=>R[r*12+c*4+k];
  for(let i=0;i<nB;i++){const v=vb.slice(i*14,i*14+14);let r=v[0],lo=v[1],hi=v[2],fl=Math.min(Math.floor(r),hi-1),u=r-fl;const rs=[Math.max(fl-1,lo),fl,fl+1,Math.min(fl+2,hi)];const w=[-u+2*u*u-u*u*u,2-5*u*u+3*u*u*u,u+4*u*u-3*u*u*u,-u*u+u*u*u].map(x=>x/2),d=[-1+4*u-3*u*u,-10*u+9*u*u,1+8*u-9*u*u,-2*u+3*u*u].map(x=>x/2);
    const E=[[0,0,0],[0,0,0],[0,0,0]],D=[[0,0,0],[0,0,0],[0,0,0]];for(let j=0;j<4;j++)for(let a=0;a<3;a++)for(let k=0;k<3;k++){E[a][k]+=g(rs[j],a,k)*w[j];D[a][k]+=g(rs[j],a,k)*d[j];}
    const p=[0,1,2].map(k=>E[0][k]+E[1][k]*v[3]+E[2][k]*v[4]),tt=[0,1,2].map(k=>E[1][k]*v[5]+E[2][k]*v[6]),tu=[0,1,2].map(k=>D[0][k]+D[1][k]*v[3]+D[2][k]*v[4]+E[1][k]*v[7]+E[2][k]*v[8]);let n=[tt[1]*tu[2]-tt[2]*tu[1],tt[2]*tu[0]-tt[0]*tu[2],tt[0]*tu[1]-tt[1]*tu[0]];const o=n[0]*(p[0]-E[0][0])+n[1]*(p[1]-E[0][1])+n[2]*(p[2]-E[0][2]);const l=(Math.hypot(...n)||1)*(o<0?-1:1);P.push(...p);N.push(n[0]/l,n[1]/l,n[2]/l);}
  for(let i=0;i<N.length;i+=3){const d=N[i]*(0-P[i])+N[i+1]*(1.05-P[i+1])+N[i+2]*(0-P[i+2]);if(d<0){N[i]*=-1;N[i+1]*=-1;N[i+2]*=-1;}}
  const nq=nA+nB,T=Array.from(A.i);for(const i of ib)T.push(i+nA);
  let b0=nq;for(let i=0;i<bl.v.length/10;i++){const x=bl.v[i*10],y=bl.v[i*10+1],q=bl.v[i*10+2];for(let k=0;k<3;k++)P.push(K.o[k]+K.x[k]*x+K.y[k]*y+K.z[k]*q);}for(const i of bl.i)T.push(i+b0);
  for(const [m,sx] of [[K.fist.R,1],[K.fist.L,-1]]){b0=P.length/3;for(const p of G.p)for(let k=0;k<3;k++)P.push(m[k]*p[0]*sx+m[4+k]*p[1]+m[8+k]*p[2]+m[12+k]);for(const i of G.ix)T.push(i+b0);}
  // 地面
  b0=P.length/3;for(const [x,q] of [[-4,-6],[4,-6],[4,1],[-4,1]])P.push(x,0,q);T.push(b0,b0+1,b0+2,b0,b0+2,b0+3);
  const F=x=>Buffer.from(new Float32Array(x).buffer);fs.writeFileSync(out,Buffer.concat([Buffer.from(new Int32Array([P.length/3,T.length/3,nq,72]).buffer),F(P),Buffer.from(new Int32Array(T).buffer),F(P.slice(0,nq*3)),F(N),F([.45])]));console.log(out,nA,nB,T.length/3);}
dump({step:.3},'a0.in');dump({step:1,e:1,hit:1},'a1.in');
