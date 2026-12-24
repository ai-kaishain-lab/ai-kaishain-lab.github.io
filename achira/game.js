
(()=>{
const W=360,H=640,$=id=>document.getElementById(id);
const cv=$('cv'),ctx=cv.getContext('2d'),BAR=window.BAR;
let K=1;
function resize(){const r=cv.getBoundingClientRect();if(!r.width)return;const dpr=Math.min(window.devicePixelRatio||1,3);cv.width=Math.round(r.width*dpr);cv.height=Math.round(r.width*dpr*H/W);K=cv.width/W;}
new ResizeObserver(resize).observe(cv);resize();
const touch=matchMedia('(pointer: coarse)').matches,calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const URL0='https://ai-kaishain-lab.github.io/achira/';
let muted=false;try{muted=localStorage.getItem('achiraMute')==='1'}catch(e){}
function setMute(v){muted=v;try{localStorage.setItem('achiraMute',v?'1':'0')}catch(e){}$('snd').textContent=v?'音：オフ':'音：オン';$('snd').setAttribute('aria-pressed',String(!v));}
$('snd').onclick=()=>setMute(!muted);setMute(muted);

// ===== 定数（1単位＝5mm） =====
const CL=82,CR=262,CTOP=228,GR=8.6,MU=330,MAXV=700,PULLMAX=150,SPLV=190,URA=6;
const START={x:172,y:572};
const wx=x=>(x-112)*.005,wz=y=>(572-y)*.005;
const FONT='"Hiragino Sans","Hiragino Kaku Gothic ProN","Noto Sans JP","Yu Gothic",sans-serif';
const MIN='"Shippori Mincho","Hiragino Mincho ProN","Yu Mincho","Noto Serif JP","Noto Serif CJK JP",serif';
const STAGES=[
 {name:'ミサキ',role:'隣の席のOL',drink:'#f2a541',drinkName:'ハイボール',hint:'まずは軽く。強すぎは禁物。',
  target:{y:330,zh:78,line:'え、私に？ …一杯だけなら。',angry:'ちょっと！ 服が…！',far:'わっ、近い近い！'},
  seats:[{y:432,type:'ojisan'}],obs:[],mover:null,splv:190},
 {name:'レイコ',role:'常連のマダム',drink:'#d6336c',drinkName:'カシスソーダ',hint:'グラスとナッツをよけて届けろ。',
  target:{y:305,zh:60,line:'あら、粋なことするのね。',angry:'この着物、いくらすると思って？',far:'あらあら、せっかちね。'},
  seats:[{y:432,type:'ojisan'}],
  obs:[{x:138,y:470,r:8.6,k:'glass'},{x:206,y:392,r:14.4,k:'nuts'}],mover:null,splv:175},
 {name:'？？？',role:'謎の美女',drink:'#4fb3f0',drinkName:'ブルームーン',hint:'マスターの拭き掃除に気をつけろ。',
  target:{y:290,zh:46,line:'…ふふ、面白い人。',angry:'…最低。',far:'…近いわ。'},
  seats:[{y:432,type:'ojisan'}],
  obs:[{x:212,y:480,r:8.6,k:'glass'},{x:140,y:330,r:14.4,k:'nuts'}],
  mover:{y:400,x0:128,x1:216,sp:85,r:13},splv:160}
];
const KIND_LABEL={ojisan_date:'おじさんとデート',success:'デート成立',splash:'酒をかけられた',short:'気づかれず',passed:'近すぎた',ojisan:'おじさんが飲んだ',fall:'グラスが割れた'};
const RANKS=[{t:'今夜もひとり飲み',s:'グラスの氷だけが話し相手。'},{t:'一杯だけの夜',s:'それでも、悪くない夜だった。'},{t:'バーの色男',s:'マスターも一目置いている。'},{t:'今夜の主役',s:'カウンターの空気を支配した。'}];
const IMG={};for(const k of ['i0','i1','i2','w0','w1','w2','x0','x1','x2','ojisan','perfect']){const im=new Image();im.onload=()=>{im.ok=true;};im.src='img/'+k+(k==='ojisan'?'.jpg':'.webp');IMG[k]=im;}
const NEED=[['r0.webp','d0.png','env.webp','caus.webp'],['r1.webp','d1.png'],['r2.webp','d2.png','c.webp','cd.png']];
const ready=[false,false,false];
const loadRound=i=>Promise.all(NEED[i].map(BAR.load)).then(()=>{ready[i]=true;});
Promise.all(NEED[0].slice(0,4).map(BAR.load)).then(()=>{ready[0]=true;G.tt=0;return loadRound(0)}).then(()=>loadRound(1)).then(()=>loadRound(2));
try{document.fonts.load('800 30px "Shippori Mincho"','あちらのお客様からです一二三人目デート成立酒をかけられた気づいてもらえなかった素通りしていった隣おじさんが飲んだ知らないに届いたガシャーン裏ルート開拓ど真ん中今夜もひとり飲み杯だけのバー色男主役グラスで恋を届けろ。ミサキレイコ？');document.fonts.load('600 15px "Shippori Mincho"','あちらのお客様からです')}catch(e){}

// ===== 音 =====
let AC=null,OUT=null,SL=null;
function initAudio(){if(AC)return;try{AC=new (window.AudioContext||window.webkitAudioContext)();OUT=AC.createDynamicsCompressor();const g=AC.createGain();g.gain.value=.8;OUT.connect(g);g.connect(AC.destination);
  // 滑る音：こすれる音＋グラスの鳴り。速さに合わせて変える
  const n=AC.sampleRate*2,b=AC.createBuffer(1,n,AC.sampleRate),a=b.getChannelData(0);let l=0;for(let i=0;i<n;i++){const w=Math.random()*2-1;l=l*.86+w*.14;a[i]=l*2.2+w*.12;}
  const s=AC.createBufferSource();s.buffer=b;s.loop=true;const f=AC.createBiquadFilter();f.type='bandpass';f.Q.value=.8;const f2=AC.createBiquadFilter();f2.type='bandpass';f2.Q.value=14;const g1=AC.createGain(),g2=AC.createGain();g1.gain.value=g2.gain.value=0;s.connect(f);f.connect(g1);g1.connect(OUT);s.connect(f2);f2.connect(g2);g2.connect(OUT);s.start();SL={f,f2,g1,g2};
}catch(e){AC=null}}
function slideSnd(v){if(!SL)return;const t=AC.currentTime,k=muted?0:Math.min(1,v/450);SL.f.frequency.setTargetAtTime(260+k*1100,t,.03);SL.g1.gain.setTargetAtTime(k>0?.05+.30*k:0,t,.03);SL.f2.frequency.setTargetAtTime(1500+k*900,t,.03);SL.g2.gain.setTargetAtTime(.22*k,t,.03);}
function tone(f,d,type='sine',v=.15,delay=0,f2=null){if(!AC||muted||G.quiet)return;const t=AC.currentTime+delay;const o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.004);g.gain.exponentialRampToValueAtTime(.0008,t+d);o.connect(g);g.connect(OUT);o.start(t);o.stop(t+d+.02);}
function noise(d,freq,v=.25,delay=0,q=1){if(!AC||muted||G.quiet)return;const t=AC.currentTime+delay;const n=Math.floor(AC.sampleRate*d);const b=AC.createBuffer(1,n,AC.sampleRate);const a=b.getChannelData(0);for(let i=0;i<n;i++)a[i]=(Math.random()*2-1)*(1-i/n);const s=AC.createBufferSource();s.buffer=b;const f=AC.createBiquadFilter();f.type='bandpass';f.frequency.value=freq;f.Q.value=q;const g=AC.createGain();g.gain.value=v;s.connect(f);f.connect(g);g.connect(OUT);s.start(t);}
const glassHit=(f,v,dl=0)=>[[1,1,.5],[2.32,.55,.34],[4.25,.32,.2],[6.63,.16,.12]].forEach(m=>tone(f*m[0],m[2],'sine',v*m[1],dl));
function sfx(k){
  if(k==='ice'){glassHit(2350,.05);glassHit(2720,.035,.07);glassHit(2140,.025,.16);}
  if(k==='clink')glassHit(1480,.13);
  if(k==='set'){noise(.05,420,.3);glassHit(1250,.04,.01);}
  if(k==='win'){[392,494,587,740,988].forEach((f,i)=>tone(f,.9,'triangle',.07,i*.085));tone(98,1.1,'sine',.14);}
  if(k==='splash'){noise(.5,900,.5,0,.7);noise(.35,2600,.2,.05);}
  if(k==='crash'){noise(.35,3600,.45);noise(.1,700,.3);[1900,2600,3300,4100].forEach((f,i)=>glassHit(f,.06,i*.045));}
  if(k==='fail'){tone(294,.5,'triangle',.09);tone(277,.8,'triangle',.09,.26);}
  if(k==='tap')tone(880,.05,'sine',.05);
  if(k==='heart'){tone(62,.16,'sine',.34,0,44);tone(56,.18,'sine',.24,.17,40);}
}

// ===== 状態 =====
const G={scene:'title',round:0,results:[],t:0,particles:[],cam:{x:.5,y:.5,z:1},slow:1,tilt:[0,0],tv:[0,0],mem:[],seen:{}};
const st=()=>STAGES[G.round];
function startGame(){G.round=0;G.results=[];note('');$('save').hidden=true;startRound();}
function startRound(){
  const s=st();
  Object.assign(G,{scene:'intro',it:0,glass:{x:START.x,y:START.y,vx:0,vy:0,state:'rest',h:0,vh:0,rot:0,a:1,lq:.040,ft:0,pull:0},drag:null,crossed:false,outcome:null,rt:0,script:[],sub:null,particles:[],banner:null,
    mover:s.mover?{x:s.mover.x0,dir:1}:null,cut:null,art:null,puddle:null,flash:0,shake:0,hitSeat:null,wet:0,slow:1,tilt:[0,0],tv:[0,0],hb:0,trail:[]});
}
function next(){sfx('tap');G.round++;if(G.round>=STAGES.length){G.round=STAGES.length-1;G.scene='ending';G.et=0;setBlob(null);note('');$('save').hidden=true;const n=G.results.filter(r=>r.ok).length;G.ebase=(n===3&&IMG.perfect.ok)?2.8:0;const res=G.results;makeCard().then(b=>{if(G.scene==='ending'&&G.results===res&&!shareBlob)setBlob(b)});if(n>=2)sfx('win');else sfx('fail');}else startRound();}
function obstacles(){const s=st();const a=s.obs.slice();if(G.mover)a.push({x:G.mover.x,y:s.mover.y,r:s.mover.r,k:'towel'});return a;}

// ===== 入力 =====
function toL(e){const r=cv.getBoundingClientRect();return{x:(e.clientX-r.left)/r.width*W,y:(e.clientY-r.top)/r.height*H};}
const hit=(b,p)=>p.x>=b.x&&p.x<=b.x+b.w&&p.y>=b.y&&p.y<=b.y+b.h;
const BTN_RETRY={x:36,y:532,w:138,h:48},BTN_SHARE={x:186,y:532,w:138,h:48};
cv.addEventListener('contextmenu',e=>e.preventDefault());
cv.addEventListener('pointerdown',e=>{
  if(e.button>0||e.isPrimary===false)return;
  initAudio();if(AC&&AC.state!=='running')AC.resume();
  const p=toL(e);try{cv.setPointerCapture(e.pointerId);}catch(_){}
  if(G.scene==='title'){if(!ready[0])return;sfx('tap');startGame();return;}
  if(G.scene==='intro'){if(!ready[G.round]||G.it<.35)return;sfx('tap');G.scene='aim';G.at=0;return;}
  if(G.scene==='aim'){if(!G.drag)G.drag={ox:p.x,oy:p.y,cx:p.x,cy:p.y,id:e.pointerId};return;}
  if(G.scene==='result'){if(G.banner){if(G.rt>G.bannerAt+.35)next();}else if(G.rt>.8&&!fresh())skip();return;}
});
cv.addEventListener('pointermove',e=>{if(G.drag&&e.pointerId===G.drag.id){const p=toL(e);G.drag.cx=p.x;G.drag.cy=p.y;}});
const up=e=>{
  if(G.drag&&e.pointerId!==G.drag.id)return;
  if(!G.drag||G.scene!=='aim'){G.drag=null;return;}
  const d=G.drag;G.drag=null;
  const px=d.ox-d.cx,py=d.oy-d.cy,L=Math.hypot(px,py);
  if(L<12)return;
  if(py>0){G.hintUp=2.4;return;}
  G.mem[G.round]=Math.min(L,PULLMAX)/PULLMAX;
  const v=Math.min(L,PULLMAX)/PULLMAX*MAXV;
  G.glass.vx=px/L*v;G.glass.vy=py/L*v;G.glass.state='move';G.scene='fly';G.ft=0;G.tv[0]-=G.glass.vx*.0022;G.tv[1]+=G.glass.vy*.0022;sfx('ice');
};
cv.addEventListener('pointerup',up);
// 結果画面のボタンは指を離したときに判定（スマホで共有シートを開けるように）。音のロック解除もここで行う
cv.addEventListener('pointerup',e=>{
  initAudio();if(AC&&AC.state!=='running')AC.resume();
  if(G.scene==='ending'&&G.et-G.ebase>1){const p=toL(e);if(hit(BTN_RETRY,p)){sfx('tap');startGame();}else if(hit(BTN_SHARE,p)){sfx('tap');share();}}
});cv.addEventListener('pointercancel',()=>{G.drag=null;});
document.addEventListener('visibilitychange',()=>{if(document.hidden){G.drag=null;slideSnd(0);if(AC)AC.suspend();}else if(AC)AC.resume();});
// まだ見ていない1枚絵が出ている間は早送りしない。早送り中に出てきたら、そこで止める
const cutKey=()=>G.cut?G.cut.k+(G.cut.k==='splash'?G.round:''):G.art?G.art.k:'';
const fresh=()=>{const k=cutKey();return !!k&&!G.seen[k]&&(G.cut||G.art).t<1.6;};
function skip(){G.quiet=true;for(let i=0;i<900&&!G.banner&&!fresh();i++)update(1/60);G.quiet=false;sfx(G.cut&&G.cut.k==='splash'?'splash':'tap');}
function rankOf(){const n=G.results.filter(r=>r.ok).length,u=G.results.filter(r=>r.ura).length;return u===3?{t:'おじさんの本命',s:'狙って当てたなら、本物だ。'}:n===0&&u?{t:'思わぬモテ期',s:'相手は、おじさんだった。'}:RANKS[n];}
function summary(){const n=G.results.filter(r=>r.ok).length,rk=rankOf(),total=G.results.reduce((a,x)=>a+(x.score||0),0),ura=G.results.some(x=>x.ura);return {n,total,ura,rank:rk.t,splash:G.results.some(x=>x.kind==='splash')};}
async function makeCard(){
  const o=summary();
  const c=document.createElement('canvas');c.width=1200;c.height=630;const g=c.getContext('2d');
  g.fillStyle='#120a06';g.fillRect(0,0,1200,630);
  const fi=f=>G.results.findIndex(f),im=o.n===3?IMG.perfect:o.ura?IMG.ojisan:o.splash?IMG['x'+fi(x=>x.kind==='splash')]:o.n?IMG['w'+fi(x=>x.ok)]:IMG.i0;
  if(im&&(im.ok||im.width)){const w=420,h=630,s=Math.max(w/im.width,h/im.height);g.save();g.beginPath();g.rect(780,0,w,h);g.clip();g.drawImage(im,780+(w-im.width*s)/2,(h-im.height*s)*(o.ura&&o.n<3?.5:.18),im.width*s,im.height*s);g.restore();
    const lg=g.createLinearGradient(700,0,860,0);lg.addColorStop(0,'#120a06');lg.addColorStop(1,'rgba(18,10,6,0)');g.fillStyle=lg;g.fillRect(700,0,160,630);}
  const F=z=>`800 ${z}px ${FONT}`;
  g.font=F(30);const t='あちらのお客様からです',tw=g.measureText(t).width;
  g.fillStyle='#ff6fa5';g.beginPath();{const x=48,y=44,w=tw+48,h=60,r=30;g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath();}g.fill();g.fillStyle='#fff';g.textBaseline='alphabetic';g.fillText(t,72,85);
  for(let i=0;i<3;i++){const r=G.results[i];g.save();g.translate(84+i*86,170);heartOn(g,0,0,64,r&&r.ok?'#ff6fa5':(r&&r.ura?'#ffcc4d':'#4a3a33'));g.restore();}
  g.fillStyle='#ffe7c2';g.font=F(44);g.fillText(`${o.n} / 3 人とデート成立`,56,320);
  g.fillStyle='#ffd2e6';g.font=F(84);g.fillText(o.rank,52,430);
  g.fillStyle='rgba(255,231,194,.85)';g.font=F(38);g.fillText(`${o.total} 点`+(o.ura?'　裏ルート開拓':''),58,505);
  g.font=F(20);g.fillStyle='rgba(255,255,255,.6)';g.fillText('ai-kaishain-lab.github.io/achira',58,590);
  return await new Promise(r=>c.toBlob(r,'image/png'));
}
function heartOn(g,x,y,s,col){g.fillStyle=col;g.beginPath();g.moveTo(x,y+s*.3);g.bezierCurveTo(x,y,x-s*.5,y-s*.1,x-s*.5,y+s*.3);g.bezierCurveTo(x-s*.5,y+s*.6,x,y+s*.8,x,y+s);g.bezierCurveTo(x,y+s*.8,x+s*.5,y+s*.6,x+s*.5,y+s*.3);g.bezierCurveTo(x+s*.5,y-s*.1,x,y,x,y+s*.3);g.fill();}
let shareBlob=null;
function note(t){$('snote').textContent=t;$('snote').hidden=!t}
function setBlob(b){shareBlob=b;const a=$('save');if(a.dataset.u)URL.revokeObjectURL(a.dataset.u);if(b){const u=URL.createObjectURL(b);a.dataset.u=u;a.href=u}}
$('save').onclick=e=>{if(!shareBlob)e.preventDefault()};
async function share(){
  const o=summary();
  const text=`あちらのお客様からです｜${o.n}/3人とデート成立、${o.total}点で「${o.rank}」でした${o.ura?'（裏ルートも開拓）':''} #あちらのお客様からです`;
  if(!shareBlob)setBlob(await makeCard());
  const file=shareBlob?new File([shareBlob],'achira-result.png',{type:'image/png'}):null;
  if(touch&&navigator.share){
    try{
      if(file&&navigator.canShare&&navigator.canShare({files:[file]})){await navigator.share({files:[file],text:text+'\n'+URL0});return}
      await navigator.share({text,url:URL0});return;
    }catch(e){if(e&&e.name==='AbortError')return}
  }
  let copied=false;
  if(shareBlob&&window.ClipboardItem&&navigator.clipboard&&navigator.clipboard.write){try{await navigator.clipboard.write([new ClipboardItem({'image/png':shareBlob})]);copied=true}catch(e){}}
  const w=window.open('https://x.com/intent/post?text='+encodeURIComponent(text)+'&url='+encodeURIComponent(URL0),'_blank');if(w)w.opener=null;
  note(copied?'結果の画像をコピーしました。投稿画面で貼り付け（Ctrl+V / ⌘V）すると画像を添付できます。':'投稿画面に画像を添付するときは、下の「結果の画像を保存」から保存してください。');
  $('save').hidden=false;
}


// ===== ゲーム進行 =====
function finish(kind){
  const s=st(),T=s.target,g=G.glass;const over=Math.round(Math.pow(Math.hypot(g.vx,g.vy),2)/(2*MU)*.5),off=Math.round(Math.abs(g.y-T.y)*.5);
  G.scene='result';G.outcome=kind;G.rt=0;G.banner=null;slideSnd(0);
  const S=[];const add=(t,fn)=>S.push({t,fn});
  const banner=(t,title,sub,good)=>add(t,()=>{G.sub=null;G.banner={title,sub,good};G.bannerAt=G.rt;if(!good&&kind!=='splash'&&kind!=='fall')sfx('fail');});
  const say=(t,who,line)=>add(t,()=>{G.sub={who,line,t:0};});
  let score=0;const dist=Math.abs(g.y-T.y);
  if(kind==='success')score=dist<=2?1000:Math.round(1000-dist/(T.zh/2)*500);
  if(kind==='ojisan_date')score=1500;
  if(kind!=='splash'&&kind!=='fall'){g.vx=g.vy=0;sfx('set');}
  switch(kind){
    case 'success':
      say(.35,'マスター','あちらのお客様からです。');add(1.3,()=>{glints();});add(2.3,()=>{G.art={k:'w'+G.round,t:0};G.sub=null;sfx('win');});say(2.8,s.name,T.line);
      add(4.3,()=>{G.seen['w'+G.round]=1;});
      banner(4.9,dist<=2?'ど真ん中。':'デート成立。',(dist<=2?'ズレ 0cm':'ズレ '+(dist*.5).toFixed(1)+'cm')+'　+'+score+'点',true);break;
    case 'ojisan_date':
      say(.45,'マスター','あちらのお客様からです。');add(.8,()=>{g.state='serve';g.sy=G.hitSeat.y;});
      say(2.2,'おじさん','…兄ちゃん、わかってるねぇ。');
      add(3.8,()=>{G.sub=null;G.cut={k:'ojisan',t:0};sfx('win');});add(6.2,()=>{G.cut=null;G.seen.ojisan=1;});
      banner(6.3,'裏ルート開拓。','おじさんとデート成立　+1500点',true);break;
    case 'splash':
      { // 勢いが余って底が引っかかり、つんのめって倒れる
        const v=Math.hypot(g.vx,g.vy)||1;g.dir=[g.vx/v,-g.vy/v];g.state='tip';g.th=0;g.om=10.2;{const x=g.dir[0]*.5+(g.x<172?1:-1)*.80,z=.62,n=Math.hypot(x,z);g.dir=[x/n,z/n];}g.yaw=(Math.random()-.35)*.6;sfx('clink');}
      say(1.25,s.name,T.angry);
      add(2.75,()=>{G.sub=null;G.cut={k:'splash',t:0};sfx('splash');G.shake=.5;G.flash=1;});
      add(5.0,()=>{G.cut=null;G.seen['splash'+G.round]=1;G.wet=1;G.wt=0;});
      banner(5.7,'酒をかけられた…',`勢いがよすぎた。あと約${over}cm分、弱く。`,false);break;
    case 'short':
      say(.7,s.name,'……（気づいていない）');
      banner(2.1,'気づいてもらえなかった',`あと約${off}cm、届いていない。`,false);break;
    case 'passed':
      say(.6,s.name,T.far);
      banner(2.1,'近すぎた…',`約${off}cm、いきすぎた。`,false);break;
    case 'ojisan':
      say(.45,'マスター','あちらのお客様からです。');add(.8,()=>{g.state='serve';g.sy=G.hitSeat.y;});
      say(2.0,'おじさん','お、悪いねぇ兄ちゃん！');
      banner(3.6,'隣のおじさんが飲んだ','狙いは、カウンターの奥の席。',false);break;
    case 'fall':
      say(1.0,'マスター','…お客さん。');
      banner(2.3,'ガシャーン。','グラスがカウンターから落ちた。',false);break;
  }
  S.sort((a,b)=>a.t-b.t);
  G.script=S;G.results.push({kind,ok:kind==='success',ura:kind==='ojisan_date',name:s.name,score});
}
function evaluate(){
  const s=st(),T=s.target,g=G.glass;
  if(Math.abs(g.y-T.y)<=T.zh/2){finish('success');return;}
  for(const se of s.seats){const d=Math.abs(g.y-se.y);if(d<=URA&&g.x>150){G.hitSeat=se;finish('ojisan_date');return;}if(d<=32&&g.x>150){G.hitSeat=se;finish(se.type);return;}}
  finish(g.y>T.y?'short':'passed');
}
function collide(g,o){
  const dx=g.x-o.x,dy=g.y-o.y,d=Math.hypot(dx,dy),m=GR+o.r;
  if(d<m&&d>0){const nx=dx/d,ny=dy/d;g.x=o.x+nx*m;g.y=o.y+ny*m;
    const vn=g.vx*nx+g.vy*ny;if(vn<0){g.vx-=1.7*vn*nx;g.vy-=1.7*vn*ny;g.vx*=.85;g.vy*=.85;G.tv[0]+=nx*-vn*.004;G.tv[1]-=ny*-vn*.004;if(o.k==='towel')noise(.09,300,.5);else sfx('clink');
      for(let i=0;i<7;i++){const a=Math.random()*6.28,v=.1+Math.random()*.35;G.particles.push({k:'spark',X:wx(o.x+nx*o.r),Y:.03,Z:wz(o.y+ny*o.r),vx:Math.cos(a)*v,vy:.3+Math.random()*.5,vz:Math.sin(a)*v,life:.35,max:.35,s:1.2});}}}
}
// 倒れ方：底の前のふちを支点に回る。重心が支点を越えるまでは起き上がる向き、越えたら倒れる向きに力がかかる
function tip(dt){const g=G.glass,TC=.82,q=dt*(g.down?1:.36);
  for(let i=0;i<4;i++){const h=q/4;if(g.th<1.5708||g.om<0){g.om+=118*Math.sin(g.th-TC)*h;g.th+=g.om*h;}
    if(g.th>=1.5708){g.th=1.5708;if(!g.down){g.down=true;sfx('clink');sfx('splash');glassHit(1250,.09,.05);G.shake=.3;pour();G.puddle=[0,0,g.dir[0],g.dir[1],0];g.lq=-1;g.pt=0;}g.om=g.om>1.2?-g.om*.24:0;}
    const m=Math.exp(-(g.down?8:9)*h);g.vx*=m;g.vy*=m;g.x+=g.vx*h;g.y+=g.vy*h;}
  if(g.x>232){g.x=232;g.vx=0;}if(g.x<112){g.x=112;g.vx=0;}{const e=st().target.y-16;if(g.y<e){g.y=e;g.vy=0;}}
  if(!g.down){g.lq=.040-.012*Math.max(0,(g.th-.5)/1.07);}
  else{g.pt+=dt;const w=g.yaw*2.6*Math.exp(-g.pt*3.2)*dt,c=Math.cos(w),s=Math.sin(w);g.dir=[g.dir[0]*c-g.dir[1]*s,g.dir[0]*s+g.dir[1]*c];const P=G.puddle;if(g.pt<.6){P[0]=wx(g.x)+P[2]*.150;P[1]=wz(g.y)+P[3]*.150;}P[4]=1.25*(1-Math.exp(-g.pt*2.8));}}
// 倒れかけのグラスの位置と傾き（支点＝底の前のふち）
function tipPose(g){const R=.043,s=.043-R*Math.cos(g.th)+.04*Math.sin(g.th)+(0),y=R*Math.sin(g.th)+.04*Math.cos(g.th)-.04;const k=Math.min(1.7,Math.tan(Math.min(g.th,1.04)));return{dx:g.dir[0]*s,dz:g.dir[1]*s,y,tilt:g.down?[0,0]:[g.dir[0]*k,g.dir[1]*k]};}
function drop(kind){const g=G.glass;g.state='fall';g.ft=0;const s=Math.hypot(g.vx,g.vy)||1;g.dir=[g.vx/s,-g.vy/s];if(kind)finish('fall');}
function stepGlass(dt){
  const g=G.glass,T=st().target;
  const sp=Math.hypot(g.vx,g.vy);
  if(sp>0){const ns=Math.max(0,sp-MU*dt);g.vx*=ns/sp;g.vy*=ns/sp;}
  const py=g.y;g.x+=g.vx*dt;g.y+=g.vy*dt;
  for(const o of obstacles())collide(g,o);
  if(!G.crossed&&py>T.y&&g.y<=T.y){G.crossed=true;if(Math.hypot(g.vx,g.vy)>(st().splv||SPLV)){finish('splash');return true;}}
  if(g.x<CL||g.x>CR||g.y<CTOP||g.y>H-8){drop(true);return true;}
  if(Math.hypot(g.vx,g.vy)<2){g.vx=g.vy=0;evaluate();return true;}
  return false;
}
function glints(){for(let i=0;i<12;i++)G.particles.push({k:'heart',X:.02+Math.random()*.56,Y:.16+Math.random()*.22,Z:1.74,vx:(Math.random()-.5)*.08,vy:.10+Math.random()*.14,vz:0,life:1.8,max:1.8,s:6+Math.random()*7});}
function shatter(){const g=G.glass;sfx('crash');G.shake=.25;for(let i=0;i<22;i++){const a=Math.random()*6.28,v=.2+Math.random()*.9;G.particles.push({k:'shard',X:wx(g.x),Y:g.h+.02,Z:wz(g.y),vx:Math.cos(a)*v,vy:.6+Math.random()*1.4,vz:Math.sin(a)*v,life:.7,max:.7,s:1.5+Math.random()*2.6,rot:Math.random()*6});}}
function pour(){const g=G.glass,X0=wx(g.x)+g.dir[0]*.12,Z0=wz(g.y)+g.dir[1]*.12; // しぶきは、奥に座る相手へ
  for(let i=0;i<110;i++){const f=.24+Math.random()*.20,tx=.30+(Math.random()-.5)*.34,ty=.12+Math.random()*.26,tz=1.75,y0=.03+Math.random()*.04,m=i%4?1:.35+Math.random()*.5;
    G.particles.push({k:'drop',X:X0,Y:y0,Z:Z0,vx:(tx-X0)/f*m,vy:((ty-y0)/f+3.92*f)*(m*.6+.4),vz:(tz-Z0)/f*m,life:f,max:f+.12,s:.7+Math.random()*Math.random()*3,c:st().drink});}}
const SX=300,SZ=0; // 隣のおじさんは、右の外へグラスを引き寄せる
function camTo(X,Y,Z,z,sx=.5,sy=.5){const p=BAR.uv(X,Y,Z);const h=.5/z;return{x:Math.max(h,Math.min(1-h,p[0]-(sx-.5)/z)),y:Math.max(h,Math.min(1-h,p[1]-(sy-.5)/z)),z};}
function camera(dt){
  let c={x:.5,y:.5,z:1},r=2.6;const g=G.glass;
  if(G.scene==='title')r=1;
  else if(G.scene==='intro'){c={x:.5,y:.30,z:1.30};r=G.it<.05?1e3:2;}
  else if(G.scene==='aim'){const p=power();c=camTo(.30,0,0,1+.025*p,.5,.88);r=5;}
  else if(G.scene==='fly'){const T=st().target,k=Math.max(0,Math.min(1,(START.y-g.y)/(START.y-T.y)));const e=k*k*(3-2*k),z=1+.62*e;c=camTo(.30+(wx(g.x)-.30)*(.35+.35*e),.03,wz(g.y),z,.5,.88-.16*e);r=4.5;}
  else if(G.scene==='result'){
    const o=G.outcome,T=st().target;
    if(o==='success')c=camTo(.30+(wx(g.x)-.30)*.45,.03,wz(g.y),1.62,.5,.80);
    else if(o==='ojisan'||o==='ojisan_date')c=camTo(.42,.02,wz(G.hitSeat.y),1.16,.5,.66);
    else if(o==='splash')c=camTo(.30+(wx(g.x)-.30)*.5,.04,wz(g.y),1.72,.5,.74);
    else if(o==='fall')c=camTo(Math.max(-.1,Math.min(.7,wx(g.x))),0,wz(g.y),1.5,.5,.6);
    else c=camTo(.30+(wx(g.x)-.30)*.5,.03,wz(o==='passed'?g.y:T.y+30),1.45,.5,.74);
    if(G.rt<.3&&o!=='splash')return;r=o==='splash'&&!g.down?4.5:2.4;}
  else if(G.scene==='ending')c={x:.5,y:.45,z:1.1};
  if(calm){c.z=1+(c.z-1)*.35;const h=.5/c.z;c.x=Math.max(h,Math.min(1-h,c.x));c.y=Math.max(h,Math.min(1-h,c.y));}
  const m=1-Math.exp(-r*dt);for(const k of ['x','y','z'])G.cam[k]+=(c[k]-G.cam[k])*m;
}
function power(){if(!G.drag||G.scene!=='aim')return 0;const d=G.drag;return Math.min(PULLMAX,Math.hypot(d.ox-d.cx,d.oy-d.cy))/PULLMAX;}
function update(dt){
  G.t+=dt;if(G.tt!=null)G.tt+=dt;const g=G.glass;
  if(G.scene==='ending')G.et+=dt;
  if(G.scene==='intro')G.it+=dt;
  if(G.scene==='aim')G.at+=dt;if(G.hintUp>0)G.hintUp-=dt;
  const s=G.scene==='title'||G.scene==='ending'?null:st();
  // 止まる直前だけスローにして、心臓の音を鳴らす
  let slow=1;if(G.scene==='fly'){const T=s.target,sp=Math.hypot(g.vx,g.vy),ry=sp>0?g.y+g.vy/sp*(sp*sp/(2*MU)):g.y;if(sp<140&&g.vy<0&&ry<T.y+T.zh*.5+46)slow=.42;}
  G.slow+=(slow-G.slow)*Math.min(1,dt*9);
  if(G.scene==='fly'&&G.slow<.7){G.hb-=dt;if(G.hb<=0){G.hb=.62;sfx('heart');}}
  if(s&&G.mover&&(G.scene==='aim'||G.scene==='fly'||G.scene==='intro')){const q=dt*(G.scene==='fly'?G.slow:1);
    G.mover.x+=G.mover.dir*s.mover.sp*q;
    if(G.mover.x>s.mover.x1){G.mover.x=s.mover.x1;G.mover.dir=-1;}
    if(G.mover.x<s.mover.x0){G.mover.x=s.mover.x0;G.mover.dir=1;}}
  let ax=0,az=0;
  if(G.scene==='fly'){G.ft+=dt;const n=5,q=dt*G.slow,vx=g.vx,vy=g.vy;for(let i=0;i<n;i++){if(stepGlass(q/n))break;}
    if(G.scene==='fly'){ax=(g.vx-vx)*.005/q;az=-(g.vy-vy)*.005/q;slideSnd(Math.hypot(g.vx,g.vy));const l=G.trail[G.trail.length-1];if(!l||Math.hypot(l[0]-g.x,l[1]-g.y)>5)G.trail.push([g.x,g.y,G.t]);}else slideSnd(0);}
  // 液面：減速の向きに傾き、止まると揺れ戻る（傾き＝加速度÷重力）
  const wn=26;for(let i=0;i<2;i++){const tg=Math.max(-.32,Math.min(.32,-(i?az:ax)/9.8));G.tv[i]+=(-(G.tilt[i]-tg)*wn*wn*.55-G.tv[i]*2.6)*dt;G.tilt[i]=Math.max(-.42,Math.min(.42,G.tilt[i]+G.tv[i]*dt));}
  if(G.scene==='result'){
    G.rt+=dt;
    while(G.script.length&&G.script[0].t<=G.rt)G.script.shift().fn();
    if(g.state==='serve'){const m=Math.min(1,dt*4.2);g.x+=(SX-g.x)*m;g.y+=(g.sy+SZ-g.y)*m;}
    if(g.state==='tip')tip(dt);
    if(g.state==='fall'){g.ft+=dt;g.x+=g.vx*dt*.8;g.y+=g.vy*dt*.8;g.vh-=9.8*dt;g.h+=g.vh*dt;g.rot+=dt*(4+g.ft*9);if(g.ft>.36){g.state='gone';g.a=0;shatter();}}
  }
  if(G.sub)G.sub.t+=dt;if(G.cut)G.cut.t+=dt;if(G.art)G.art.t+=dt;if(G.wet)G.wt+=dt;
  for(const p of G.particles){p.life-=dt;p.X+=p.vx*dt;p.Y+=p.vy*dt;p.Z+=p.vz*dt;if(p.k==='shard'||p.k==='spark')p.vy-=9.8*dt*.5;if(p.k==='drop')p.vy-=9.8*dt*.8;}G.particles=G.particles.filter(p=>p.life>0);
  G.flash=Math.max(0,(G.flash||0)-dt*2.2);G.shake=Math.max(0,(G.shake||0)-dt);
  camera(dt);
}

// ===== 描画ヘルパー =====
function rr(x,y,w,h,r){ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath();}
function circ(x,y,r){ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);}
function text(t,x,y,size,col,align='center',weight='700'){ctx.font=`${weight} ${size}px ${FONT}`;ctx.fillStyle=col;ctx.textAlign=align;ctx.textBaseline='middle';ctx.fillText(t,x,y);}
function heart(x,y,s,col){ctx.fillStyle=col;ctx.beginPath();ctx.moveTo(x,y+s*.3);ctx.bezierCurveTo(x,y,x-s*.5,y-s*.1,x-s*.5,y+s*.3);ctx.bezierCurveTo(x-s*.5,y+s*.6,x,y+s*.8,x,y+s);ctx.bezierCurveTo(x,y+s*.8,x+s*.5,y+s*.6,x+s*.5,y+s*.3);ctx.bezierCurveTo(x+s*.5,y-s*.1,x,y,x,y+s*.3);ctx.fill();}


