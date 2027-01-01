(async()=>{
const URL0='https://ai-kaishain-lab.github.io/achira-extreme/';
const $=id=>document.getElementById(id),WD=window.WORLD,store=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){return null}},V=WD.V,cv=$('gl');
let hard=store('xaMode')!=='calm';let R=null;try{WD.setup(hard);R=window.RENDER(cv);if(R)R.build()}catch(e){console.error(e)}
if(!R){$('load').textContent='この端末のブラウザでは3D表示が使えないため、遊べません。';return}
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t,sm=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
let WS,W;const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const LQ0=.068,LB=.013,RIM=.092,ML=180,S0=9;
const BZ=[300,430,520],BA=[24,34,46];
// メーターの目盛り(%)。ピンク(PK)の中がちょうど成功する範囲。引いた量 bp(0〜1) に比例して印が左へ動く
const PK=[52,80],gOf=bp=>98-90*bp,oOf=g=>g<PK[0]?1.5-(PK[0]-g)*4:g<PK[1]?1.5+(g-PK[0])/(PK[1]-PK[0])*21:22.5+(g-PK[1])*8,gOfO=o=>o<1.5?PK[0]-(1.5-o)/4:o<22.5?PK[0]+(o-1.5)/21*(PK[1]-PK[0]):PK[1]+(o-22.5)/8;const pct=l=>clamp((l-LB)/(LQ0-LB),0,1);

const D=[
 {name:'ミサキ',place:'街の先の屋上',cruise:70,ab:[1.5,8,34],tint:[1,.62,.20],col:[1,.62,.20],walk:'坂道あり',
  l:{ask:'……あちら？',far:'遠っ。',win:'わざわざ、あの距離から？',low:'だいぶ減ってますけど。',ice:'……氷？',splash:'ちょっと！ 服が……！'}},
 {name:'レイコ',place:'雲の上の山頂',cruise:104,ab:[5,60,30],tint:[1,.10,.30],col:[1,.12,.30],walk:'泳ぎと登山あり',
  l:{ask:'……あちら、とは？',far:'……下界の、どこ？',win:'あら。海も山も越えて来たの？',low:'……潮の味がするわね。',ice:'……凍ってるわ。',splash:'この着物、いくらすると思って？'}},
 {name:'？？？',place:'隣の星',cruise:124,ab:[60,14,1.5],tint:[.12,.50,1.1],col:[.15,.50,1],walk:'休まず歩いて',
  l:{ask:'……どの星？',far:'',win:'……ふふ。何光年、離れてるの？',low:'……ずいぶん、旅をしたのね。',ice:'……彗星かと思った。',splash:'……最低。宇宙で、いちばん。'}}
];
const dists=()=>D.forEach((d,i)=>{d.dist=WS[i].E[i]-S0;d.km=i<2?(d.dist/1000).toFixed(1)+'km':'4.2光年';d.min=i<2?`徒歩${Math.round(d.dist/80)}分`:'徒歩9.5億年'});
// 隣の星までの距離の出し方：ワープするまで4.2光年のまま、ワープ中に一気に減る
const gauge=(k,s)=>{const E=WS[k].E[k];if(k<2)return[Math.max(0,Math.round(E-s)).toLocaleString(),'m'];const w=WS[2].tag('warp');if(s<w[1])return['4.2','光年'];if(s<w[2]){const q=4.2*Math.pow(1-(s-w[1])/(w[2]-w[1]),1.4);return[q>=.1?q.toFixed(1):q.toFixed(3),'光年']}return[Math.max(0,Math.round(E-s)).toLocaleString(),'m']};

// ===== 音 =====
let AC=null,OUT,SL,muted=false;try{muted=localStorage.getItem('achiraMute')==='1'}catch(e){}
const mu=()=>{$('snd').textContent=muted?'音 オフ':'音 オン';$('snd').setAttribute('aria-pressed',String(!muted));if(OUT)OUT.gain.setTargetAtTime(muted?0:.34,AC.currentTime,.04)};
$('snd').onclick=()=>{muted=!muted;try{localStorage.setItem('achiraMute',muted?'1':'0')}catch(e){}audio();mu()};mu();
function audio(){if(!AC){try{AC=new(window.AudioContext||window.webkitAudioContext)();const c=AC.createDynamicsCompressor();OUT=AC.createGain();OUT.gain.value=muted?0:.34;c.connect(OUT);OUT.connect(AC.destination);AC.bus=c;
  const n=AC.sampleRate*2,b=AC.createBuffer(1,n,AC.sampleRate),a=b.getChannelData(0);let l=0;for(let i=0;i<n;i++){const w=Math.random()*2-1;l=l*.86+w*.14;a[i]=l*2.2+w*.12}AC.nz=b;
  const mk=(type,q)=>{const s=AC.createBufferSource();s.buffer=b;s.loop=true;const f=AC.createBiquadFilter();f.type=type;f.Q.value=q;const g=AC.createGain();g.gain.value=0;s.connect(f);f.connect(g);g.connect(c);s.start();return{f:f.frequency,g:g.gain}};SL={slide:mk('bandpass',.8),ring:mk('bandpass',14),wind:mk('lowpass',.6)}}catch(e){AC=null}}if(AC&&AC.state!=='running')AC.resume()}