function mtext(t,x,y,size,col,align='center',weight='800'){ctx.font=`${weight} ${size}px ${MIN}`;ctx.fillStyle=col;ctx.textAlign=align;ctx.textBaseline='middle';ctx.fillText(t,x,y);}
function shade(y0,y1,a0,a1){const g=ctx.createLinearGradient(0,y0,0,y1);g.addColorStop(0,`rgba(8,4,3,${a0})`);g.addColorStop(1,`rgba(8,4,3,${a1})`);ctx.fillStyle=g;ctx.fillRect(0,Math.min(y0,y1),W,Math.abs(y1-y0));}
const P3=(X,Y,Z)=>{const p=BAR.scr(X,Y,Z);return[p[0]*W,p[1]*H,p[2]*600]};
function drawScene3D(){
  const g=G.glass,o={r:G.round,t:G.t,dim:1,wet:0,flash:0,cloth:128};
  const v=BAR.view;v.x=G.cam.x;v.y=G.cam.y;v.z=G.cam.z;
  if(G.shake>0&&!calm){v.x+=(Math.random()-.5)*.03*G.shake;v.y+=(Math.random()-.5)*.02*G.shake;}
  if(G.scene==='title'){o.r=0;const k=(G.t*.21)%1,e=1-(1-k)*(1-k);const f=Math.min(1,k*9,(1-k)*7);o.glass={x:.30,y:0,z:-.05+1.26*e,a:f,dk:0,tilt:[0,Math.max(0,.16*(1-k))]};o.zone=[wz(330),.195,.9];}
  else if(G.scene==='ending'){o.dim=.32;o.cloth=G.mover?G.mover.x:128;}
  else{const s=st(),T=s.target;
    o.cloth=G.mover?G.mover.x:128;
    const za=G.scene==='result'?Math.max(0,1-G.rt*1.6):(G.scene==='intro'?Math.min(1,G.it*2):1);
    o.zone=[wz(T.y),T.zh/2*.005,za];
    const p=power();g.pull+=((p*.075)-g.pull)*.35;const d=G.drag;let ux=0,uy=1;if(d){const px=d.ox-d.cx,py=d.oy-d.cy,L=Math.hypot(px,py)||1;ux=px/L;uy=py/L;}
    const sh=p>.02?(Math.random()-.5)*.0016*p*p:0;
    o.glass={x:wx(g.x)-ux*g.pull*(G.scene==='aim'?1:0)+sh,y:g.h,z:wz(g.y)-uy*g.pull*(G.scene==='aim'?1:0),a:g.a,lq:g.lq,dk:G.round,tilt:G.tilt,rot:g.rot,up:1,axis:g.dir?[g.dir[1],-g.dir[0]]:[0,1]};
    if(g.state==='tip'){const q=tipPose(g);o.glass.x+=q.dx;o.glass.z+=q.dz;o.glass.y=q.y;o.glass.rot=g.th;o.glass.tilt=q.tilt;o.glass.up=Math.max(0,1-g.th*.9);}
    if(G.puddle&&G.puddle[4]>.01)o.puddle=G.puddle;
    o.wet=G.wet?Math.min(1,G.wt*3):0;if(G.banner)o.dim=1-.42*Math.min(1,(G.rt-G.bannerAt)*3);
  }
  if(BAR.ok)BAR.draw(o);else flat(o);
}
// 3D表示が使えない環境では、絵の上に簡単なグラスを描く
function flat(o){const im=BAR.img('r'+o.r+'.webp'),v=BAR.view;if(im)ctx.drawImage(im,(v.x-.5/v.z)*im.width,(v.y-.5/v.z)*im.height,im.width/v.z,im.height/v.z,0,0,W,H);
  if(o.dim<1){ctx.fillStyle=`rgba(8,4,3,${1-o.dim})`;ctx.fillRect(0,0,W,H);}
  if(o.zone&&o.zone[2]>0){const z=o.zone[0],h=o.zone[1];quad([[-.10,z-h],[.70,z-h],[.70,z+h],[-.10,z+h]]);ctx.fillStyle='rgba(255,90,160,.22)';ctx.fill();ctx.strokeStyle='rgba(255,150,200,.9)';ctx.lineWidth=2;ctx.stroke();}
  if(G.mover&&o.r===2){const p=P3(wx(o.cloth),.02,wz(400));ctx.fillStyle='#eee9dd';ctx.fillRect(p[0]-13,p[1]-7,26,14);}
  const g=o.glass;if(g&&g.a>0&&g.y>-.3){const a=P3(g.x,g.y,g.z),b=P3(g.x,g.y+.092,g.z),r=.043*a[2]*.95;ctx.globalAlpha=g.a;ctx.fillStyle=STAGES[o.r].drink;ctx.beginPath();ctx.ellipse(a[0],a[1],r,r*.6,0,0,7);ctx.fill();ctx.fillRect(a[0]-r,(a[1]+b[1])/2,r*2,(a[1]-b[1])/2);ctx.strokeStyle='rgba(255,255,255,.85)';ctx.lineWidth=1.4;ctx.beginPath();ctx.ellipse(b[0],b[1],r,r*.6,0,0,7);ctx.moveTo(b[0]-r,b[1]);ctx.lineTo(a[0]-r,a[1]);ctx.moveTo(b[0]+r,b[1]);ctx.lineTo(a[0]+r,a[1]);ctx.stroke();ctx.globalAlpha=1;}}
function quad(a){ctx.beginPath();a.forEach((p,i)=>{const q=P3(p[0],0,p[1]);i?ctx.lineTo(q[0],q[1]):ctx.moveTo(q[0],q[1]);});ctx.closePath();}
function drawTrail(){ // グラスの水滴が残す、濡れた筋
  const t=G.trail;if(!t||t.length<2)return;ctx.save();ctx.globalCompositeOperation='screen';ctx.lineCap='butt';
  for(let i=1;i<t.length;i++){const a=P3(wx(t[i-1][0]),0,wz(t[i-1][1])),b=P3(wx(t[i][0]),0,wz(t[i][1]));const k=Math.max(0,1-(G.t-t[i][2])/2.6);if(k<=0)continue;for(const s of [-1,1]){const w=.036*a[2]*s;ctx.strokeStyle=`rgba(255,214,170,${.16*k})`;ctx.lineWidth=.9;ctx.beginPath();ctx.moveTo(a[0]+w,a[1]);ctx.lineTo(b[0]+.036*b[2]*s,b[1]);ctx.stroke();}}
  ctx.restore();}
function drawParticles(){
  for(const p of G.particles){const a=Math.max(0,p.life/p.max),q=P3(p.X,p.Y,p.Z);ctx.globalAlpha=Math.min(1,a*1.6);
    if(p.k==='heart'){ctx.save();ctx.shadowColor='#ff3f86';ctx.shadowBlur=10*K;heart(q[0]+Math.sin(p.life*5+p.s)*3,q[1],p.s,'#ff9cc0');ctx.restore();}
    else if(p.k==='drop'){ctx.fillStyle=p.c;ctx.save();ctx.translate(q[0],q[1]);ctx.rotate(Math.atan2(-p.vy,p.vx)+0);ctx.beginPath();ctx.ellipse(0,0,p.s*2.1,p.s*.7,0,0,7);ctx.fill();ctx.fillStyle='rgba(255,255,255,.6)';circ(-p.s*.4,-p.s*.25,p.s*.28);ctx.fill();ctx.restore();}
    else if(p.k==='spark'){ctx.fillStyle='#ffe9c4';circ(q[0],q[1],p.s);ctx.fill();}
    else{ctx.fillStyle='rgba(225,240,255,.95)';ctx.save();ctx.translate(q[0],q[1]);ctx.rotate(p.rot+G.t*7);ctx.beginPath();ctx.moveTo(0,-p.s);ctx.lineTo(p.s,p.s);ctx.lineTo(-p.s,p.s*.4);ctx.closePath();ctx.fill();ctx.restore();}
  }ctx.globalAlpha=1;}