function tone(f,d,ty='sine',v=.15,dl=0,f2){if(!AC)return;const t=AC.currentTime+dl,o=AC.createOscillator(),g=AC.createGain();o.type=ty;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);g.gain.setValueAtTime(1e-4,t);g.gain.exponentialRampToValueAtTime(v,t+.005);g.gain.exponentialRampToValueAtTime(6e-4,t+d);o.connect(g);g.connect(AC.bus);o.start(t);o.stop(t+d+.03)}
function noise(d,f,v,dl=0,q=1,ty='bandpass'){if(!AC)return;const t=AC.currentTime+dl,s=AC.createBufferSource();s.buffer=AC.nz;const b=AC.createBiquadFilter();b.type=ty;b.frequency.value=f;b.Q.value=q;const g=AC.createGain();g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(6e-4,t+d);s.connect(b);b.connect(g);g.connect(AC.bus);s.start(t,Math.random());s.stop(t+d+.02)}
const ting=(f,v,dl=0)=>[[1,1,.5],[2.32,.55,.34],[4.25,.32,.2]].forEach(m=>tone(f*m[0],m[2],'sine',v*m[1],dl));
const sfx={tap:()=>tone(880,.06,'sine',.06),ice:()=>{ting(2350,.07);ting(2720,.05,.07)},hit:()=>{ting(1480,.2);noise(.12,900,.5)},drop:()=>{G.dn=(G.dn+1)%5;tone(988*[1,1.125,1.26,1.5,1.68][G.dn],.16,'sine',.09)},land:()=>{noise(.18,240,.9,0,.7);ting(1250,.10)},good:()=>[784,988,1318].forEach((f,i)=>tone(f,.4,'triangle',.08,i*.06)),stop:()=>{noise(.06,420,.35);ting(1250,.07)},splash:()=>{noise(.6,900,.8,0,.7);noise(.4,2600,.35,.05)},whoosh:()=>noise(.7,500,.5,0,.5),win:()=>[392,494,587,740,988].forEach((f,i)=>tone(f,.9,'triangle',.08,i*.085)),fail:()=>{tone(294,.5,'triangle',.1);tone(277,.8,'triangle',.1,.26)},dolly:()=>{tone(70,4.6,'sine',.25,0,190);noise(4.6,300,.25,0,.4)}};
// ジャズ：店内はゆっくり、滑り出すと倍速
const CH=[[50,[57,60,65,69]],[55,[59,62,65,69]],[48,[55,59,64,67]],[57,[55,60,61,64]]];const mf=n=>440*Math.pow(2,(n-69)/12);let bt=0,nextT=0;
function music(){if(!AC||AC.state!=='running'||document.hidden)return;const fast=G.sc==='run',quiet=G.sc==='goal'||G.sc==='pull';const bpm=fast?[208,222,236][G.k]:104,sp=60/bpm;if(nextT<AC.currentTime-.3)nextT=AC.currentTime+.05;while(nextT<AC.currentTime+.18){const dl=nextT-AC.currentTime,c=CH[(bt>>2)%4],b=bt%4;if(!quiet){const w=b===0?c[0]:b===3?CH[((bt>>2)+1)%4][0]+(bt&8?1:-1):c[0]+[0,4,7,9][b]-(c[0]>54?12:0);tone(mf(w-12),sp*.95,'triangle',.26,dl);tone(mf(w),sp*.5,'sine',.06,dl);
   noise(.10,7600,fast?.075:.05,dl,1,'highpass');if(b%2){noise(.06,8800,fast?.07:.045,dl+sp*.66,1,'highpass');noise(.05,2600,fast?.12:.04,dl,.8)}
   if((bt*5)%8<3){const o=(bt%3?.66:0)*sp;c[1].forEach(n=>tone(mf(n),fast?.16:.7,'triangle',fast?.035:.03,dl+o))}if(fast&&b===0)tone(62,.14,'sine',.3,dl,42);if(fast&&G.k===2&&G.s>1300&&b===0&&(bt>>2)%2===0){const n=c[1][(bt>>3)%4]+12,m=n+((bt>>3)%2?3:-2);tone(mf(n),sp*7,'sine',.05,dl,mf(m));tone(mf(n)*1.006,sp*7,'sine',.035,dl,mf(m))}}bt++;nextT+=sp}}

// ===== 状態 =====
const G={sc:'title',k:0,t:0,s:S0,x:0,vx:0,v:0,xt:0,lq:LQ0,T:[0,0],Tv:[0,0],pt:[],objs:[],cam:null,pull:0,shake:0,flash:0,dn:0,ts:1,brake:0,spin:0,h:0,drag:null,best:{}};
const bk=()=>hard?'xachiraH':'xachira2',loadBest=()=>{try{G.best=JSON.parse(store(bk())||'{}')||{}}catch(e){G.best={}}};loadBest();
const show=(id,on)=>$(id).classList.toggle('on',!!on);
let capT=0;function cap(t,d=3){$('cap').textContent=t;$('cap').classList.toggle('up',G.sc!=='goal');show('cap',1);capT=d}
let popT=0;function pop(t,c=''){const e=$('pop');e.textContent=t;e.className='on '+c;popT=.9;e.style.animation='none';e.offsetWidth;e.style.animation=''}

// 一杯ごとに並べる障害物としずく
const RX=/^loop\d?$|^twist\d?$|^moon$|^belt$|^helix$|^hill|^drop$|^land$|^ring/;
function layout(k){let sd=[17,41,93][k];const rnd=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};const o=[],E=W.E[k],cr=D[k].cruise;const no=[];for(const t of W.TAGS){if(/^gap/.test(t[0]))no.push([t[1]-60,t[2]+70]);if(RX.test(t[0]))no.push([t[1]-30,t[2]+(/drop|land/.test(t[0])?170:30)])}for(const e of W.E)if(e&&e<E)no.push([e-6,e+6]);if(k<2){const c=W.tag('climb')[1],d=W.tag('dive')[1];for(let s=d;s<E;s+=10){const y=W.P[s][1];if(s<c?Math.abs(y)<13:y>198&&y<264)no.push([s-12,s+30])}}else{const w=W.tag('warp');no.push([815,960],[w[1]-50,w[1]+110],[w[2]-60,w[2]+90],[140,330])}
 const free=s=>!no.some(n=>s>n[0]&&s<n[1]);const drops=(s,x,n,x2=x)=>{for(let i=0;i<n;i++)o.push({k:'drop',s:s+i*7,x:mix(x,x2,i/(n-1||1)),r:.75})};
 let s=k===0?230:k===1?200:335,last=0;while(s<E-(BZ[k]+15)){if(!free(s)){s+=12;continue}const p=rnd(),L=[-2.0,0,2.0];const T=n=>W.tag(n)||[0,1e9,1e9],set=k<2?['nuts','beer','bottle']:s>T('belt')[1]-300&&s<T('ramp')[1]+200?['rock','rock','beer']:s>T('alien')[1]?['cry','cry','bottle']:['beer','bottle','nuts'];const pick=set[rnd()*3|0],rr={nuts:1.05,beer:.62,bottle:.5,rock:.95,cry:.7};if(k===2&&s>T('warp')[1]&&s<T('warp')[2]){const f=rnd()*3|0;for(let i=0;i<3;i++)if(i!==f)o.push({k:'rival',s:s+120+i*6,x:L[i],r:.45,v:-46});drops(s-20,L[f],5,L[(f+1)%3]);s+=175;continue}let gap=cr*(k===0?1.18:k===1?1.02:.95);
  if(p<.42){let i=rnd()*3|0;if(i===last)i=(i+1)%3;o.push({k:pick,s,x:L[i]+(rnd()-.5)*.5,r:rr[pick]});last=i;const j=(i+1+(rnd()*2|0))%3;drops(s-14,L[j],5)}
  else if(p<.72){const f=rnd()*3|0;for(let i=0;i<3;i++)if(i!==f){const q=set[rnd()*3|0];o.push({k:q,s:s+(rnd()-.5)*3,x:L[i],r:rr[q]})}drops(s-8,L[f],4);last=f}
  else if(p<.88&&(k>0||s>900)){o.push({k:'rival',s:s+cr*1.1,x:L[rnd()*3|0],r:.45,v:-22-rnd()*12});}
  else{const a=rnd()<.5?-2:2;drops(s-20,a,7,-a);gap*=.9}
  s+=gap*(.9+rnd()*.35)}
 for(const t of W.TAGS)if(RX.test(t[0])&&t[1]<E)for(let i=0;i<10;i++)o.push({k:'drop',s:t[1]+30+i*(t[2]-t[1]-50)/10,x:Math.sin(i*.9)*1.6,r:.75});
 const gaps=W.TAGS.filter(t=>/^gap/.test(t[0])&&t[1]<E);for(const g of gaps){g.pad=[1.5,-1.6,1.3][gaps.indexOf(g)];for(const x of[-2.75,2.75])o.push({k:'cone',s:g[1]-9,x,r:0});for(let i=0;i<4;i++)o.push({k:'drop',s:g[1]+16+i*(g[2]-g[1]-26)/4,x:g.pad*(i+1)/4,r:.8})}
 G.gaps=gaps;return o}
const EVA=[['city',-60,'お席は、この先です。'],['office',-50,'オフィスを、失礼いたします。'],['loopin',-10,'少し、揺れます。'],['ramp',-50,'この先、工事中です。'],['goal0',20,'終電と、並走しております。'],['dive',10,'当店のカウンターは、海を渡ります。'],['under0',60,'訂正します。潜ります。'],['under',130,'たこのお客様です。お構いなく。'],['whale',-60,'くじらが、通ります。'],['rise',20,'浮上いたします。'],['ramp2',-70,'船が通ります。'],['climb',10,'ここから、登りです。'],['cloud',-60,'雲の上のお席になります。'],['dawn',20,'夜が、明けてしまいました。'],['ramp3',-60,'雪で、少々欠けております。']];
const EVA2=[['bar',62,'まず、少々落ちます。'],['pull',40,'落差は、百二十メートルでした。'],['twin0',-70,'きりもみで、失礼いたします。'],['office',-60,'オフィスを、失礼いたします。'],['twin',-60,'海中でも、回ります。'],['hill0',-30,'ここからは、少々浮きます。'],['dawn',-10,'夜が、明けてしまいました。'],['dawn',110,'朝から、回ります。']];
const EVB2=[['climbB',150,'らせん階段なら、ございます。'],['belt',-100,'小惑星を、きりもみでかわします。'],['ring1',-40,'土星の輪を、くぐります。'],['land',-90,'着陸は、垂直でございます。'],['helix',-250,'ご当地名物を、ひと回りいたします。']];
const EVB=[['bar',70,'お席は、上でございます。'],['climbB',60,'エレベーターは、ございません。'],['orbit',-150,'まもなく、大気圏外です。'],['orbit',420,'宇宙空間は、禁煙です。'],['moonin',-20,'月を、ひと回りいたします。'],['belt',-60,'小惑星に、ご注意ください。'],['ramp',-60,'隕石で、少々欠けております。'],['saturn',30,'あの輪は、コースターではございません。'],['gate',40,'ワープいたします。グラスは、お手元に。'],['warp',560,'よそのお客様も、ご利用中です。'],['alien',60,'隣の星に、着きました。'],['land',30,'現地のお客様です。お構いなく。'],['ramp2',-60,'現地も、工事中です。']];

let EVL=null;const evs=()=>EVL||(EVL=(()=>{const b=G.k<2?EVA:EVB;if(!hard)return b;const x=G.k<2?EVA2:EVB2,n=new Set(x.map(e=>e[0]));const drop=G.k<2?['city','whale','dawn','office']:['belt','saturn','land'];return b.filter(e=>!drop.includes(e[0])).concat(x)})());
function reset(k){EVL=null;W=WS[k];$('g').dataset.k=k;Object.assign(G,{k,s:S0,x:0,vx:0,v:0,xt:0,lq:LQ0,T:[0,0],Tv:[0,0],pt:[],pull:0,shake:0,flash:0,ts:1,brake:0,bp:0,bs:0,spin:0,wet:false,ps2:null,bow:0,drag:null,out:null,ev:{},gt:0,stopS:0,ps:S0,rot:0,cam:null,hits:0,spill:0,dim:1,sbot:0});G.objs=layout(k).map(o=>({...o,x0:o.x,fly:0}));show('bub',0);show('cap',0);show('zone',0);show('cut',0)}
function title(){reset(G.k);G.sc='title';show('ttl',1);show('md',1);show('hud',0);show('aim',0);show('res',0);for(let i=0;i<3;i++){const b=G.best[i];$('b'+i).textContent=b==null?'':'最高 '+b+'ml'}}
function aim(k){reset(k);G.sc='aim';show('ttl',0);show('md',0);show('res',0);show('hud',1);show('aim',1);cap(`${D[k].name}様のお席まで、${D[k].km}です。`,4);$('snd').blur()}

// ===== 操作 =====
cv.addEventListener('contextmenu',e=>e.preventDefault());
const mouse=e=>e.pointerType==='mouse';const absX=e=>{const r=cv.getBoundingClientRect(),w=Math.min(r.width*.5,r.height*.42);return clamp((e.clientX-r.left-r.width/2)/w*2.65,-2.65,2.65)};
const hint=m=>{const t=m?'クリックしたまま下へ引く。離してもそのまま':'下に引いて、印をピンクへ。離してもそのまま';if($('zh').textContent!==t){$('zh').textContent=t;$('ah').textContent=m?'滑り出したら、マウスを左右に動かすだけ':'滑り出したら、左右に動かしてよける'}};
if(!matchMedia('(pointer: coarse)').matches)hint(true);
cv.addEventListener('pointerdown',e=>{if(e.button>0||e.isPrimary===false)return;hint(mouse(e));audio();try{cv.setPointerCapture(e.pointerId)}catch(_){}if(G.sc==='pull'||G.sc==='goal'){if(G.gt>1.2)G.ff=1;return}G.drag={x:e.clientX,y:e.clientY,xt:G.xt,cx:e.clientX,cy:e.clientY,id:e.pointerId}});
cv.addEventListener('pointermove',e=>{const inB=G.sc==='run'&&G.s>W.E[G.k]-BZ[G.k];if(G.sc==='run'&&mouse(e)&&!(inB&&G.drag)){G.xt=absX(e);if(G.drag){G.drag.cx=e.clientX;G.drag.cy=e.clientY}return}const d=G.drag;if(!d||d.id!==e.pointerId)return;d.cx=e.clientX;d.cy=e.clientY;const r=cv.getBoundingClientRect(),w=Math.min(r.width,r.height*.62);if(G.sc==='aim'){G.pull=clamp((d.cy-d.y)/(r.height*.24),0,1)}if(G.sc==='run'){if(inB){const R=clamp(r.height*.27,150,230);if(d.b0==null){d.b0=G.bp;d.y=d.cy}const q=d.b0+(d.cy-d.y)/R;G.bp=clamp(q,0,1);if(q!==G.bp){d.b0=G.bp;d.y=d.cy}return}
 G.xt=clamp(d.xt+(d.cx-d.x)/w*13.5,-2.65,2.65);if(Math.abs(G.xt)>=2.65){d.x=d.cx;d.xt=G.xt}}});
const up=e=>{const d=G.drag;if(!d||(e&&e.pointerId!==d.id))return;G.drag=null;if(G.sc==='aim'){if(G.pull>.12)launch();else G.pull=0}};
cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',()=>{G.drag=null;if(G.sc==='aim')G.pull=0});
const K={};addEventListener('keydown',e=>{if(/^Arrow|^ $/.test(e.key)&&G.sc!=='title'&&G.sc!=='res'){e.preventDefault();K[e.key]=1;audio()}});addEventListener('keyup',e=>{K[e.key]=0;if(G.sc==='aim'&&(e.key==='ArrowDown'||e.key===' ')&&G.pull>.12)launch()});
document.addEventListener('visibilitychange',()=>{if(!AC)return;if(document.hidden)AC.suspend();else AC.resume()});
for(let i=0;i<3;i++)$('d'+i).onclick=()=>{audio();sfx.tap();aim(i)};
$('again').onclick=()=>{audio();sfx.tap();aim(G.k)};$('next').onclick=()=>{audio();sfx.tap();aim((G.k+1)%3)};$('home').onclick=()=>{sfx.tap();title()};
$('share').onclick=async()=>{const o=G.out;const t=`【エクストリームあちらのお客様からです】${D[G.k].name}さんまで${D[G.k].km}。結果は「${$('rk').textContent}」${o.ml!=null?`（${ML}ml中${o.ml}ml）`:''}`;try{if(navigator.share){await navigator.share({text:t,url:URL0});return}}catch(e){if(e&&e.name==='AbortError')return}try{await navigator.clipboard.writeText(t+'\n'+URL0);$('share').textContent='コピーしました'}catch(e){$('share').textContent='コピーできませんでした'}setTimeout(()=>$('share').textContent='結果をシェア',1800)};