function drawSub(){ // 映画の字幕
  const s=G.sub;if(!s||G.cut||G.banner)return;const k=Math.min(1,s.t*6);ctx.globalAlpha=k;shade(500,640,0,.82);
  mtext(s.who,W/2,562,12,'#f0b9a0','center','600');ctx.font=`800 19px ${MIN}`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineJoin='round';ctx.lineWidth=4;ctx.strokeStyle='rgba(0,0,0,.75)';ctx.strokeText(s.line,W/2,590);ctx.fillStyle='#fff';ctx.fillText(s.line,W/2,590);ctx.globalAlpha=1;}
function drawAim(){
  if(G.scene!=='aim')return;const g=G.glass,p=power();
  if(G.hintUp>0&&p<.03){shade(560,640,0,.8);text('グラスは、下に引いてはなすと滑ります',W/2,604,14,'#ffd9a8');}
  if(p<.03&&G.hintUp>0)return;
  if(p<.03){const a=.5+.5*Math.sin(G.t*4),y=(G.t*.75%1),q=P3(.30,0,0);shade(596,640,0,.7);
    ctx.globalAlpha=Math.sin(y*Math.PI);ctx.strokeStyle='#ffe7c2';ctx.lineWidth=2.4;ctx.lineCap='round';ctx.lineJoin='round';ctx.beginPath();const ay=q[1]-6+y*22;ctx.moveTo(q[0]-52,ay-14);ctx.lineTo(q[0]-52,ay+6);ctx.moveTo(q[0]-59,ay-1);ctx.lineTo(q[0]-52,ay+6);ctx.lineTo(q[0]-45,ay-1);ctx.stroke();
    ctx.globalAlpha=.75+.25*a;text('下に引っぱって、はなす',W/2,623,14,'#ffe7c2');ctx.globalAlpha=1;return;}
  const d=G.drag,px=d.ox-d.cx,py=d.oy-d.cy,L=Math.hypot(px,py)||1,ux=px/L,uy=py/L,len=30+p*80;const col=`hsl(${46-p*46},100%,${68-p*6}%)`;
  // 向きの矢印（天板の上に寝かせる。軌道は見せすぎない）
  const n=[-uy,ux];for(let i=0;i<5;i++){const a=i/5,b=a+.12,w=4.2*(1-a*.45);const q=[[a,-1],[b,-1],[b,1],[a,1]].map(([k,s])=>{const e=14+len*k;return P3(wx(g.x+ux*e+n[0]*w*s*.5),0,wz(g.y+uy*e+n[1]*w*s*.5));});ctx.globalAlpha=.95-.12*i;ctx.fillStyle=col;ctx.beginPath();q.forEach((c,j)=>j?ctx.lineTo(c[0],c[1]):ctx.moveTo(c[0],c[1]));ctx.closePath();ctx.fill();}
  {const e=14+len,q=[[e,-7],[e+13,0],[e,7]].map(([a,s])=>P3(wx(g.x+ux*a+n[0]*s),0,wz(g.y+uy*a+n[1]*s)));ctx.globalAlpha=.9;ctx.beginPath();q.forEach((c,j)=>j?ctx.lineTo(c[0],c[1]):ctx.moveTo(c[0],c[1]));ctx.closePath();ctx.fill();}
  ctx.globalAlpha=1;shade(600,640,0,.7);
  const x0=92,w=176;ctx.fillStyle='rgba(255,231,194,.18)';rr(x0,622,w,6,3);ctx.fill();ctx.fillStyle=col;rr(x0,622,Math.max(6,w*p),6,3);ctx.fill();for(let i=1;i<4;i++){ctx.fillStyle='rgba(0,0,0,.5)';ctx.fillRect(x0+w*i/4-.5,622,1,6);}
  {const m=G.mem[G.round];if(m){const x=x0+w*m;ctx.fillStyle='#fff';ctx.beginPath();ctx.moveTo(x,619);ctx.lineTo(x-4,612);ctx.lineTo(x+4,612);ctx.fill();text('前回',x,604,10,'#fff');}}
  text('弱',x0-14,625,12,'#ffe7c2');text('強',x0+w+14,625,12,'#ffe7c2');
}
function drawHUD(){
  shade(0,54,.62,0);mtext(['一人目','二人目','三人目'][G.round],16,22,15,'#ffe7c2','left');
  if(G.scene!=='intro')mtext(st().name,68,22,13,'#ffb3cf','left','600');
  for(let i=0;i<3;i++){const r=G.results[i];const x=292+i*24;ctx.globalAlpha=r?1:.32;if(r)heart(x,14,15,r.ok?'#ff6fa5':(r.ura?'#ffcc4d':'#77675f'));else{ctx.fillStyle='#cbb9ab';circ(x,22,2.6);ctx.fill();}}ctx.globalAlpha=1;
}
// 1枚絵を画面いっぱいに。zoomは寄り具合、fyは寄る高さ
function art(k,a,zoom=1,fx=.5,fy=.32){const im=IMG[k];if(!im||!im.ok||a<=0)return false;const s=Math.max(W/im.width,H/im.height)*zoom,w=im.width*s,h=im.height*s;const p=ctx.globalAlpha;ctx.globalAlpha=Math.min(1,a);ctx.drawImage(im,(W-w)*fx,(H-h)*fy,w,h);ctx.globalAlpha=p;return true;}
function drawIntro(){
  const s=st(),k=Math.min(1,G.it*3);art('i'+G.round,G.it*2.2,1.10-.08*(1-Math.exp(-G.it*.9)));ctx.globalAlpha=k;shade(330,640,0,.96);
  mtext('今夜のお相手',W/2,446,13,'#e0b98d','center','600');
  mtext(s.name,W/2,480,34,'#fff');text(s.role,W/2,511,13,'#ffc2dc');
  ctx.strokeStyle='rgba(224,185,141,.45)';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(W/2-60,530);ctx.lineTo(W/2+60,530);ctx.stroke();
  ctx.font=`700 13px ${FONT}`;ctx.fillStyle=s.drink;circ(W/2-ctx.measureText(s.drinkName+'を贈る').width/2-12,551,4.5);ctx.fill();text(s.drinkName+'を贈る',W/2,551,13,'#ffe7c2');
  text(s.hint,W/2,575,13,'#ffe7c2','center','500');
  if(!ready[G.round]){text('準備中…',W/2,612,13,'#fff');}else{const a=.5+.5*Math.sin(G.t*4);ctx.globalAlpha=k*(.55+.45*a);text('タップで構える',W/2,612,14,'#fff');}ctx.globalAlpha=1;
}
function drawBanner(){
  if(!G.banner)return;const b=G.banner,k=Math.min(1,(G.rt-G.bannerAt)*3.2),e=1-Math.pow(1-k,3);
  ctx.save();ctx.globalAlpha=k;shade(360,640,0,.95);
  ctx.save();if(b.good){ctx.shadowColor='#ff3f86';ctx.shadowBlur=22*K;}mtext(b.title,W/2,508+(1-e)*10,b.title.length>9?26:b.title.length>7?31:36,b.good?'#ffe3ee':'#fff');ctx.restore();
  text(b.sub,W/2,546,14,b.good?'#ffb3cf':'#d9c6b4','center','600');
  if(G.rt>G.bannerAt+.5){const a=.5+.5*Math.sin(G.t*4);ctx.globalAlpha=.55+.45*a;text(G.round<2?'タップで次のお客様へ':'タップで結果へ',W/2,604,13,'#fff','center','600');}
  ctx.restore();
}
function drawTitle(){
  {const u=G.t/3.6,i=Math.floor(u)%3,f=u%1,z=1.02+.05*f;if(IMG.i0.ok){art('i'+(i+2)%3,1,1.07+.05*f*.2);art('i'+i,Math.min(1,f*5),z);}}
  shade(300,640,0,.97);
  ctx.save();ctx.shadowColor='#ff3f86';ctx.shadowBlur=20*K;mtext('あちらの',W/2-58,446,38,'#ffe3ee');mtext('お客様からです',W/2+22,492,38,'#ffe3ee');ctx.restore();
  mtext('グラス一杯で、恋を届けろ。',W/2,536,15,'#e9c9a3','center','600');
  text('ピンクの灯りの中で止めれば、デート成立',W/2,566,12.5,'#ffc2dc','center','500');
  if(!ready[0]){text('開店準備中…',W/2,606,14,'#fff');}else{const a=.5+.5*Math.sin(G.t*4);ctx.globalAlpha=.55+.45*a;text('タップでスタート',W/2,606,16,'#fff');ctx.globalAlpha=1;}
}
function drawEnding(){
  const n=G.results.filter(r=>r.ok).length,r=rankOf(),pim=IMG.perfect;
  if(n===3&&pim&&pim.ok&&G.ebase){const sc=Math.max(W/pim.width,H/pim.height)*(1+Math.min(G.et,6)*.01);ctx.drawImage(pim,(W-pim.width*sc)/2,(H-pim.height*sc)/2,pim.width*sc,pim.height*sc);
    if(G.et<2.8){const a=Math.min(1,G.et*3)*Math.max(0,Math.min(1,(2.8-G.et)*4));ctx.globalAlpha=a;shade(440,640,0,.95);mtext('――今夜、',W/2,572,17,'#fff');mtext('このカウンターはあなたのものだ。',W/2,602,17,'#fff');ctx.globalAlpha=1;return;}
    ctx.fillStyle=`rgba(10,5,3,${.86*Math.min(1,(G.et-2.8)*2)})`;ctx.fillRect(0,0,W,H);}
  const k=Math.min(1,(G.et-G.ebase)*3);ctx.globalAlpha=k;
  mtext('今夜の結果',W/2,84,14,'#e0b98d','center','600');
  for(let i=0;i<3;i++)heart(W/2+(i-1)*40,108,24,G.results[i].ok?'#ff6fa5':(G.results[i].ura?'#ffcc4d':'#6b5a52'));
  const o=summary();
  ctx.save();ctx.shadowColor='#ff3f86';ctx.shadowBlur=16*K;mtext(r.t,W/2,178,34,'#ffe3ee');ctx.restore();
  mtext(r.s,W/2,214,14,'#ffe7c2','center','600');
  mtext(`${o.total}`,W/2-8,262,36,'#fff');ctx.font=`800 36px ${MIN}`;const tw=ctx.measureText(String(o.total)).width;mtext('点',W/2+tw/2+6,268,15,'#e0b98d');
  if(o.ura)text('裏ルート：おじさんとも成立',W/2,294,12,'#ffcc4d');
  G.results.forEach((x,i)=>{const y=318+i*62;ctx.fillStyle='rgba(224,185,141,.28)';ctx.fillRect(40,y+54,280,1);
    text(`${STAGES[i].name}（${STAGES[i].role}）`,40,y+15,12,'rgba(255,231,194,.75)','left','500');
    const col=x.ok?'#ff9cc0':(x.ura?'#ffcc4d':'#c9b8aa');text(KIND_LABEL[x.kind],40,y+36,15,col,'left');if(x.score)text(x.score+'点',320,y+36,15,col,'right');});
  if(G.et-G.ebase>1){
    ctx.fillStyle='rgba(20,11,8,.6)';rr(BTN_RETRY.x,BTN_RETRY.y,BTN_RETRY.w,BTN_RETRY.h,24);ctx.fill();ctx.strokeStyle='#e0b98d';ctx.lineWidth=1.4;ctx.stroke();text('もう一杯',BTN_RETRY.x+BTN_RETRY.w/2,BTN_RETRY.y+24,15,'#ffe7c2');
    ctx.fillStyle='#e8447f';rr(BTN_SHARE.x,BTN_SHARE.y,BTN_SHARE.w,BTN_SHARE.h,24);ctx.fill();text('結果をシェア',BTN_SHARE.x+BTN_SHARE.w/2,BTN_SHARE.y+24,15,'#fff');}
  ctx.globalAlpha=1;
}
function speedLines(cx,cy,col,n,t){ctx.fillStyle=col;for(let i=0;i<n;i++){const a=i/n*Math.PI*2+Math.sin(i*12.9898)*.05,w=.012+Math.abs(Math.sin(i*78.233))*.02,r0=70+Math.abs(Math.sin(i*3.7+t*20))*40;ctx.beginPath();ctx.moveTo(cx+Math.cos(a-w)*r0,cy+Math.sin(a-w)*r0);ctx.lineTo(cx+Math.cos(a)*700,cy+Math.sin(a)*700);ctx.lineTo(cx+Math.cos(a+w)*r0,cy+Math.sin(a+w)*r0);ctx.fill();}}
function outlined(t,x,y,size,fill,rot){ctx.save();ctx.translate(x,y);ctx.rotate(rot||0);ctx.font=`900 ${size}px ${FONT}`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineJoin='round';ctx.lineWidth=size*.22;ctx.strokeStyle='#000';ctx.strokeText(t,0,0);ctx.fillStyle=fill;ctx.fillText(t,0,0);ctx.restore();}
function cutSplash(t){
  ctx.fillStyle='#f4f1ea';ctx.fillRect(0,0,W,H);
  speedLines(W/2,280,'#111',90,t);
  const col=st().drink,k=Math.min(1,t*3);
  for(let i=0;i<26;i++){const a=i*2.4,d=(30+Math.abs(Math.sin(i*1.7))*120)*k,r=5+Math.abs(Math.sin(i*5.1))*14;ctx.fillStyle=col;ctx.strokeStyle='#000';ctx.lineWidth=3;circ(W/2+Math.cos(a)*d,280+Math.sin(a)*d*.8,r);ctx.fill();ctx.stroke();}
  ctx.fillStyle=col;ctx.strokeStyle='#000';ctx.lineWidth=4;ctx.beginPath();ctx.ellipse(W/2,280,60*k+10,44*k+8,.2,0,Math.PI*2);ctx.fill();ctx.stroke();
  outlined('バシャッ！！',W/2,140,52,'#fff',-.12);
  ctx.fillStyle='#000';ctx.fillRect(0,H-118,W,118);
  text('――その一杯は、',W/2,H-80,16,'#fff','center','700');text('ほんの少し、強すぎた。',W/2,H-50,16,'#fff','center','700');
  ctx.strokeStyle='#000';ctx.lineWidth=10;ctx.strokeRect(5,5,W-10,H-10);
}
function cutOjisan(t){
  const g=ctx.createRadialGradient(W/2,260,20,W/2,260,420);g.addColorStop(0,'#ffe3ef');g.addColorStop(1,'#ff9cc4');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
  speedLines(W/2,260,'rgba(255,255,255,.6)',60,t*.3);
  for(let i=0;i<14;i++){const x=(Math.sin(i*9.1)*.5+.5)*W,y=(Math.sin(i*4.3)*.5+.5)*H*.7,s=4+Math.sin(t*6+i)*3;ctx.fillStyle='#fff';ctx.beginPath();ctx.moveTo(x,y-s*2);ctx.lineTo(x+s*.5,y);ctx.lineTo(x,y+s*2);ctx.lineTo(x-s*.5,y);ctx.fill();}
  ctx.save();ctx.translate(W/2,270);const sc=5+Math.sin(t*3)*.15;ctx.scale(sc,sc);
  ctx.fillStyle='#f1c7a5';circ(0,0,12.5);ctx.fill();ctx.fillStyle='#555';ctx.beginPath();ctx.arc(2,0,12.8,-.4,1.2);ctx.fill();
  ctx.fillStyle='rgba(255,80,120,.5)';circ(-9,4,3.5);ctx.fill();circ(3,4,3.5);ctx.fill();ctx.restore();
  heart(W/2+70,150+Math.sin(t*5)*6,40,'#ff4f8b');
  outlined('トゥンク…',W/2,110,44,'#ff4f8b',-.08);
  ctx.fillStyle='rgba(120,20,60,.85)';ctx.fillRect(0,H-118,W,118);
  text('――まさか、',W/2,H-80,16,'#fff');text('この人だったなんて。',W/2,H-50,16,'#fff');
}
function drawCut(){
  if(!G.cut)return;const c=G.cut;
  ctx.save();ctx.globalAlpha=Math.min(1,c.t*6);
  if(c.k==='splash'&&G.shake>0)ctx.translate((Math.random()-.5)*10*G.shake,(Math.random()-.5)*10*G.shake);
  const im=IMG[c.k==='splash'?'x'+G.round:c.k];
  if(im&&im.ok){const z=c.k==='splash'?1.0+.16*Math.exp(-c.t*9)+Math.min(c.t,3)*.012:1+Math.min(c.t,3)*.02,s=Math.max(W/im.width,H/im.height)*z;ctx.drawImage(im,(W-im.width*s)/2,(H-im.height*s)/2,im.width*s,im.height*s);
    const k=Math.min(1,Math.max(0,(c.t-.25)*5));ctx.globalAlpha=Math.min(1,c.t*6)*k;
    if(c.k==='splash')outlined('バシャッ！！',W/2+40,70,44,'#fff',-.12);else outlined('トゥンク…',W/2,64,40,'#ff4f8b',-.08);}
  else if(c.k==='splash')cutSplash(c.t);else cutOjisan(c.t);
  ctx.restore();
}
function draw(){
  ctx.setTransform(K,0,0,K,0,0);ctx.clearRect(0,0,W,H);
  const full=(G.cut&&G.cut.t>.3)||(G.art&&G.art.t>.5&&IMG[G.art.k].ok);if(!full)drawScene3D();
  if(G.scene==='title'){drawTitle();return;}
  if(G.scene==='ending'){drawEnding();return;}
  if(!full){drawTrail();drawParticles();drawAim();}
  if(G.scene==='aim'&&G.at<.45)art('i'+G.round,1-G.at/.45,1.02+G.at*.5);
  if(G.art){art(G.art.k,G.art.t*2.6,1.09-.07*(1-Math.exp(-G.art.t*.8)));for(let i=0;i<10;i++){const y=(i*.137+G.art.t*(.06+.03*(i%3)))%1,x=(i&1?W-14-(i*37%52):14+(i*29%46))+Math.sin(G.art.t*1.6+i)*7;ctx.globalAlpha=Math.min(1,G.art.t)*Math.sin(y*Math.PI)*.75;heart(x,H*(1-y)*.9,7+(i%4)*3,'#ff9cc0');}ctx.globalAlpha=1;}
  drawCut();
  if(!G.cut)drawHUD();
  if(G.scene==='intro')drawIntro();
  drawSub();if(!G.cut)drawBanner();
  if(G.flash>0){ctx.fillStyle=`rgba(255,255,255,${G.flash*.9})`;ctx.fillRect(0,0,W,H);}
}
let last=performance.now(),slowN=0,run=true;
function loop(now){const raw=(now-last)/1000,dt=Math.min(.033,raw);last=now;
  if(raw>.034&&raw<.2){if(++slowN===45)BAR.quality(.72);if(slowN===150)BAR.quality(.5);}else slowN=Math.max(0,slowN-.5);
  update(dt);draw();if(run)requestAnimationFrame(loop);}
requestAnimationFrame(loop);
if(location.hash==='#test')window.T={G,STAGES,ready,start:startGame,startRound,finish,stop:()=>{run=false},step:(n,dt=1/60)=>{for(let i=0;i<n;i++)update(dt)},draw,loadRound};
})();