function launch(){G.sc='run';G.bp=0;G.bs=0;G.v=26+G.pull*(G.k?80:56);G.Tv[1]-=G.pull*5;G.shake=.3;show('aim',0);sfx.ice();sfx.whoosh();G.drag=null;G.hint=k0?0:1}
let k0=0;

// ===== しずく =====
function spray(p,v,n,col,sz=.09,sp=2){for(let i=0;i<n&&G.pt.length<560;i++){const r=()=>(Math.random()-.5)*2;G.pt.push({p:[p[0]+r()*.15,p[1]+r()*.15,p[2]+r()*.15],v:[v[0]+r()*sp,v[1]+r()*sp,v[2]+r()*sp],l:0,m:.5+Math.random()*.6,z:sz*(.22+Math.random()*.6),c:col,g:14})}}

function spillStep(dt,k=1){const m=Math.hypot(G.T[0],G.T[1]);const over=G.lq+.040*m-RIM;if(over>0){const d=Math.min(G.lq-LB,over*[1.25,1.55,1.9][G.k]*k*dt);G.lq-=d;G.spill+=d;const a=W.at(G.s),dir=[G.T[0]/m,G.T[1]/m];const p=V.add(V.add(V.add(W.loc(G.s,G.x,.95),a.r,dir[0]*.42),a.f,dir[1]*.42),a.u,0);const n=Math.min(9,d*5200+Math.random());const vv=V.add(V.add(V.add([0,0,0],a.f,G.v*.86),a.r,dir[0]*3+G.vx*.5),a.u,2.4);if(n>=1)spray(p,vv,n|0,D[G.k].col,.085,1.5)}}
function slosh(dt,ax,az){const w=10.5,z=.17,cl=1.7;const tx=-ax/27,tz=-az/27;G.Tv[0]+=(-w*w*(G.T[0]-tx)-2*z*w*G.Tv[0])*dt;G.Tv[1]+=(-w*w*(G.T[1]-tz)-2*z*w*G.Tv[1])*dt;G.T[0]=clamp(G.T[0]+G.Tv[0]*dt,-cl,cl);G.T[1]=clamp(G.T[1]+G.Tv[1]*dt,-cl,cl)}

function run(dt){const E=W.E[G.k],d=D[G.k],a=W.at(G.s);const kx=(K.ArrowRight?1:0)-(K.ArrowLeft?1:0);if(kx)G.xt=clamp(G.xt+kx*17*dt,-2.65,2.65);
 const bz=G.s>E-BZ[G.k],am=BA[G.k];if(bz){G.bp=clamp(G.bp+((K.ArrowDown||K[' ']?1:0)-(K.ArrowUp?1:0))*.42*dt,0,1);G.bs+=(G.bp-G.bs)*(1-Math.exp(-dt*9))}
 let az=0;if(bz){const zt=E-24+oOf(gOf(G.bs)),left=zt-G.s,dec=left<=.05?am:Math.min(am,G.v*G.v/(2*left));G.brake=dec/am;az=-dec*20/am;G.v=Math.max(0,G.v-dec*dt);G.stopS=G.s+(dec>1e-4?G.v*G.v/(2*dec):0);if(left<.35&&G.v<4)G.v=0}else{const gy=G.k<2||G.s>W.tag('warp')[2]?a.f[1]:0,rl=hard&&W.TAGS.some(t=>/^twist|^belt/.test(t[0])&&G.s>t[1]-20&&G.s<t[2]-40),tg=d.cruise*(1-gy*(hard?gy<0?.50:.30:.22))*(rl?1.22:1);if(rl!==!!G.rl){G.rl=rl;if(rl){sfx.whoosh();tone(110,1.6,'sawtooth',.05,0,420)}}az=hard?clamp((tg-G.v)*.9,-26,34):clamp((tg-G.v)*.55,-14,16);G.v+=az*dt;if(hard)az*=.45;G.stopS=0}
 const g=G.gaps.find(q=>G.s>=q[1]&&G.s<q[2]);G.ts=mix(G.ts,g&&!calm?.62:1,1-Math.exp(-dt*9));
 // 指にほぼ直結で動く。酒の揺れは「横に動いた速さ」で決める（急な動きを続けるほどこぼれる）
 const nx=G.x+(G.xt-G.x)*(1-Math.exp(-dt*26)),vx=clamp((nx-G.x)/dt,-46,46);G.x=clamp(G.x+vx*dt,-2.75,2.75);G.vx=vx;const ax=clamp(vx*1.15,-24,24);
 const cv2=W.curv(G.s)[0]*G.v*G.v;G.ps=G.s;G.s+=G.v*dt;
 if(g){slosh(dt,ax*.3,0);const q=(G.s-g[1])/(g[2]-g[1]);G.spin=q*q*(3-2*q)*Math.PI*4;if(!G.ev['j'+g[1]]){G.ev['j'+g[1]]=1;sfx.whoosh()}}else{slosh(dt,ax+clamp(cv2,-50,50)*.10,az);G.spin=0}
 for(const q of G.gaps)if(G.ps<q[2]&&G.s>=q[2]){const e=Math.abs(G.x-q.pad);sfx.land();const b=W.at(G.s);if(e<1.25){pop('着地 成功','ok');sfx.good();G.Tv[1]+=2;G.shake=.35;G.lq=Math.min(LQ0,G.lq+.003)}else{pop('着地でこぼした','ng');const f=clamp(e/2.6,.4,1);G.Tv[0]+=(Math.random()<.5?-1:1)*9*f;G.Tv[1]+=8*f;G.shake=.9;const l=Math.min(G.lq-LB,.009*f);G.lq-=l;spray(W.loc(G.s,G.x,1),V.add(b.f.map(k=>k*G.v*.9),b.u,6),26,d.col,.11,4)}}
 // 当たり
 for(const o of G.objs){if(o.fly||o.hit)continue;if(o.v&&Math.abs(o.s-G.s)<460)o.s+=o.v*dt;if(o.k==='cone')continue;if(G.ps-o.r<o.s&&G.s+o.r>o.s&&Math.abs(o.x-G.x)<o.r+(o.k==='drop'?.7:.26)){if(o.k==='drop'){o.hit=1;G.lq=Math.min(LQ0,G.lq+.00065);sfx.drop();continue}
   o.fly=1e-3;const sg=Math.sign(o.x-G.x)||1;o.fv=[sg*(6+Math.random()*6),9+Math.random()*4,G.v*.55];o.fs=o.s;G.hits++;G.v*=.80;G.shake=1;G.Tv[0]-=sg*9;G.Tv[1]+=7;const l=Math.min(G.lq-LB,.0062);G.lq-=l;G.xt=G.x;if(G.drag){G.drag.xt=G.xt;G.drag.x=G.drag.cx}sfx.hit();pop({nuts:'ナッツに衝突',beer:'ビールに衝突',bottle:'瓶に衝突',rival:'よそのお客様からです',rock:'小惑星に衝突',cry:'現地の結晶に衝突'}[o.k],'ng');const b=W.at(G.s),vv=V.add(b.f.map(k=>k*G.v),b.u,5);spray(W.loc(G.s,G.x,.9),vv,20,d.col,.10,4);if(o.k==='nuts')spray(W.loc(o.s,o.x,.6),vv,30,[.62,.34,.12],.16,7)}}
 for(const[t,off,tx]of evs()){const q=W.tag(t),id=t+off;if(!G.ev[id]&&q&&G.s>q[1]+off&&q[1]<E-300){G.ev[id]=1;cap(tx,2.6)}}
 {const wp=G.k===2&&W.tag('warp');if(wp)for(const i of[1,2])if(G.ps<wp[i]&&G.s>=wp[i]){G.flash=.7;G.shake=.5;sfx.whoosh();tone(i===1?90:1400,1.1,'sawtooth',.12,0,i===1?1500:80)}const yy=a.p[1];if(G.k===1&&G.s<W.tag('ramp2')[1]&&G.s>W.tag('dive')[1]){const u=yy<-1;if(u!==!!G.wet){G.wet=u;G.flash=.8;G.shake=.8;sfx.splash()}}}
 if(G.s>E-BZ[G.k]-60&&!G.ev.g){G.ev.g=1;cap('まもなく、お席です。',2.6)}
 if(bz&&!G.ev.z){G.ev.z=1;tone(660,.12,'sine',.12);tone(880,.2,'sine',.12,.13);show('zone',1);if(G.drag)G.drag.y=G.drag.cy}
 spillStep(dt);
 if(G.s>=E-1.3){G.s=E-1.3;if(G.v>8){finish('splash')}else finish('ok')}else if(bz&&G.v<.5){finish(G.s>E-24?'ok':'short')}}
function finish(o){const ml=Math.round(pct(G.lq)*ML);G.out={o,ml};G.sc='goal';G.gt=0;G.sv=G.v;G.v=0;G.brake=0;G.stopS=0;G.ff=0;show('zone',0);show('cap',0);show('hud',0);G.ts=1;if(o==='splash'){sfx.splash();G.flash=1;G.shake=1.4;G.lq=LB;const b=W.at(G.s);spray(W.loc(G.s,G.x,1),V.add(b.f.map(k=>k*24),b.u,9),120,D[G.k].col,.17,9)}else{sfx.stop();G.Tv[1]+=3}}
const say=(t,far)=>{$('bub').textContent=t;$('bub').classList.toggle('far',!!far);show('bub',1)};
const cut=(src,on)=>{if(src)$('cutim').src=src;show('cut',on)};

// ===== 結末の流れ =====
function goal(dt){const t0=G.gt;G.gt+=dt*(G.ff?3:1);const t=G.gt,at=x=>t0<x&&t>=x,d=D[G.k],o=G.out;slosh(dt,0,0);if(o.o!=='splash')spillStep(dt,.4);G.x+=G.vx*dt;G.vx*=Math.exp(-dt*9);
 if(o.o==='short'){if(at(.9))cap('……お隣のお客様が、お飲みになりました。',3);if(at(2.6)){result()}return}
 const b=o.o==='splash'?1.5:0;if(o.o==='splash'){if(at(.35)){cut(`img/x${G.k}.webp`,1);say(d.l.splash)}if(at(1.75)){cut(null,0);show('bub',0)}}
 if(at(b+.8))cap('あちらのお客様からです。',9);if(at(b+2.5))say(d.l.ask);if(at(b+3.9)){show('bub',0);show('cap',0);G.sc='pull';G.gt=0;G.ff=0;sfx.dolly();show('far',1)}}
const PT=()=>[4.4,5.4,7.2][G.k];
function pullb(dt){const t0=G.gt;G.gt+=dt*(G.ff?2.2:1);const t=G.gt,T=PT(),at=x=>t0<x&&t>=x,o=G.out,d=D[G.k];const q=clamp(t/T,0,1),E=W.E[G.k];const e=G.k===2?(q<.5?4*q**3:1-Math.pow(-2*q+2,3)/2):q<.5?16*q**5:1-Math.pow(-2*q+2,5)/2;const pv=G.ps2;G.ps2=mix(E-5,-12.5,e);
 if(G.k===2){const m=W.tag('moon'),L=m[2]-m[1];const z=mix(E-5-L,-12.5,e);G.ps2=z>m[1]?z+L:z;for(const i of[2,1]){const w=W.tag('warp')[i];if(pv!=null&&pv>w&&G.ps2<=w){G.flash=.6;sfx.whoosh()}}const w=W.tag('warp'),x=G.ps2;$('farn').textContent=x>w[2]?Math.round(E-5-x).toLocaleString()+' m':(4.2*clamp((w[2]-x)/(w[2]-w[1]),0,1)).toFixed(1)+' 光年'}
 else $('farn').textContent=Math.round(Math.max(0,E-5-Math.max(S0,G.ps2))/(E-5-S0)*d.dist).toLocaleString()+' m';
 const deep=o.o==='splash'?1.45:o.ml<30?.75:.36;G.bow=t<T+.35?0:t<T+.35+1.7?deep*Math.sin(clamp((t-T-.35)/.55,0,1)*Math.PI/2)*(o.o==='splash'?1:1-sm(1.0,1.6,t-T-.35)):(o.o==='splash'?deep:0);
 if(G.k===2){if(at(T+1.9)){cap(o.o==='splash'?'お詫びのご到着は、4.2年後です。':'会釈のご到着は、4.2年後です。',3);sfx.tap()}if(at(T+4.7))result();return}
 if(at(T+1.7)){say(o.o==='splash'?'……謝ってる？':o.ml<14?'……氷だけ来ました。':d.l.far,1);sfx.tap()}if(at(T+3.7))result()}
function result(){const o=G.out,d=D[G.k];G.sc='res';show('bub',0);show('cap',0);show('far',0);show('hud',0);cut(null,0);const ml=o.ml;let im,rk,ln;
 if(o.o==='short'){im='img/ojisan.webp';rk='隣のおじさんに届いた';ln='……ありがとう。久しぶりだよ、こんなの。'}else if(o.o==='splash'){im=`img/x${G.k}.webp`;rk='酒をかけられた';ln=d.l.splash}else if(ml<14){im=`img/i${G.k}.webp`;rk='氷だけ届いた';ln=d.l.ice}else if(ml<90){im=`img/w${G.k}.webp`;rk='遠距離デート、保留';ln=d.l.low}else{im=`img/w${G.k}.webp`;rk='遠距離デート成立';ln=d.l.win}
 const ok=o.o==='ok'&&ml>=14;$('resim').src=im;$('rk').textContent=rk;$('ln').textContent=(o.o==='short'?'隣のおじさん':d.name)+'「'+ln+'」';$('st1').textContent=o.o==='ok'?`${ml}ml`:'0ml';$('sm1').textContent=o.o==='ok'?`${ML}ml中`:o.o==='splash'?'服には届いた':'お隣が完飲';$('st2').textContent=d.km;$('st3').textContent=d.min;$('sm3').textContent=d.walk;$('sm2').textContent=d.place;$('next').textContent=G.k<2?'もっと遠い「あちら」へ':'ミサキさんからもう一度';if(ok&&(G.best[G.k]==null||ml>G.best[G.k])){G.best[G.k]=ml;try{localStorage.setItem(bk(),JSON.stringify(G.best))}catch(e){}$('nb').hidden=false}else $('nb').hidden=true;$('res').classList.toggle('ng',!ok);show('res',1);(ok?sfx.win:sfx.fail)()}

// ===== 1コマ進める =====
function update(dt0){const dt=dt0*(G.sc==='run'?G.ts:1);G.t+=dt;if(capT>0&&(capT-=dt0)<=0)show('cap',0);if(popT>0&&(popT-=dt0)<=0)$('pop').className='';
 if(G.sc==='aim'){if(K.ArrowDown||K[' '])G.pull=Math.min(1,G.pull+dt*1.1);slosh(dt,0,G.pull*2)}
 else if(G.sc==='title')slosh(dt,0,0);else if(G.sc==='run'){const n=Math.ceil(dt/.009);for(let i=0;i<n&&G.sc==='run';i++)run(dt/n)}else if(G.sc==='goal')goal(dt);else if(G.sc==='pull')pullb(dt);
 for(const o of G.objs)if(o.fly){o.fly+=dt}
 for(const p of G.pt){p.l+=dt;p.v[1]-=p.g*dt;const k=Math.exp(-dt*.5);for(let i=0;i<3;i++){p.v[i]*=i===1?1:k;p.p[i]+=p.v[i]*dt}}G.pt=G.pt.filter(p=>p.l<p.m);
 G.shake*=Math.exp(-dt0*5);G.flash*=Math.exp(-dt0*4);
 if(AC&&SL){const t=AC.currentTime,on=G.sc==='run',air=on&&W.at(G.s).gap,k=on?Math.min(1,G.v/110):0;SL.slide.f.setTargetAtTime(300+k*1300,t,.05);SL.slide.g.setTargetAtTime(air?0:k*.20,t,.04);SL.ring.f.setTargetAtTime(1500+k*1100,t,.05);SL.ring.g.setTargetAtTime(air?0:k*.12+(on?G.brake*.16:0),t,.04);SL.wind.f.setTargetAtTime(260+k*900,t,.1);SL.wind.g.setTargetAtTime(k*k*.42,t,.1)}
 music();
 if(G.sc==='run'||G.sc==='aim'){const g=gauge(G.k,G.s);$('dst').textContent=g[0];$('unit').textContent=g[1];const w=G.k===2&&W.tag('warp');$('spd').textContent=w&&G.s>w[1]&&G.s<w[2]?'光速の 約1,600万倍':'時速 '+Math.round(G.sc==='aim'?0:G.v*3.6)+' km'}
 const p=pct(G.lq);$('lv').style.transform=`scaleY(${p})`;$('ml').textContent=Math.round(p*ML);
 if(G.ev&&G.ev.z&&G.sc==='run'){const E=W.E[G.k],c=E-11,e=G.stopS-c;const o=G.stopS-(E-24);const gm=gOfO(o);$('zm').style.left=clamp(gm,1,99)+'%';const st=gm>PK[1]?'行きすぎる':gm<PK[0]?'手前で止まる':'ぴったり';if($('zs').textContent!==st){if(st==='ぴったり')sfx.good();$('zs').textContent=st;$('zone').dataset.s=st==='ぴったり'?'ok':st==='行きすぎる'?'hi':'lo'}}}

// ===== 見せる =====
const PTS=new Float32Array(700*8);const FL=Array.from({length:110},()=>[Math.random(),Math.random(),Math.random(),Math.random()]);
function render(dt){const E=W.E[G.k],d=D[G.k],a=W.at(G.s),land=cv.clientWidth>cv.clientHeight;let cam,cs=G.s,back=false,blur=0,warm=clamp(1-(G.s-46)/22,0,1);
 const run=G.sc==='run';const v=run?G.v:0;
 const wp=G.k===2?W.tag('warp'):null;const inW=x=>wp&&x>wp[1]&&x<wp[2];G.wz=mix(G.wz||0,run&&inW(G.s)?1:0,1-Math.exp(-dt*5));
 {const c=run&&hard?clamp(W.curv(G.s+10)[0]*620,-6,6):0;G.lk=mix(G.lk||0,c,1-Math.exp(-dt*4))}
 const chase=()=>{const ti=G.sc==='title'?1:0,bk=(ti?3.8:4.9)+v*.004+(G.sc==='aim'?G.pull*.7:0),b=W.at(G.s-bk),cu=Math.abs(W.curv(G.s+6)[1]),t=W.at(G.s+Math.max(1.5,(12+v*.05)*(1-Math.min(.88,cu*26)))),kx=land?.35:.52;return{p:V.add(V.add(b.p,b.r,G.x*kx),b.u,ti?1.8:2.75),t:V.add(V.add(t.p,t.r,G.x*kx*.8+(G.lk||0)),t.u,ti?1.05:.15),u:V.norm(V.mix(b.u,t.u,.4)),fov:(land?54:67)+v*(hard?.06:.02)+G.wz*(hard?9:5)}};
 if(G.sc==='goal'||G.sc==='res'&&G.out.o==='short'){const c=chase(),q=sm(0,1.1,G.gt);const p2=W.loc(G.s-5.2,G.x*.6+.5,2.9),t2=W.loc(E,G.x*.12,2.6);const sh=G.out.o==='short';cam={p:V.mix(c.p,sh?W.loc(G.s-3.6,G.x-1,2.2):p2,q),t:V.mix(c.t,sh?W.loc(G.s+3,G.x+.8,.8):t2,q),u:a.u,fov:mix(c.fov,land?46:64,q)}}
 else if(G.sc==='pull'||G.sc==='res'){back=true;const s=G.ps2==null?-12.5:G.ps2;cs=s;const S=E-5;const near=W.loc(s,mix(.6,2.7,sm(200,0,s)),mix(2.3,6.9,sm(240,60,s)));const w=Math.min(sm(0,160,S-s),sm(70,330,s));const g=W.loc(E,0,3.0);const tk=sm(60,-12,s);
 if(G.k===2){let P0=[0,0,0],F0=[0,0,0],U1=[0,0,0];for(let j=-4;j<=4;j++){const a2=W.at(clamp(s+j*14,-12.5,E));P0=V.add(P0,a2.p,1/9);F0=V.add(F0,a2.f,1/9);U1=V.add(U1,inW(s)?a2.u:W.lvl(s+j*14),1/9)}const uu=V.norm(U1);const p=V.mix(near,V.add(P0,uu,7),w);const f1=V.norm(V.mix(F0,V.norm(V.sub(g,p)),sm(400,60,S-s)));cam={p,t:V.add(p,V.norm(V.mix(f1,[0,.03,1],tk)),50),u:uu,fov:(land?46:58)+(inW(s)?6:0)}}
 else{const i=clamp(s/10,0,W.BACK.length-1.01),j=i|0,bp=V.mix(W.BACK[j],W.BACK[j+1],i-j);bp[1]=Math.max(bp[1],14);const p=V.mix(near,bp,w);const dir=V.norm(V.sub(g,p));const f0=V.norm(V.mix(dir,[0,-.02,1],tk*.55));cam={p,t:V.add(p,f0,50),u:[0,1,0],fov:land?46:58}}
 const T=PT(),q=clamp(G.gt/T,0,1);blur=G.sc==='pull'?-.07*Math.pow(Math.sin(Math.PI*q),3):0;warm=clamp(1-(s-46)/22,0,1)}
 else{cam=chase();blur=Math.pow(clamp((v-30)/90,0,1),1.3)*(hard?.08:.055)}
 if(calm)blur*=.3;
 const j=G.shake*(calm?.1:hard?.5:.35);cam.p=V.add(cam.p,[Math.sin(G.t*71)*.11*j,Math.sin(G.t*83)*.13*j,Math.sin(G.t*59)*.08*j]);
 // 夜明け：山頂の席だけ、雲を抜けると朝になる
 const y=a.p[1];let dawn=0,sunUp=0;if(G.k===1){const c=W.tag('cloud');dawn=sm(c[2]-60,c[2]+330,G.s);sunUp=sm(c[2]+200,E,G.s)}
 let white=0,wc=[.50,.50,.58],env=[0,0,0,0],fog=mix(.00042,.00016,dawn),rng=[0,1e9];const cy=cam.p[1];
 if(G.k===1){if(!back)white=sm(205,226,cy)*(1-sm(246,268,cy))*.84;if(cy<0&&cam.p[2]>W.COAST){env=[0,0,0,1];fog=.0075}}
 if(G.k===2){if(cs>wp[2]){env=[0,1,0,0];fog=.00030;rng=[wp[2]-1,1e9]}else if(cs>wp[1]){env=[0,0,1,0];fog=.0009;rng=[wp[1]-1,wp[2]+1]}else{const e=sm(620,1050,cy);env=[e,0,0,0];fog=mix(.00042,.0000001,e);rng=[0,wp[1]+1];white=sm(735,770,cy)*(1-sm(815,850,cy))*(back?.5:.8);wc=[.20,.22,.32]}
  for(const i of[1,2])blur=Math.max(blur,run?.12*Math.exp(-Math.abs(G.s-wp[i])/40):-1);if(inW(cs))blur=Math.max(Math.abs(blur),.07)*(back?-1:1)}
 const wf0=W.at(clamp(cs+30,0,E));
 // 視界が回っている間と速い間は、画面の端を暗くして流れる景色を減らす
 const fd=V.norm(V.sub(cam.t,cam.p));if(G.fd&&dt>0){const an=Math.acos(clamp(V.dot(fd,G.fd),-1,1))/dt+(G.cu?Math.min(8,Math.acos(clamp(V.dot(cam.u,G.cu),-1,1))/dt)*.10:0);G.vg=mix(G.vg||0,clamp((run?.22*clamp(v/110,0,1):0)+an*.62,0,.8),1-Math.exp(-dt*5))}G.fd=fd;G.cu=cam.u;
 const lk=Math.round((G.s+3-18)/36),lp=W.loc(lk*36+18,((lk%2)?1:-1)*3.38,2.45);
 const GR=a,air=!!GR.gap;const sp=G.spin,cr=Math.cos(sp),sr=Math.sin(sp);let u=a.u;const base=W.loc(G.s,G.x,air?.25+.5*Math.sin(clamp((G.spin/(Math.PI*4)),0,1)*Math.PI):0);const lean=clamp(-G.vx*.028,-.22,.22);u=V.norm(V.add(u,a.r,-lean*.6));let rr=V.norm(V.sub(a.r,V.mix([0,0,0],u,V.dot(a.r,u)))),ff=V.norm(V.cross(u,rr));if(V.dot(ff,a.f)<0)ff=ff.map(k=>-k);const r2=V.add(rr.map(k=>k*cr),ff,sr),f2=V.add(ff.map(k=>k*cr),rr,-sr);const tl=[G.T[0]*cr+G.T[1]*sr,-G.T[0]*sr+G.T[1]*cr];
 const objs=[];if(!back){for(const o of G.objs){if(o.hit||o.s<G.s-14||o.s>G.s+520)continue;if(o.fly>1.2)continue;const b=W.at(o.s);let p,X=b.r,Y=b.u,Z=b.f;if(o.fly){const t=o.fly;p=V.add(V.add(W.loc(o.s,o.x+o.fv[0]*t,.1+o.fv[1]*t-9*t*t),b.f,o.fv[2]*t),b.u,0);const c=Math.cos(t*9),s=Math.sin(t*9);Y=V.add(b.u.map(k=>k*c),b.r,s);X=V.add(b.r.map(k=>k*c),b.u,-s)}else p=W.loc(o.s,o.x,o.k==='drop'?.75+.12*Math.sin(G.t*5+o.s):b.gap?0:0);const sc=o.k==='drop'?1.15:1;objs.push({k:o.k,m:R.mat(p,X,Y,Z,sc),c:o.k==='drop'?d.col:null})}
 }
 const g2=W.tag('gap2');if(G.k===1&&E>g2[1]&&(back||Math.abs(G.s-g2[1])<1200)){const m=(g2[1]+g2[2])/2,c=W.at(m).p;const tt=back?0:clamp((G.s-m)/84,-9,9);objs.push({k:'ship',m:R.mat([c[0]+34+tt*17,-1.5,c[2]],[1,0,0],[0,1,0],[0,0,1],1)})}
 if(G.k<2&&!back){const t=W.tag('goal0');if(G.s>t[1]-420&&G.s<t[2]+60){const h=t[1]+40+(G.s-t[1])*.72;for(let i=0;i<8;i++){const z=h+90-i*20;if(z>t[1]+4&&z<t[2]-8){const b=W.at(z);objs.push({k:'train',m:R.mat(W.loc(z,11.5,-8.4),b.r,b.u,b.f,1)})}}}}
 let n=0;const put=(p,z,c,al)=>{if(n<690){PTS.set([p[0],p[1],p[2],z,c[0],c[1],c[2],al],n*8);n++}};for(const p of G.pt)if(V.len(V.sub(p.p,cam.p))>1.7)put(p.p,p.z,p.c,.95*(1-sm(p.m*.7,p.m,p.l)));
 // 山の雪
 if(G.k===1&&!back&&env[3]<.5){const sn=sm(120,240,y);if(sn>0)for(const f of FL){const z=((f[2]*90-G.s*1.0)%90+90)%90;const b=W.at(G.s-3+z);const q=V.add(V.add(b.p,b.r,(f[0]-.5)*26),b.u,((f[1]*18-G.t*2.2)%18+18)%18-4);{const dd=V.len(V.sub(q,cam.p));if(dd>5)put(q,.05+.07*f[3],[.85,.90,1],.75*sn)}}}
 if(env[3]>.5&&!back)for(const f of FL){const z=((f[2]*60-G.s)%60+60)%60,b=W.at(G.s+z);const q=V.add(V.add(b.p,b.r,(f[0]-.5)*24),b.u,(f[1]-.4)*14);if(V.len(V.sub(q,cam.p))>4)put(q,.05+.10*f[3],[.55,.85,.9],.55)}
 const pd=G.gaps&&G.gaps.find(g=>G.s<g[2]+8&&G.s>g[1]-160);
 const vcp=[.5,land?.56:.60];
 const zone=(G.sc==='run'||G.sc==='goal')&&G.s>E-BZ[G.k]-90?[E-22,E-1.0,G.stopS&&G.sc==='run'?Math.min(G.stopS,E-.3):0,G.sc==='goal'?Math.max(.12,1-G.gt*1.5):1]:[0,0,0,0];
 const hideG=G.sc==='pull'||G.sc==='res'&&G.out.o!=='short'||G.out&&G.out.o==='splash';
 let man=null;if(back&&cs<140){const o=W.loc(2.5,5.6,-2.35),b=G.bow||0,c=Math.cos(b),s=Math.sin(b);man={lo:R.mat(o,[1,0,0],[0,1,0],[0,0,1]),up:R.mat(o,[1,0,0],[0,c,s],[0,-s,c])}}
 const lampB=back&&cs<90?W.loc(12,3,9):lp;
 R.draw({cam,t:G.t,dawn,sunUp,fog,env,rng,wc,c:G.k===2?1:0,wf:wf0.f,wr:wf0.r,wu:wf0.u,end:G.k,cs,back,spd:run&&!calm?clamp(v/110,0,1):0,warm,lamp:G.s<50&&!back?W.loc(G.s+4,1.5,8):lampB,objs,man,g:{x:G.x,s:hideG?-99:G.s,h:air?3:0,a:1},tint:d.tint,zone,pad:pd?[pd.pad,pd[2]+7,1.35,1]:[0,0,1,0],beacon:G.sc==='goal'||G.k===2&&cs<wp[2]||env[3]>.5?0:back?1.3*sm(120,420,E-cs):sm(40,300,E-G.s)*(G.sc==='run'?.45:1),glass:{on:!hideG,p:base,r:r2,u,f:f2,n:a.u,ab:d.ab,tint:d.tint.map(k=>k*1),tl,lq:G.lq,refl:air||R.q<.62?0:1},pts:PTS,np:n,blur,vc:vcp,vig:G.sc==='run'||G.sc==='pull'?G.vg:0,dim:G.sc==='title'?.9:1,white,flash:[G.flash*.5,G.flash*.45,G.flash*.4]});
 // 画面上の文字の位置
 // 「あちら」の札は、滑り出す前と、最後に引いた画面でだけ出す（走行中は視界を空ける）
 const e=$('mk');let on=false;if(G.sc==='title'||G.sc==='aim'||G.sc==='pull'){const up=G.k===2&&(!back||cs<400);const q=up?[.5,.20+(G.sc==='title'?.10:0),1]:R.project(V.add(W.P[E],[0,1,0],back?9:14));on=!!q&&q[2]>0&&q[0]>-.2&&q[0]<1.2&&(!back||G.gt>1.4&&G.gt<PT()+1.6&&(G.k<2||cs<400||cs>wp[2]+200));e.classList.toggle('up',up);e.firstChild.textContent=up?'あちら（上空 4.2光年）':'あちら';if(on){e.style.left=clamp(q[0]*100,8,92)+'%';e.style.top=clamp(q[1]*100,9,60)+'%'}if(q&&back&&G.k<2){$('bub').style.left=clamp(q[0]*100,22,78)+'%';$('bub').style.top=clamp(q[1]*100-3,12,60)+'%'}}e.style.opacity=on?1:0;if(!back){$('bub').style.left='';$('bub').style.top=''}
}
$('mk').innerHTML='<b>あちら</b>';

// ===== 起動 =====
const load=s=>new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.onerror=()=>r(null);i.src=s});
load('img/p0.webp').then(i=>i&&R.setPanel(0,i));load('img/p1.webp').then(i=>i&&R.setPanel(1,i));load('img/p2.webp').then(i=>i&&R.setPanel(2,i));
const setup=()=>{WS=[WD.A,WD.A,WD.B];dists();loadBest();D.forEach((d,i)=>{if(i<2)$('km'+i).textContent=(d.dist/1000).toFixed(1)});$('md').innerHTML='揺れ <b>'+(hard?'はげしめ</b>（酔いに注意）':'ひかえめ</b>');$('md').setAttribute('aria-label','揺れの設定。いまは'+(hard?'はげしめ（酔いに注意）':'ひかえめ'))};
$('md').onclick=()=>{audio();sfx.tap();hard=!hard;store('xaMode',hard?'hard':'calm');$('load').textContent=hard?'カウンターを、ひねっています……':'カウンターを、ならしています……';show('load',1);setTimeout(()=>{WD.setup(hard);R.build();setup();title();show('load',0)},320)};
setup();title();show('load',0);
try{Promise.all([document.fonts.load('400 40px "Reggae One"',WD.SIGNS.join('')+'エクストリーム'),document.fonts.load('800 40px "Shippori Mincho"','酒場'+WD.BT.join(''))]).then(()=>R.setSigns())}catch(e){}
setTimeout(()=>{for(let k=0;k<3;k++)for(const a of'wxi')load(`img/${a}${k}.webp`);load('img/ojisan.webp')},1500);
// 画質の自動調整。重いときだけ下げる。低電力モードのように更新回数が抑えられているだけなら下げない
const QA=(()=>{const MIN=.42;let b=[],base=1/60,probe=0,keep=1,top=1,calmN=0,up=0,tried=false;
 return{tick(raw,q,run){b.push(raw);const need=probe?14:24;if(b.length<need)return q;const m=b.slice(probe?4:0).sort((x,y)=>x-y)[(need-(probe?4:0))>>1];b=[];
  if(probe){probe=0;if(m>.030&&m<.036){base=1/30;return keep}base=1/60;return Math.max(MIN,keep*.74)} // 下げても速くならない＝上限が30回
  if(base>.03&&m<.022)base=1/60; // 抑えが外れた
  if(m>base*1.2){calmN=0;if(tried){top=q*.87;tried=false}if(base<.03&&m>.030&&m<.036&&q>MIN){probe=1;keep=q;return MIN}return Math.max(MIN,q*(m>base*1.8?.74:.86))}
  if(tried&&run){tried=false}
  if(q<top&&!run&&up<4&&++calmN>=3){calmN=0;up++;tried=true;return Math.min(1,q/.8)} // 走っていない間に、画質を戻せるか試す
  return q}}})();
let lt=0;const X=window.__X={G,get W(){return W},R,D,update,render,aim,launch,finish,title,manual:false};
function loop(t){requestAnimationFrame(loop);if(X.manual||document.hidden){lt=t;return}const raw=(t-lt)/1000;lt=t;const dt=clamp(raw,0,.05);if(G.sc==='res'&&G.out.o!=='x'&&G.resT!==undefined);update(dt);if(G.sc!=='res'||!X.rs)render(dt);X.rs=G.sc==='res';
 if(raw<.2){const q=QA.tick(raw,R.q,G.sc==='run');if(q!==R.q)R.q=q}}
requestAnimationFrame(loop);
})();
