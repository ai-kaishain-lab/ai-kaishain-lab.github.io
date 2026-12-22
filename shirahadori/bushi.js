/* 手の形の土台：WebXR Input Profiles の generic-hand（MIT License, Copyright (c) 2019 Amazon）。全文は shirahadori/LICENSE-hand.txt */
/* © 2026 会社員のAI実験室 https://ai-kaishain-lab.github.io/
   真剣白刃取りの映像。判定やルールはページ側にあり、ここは「いまの状態を絵にする」だけ。
   背景＝光源ごとに計算しておいた すすき野／侍・刀・手＝その場で描く立体 */
/* 甲冑の形：すべて式から作る（単位 m）。ブラウザでも、下ごしらえ（影の計算）でも同じものを使う */
(function(root){
'use strict';
var S=Math.sin,C=Math.cos,PI=Math.PI,ab=Math.abs,pw=Math.pow,mx=Math.max,mn=Math.min,ex=Math.exp;
function cl(v,a,b){return v<a?a:v>b?b:v;}
function ss(a,b,x){var t=cl((x-a)/(b-a),0,1);return t*t*(3-2*t);}
function lp(a,b,t){return a+(b-a)*t;}
function h2(i,j){var h=S(i*127.1+j*311.7)*43758.5453;return h-Math.floor(h);}
function vn(x,y){var i=Math.floor(x),j=Math.floor(y),a=x-i,b=y-j;a=a*a*(3-2*a);b=b*b*(3-2*b);return lp(lp(h2(i,j),h2(i+1,j),a),lp(h2(i,j+1),h2(i+1,j+1),a),b)*2-1;}
function g2(x){return ex(-x*x);}
function pl(k,x){ // 折れ線をなめらかに
  for(var i=0;i<k.length-1;i++)if(x<=k[i+1][0]){var t=(x-k[i][0])/(k[i+1][0]-k[i][0]);t=cl(t,0,1);t=t*t*(3-2*t);return lp(k[i][1],k[i+1][1],t);}return k[k.length-1][1];}
/* 質感：0漆 1鉄 2金 3威糸 4胴 5組紐 6革 7肌 8目 9毛 10口の中 11歯 12佩楯 13布 */
var M={LACQ:0,IRON:1,GOLD:2,LACE:3,DO:4,CORD:5,LEAT:6,SKIN:7,EYE:8,HAIR:9,MOUTH:10,TEETH:11,HAI:12,CLOTH:13};
function build(){
  var P=[];
  function grid(bone,mat,nu,nv,su,sv,f){P.push({bone:bone,mat:mat,nu:nu,nv:nv,su:su,sv:sv,f:f});}
  function both(b,mat,nu,nv,su,sv,f){grid(b+'R',mat,nu,nv,su,sv,f);grid(b+'L',mat,nu,nv,su,sv,function(u,v){var p=f(u,v);p[0]=-p[0];return p;});}
  function mir(b,mat,nu,nv,su,sv,f){grid(b,mat,nu,nv,su,sv,f);grid(b,mat,nu,nv,su,sv,function(u,v){var p=f(u,v);p[0]=-p[0];return p;});}
  /* 線に沿った管 */
  function tube(path,r,n){return function(u,v){var e=.004,a=path(mx(0,u-e)),b=path(mn(1,u+e)),c=path(u),d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],l=Math.hypot(d[0],d[1],d[2])||1;d=[d[0]/l,d[1]/l,d[2]/l];var up=ab(d[1])<.9?[0,1,0]:[1,0,0];var s=[d[1]*up[2]-d[2]*up[1],d[2]*up[0]-d[0]*up[2],d[0]*up[1]-d[1]*up[0]];l=Math.hypot(s[0],s[1],s[2]);s=[s[0]/l,s[1]/l,s[2]/l];var t=[s[1]*d[2]-s[2]*d[1],s[2]*d[0]-s[0]*d[2],s[0]*d[1]-s[1]*d[0]];var rr=typeof r==='function'?r(u,v):r,x=C(v*2*PI)*rr,y=S(v*2*PI)*rr;return [c[0]+s[0]*x+t[0]*y,c[1]+s[1]*x+t[1]*y,c[2]+s[2]*x+t[2]*y,0];};}
  /* 威し板1段：下端は内へ折り返す */
  function fold(v){return v>.86?(v-.86)/.14:0;}

  /* ---------- 兜 ---------- */
  var HC=[0,.158,.004],RX=.116,RY=.128,RZ=.136;
  function bowl(ph,ps,o){var c=pw(C(ps),.92);return [HC[0]+(RX+o)*c*S(ph),HC[1]+(RY+o)*pw(S(ps),.96),HC[2]+(RZ+o)*c*C(ph)];}
  grid('head',M.IRON,480,44,.78,.20,function(u,v){var ph=u*2*PI,ps=v*PI/2*.965;var r=pw(ab(C(16*ph)),46),nr=pw(ab(C(16*ph)),6);var fade=1-ss(.86,.97,v);
    var riv=0;var s=(16*ph/PI+.5);var k=s-Math.floor(s)-.5;var row=v*11,rj=row-Math.floor(row)-.5;var d=Math.hypot(k*2*PI/32*RX*C(ps)*1.0,rj/11*.2);riv=.0022*Math.sqrt(mx(0,1-pw(d/.0031,2)))*(v>.05&&v<.80?1:0);
    var p=bowl(ph,ps,(.0046*r+.0008*nr)*fade+riv);p.push(r*fade);return p;});
  grid('head',M.GOLD,96,26,.2,.05,function(u,v){var a=u*2*PI,r=lp(.034,.009,v);var pet=ab(C(a*(v<.5?8:6)));var y=.0035+.0065*S(cl(v*1.02,0,1)*PI*2.5)*.4+.006*v+.0022*pet;if(v>.93){r*=1-(v-.93)/.07*.9;y-=.012*(v-.93)/.07;}var ps=Math.acos(cl(r/RX,0,1));return [r*S(a),HC[1]+RY*S(ps)+y-.001,HC[2]+r*1.12*C(a),0];}); // 八幡座
  grid('head',M.LACQ,160,8,.78,.03,function(u,v){var a=u*2*PI,o=.0035+.0012*S(v*PI);return [(RX+o)*S(a),HC[1]+.006-.030*v,HC[2]+(RZ+o)*C(a),ss(.8,1,v)];}); // 腰巻
  grid('head',M.GOLD,160,6,.78,.01,tube(function(u){var a=u*2*PI;return [(RX+.005)*S(a),HC[1]+.006,HC[2]+(RZ+.005)*C(a)];},.0022));
  // 眉庇
  function visor(u,v,o){var a=(u*2-1)*1.22,w=1-pw(ab(u*2-1),3.2)*.72;var e=.052*w*v;return [(RX+.004+e*.72)*S(a),HC[1]-.012-.016*v*w-.016*v*v*w+o+.004*C(a*3)*v,HC[2]+(RZ+.004+e)*C(a)];}
  grid('head',M.LACQ,72,16,.30,.055,function(u,v){var p=visor(u,v,.0018);p.push(0);return p;});
  grid('head',M.MOUTH,72,8,.30,.055,function(u,v){var p=visor(u,v,-.0018);p.push(0);return p;});
  grid('head',M.GOLD,96,8,.34,.01,tube(function(u){return visor(u,1,0);},.0030));
  // しころ 5段
  for(var k=0;k<5;k++)(function(k){grid('head',k===0?M.LACQ:M.LACE,120,12,.62,.046,function(u,v){var a=lp(1.20,2*PI-1.20,u);var q=fold(v),w=v>.86?1:v/.86;var r=.0+.0165*k+.022*w*(.6+.4*w)-.006*q;var bk=.5-.5*C(a);var sc=k?.0012*ab(S(u*62*PI)):0;
    return [(RX+.010+r*1.12)*S(a),HC[1]-.018-.0325*k-.044*w-sc*(w>.8?1:0)+.010*bk*(k*.25)+.003*q+(-.006*k)*ab(S(a)),HC[2]+(RZ+.004+r*.95)*C(a),ss(.72,.86,v)];});})(k);
  grid('head',M.GOLD,120,8,.66,.01,tube(function(u){var a=lp(1.20,2*PI-1.20,u);return [(RX+.010+(.0165*4+.022)*1.12)*S(a),HC[1]-.018-.0325*4-.044+.010*(.5-.5*C(a))-.024*ab(S(a)),HC[2]+(RZ+.004+.0165*4+.022)*C(a)];},.0022));
  // 吹返
  function fuki(u,v,o){var a=u*2.25,r=.021+.012*u;var x0=(RX+.0085)*S(1.20),z0=HC[2]+(RZ+.0035)*C(1.20);var hh=.050-.013*u*u;var x=x0+r*(1-C(a))*1.25,z=z0+r*S(a)*.9;v=lp(v,.5+(v-.5)*.62,ss(.72,1,u)*pw(ab(v*2-1),2));var nx=S(a-.2),nz=-C(a-.2);return [x+nx*o*-1,HC[1]-.014-hh*v+.007*S(u*PI)*(1-v),z+nz*o];}
  mir('head',M.LEAT,30,14,.075,.05,function(u,v){var p=fuki(u,v,.0014);p.push(0);return p;});
  mir('head',M.LACQ,30,10,.075,.05,function(u,v){var p=fuki(u,v,-.0014);p.push(0);return p;});
  mir('head',M.GOLD,70,8,.20,.01,tube(function(t){var s=t*3;return s<1?fuki(s,0,0):s<2?fuki(1,s-1,0):fuki(3-s,1,0);},.0021));
  mir('head',M.GOLD,28,10,.03,.03,function(u,v){var a=u*2*PI,r=.0125*(1-v),c=fuki(.52,.5,.0022);var q=ab(C(a*4))*.18+.86;var e=fuki(.62,.5,.0022);var d=[e[0]-c[0],0,e[2]-c[2]],l=Math.hypot(d[0],d[2]);d=[d[0]/l,0,d[2]/l];var n=[-d[2],0,d[0]];var b=.0035*Math.sqrt(1-pw(1-v,2))+.001;if(n[0]*1+n[2]*1<0)n=[-n[0],0,-n[2]];return [c[0]+d[0]*r*q*C(a)+n[0]*b,c[1]+r*q*S(a),c[2]+d[2]*r*q*C(a)+n[2]*b,0];}); // 据文
  // 前立：三日月
  grid('head',M.GOLD,90,14,.30,.03,function(u,v){var t=u*2-1,a=t*2.10,w=.0175*pw(mx(0,1-pw(ab(t),2.1)),.75)+.0006;var R=.066;var c=v*2*PI;var r=R-w*(1-C(c)*1);var z=.0034*S(c)*pw(mx(.02,1-ab(t)),.4);return [r*S(a)*1.04,HC[1]+.098-r*C(a),HC[2]+RZ+.022+z+.010*(1-C(a))*.4,0];});
  grid('head',M.GOLD,20,12,.03,.03,function(u,v){var a=u*2*PI,w=.0085*(1+.35*S(v*PI));return [w*S(a),HC[1]+.004+.034*v,HC[2]+RZ+.012+.006*v+.0045*C(a),0];});

  /* ---------- 面頬 ---------- */
  function face(x,y){ // 正面からの凹凸（m）。y は面頬の下端=0
    var ax=ab(x),d=0;
    var nb=ss(.112,.100,y)*ss(.052,.066,y),t=cl((.106-y)/.040,0,1);
    d+=(.010+.022*pw(t,1.25))*g2(x/lp(.0078,.0135,t))*nb;d+=.0095*g2((ax-.0140)/.0062)*g2((y-.0655)/.0075);d-=.010*g2((ax-.0085)/.0040)*g2((y-.0585)/.0036); // 鼻
    d+=.0075*g2((ax-.046)/.017)*g2((y-.088)/.015); // 頬骨
    var fl=.021+(.074-y)*.52;d+=.0056*g2((ax-fl-.006)/.0050)*ss(.018,.034,y)*ss(.086,.070,y);d-=.0042*g2((ax-fl+.0010)/.0032)*ss(.016,.030,y)*ss(.082,.068,y); // ほうれい線
    for(var i=0;i<3;i++){var yy=.0985-.0085*i-.0050*pw((ax-.042)/.02,2);d+=.0012*g2((y-yy)/.0026)*ss(.022,.032,ax)*ss(.070,.056,ax);} // しわ
    for(i=0;i<3;i++){var rr=Math.hypot((ax-.012)*1.0,(y-.036)*1.25),r0=.036+.0072*i;d+=.0018*g2((rr-r0)/.0020)*ss(.028,.034,ax)*ss(.062,.05,y);}
    var mw=.0295,mc=.0375+.0045*pw(ax/mw,2),mh=.0118*Math.sqrt(mx(0,1-pw(ax/mw,2.4)));var e=(ab(y-mc)-mh);d+=.0058*g2((e-.0032)/.0030)*ss(mw+.007,mw-.002,ax);d-=.017*ss(.0008,-.0030,e)*ss(mw+.0005,mw-.003,ax); // 口
    d+=.0100*g2(x/.017)*g2((y-.0080)/.0105);d-=.0030*g2((y-.0190)/.0028)*g2(x/.020); // 顎
    return d;}
  function mask(u,v){var a=(u*2-1)*1.62,y=-.004+.114*v;var yt=y+(.012-.026*ss(.55,1.35,ab(a)))*ss(.72,1,v)-.012*pw(ss(.0,1.2,ab(a)),2)*(1-v)*-1.6;
    var w=pl([[0,.047],[.035,.061],[.075,.0735],[.12,.077]],y),d=pl([[0,.083],[.035,.0925],[.075,.092],[.12,.088]],y);var ca=C(a),x=w*S(a)*pw(ab(S(a))+1e-6,-.10),z=d*(ca>0?pw(ca,.80):ca*.8);var f=face(x,y)*ss(-.1,.35,ca);var ed=.0045*ss(1.38,1.6,ab(a));return [x*(1+f*2.2*0)+S(a)*(f*.25+ed),yt-.004,.004+z+f*(.35+.65*ca)];}
  grid('head',M.IRON,190,120,.26,.12,function(u,v){var p=mask(u,v),y=-.004+.114*v,x=p[0];var ax=ab(x),mw=.0295,mc=.0375+.0045*pw(ax/mw,2),mh=.0118*Math.sqrt(mx(0,1-pw(ax/mw,2.4)));var e=ab(y-mc)-mh;p.push(0);p.push(ss(.0002,-.0014,e)*ss(mw,mw-.002,ax)*(ab(u-.5)<.3?1:0));return p;}); // 6番目=口の中
  grid('head',M.GOLD,110,8,.3,.01,tube(function(u){return mask(u,1);},.0019));
  [[.0432,1],[.0322,-1]].forEach(function(q){grid('head',M.TEETH,90,10,.05,.008,function(u,v){var a=(u*2-1),x=a*.0245,t=(u*9)%1;var b=.0016*Math.sqrt(mx(0,1-pw(t*2-1,4)));var y=q[0]+.0045*pw(x/.0295,2)+q[1]*(.0052-.0085*v)+(v>.9?q[1]*.001:0);return [x,y,.0885-.9*x*x*12*.9+b+(-.002*(v>.92?1:0)),0];});});
  // 目もと（面頬と眉庇の間）
  function brow(x,y){var ax=ab(x);var d=.0105*g2((y-.1385)/.0068)*ss(.062,.02,ax)-.0060*g2(x/.008)*g2((y-.140)/.005)*0;d+=.0035*g2(x/.0085)*ss(.146,.118,y);d-=.0115*g2((ax-.031)/.0155)*g2((y-.1235)/.0105);d+=.0030*g2((ax-.031)/.013)*g2((y-.1130)/.0032);d-=.0022*g2((ax-.0045)/.0018)*g2((y-.142)/.006);return d;}
  grid('head',M.SKIN,120,56,.16,.06,function(u,v){var x=(u*2-1)*.074,y=.092+.060*v,ax=ab(x);var z=.0065+.0875*Math.sqrt(mx(0,1-pw(x/.0805,2)));var ex_=(ax-.0315)/.0138,ey=(y-.1228-.0016*(ax-.0315)/.0138)/(.0046*(1-.0*ex_));var e=Math.sqrt(pw(ab(ex_),2.2)+pw(ab(ey)*(1+.35*ex_*ex_),2.0));var hole=ss(1.02,.90,e);var lid=.0022*g2((e-1.18)/.16);return [x,y,z+brow(x,y)+lid-.016*hole,0];});
  mir('head',M.EYE,28,20,1,1,function(u,v){var a=u*2*PI,b=v*1.35,r=.0122;return [.0315+r*S(b)*S(a),.1228+r*S(b)*C(a),.0672+r*C(b)+.0008*ss(.5,.42,b),0];});
  // 髭：上唇から左右へ、顎にも
  for(k=0;k<150;k++)(function(k){var s=k%2?1:-1,r=function(j){return h2(k*3.7+1,j*5.1+2);};var x0=s*(.003+.021*r(1)),y0=.0545+.0025*r(2)-.10*pw(x0,2)*20*.4,L=.030+.026*r(3),dn=.010+.026*r(4);grid('head',M.HAIR,2,7,1,1,function(u,v){var w=.00055*(1-v*.9)*(u*2-1);var x=x0+s*L*.92*v,zz=.103+.004*r(5)-.9*pw(ab(x0),1.6)*2.2+.0085*S(v*2.0)-pw(ab(x)/.075,2)*.030;return [x+w*.3,y0+.0055*S(v*2.4)-dn*v*v+w,zz,r(6)];});})(k);
  for(k=0;k<90;k++)(function(k){var r=function(j){return h2(k*2.9+11,j*4.3+7);};var x0=(r(1)-.5)*.026,L=.030+.030*r(2);grid('head',M.HAIR,2,7,1,1,function(u,v){var w=.0006*(1-v*.9)*(u*2-1);return [x0*(1+.5*v-.9*v*v)+w,.0065-.002*r(3)-L*v,.1005-.0035*r(4)+.010*S(v*1.7)+.004*(r(5)-.5)*v,r(6)];});})(k);
  // 垂（のどの守り）
  for(k=0;k<4;k++)(function(k){grid('head',M.LACE,64,12,.24,.038,function(u,v){var a=(u*2-1)*(1.30+.05*k),q=fold(v),w=v>.86?1:v/.86;var r=.0075*k+.011*w-.004*q;return [(.070+r*1.25)*S(a),-.004-.0265*k-.036*w+.003*q+.004*ab(a),.006+(.078+r)*C(a)+.012*w*k*.2,ss(.72,.86,v)];});})(k);
  // 忍緒（朱の紐）
  mir('head',M.CORD,60,10,.25,.02,tube(function(u){var a=lp(1.45,.05,u);return [lp(.092,.062,ss(0,.5,u))*S(a)+.001,lp(.118,-.016,pw(u,.72))+.004*S(u*9),.010+lp(.075,.102,u)*pw(mx(0,C(a)),.75)];},.0042));
  mir('head',M.CORD,40,10,.10,.02,tube(function(u){var a=u*PI*1.75;return [.004+.0165*S(a*.5)*1.4,-.020-.020*S(a)*.8-.004*u,.108+.008*S(a*.5)];},.0036));
  mir('head',M.CORD,26,14,.09,.02,tube(function(u){return [.007+.010*u+.003*S(u*5),-.022-.075*u,.110+.010*S(u*2.2)];},function(u){return u<.62?.0034:lp(.0040,.0092,ss(.62,.72,u))*(1+.10*S(u*90));}));

  /* ---------- 胴 ---------- */
  function sup(a,w,d,n){var c=S(a),s=C(a),k=pw(pw(ab(c),n)+pw(ab(s),n),-1/n);return [w*c*k,d*s*k];}
  function dW(y){return pl([[0,.150],[.09,.166],[.20,.180],[.30,.180],[.40,.160]],y);}
  function dD(y){return pl([[0,.118],[.09,.134],[.20,.143],[.30,.134],[.40,.112]],y);}
  function yT(a){var s=ab(S(a));return .385-.150*ss(.58,.92,s)-.016*g2(S(a)/.30)*(C(a)>0?1:0);}
  function dou(a,y,o){var p=sup(a,dW(y)+o,dD(y)+o,2.45);return [p[0],y,p[1]+.004];}
  grid('chest',M.DO,220,96,1.05,.36,function(u,v){var a=u*2*PI,y=lp(.030,yT(a),v);var s=(y-.03)/.0505,f=s-Math.floor(s);var st=.0032*(1-f)+.0016*g2((f-.97)/.05);var p=dou(a,y,st);p.push(ss(.975,1,v));p.push(y);return p;});
  grid('chest',M.GOLD,260,8,1.1,.01,tube(function(u){var a=u*2*PI;return dou(a,yT(a),.002);},.0034));
  mir('chest',M.LACQ,30,14,.24,.055,function(u,v){var a=lp(-.72,3.86,u);var r=.118;var w=(v*2-1)*.029;return [.112+w-.012*S(a)+.0,.372+.072*S(a)*(S(a)>0?1:.55)+.0035*(1-pw(v*2-1,2)),.004+r*C(a),pw(ab(v*2-1),8)];}); // 肩上
  mir('chest',M.GOLD,60,8,.3,.01,tube(function(u){var a=lp(-.72,3.86,u);return [.112+.029-.012*S(a),.372+.072*S(a)*(S(a)>0?1:.55),.004+.118*C(a)];},.0022));
  // 胸の鐶と総角（房）
  mir('chest',M.GOLD,30,8,.05,.01,tube(function(u){var a=u*2*PI;return [.098+.009*S(a),.300+.009*C(a),.139];},.0019));
  mir('chest',M.CORD,40,10,.12,.02,tube(function(u){return [.098+.006*S(u*7),.292-.062*u,.140+.012*S(u*3)];},.0032));
  mir('chest',M.CORD,40,10,.10,.02,tube(function(u){var a=u*2*PI;return [.098+.017*S(a)*(1+.3*C(a)),.246+.012*S(a*2),.153];},.0030));
  mir('chest',M.CORD,20,20,.07,.05,function(u,v){var a=u*2*PI,r=v<.18?lp(.0035,.0085,v/.18):lp(.0070,.0125,(v-.18)/.82)*(1+.10*ab(S(a*7)));return [.098+r*S(a)+.004*v,.226-.070*v-.002*ab(S(a*7))*v,.150+r*C(a)*.8+.006*v,0];});

  /* ---------- 袖 ---------- */
  for(k=0;k<6;k++)(function(k){
    both('sode',k?M.LACE:M.LACQ,54,14,.262,.047,function(u,v){var z=(u*2-1)*(.122+.0022*k),q=fold(v),w=v>.86?1:v/.86;var x=.052-1.05*z*z+.0040*k+.0085*w-.004*q-.010*ab(pw(z/.13,6));var y=.030-.0385*k-(k?.047:.040)*w+.003*q-.0*z;var sc=k?.0010*ab(S(u*30*PI)):0;return [x,y-(w>.8?sc:0),z,ss(.74,.86,v)];});})(k);
  function sodeE(z,k,y){return [.052-1.05*z*z+.0040*k+.0085-.010*ab(pw(z/.13,6)),y,z];}
  both('sode',M.GOLD,60,8,.26,.01,tube(function(u){var z=(u*2-1)*.122;return [.052-1.05*z*z-.010*pw(ab(z/.13),6),.031,z];},.0028));
  both('sode',M.GOLD,60,8,.27,.01,tube(function(u){return sodeE((u*2-1)*.133,5,.030-.0385*5-.047);},.0024));
  /* ---------- 草摺・佩楯（1枚ぶんずつ。吊り元が原点、+z が外） ---------- */
  for(var j=0;j<7;j++)(function(j){for(var k=0;k<5;k++)(function(k){grid('kus'+j,M.LACE,34,12,.13,.050,function(u,v){var q=fold(v),w=v>.86?1:v/.86;var y=-.030-.0430*k-.051*w+.003*q;var wd=.060+.0045*k+.002*w,x=(u*2-1)*wd;var sc=.0010*ab(S(u*16*PI));return [x,y-(w>.8?sc:0),.0040*k+.0100*w-.004*q-2.1*x*x,ss(.74,.86,v)];});})(k);
    grid('kus'+j,M.GOLD,34,8,.14,.01,tube(function(u){var x=(u*2-1)*.080;return [x,-.030-.0430*4-.051,.026-2.1*x*x];},.0022));
    for(k=0;k<7;k++)(function(k){grid('kus'+j,M.CORD,6,14,.01,.05,function(u,v){var x=(k-3)*.0165;return [x+(u*2-1)*.0048,.018-.052*v,.004-.004*v+.0022*Math.sqrt(1-pw(u*2-1,2)*.98)-2.1*x*x,0];});})(k);})(j);
  both('hai',M.HAI,54,60,.22,.34,function(u,v){var x=(u*2-1)*lp(.100,.118,v);return [x,-.02-.34*v,.010-1.9*x*x+.004*v+.004*S(v*6)*v-1.6*x*x*v,0,0];});

  /* ---------- 籠手 ---------- */
  function fr(y){return pl([[0,.0505],[.07,.0530],[.16,.0450],[.25,.0365]],y);}
  for(k=0;k<7;k++)(function(k){both('farm',M.LACQ,10,44,.017,.18,function(u,v){var a=(k-3)*.43+(u*2-1)*.150,y=lp(.044,.222,v);var e=mx(pw(ab(u*2-1),6),pw(ab(v*2-1),18));var o=.0050+.0028*Math.sqrt(mx(0,1-pw(u*2-1,2)))-.0052*pw(ab(v*2-1),20);var r=fr(y)+o;return [r*S(a),y,r*C(a),e];});
    both('farm',M.GOLD,8,8,.017,.02,function(u,v){var a=(k-3)*.43+(u*2-1)*.156,y=lp(.044,.056,v),r=fr(y)+.0062+.0028*Math.sqrt(mx(0,1-pw(u*2-1,2)));return [r*S(a),y,r*C(a),0];});
    both('farm',M.GOLD,8,8,.017,.02,function(u,v){var a=(k-3)*.43+(u*2-1)*.156,y=lp(.210,.222,v),r=fr(y)+.0062+.0028*Math.sqrt(mx(0,1-pw(u*2-1,2)));return [r*S(a),y,r*C(a),0];});})(k);
  both('elb',M.LACQ,40,14,.10,.03,function(u,v){var a=u*2*PI,r=.031*v,pet=v>.55?.0012*ab(C(a*6)):0;return [r*S(a),r*C(a)*1.12,.0125*Math.sqrt(mx(0,1-v*v))+pet,ss(.9,1,v)];}); // ひじ金
  both('elb',M.GOLD,48,8,.2,.01,tube(function(u){var a=u*2*PI;return [.031*S(a),.0347*C(a),.0002];},.0019));
  both('farm',M.CORD,60,8,.24,.02,tube(function(u){var a=u*2*PI;return [(.0385)*S(a),.232+.0012*S(a*2),.0385*C(a)];},.0040));
  for(k=0;k<3;k++)for(j=0;j<5;j++)(function(k,j){both('uarm',M.LACQ,8,12,.018,.045,function(u,v){var a=(j-2)*.40+(u*2-1)*.165,y=.075+.056*k+.047*v;var r=.0590-.002*k+.0046+.0022*Math.sqrt(mx(0,1-pw(u*2-1,2)))-.0045*pw(ab(v*2-1),14);return [r*S(a),y,r*C(a),mx(pw(ab(u*2-1),6),pw(ab(v*2-1),12))];});})(k,j);
  // 手甲（手の座標：-x が甲、+y が指先、+z が親指側）
  function tek(u,v,o){var z=lp(-.043,.036,u),y=lp(-.050,.030-.012*pw(ab((z-.004)/.042),2)*1.2-.010*ss(0,-.04,z),v);var zz=(z+.003)/.043;var b=.0188+.0080*(1-pw(ab(zz),2.4))+.0030*S(v*PI);var kn=0;[.0200,-.0011,-.0205,-.0386].forEach(function(c){kn+=.0050*g2((z-c)/.0078)*g2((y-.030)/.0135);});return [-(b+kn+o)+.010*pw(ab(zz),5),y,z*1.05];}
  both('hand',M.LACQ,46,46,.085,.09,function(u,v){var p=tek(u,v,.0008),e=mx(ss(.94,1,v),ss(.95,1,ab(u*2-1)));p.push(e);return p;});
  both('hand',M.GOLD,110,8,.33,.01,tube(function(t){var s=t*4;return s<1?tek(s,1,0):s<2?tek(1,2-s,0):s<3?tek(3-s,0,0):tek(0,s-3,0);},.0017));
  both('hand',M.GOLD,24,10,.03,.03,function(u,v){var a=u*2*PI,r=.0115*(1-v)*(.86+.18*ab(C(a*4)));var p=tek(.52+r*S(a)/.079,.40+r*C(a)/.088,.0012+.0032*Math.sqrt(1-pw(1-v,2)));p.push(0);return p;});
  /* ---------- 臑当 ---------- */
  for(k=0;k<7;k++)(function(k){both('shin',M.LACQ,8,30,.022,.26,function(u,v){var a=(k-3)*.36+(u*2-1)*.140,y=lp(.05,.31,v),r=pl([[0,.052],[.18,.060],[.33,.056]],y)+.005+.0025*Math.sqrt(mx(0,1-pw(u*2-1,2)));return [r*S(a),y,r*C(a),pw(ab(u*2-1),6)];});})(k);

  // 頂点に起こす
  return P.map(function(g){var n=(g.nu+1)*(g.nv+1),p=new Float32Array(n*3),x=new Float32Array(n*4),i=0;for(var b=0;b<=g.nv;b++)for(var a=0;a<=g.nu;a++,i++){var u=a/g.nu,v=b/g.nv,q=g.f(u,v);p[i*3]=q[0];p[i*3+1]=q[1];p[i*3+2]=q[2];x[i*4]=u*g.su;x[i*4+1]=v*g.sv;x[i*4+2]=q[3]||0;x[i*4+3]=q[4]||0;}
    return {bone:g.bone,mat:g.mat,nu:g.nu,nv:g.nv,p:p,x:x};});
}
root.Armor={build:build,M:M};
if(typeof module!=='undefined')module.exports=root.Armor;
})(typeof window!=='undefined'?window:globalThis);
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
  // 鎧の下に着る布（胴の内側）
  part('torso',5,30,64,0,function(u,th){var p=sup(th,2.35);var f=.03*fbm(th*2.2+7,u*6);return [p[0]*(1+f),p[1]*(1+f),.5];});
  // 籠手の布：肩から手首まで
  ['L','R'].forEach(function(s,q){part('arm'+s,11,110,64,8,function(u,th){var p=sup(th,2);var el=Math.exp(-Math.pow((u-.52)/.10,2));
    var f=.085*el*(rid(u*34+1.6*Math.sin(th+q)+1.5*fbm(th*1.3,q*3))-.5)+.030*fbm(th*1.7+q*5,u*9)+.045*(rid(u*17+1.6*Math.sin(th*1.0+q*2)+2.2*fbm(th*.9+q,u*3))-.5);var k=1+f;return [p[0]*k,p[1]*k,clamp(.80+f*5,.3,1)];});});
  // 上帯
  part('obi',3,18,96,2,function(u,th){var p=sup(th,2.4);var f=.020*(rid(u*9.4+.35*fbm(th*2,1))-.5)+.008*fbm(th*3,u*3);var b=Math.sin(u*3.1416);var k=1+f+.05*Math.pow(b,.35);return [p[0]*k,p[1]*k,clamp(.7+f*9,.2,1)];});
  // 小袴（左右）：ひざ下で絞る
  ['L','R'].forEach(function(s,q){part('leg'+s,7,70,110,1,function(u,th){var p=sup(th,2.1);
    var w=th+.2*fbm(u*1.8+q*5,th*.8);var f=.045*Math.sin(w*9+2.2*fbm(u*1.6,th+q))*sst(0,.4,u)*(1+.6*sst(.7,1,u))+.030*fbm(th*1.4+q*9,u*3.1)+.028*Math.sin(u*17+3.2*fbm(th*.8+q,u*1.5)+Math.sin(th))*sst(.45,.85,u);
    var k=1+f;return [p[0]*k,p[1]*k,clamp(.62+f*3,.12,1)];});});
  part('neck',3,8,28,9,function(u,th){return sup(th,2).concat(.3);});
  ['L','R'].forEach(function(s,q){part('shin'+s,4,24,30,8,function(u,th){var p=sup(th,2);var k=1+.02*(rid(u*26+.5*Math.sin(th))-.5);return [p[0]*k,p[1]*k,.6];});part('foot'+s,5,18,24,2,function(u,th){var p=sup(th,2.4);var k=Math.sqrt(clamp(1-Math.pow(u*2-1,6),0,1));return [p[0]*k,p[1]*k,.6];});});
  part('saya',6,40,20,7,function(u,th){var p=sup(th,2.3);var k=u<.012?.02:u>.985?.7:1;return [p[0]*k,p[1]*k,1];});
  part('knot',4,16,26,2,function(u,th){var p=sup(th,2.6);var k=(1+.09*fbm(th*2,u*5))*Math.sqrt(clamp(1-Math.pow(u*2-1,4),0,1));return [p[0]*k,p[1]*k,.85];});
  ['L','R'].forEach(function(s,q){part('cord'+s,6,30,12,2,function(u,th){return sup(th,3).concat(.9);});});
}
/* 甲冑：形は armor.js の式から。骨ごとに動く硬い板の集まり */
var BN=['chest','head','sodeR','sodeL','uarmR','uarmL','farmR','farmL','handR','handL','haiR','haiL','shinR','shinL','elbR','elbL','kus0','kus1','kus2','kus3','kus4','kus5','kus6'];
function buildArmor(){
  var A=Armor.build(),nv=0,ni=0;A.forEach(function(g){nv+=g.p.length/3;ni+=g.nu*g.nv*6;});
  var buf=new ArrayBuffer(nv*40),f=new Float32Array(buf),c=new Int8Array(buf),ix=new Uint32Array(ni),o=0,q=0,lo=[];
  A.forEach(function(g){var w=g.nu+1,h=g.nv+1,p=g.p,n=new Float32Array(p.length);
    function P(i,j,k){return p[(j*w+i)*3+k];}
    var cu=Math.hypot(P(0,h>>1,0)-P(g.nu,h>>1,0),P(0,h>>1,1)-P(g.nu,h>>1,1),P(0,h>>1,2)-P(g.nu,h>>1,2))<1e-5;
    // 面積つきの面法線を集める
    function tri(A,B,C){var x=A*3,y=B*3,z=C*3,ux=p[y]-p[x],uy=p[y+1]-p[x+1],uz=p[y+2]-p[x+2],vx=p[z]-p[x],vy=p[z+1]-p[x+1],vz=p[z+2]-p[x+2],nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;n[x]+=nx;n[x+1]+=ny;n[x+2]+=nz;n[y]+=nx;n[y+1]+=ny;n[y+2]+=nz;n[z]+=nx;n[z+1]+=ny;n[z+2]+=nz;}
    var a,b,d,e,sx=g.nu%2||g.nu<12?1:2,sy=g.nv%2||g.nv<8?1:2;
    for(var j=0;j<g.nv;j++)for(var i=0;i<g.nu;i++){a=j*w+i;b=a+1;d=a+w;e=d+1;tri(a,b,d);tri(b,e,d);ix[q++]=o+a;ix[q++]=o+b;ix[q++]=o+d;ix[q++]=o+b;ix[q++]=o+e;ix[q++]=o+d;
      if(i%sx===0&&j%sy===0){b=a+sx;d=a+w*sy;e=d+sx;lo.push(o+a,o+b,o+d,o+b,o+e,o+d);}}
    if(cu)for(j=0;j<h;j++){a=j*w*3;b=(j*w+g.nu)*3;for(var k=0;k<3;k++){n[a+k]+=n[b+k];n[b+k]=n[a+k];}}
    for(i=0;i<w*h;i++){var l=Math.hypot(n[i*3],n[i*3+1],n[i*3+2])||1,v=o+i;f[v*10]=p[i*3];f[v*10+1]=p[i*3+1];f[v*10+2]=p[i*3+2];f[v*10+3]=g.x[i*4];f[v*10+4]=g.x[i*4+1];f[v*10+5]=g.x[i*4+2];f[v*10+6]=g.x[i*4+3];f[v*10+7]=g.mat+BN.indexOf(g.bone)*32;c[v*40+32]=n[i*3]/l*127;c[v*40+33]=n[i*3+1]/l*127;c[v*40+34]=n[i*3+2]/l*127;}
    o+=w*h;});
  return {v:buf,i:ix,n:nv,lo:new Uint32Array(lo)};
}
/* 自分の袖 */
function buildCuff(){var v=[],ix=[],nu=72,nw=26;for(var j=0;j<=nw;j++)for(var i=0;i<=nu;i++){v.push.apply(v,cf(i/nu,j/nw));}
  function cf(u,w){var a=u*6.2831853,o=w<.22?(w/.22):1,l=w<.22?0:(w-.22)/.78;var inn=w<.16;var r=.0445+.012*l+(inn?-.004:0)+.0022*Math.sin(clamp((w-.10)/.14,0,1)*3.14)+(.0045*(rid(a*1.5+2.2*fbm(l*3,a)+l*5)-.5)+.004*fbm(a*1.3,l*4))*sst(.1,.35,w);var y=-.100-.185*l+(inn?-.03*(1-w/.16):0)+.003*Math.sin(a+1);var ax=[-.10,-1,-.03];var k=(-y-.0605);return [ax[0]*k+r*1.05*Math.cos(a),y,ax[2]*k+r*1.18*Math.sin(a),u,w,inn?.25:clamp(.85+.3*fbm(a,l*4),0,1)];}
  var n=(nu+1)*(nw+1),N=new Float32Array(n*3),w=nu+1;for(j=0;j<nw;j++)for(i=0;i<nu;i++){var a=j*w+i,t=[[a,a+1,a+w],[a+1,a+w+1,a+w]];t.forEach(function(q){ix.push(q[0],q[1],q[2]);var p=q.map(function(k){return [v[k*6],v[k*6+1],v[k*6+2]];}),m=cross(sub(p[1],p[0]),sub(p[2],p[0]));q.forEach(function(k){N[k*3]+=m[0];N[k*3+1]+=m[1];N[k*3+2]+=m[2];});});}
  var out=new Float32Array(n*9);for(i=0;i<n;i++){var m=nrm([N[i*3],N[i*3+1],N[i*3+2]]);out.set([v[i*6],v[i*6+1],v[i*6+2],m[0],m[1],m[2],v[i*6+3],v[i*6+4],v[i*6+5]],i*9);}
  return {v:out,i:new Uint16Array(ix)};}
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
VS.body=LOFT+'uniform sampler2D AO;uniform float e1;uniform int a0;float aof(int i){ivec2 z=textureSize(AO,0);ivec2 q=ivec2(i%z.x,i/z.x);return mix(texelFetch(AO,q,0).r,texelFetch(AO,q+ivec2(0,z.y/2),0).r,e1);}uniform mat4 LP;out vec3 P,Nn;out vec4 m;out vec4 lp;void main(){loft(P,Nn);m=aM;m.w*=aof(gl_VertexID+a0);lp=LP*vec4(P+Nn*.006,1);gl_Position=VP*vec4(P,1);}';
VS.blade='layout(location=0) in vec3 a;layout(location=1) in vec3 b;layout(location=2) in vec4 c;uniform mat4 VP,M,LP;out vec3 P,Nn,Ty,L;out vec4 m;void main(){P=(M*vec4(a,1)).xyz;Nn=mat3(M)*b;Ty=mat3(M)*vec3(0,1,0);m=c;L=a;gl_Position=VP*vec4(P,1);}';
var BON='layout(location=0) in vec3 a;layout(location=1) in vec4 x;layout(location=2) in float mb;layout(location=3) in vec3 nn;uniform mat4 VP;uniform mat4 Bm[23];';
VS.dArm=BON+'void main(){int b=int(mb+.5)/32;gl_Position=VP*(Bm[b]*vec4(a,1));}';
var AOF='uniform sampler2D AO;uniform float e1;float aof(int i){ivec2 z=textureSize(AO,0);ivec2 q=ivec2(i%z.x,i/z.x);return mix(texelFetch(AO,q,0).r,texelFetch(AO,q+ivec2(0,z.y/2),0).r,e1);}';
VS.arm=BON+AOF+'uniform mat4 LP;out vec3 P,Nn,L;out vec4 q;out float ao;flat out int k;flat out int bn;out vec4 lp;void main(){int i=int(mb+.5);bn=i/32;k=i-bn*32;P=(Bm[bn]*vec4(a,1)).xyz;Nn=mat3(Bm[bn])*nn;L=a;q=x;ao=aof(gl_VertexID);lp=LP*vec4(P+normalize(Nn)*.006,1);gl_Position=VP*vec4(P,1);}';
var HA='layout(location=0) in vec3 a;layout(location=1) in vec3 b;layout(location=2) in vec2 c;layout(location=3) in vec3 na;layout(location=4) in vec3 nb;layout(location=5) in vec2 oc;uniform mat4 VP,M;uniform float mo,mx;vec3 ps(){vec3 p=mix(a,b,mo)*.00001;p.x*=mx;return p;}';
VS.dHand=HA+'void main(){gl_Position=VP*(M*vec4(ps(),1));}';
VS.hand=HA+'uniform mat4 LP;out vec3 P,Nn,L;out vec2 uv;out float ao;out vec4 lp;void main(){L=ps();P=(M*vec4(L,1)).xyz;vec3 n=normalize(mix(na,nb,mo));n.x*=mx;Nn=mat3(M)*n;uv=c;ao=mix(oc.x,oc.y,mo);lp=LP*vec4(P+normalize(Nn)*.0062,1);gl_Position=VP*vec4(P,1);}';
VS.glove=VS.hand;
VS.cuff='layout(location=0) in vec3 a;layout(location=1) in vec3 b;layout(location=2) in vec3 c;uniform mat4 VP,M,LP;uniform float mx;out vec3 P,Nn;out vec4 m;out vec4 lp;void main(){vec3 k=vec3(mx,1,1);P=(M*vec4(a*k,1)).xyz;Nn=mat3(M)*(b*k);m=vec4(c.x*6.2831853,c.y,9.,c.z);lp=LP*vec4(P+normalize(Nn)*.006,1);gl_Position=VP*vec4(P,1);}';
VS.trail='layout(location=0) in vec4 a;uniform mat4 VP;out float k;void main(){k=a.w;gl_Position=VP*vec4(a.xyz,1);}';
VS.spark='layout(location=0) in vec4 a;layout(location=1) in vec4 b;uniform mat4 VP;uniform float asp;out vec2 q;out vec2 c;void main(){vec2 k=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;vec4 p=VP*vec4(a.xyz,1);vec2 v=b.xy;float s=length(v);vec2 d=s>.01?v/s:vec2(0,1);float l=a.w*(b.z<.5?1.6:b.z<1.5?2.:5.)+s*(b.z>1.5?.012:.004);vec2 o=d*k.y*(l+a.w)+vec2(-d.y,d.x)*k.x*a.w*2.2;p.xy+=o*vec2(1./asp,1.)*1.7;q=k;c=b.zw;gl_Position=p;}';
/* 共通の光：左手前のかがり火（影つき）、うしろの月、夜空 */
var LIGHT=`uniform vec3 eye,fire;uniform float fl,t,cut;uniform sampler2DShadow Sh;uniform sampler2D N,BD;uniform vec2 res,bgk,bgo;
const vec3 FC=vec3(1.,.47,.17),MC=vec3(.62,.78,1.),MD=vec3(.11,.42,-.90);
float shad(vec4 lp){vec3 q=lp.xyz/lp.w*.5+.5;if(q.x<0.||q.x>1.||q.y<0.||q.y>1.||q.z>1.)return 1.;float s=0.;float a=fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))))*6.28;mat2 R=mat2(cos(a),sin(a),-sin(a),cos(a));vec2 o[9]=vec2[9](vec2(.2,.1),vec2(-.6,.5),vec2(.5,-.8),vec2(-.3,-.7),vec2(.9,.4),vec2(-.95,-.1),vec2(.25,.85),vec2(-.35,.0),vec2(.55,-.25));for(int i=0;i<9;i++)s+=texture(Sh,vec3(q.xy+R*o[i]*.0032,q.z-.0007));return mix(.26,1.,s/9.);}
vec3 skyc(vec3 d){float h=clamp(d.y,0.,1.);vec3 c=mix(vec3(.055,.078,.125),vec3(.012,.020,.045),sqrt(h));float m=max(dot(d,normalize(MD)),0.);c+=MC*(pow(m,6.)*.10+pow(m,60.)*.5);if(d.y<0.)c=mix(c,vec3(.020,.017,.012),smoothstep(0.,-.25,d.y));return c;}
vec4 outc(vec3 c,vec3 P){float a=1.;vec2 q=gl_FragCoord.xy/res*2.-1.;vec2 b=q*bgk+bgo+.5;b.y=1.-b.y;float d=texture(BD,b).r;d*=d*30.;a=smoothstep(-.70,-.40,d+P.z);
 float fog=1.-exp(-max(0.,-P.z-1.)*.05);c=mix(c,vec3(.028,.038,.060),fog);return vec4(sqrt(clamp(c/4.,0.,1.))*a,a);}
`;
var SHB=`in vec3 P,Nn;in vec4 m;in vec4 lp;out vec4 o;
vec3 lit(vec3 al,vec3 n,vec3 v,float ao,float rough,float spec,float trans,float fuzz){
 vec3 lf=fire-P;float d2=dot(lf,lf);vec3 l=lf/sqrt(d2);float s=shad(lp);float nl=dot(n,l);float w=clamp((nl+.12)/1.12,0.,1.);vec3 h=normalize(l+v);
 float att=5.2*fl/(d2+.25);vec3 c=al*FC*w*s*att*mix(.55,1.,ao);c+=FC*spec*pow(max(dot(n,h),0.),rough)*s*att*step(0.,nl);
 vec3 ml=normalize(MD);float mn=dot(n,ml),fr=pow(1.-clamp(dot(n,v),.2,1.),3.);c+=al*MC*(max(mn,0.)*1.5+trans*max(-mn,0.)*.5)*ao;c+=MC*fr*smoothstep(-.35,.6,mn)*(.10+fuzz)*ao*ao*smoothstep(.2,.5,ao);
 vec3 am=mix(vec3(.030,.026,.022),vec3(.075,.10,.155),n.y*.5+.5);c+=al*am*ao*ao*1.5;c+=al*vec3(.09,.040,.016)*fl*max(-n.y*.5+.5,0.)*ao;return c;}
`;

var MET=`
vec3 env(vec3 d,float r){vec3 c=skyc(d)*mix(2.1,1.5,r);vec3 lf=normalize(fire-P);float f=max(dot(d,lf),0.);c+=FC*fl*(pow(f,mix(260.,10.,sqrt(r)))*mix(9.,.7,sqrt(r))+pow(f,6.)*.22);float g=smoothstep(.30,-.05,abs(d.y-.02));c+=vec3(.085,.10,.125)*g;return c;}
float ggx(vec3 n,vec3 h,float r){float a=r*r,d=dot(n,h);float k=a*a-1.;d=d*d*k+1.;return a*a/(3.1416*d*d);}
float pat(float x,float w){return mix(1.,x,w);}
float fw(float f){return clamp(1.4-2.6*f,0.,1.);}
vec3 bumpN(vec3 n,float h,float k){vec3 dx=dFdx(P),dy=dFdy(P),r1=cross(dy,n),r2=cross(n,dx);float det=dot(dx,r1);vec3 g=sign(det)*(dFdx(h)*r1+dFdy(h)*r2);return normalize(abs(det)*n-g*k);}
/* F0=反射の色, ro=ざらつき */
vec3 shade(vec3 al,vec3 F0,float ro,vec3 n,vec3 v,float ao,float s,float wrap){vec3 lf=fire-P;float d2=dot(lf,lf);vec3 l=lf/sqrt(d2),h=normalize(l+v);float nl=dot(n,l),nv=max(dot(n,v),.14);float at=5.2*fl/(d2+.25);
 float w=clamp((nl+wrap)/(1.+wrap),0.,1.);vec3 c=al*FC*w*s*at*mix(.45,1.,ao);vec3 F=F0+(1.-F0)*pow(1.-max(dot(h,v),0.),5.);c+=FC*at*s*F*min(ggx(n,h,ro)*.25,14.)*max(nl,0.)*1.1;
 vec3 ml=normalize(MD);float mn=dot(n,ml);vec3 h2=normalize(ml+v);c+=MC*(al*max(mn,0.)*1.5+F0*min(ggx(n,h2,max(ro,.25))*.2,3.)*max(mn,0.))*ao;
 vec3 r=reflect(-v,n);vec3 Fe=F0+(max(vec3(1.-ro),F0)-F0)*pow(1.-nv,5.);c+=env(r,ro)*Fe*ao*ao*.9;
 c+=al*mix(vec3(.030,.026,.022),vec3(.075,.10,.155),n.y*.5+.5)*ao*1.5;c+=al*vec3(.09,.040,.016)*fl*max(-n.y*.5+.5,0.)*ao;return c;}
`;
var KEBIKI=`
/* 威し糸：u=横(m) v=縦(m) e=下端の漆。x=色 w=高さ */
vec4 lace(float u,float v,float e,out float lac){float c=u/.0046,fu=fwidth(c),ph=fract(c)-.5,id=floor(c);float w=fw(fu);
 float round_=sqrt(max(0.,1.-ph*ph*3.6));float br=v/.0034+abs(ph)*1.7;float fb=fw(fwidth(br));float tw=.5+.5*sin(br*6.2832);
 vec4 nz=texture(N,vec2(u*2.1,v*1.3)),ny=texture(N,vec2(id*.137,v*3.+id*.31));
 vec3 col=mix(vec3(.150,.0085,.0075),vec3(.33,.026,.018),ny.g*.6+nz.r*.5);col*=mix(.72,.38+.62*round_,w)*mix(.8,.62+.38*tw,fb*w);
 col=mix(col,vec3(.22,.075,.045),smoothstep(.60,.85,nz.g)*.35);// 日に焼けたところ
 lac=smoothstep(.35,.55,e);return vec4(col,(round_*.0011+tw*.00022*fb)*w*(1.-lac));}`;
var FS={};
FS.dArm=FS.dHand='void main(){}';
FS.arm=LIGHT+`in vec3 P,Nn,L;in vec4 q;in float ao;flat in int k;flat in int bn;in vec4 lp;out vec4 o;`+MET+KEBIKI+`
void main(){vec3 v=normalize(eye-P),n=normalize(Nn),ng=cross(dFdx(P),dFdy(P));if(dot(ng,v)<0.)ng=-ng;if(dot(n,ng)<0.)n=-n;float A=ao;vec3 al=vec3(.01),F0=vec3(.045);float ro=.4,wr=0.,h=0.,hk=.8;float u=q.x,w=q.y,e=q.z;
 if(k==2){u=L.x+L.z*.7;w=L.y+L.z*.3;}vec4 a=texture(N,vec2(u*3.1+float(bn)*.17,w*3.1)),b=texture(N,vec2(u,w)*23.+.3),c=texture(N,vec2(u,w)*71.);vec3 add_=vec3(0);
 if(k==0){ // 黒漆：深い黒に鋭いつや。角は下の朱や金地がのぞく
  al=mix(vec3(.0055,.0045,.0045),vec3(.016,.010,.008),a.g);F0=vec3(.050);ro=.17+.16*b.g+.15*smoothstep(.55,.8,a.r);float wo=smoothstep(.35,.95,e+(b.b-.5)*.9);al=mix(al,vec3(.115,.045,.022),wo*.75);ro=mix(ro,.42,wo);
  float sc=smoothstep(.80,.92,c.a*.5+b.a*.6);al=mix(al,vec3(.08,.045,.028),sc*.5);h=(b.g*.35+a.b*.8)*.0007;}
 else if(k==1){ // 鉄錆地：細かく打たれた鉄。出っ張りはこすれて光る
  float hi=e;al=mix(vec3(.012,.0095,.0085),vec3(.040,.024,.017),a.g*a.g*.9+b.g*.35);F0=mix(vec3(.115,.108,.102),vec3(.36,.335,.31),clamp(hi*.8+smoothstep(.62,.85,b.b)*.35,0.,1.));ro=mix(.50,.34,hi)+.16*(b.a-.5);al*=mix(1.,.6,hi);h=(b.g*.7+c.g*.35)*.0011;
  float gr=smoothstep(.65,.20,A);al=mix(al,vec3(.05,.022,.012),gr*.6);F0*=1.-.6*gr;if(q.w>0.){al=mix(al,vec3(.17,.012,.008),q.w);F0=mix(F0,vec3(.05),q.w);ro=mix(ro,.22,q.w);A=mix(A,A*.55+.10,q.w);}}
 else if(k==2){ // 金：古びて谷に煤がたまる
  float pa=smoothstep(.75,.25,A+(b.g-.5)*.5)*.8+smoothstep(.55,.80,a.r)*.35;pa=clamp(pa,0.,1.);F0=mix(vec3(.90,.60,.26),vec3(.16,.095,.045),pa);al=mix(vec3(.06,.032,.008),vec3(.030,.018,.010),pa);ro=mix(.27,.55,pa)+.10*(b.b-.5);h=b.g*.00035;}
 else if(k==3){float lc;vec4 k4=lace(u,w,e,lc);al=mix(k4.rgb,vec3(.007,.0055,.005),lc);F0=vec3(.045);ro=mix(.62,.20+.15*b.g,lc);wr=mix(.25,0.,lc);h=k4.a+lc*b.g*.0002;
  float wo=smoothstep(.93,1.,e)*smoothstep(.45,.75,b.g);al=mix(al,vec3(.17,.085,.03),wo*.6);}
 else if(k==4){ // 胴：黒漆の板を朱の糸で菱にとじる
  float y=(q.w-.03)/.0505,f=fract(y);al=mix(vec3(.0055,.0045,.0045),vec3(.018,.011,.009),a.g);ro=.16+.14*b.g+.12*smoothstep(.55,.8,a.r);h=(b.g*.3+a.b)*.0008;
  float ed=smoothstep(.10,.02,f)*step(.5,y);al=mix(al,vec3(.10,.045,.022),ed*smoothstep(.35,.7,b.g)*.8);A*=mix(1.,.55,smoothstep(.82,.99,f));
  float px=u/.0300,x=(fract(px)-.5)*.0300,yy=(f-.5)*.0505;float m=0.,hh=0.;
  for(int i=0;i<2;i++){float g=float(i)*2.-1.;float d=abs(x-g*.0042-.0*yy);float in_=smoothstep(.0255,.0225,abs(yy));float r=1.-smoothstep(.0017,.0024,d);m=max(m,r*in_);hh=max(hh,sqrt(max(0.,1.-d*d/5.0e-6))*in_);}
  float yk=yy+.0165;float cr=min(abs(x-yk*1.0),abs(x+yk*1.0));float ic=smoothstep(.0085,.0070,abs(x));m=max(m,(1.-smoothstep(.0014,.0022,cr))*ic*step(abs(yk),.009));
  if(q.w<.036||e>.02)m=0.;vec4 ny=texture(N,vec2(u*9.,w*30.));vec3 it=mix(vec3(.17,.010,.008),vec3(.36,.028,.018),ny.g)*(.65+.35*sin(w*1850.)*fw(fwidth(w*294.)));al=mix(al,it,m);ro=mix(ro,.62,m);wr=.25*m;F0=vec3(.05);h+=hh*.0011;}
 else if(k==5){float br=u*140.;float s=sin((br+w*52.)*3.14)*sin((br-w*52.)*3.14);float f=fw(fwidth(br)*1.2);al=mix(vec3(.17,.011,.008),vec3(.42,.035,.020),.5+.5*s*f)*(.7+.6*a.g);ro=.6;wr=.3;h=s*.0005*f;}
 else if(k==6){ // 絵革：藍地に小花
  vec2 g=vec2(u,w)/.0125;vec2 id=floor(g);g.x+=mod(id.y,2.)*.5;vec2 p=fract(g)-.5;float r=length(p),an=atan(p.y,p.x);float fl_=smoothstep(.36,.30,r/(.72+.28*abs(cos(an*2.5))))*smoothstep(.07,.10,r)+smoothstep(.05,.03,r);al=mix(vec3(.012,.020,.045),vec3(.42,.36,.26),fl_*.85)*(.6+.7*a.g);al=mix(al,vec3(.05,.03,.02),smoothstep(.55,.8,b.g)*.5);ro=.5;h=b.g*.0006;}
 else if(k==7){al=mix(vec3(.20,.098,.058),vec3(.27,.145,.088),a.g);float sk=smoothstep(.014,.0,abs(abs(L.x)-.031)-.008)*smoothstep(.010,.0,abs(L.y-.1235)-.004);al=mix(al,vec3(.15,.062,.042),sk*.8);
  float by=L.y-.1395-.0035*sin(clamp((abs(L.x)-.012)/.045,0.,1.)*3.14);float br=smoothstep(.0052,.0,abs(by))*smoothstep(.008,.015,abs(L.x))*smoothstep(.062,.048,abs(L.x));br*=.55+.8*texture(N,vec2(L.x*46.+L.y*30.*sign(L.x),L.y*9.)).a;al=mix(al,vec3(.012,.009,.008),clamp(br,0.,1.));al=mix(al,vec3(.007,.007,.010),smoothstep(.055,.059,abs(L.x)));ro=.42;F0=vec3(.035);wr=.25;h=b.g*.0006+c.a*.0002;}
 else if(k==8){float r=w;float ir=smoothstep(.375,.355,r),pu=smoothstep(.17,.15,r);al=mix(vec3(.46,.41,.37),vec3(.085,.038,.016)*(.6+.9*texture(N,vec2(u*7.,r*.6)).a),ir);al=mix(al,vec3(.10,.03,.02),smoothstep(.36,.40,r)*0.);al=mix(al,vec3(.003),pu);al*=1.-.55*smoothstep(.30,.37,r)*ir;ro=.10;F0=vec3(.08);A=.45*A+.50;}
 else if(k==9){al=mix(vec3(.030,.026,.024),vec3(.22,.21,.20),smoothstep(.45,.95,e));ro=.42;F0=vec3(.06);wr=.35;A=max(A,.35);}
 else if(k==10){al=vec3(.125,.010,.007);ro=.30;}
 else if(k==11){float ti=floor(u/.05*9.),tv=texture(N,vec2(ti*.13+.07,.4)).a;al=vec3(.20,.165,.105)*(.55+.7*tv);F0=vec3(.17,.135,.085)*mix(.2,1.,A)*(.6+.8*tv);ro=.40+.15*b.g;}
 else if(k==12){ // 佩楯：小さな鉄板を鎖でつなぐ
  vec2 g=vec2(u/.0155,w/.0215);g.x+=mod(floor(g.y),2.)*.5;vec2 p=(fract(g)-.5)*vec2(.0155,.0215);vec2 d=abs(p)-vec2(.0066,.0095);float sd=max(d.x,d.y);float pl=smoothstep(.0006,-.0006,sd);float bz=smoothstep(.0,-.0022,sd);vec4 cl_=texture(N,vec2(u,w)*160.);al=mix(mix(vec3(.018,.022,.040),vec3(.040,.048,.080),cl_.a),vec3(.008,.006,.006),pl);F0=vec3(.05);ro=mix(.75,.24+.2*b.g,pl);h=pl*bz*.0016;wr=.2*(1.-pl);}
 h*=smoothstep(.10,.55,dot(n,v));vec3 n2=bumpN(n,h,hk);float s=shad(lp);vec3 co=shade(al,F0,clamp(ro,.08,.95),n2,v,A,s,wr);
 if(k==0||k==4)co+=env(reflect(-v,n),.03)*(.045+.75*pow(1.-max(dot(n,v),.16),5.))*A*A*.55; // うるしの表面の澄んだ映り込み
 co=min(co,vec3(3.));o=outc(co,P);}`;
FS.hand=LIGHT.replace('FC=vec3(1.,.47,.17)','FC=vec3(.95,.53,.26)')+`in vec3 P,Nn,L;in vec2 uv;in float ao;in vec4 lp;uniform sampler2D HN,HC;uniform float hold;uniform vec3 Ko,Kx,Ky;out vec4 o;`+MET+`
void main(){vec3 v=normalize(eye-P),n=normalize(Nn);float ao0=ao;vec3 kq=P-Ko;float kd=max(abs(dot(kq,Kx))-.0040,0.),ky=dot(kq,Ky);float ct=hold*exp(-kd*kd/2.6e-5)*smoothstep(.747,.715,ky);float ao=ao0*(1.-.72*ct);vec3 dx=dFdx(P),dy=dFdy(P);vec2 ux=dFdx(uv),uy=dFdy(uv);
 float dt=ux.x*uy.y-ux.y*uy.x;vec3 T=(dx*uy.y-dy*ux.y)*sign(dt),Bt=(dy*ux.x-dx*uy.x)*sign(dt);T=normalize(T-n*dot(T,n)+1e-9);Bt-=n*dot(Bt,n);Bt=normalize(Bt-T*dot(Bt,T)+1e-9);
 vec4 t0=texture(HN,uv);vec2 m=t0.rg*2.-1.;float ro=t0.b;vec3 al=texture(HC,uv).rgb;al*=al;if(max(abs(ux.x)+abs(ux.y),abs(uy.x)+abs(uy.y))>.03)m=vec2(0);
 vec3 ns=normalize(T*m.x+Bt*m.y+n*sqrt(max(.05,1.-dot(m,m)))),nb=normalize(mix(n,ns,.45));
 float nail=smoothstep(.30,.20,ro);vec3 lf=fire-P;float d2=dot(lf,lf);vec3 l=lf/sqrt(d2);float s=mix(0.,1.,shad(lp)*1.35-.35);float at=2.5*fl/(d2+.25);
 // 皮膚の下で光がにじむ：赤ほど遠くへ回りこむ
 vec3 nl=vec3(dot(nb,l),dot(normalize(mix(nb,ns,.6)),l),dot(ns,l));vec3 wd=clamp((nl+vec3(.45,.20,.12))/vec3(1.45,1.20,1.12),0.,1.);wd*=mix(wd,vec3(1.),.35);
 vec3 sv=vec3(pow(s,.55),s,pow(s,1.15));float ao2=ao*ao;vec3 aoc=vec3(pow(ao,.75),ao,pow(ao,1.1));
 vec3 c=al*FC*wd*at*sv*aoc;
 float th=pow(clamp(dot(-n,l)*.5+.5,0.,1.),2.)*pow(1.-max(dot(n,v),0.),1.6);c+=vec3(1.,.16,.045)*FC.r*th*at*.075*ao;// 指のふちが火に透ける
 vec3 h=normalize(l+v);float sl=max(dot(ns,l),0.);float F=.028+.97*pow(1.-max(dot(h,v),0.),5.);float r1=mix(ro*.78,.16,nail),r2=min(ro*1.35,.8);c+=FC*at*s*F*(ggx(ns,h,r1)*.42+ggx(ns,h,r2)*.58)*sl*.9*ao;
 vec3 ml=normalize(MD);float fr=pow(1.-clamp(dot(ns,v),.22,1.),3.);float mn=dot(ns,ml);c+=MC*(al*max(mn,0.)*1.1+fr*.13*smoothstep(-.35,.6,mn))*ao;
 vec3 r=reflect(-v,ns);c+=env(r,ro)*(.028+.35*pow(1.-max(dot(ns,v),.16),5.))*ao2*(1.+2.*nail);
 c+=al*mix(vec3(.050,.030,.022),vec3(.085,.105,.150),ns.y*.5+.5)*aoc*1.35;c+=al*vec3(.12,.05,.02)*fl*max(-ns.y*.5+.5,0.)*ao;
 o=vec4(sqrt(clamp(c/4.,0.,1.)),1);}`;
FS.glove=LIGHT+`in vec3 P,Nn,L;in vec2 uv;in float ao;in vec4 lp;out vec4 o;`+MET+`
uniform sampler2D HN,HC;
void main(){vec3 v=normalize(eye-P),n=normalize(Nn);vec3 dx=dFdx(P),dy=dFdy(P);vec2 ux=dFdx(uv),uy=dFdy(uv);float dt=ux.x*uy.y-ux.y*uy.x;vec3 T=(dx*uy.y-dy*ux.y)*sign(dt),Bt=(dy*ux.x-dx*uy.x)*sign(dt);T=normalize(T-n*dot(T,n)+1e-9);Bt-=n*dot(Bt,n);Bt=normalize(Bt-T*dot(Bt,T)+1e-9);vec2 m=texture(HN,uv).rg*2.-1.;if(max(abs(ux.x)+abs(ux.y),abs(uy.x)+abs(uy.y))>.05)m=vec2(0);n=normalize(n+T*m.x*1.5+Bt*m.y*1.5);vec4 a=texture(N,uv*3.),b=texture(N,uv*9.),c=texture(N,uv*46.);// 弓懸（革の手袋）
 vec3 al=mix(vec3(.022,.0125,.0085),vec3(.060,.032,.018),a.g*.25+.30);al=mix(al,vec3(.10,.056,.032),smoothstep(.75,1.,ao)*.35);al*=mix(.25,1.,smoothstep(.10,.65,ao));float h=b.g*.0007+c.g*.00016;
 vec3 n2=bumpN(n,h,.8);vec3 co=shade(al,vec3(.045),.52+.14*c.a,n2,v,ao,shad(lp),.12);o=outc(co,P);}`;
FS.dBody='void main(){}';FS.dRigid=FS.dBody;
FS.body=LIGHT+SHB+`void main(){vec3 v=normalize(eye-P),n=normalize(Nn);if(!gl_FrontFacing&&m.z<-1.)n=-n;if(dot(n,v)<-.2)n=-n;float th=m.x,u=m.y,ao=m.w;int k=int(m.z+.5);
 vec2 q=vec2(th*1.3,u*4.);vec4 a=texture(N,q*.5),b=texture(N,q*2.7+.3);vec3 dx=dFdx(P),dy=dFdy(P);vec3 al;float ro=18.,sp=.012,tr=.25,fz=.10;
 float bump=0.;
 if(k==0){al=mix(vec3(.020,.028,.052),vec3(.050,.066,.110),a.g*.8+.2*b.a);al*=.75+.5*b.b;float wv=texture(N,vec2(th*40.,u*150.)).a;al*=.80+.4*wv;bump=(b.b*.6+wv*.25)*.0016;}
 else if(k==1){float st=smoothstep(.62,.9,sin(th*110.)*.5+.5);al=mix(vec3(.018,.019,.028),vec3(.036,.038,.052),.3+.4*a.g);al*=.7+.5*b.b;al*=.86+.2*texture(N,vec2(th*30.,u*60.)).a;bump=b.b*.0004;}
 else if(k==2){al=mix(vec3(.105,.104,.104),vec3(.165,.163,.158),a.g);al*=.88+.16*texture(N,vec2(th*60.,u*30.)).a;bump=b.b*.0003;if(P.y<.14)al*=vec3(.24,.19,.15);}
 else if(k==8){ // 籠手の布：藍の緞子に金糸の亀甲、ひじ回りは鎖
  vec2 g=vec2(th*9.5,u*62.);vec2 r=vec2(1.,1.732),hh=r*.5;vec2 A=mod(g,r)-hh,B=mod(g-hh,r)-hh;vec2 G=dot(A,A)<dot(B,B)?A:B;G=abs(G);float hx=max(dot(G,normalize(r)),G.x);float ln=smoothstep(.055,.025,abs(hx-.40))+smoothstep(.12,.09,length(G));float ff=clamp(1.3-4.*fwidth(g.y),0.,1.);
  al=mix(vec3(.012,.018,.042),vec3(.030,.040,.080),a.g*.7+b.a*.3);al=mix(al,vec3(.17,.105,.036)*(.7+.6*b.b),ln*.50*ff);al*=.75+.5*texture(N,vec2(th*30.,u*130.)).a;bump=b.b*.0010;sp=.03;ro=20.;
  float ch=smoothstep(.02,.10,u)*smoothstep(.66,.61,u);if(ch>0.){vec2 c2=vec2(th*20.,u*150.);vec2 f=fract(c2)-.5;float rg=smoothstep(.16,.08,abs(length(f)-.34));float f2=clamp(1.4-2.4*fwidth(c2.y),0.,1.);al=mix(al,mix(vec3(.010,.0095,.010),vec3(.050,.046,.044),mix(.4,rg,f2)),ch);sp=mix(sp,.20*mix(.6,rg*1.4,f2),ch);ro=34.;bump=mix(bump,rg*.0010*f2,ch);}}
 else if(k==9){al=mix(vec3(.030,.036,.060),vec3(.062,.074,.112),a.g*.7+.3*b.b);float wv=sin(u*900.)*.5+.5;al*=.82+.25*texture(N,vec2(th*26.,u*95.)).a;bump=(b.b*.7+b.a*.4)*.0009;fz=.12;}
 else if(k==4){al=vec3(.42,.235,.15)*(.8+.4*a.g);ro=22.;sp=.03;tr=0.;fz=.05;if(u>.68){al=mix(vec3(.030,.038,.062),vec3(.060,.072,.105),b.b);bump=b.a*.0012;}}
 else if(k==5){al=vec3(.38,.37,.34)*(.75+.4*a.g);}
 else if(k==6){o=outc(vec3(.0035,.003,.003),P);return;}
 else{al=vec3(.010,.008,.008);ro=130.;sp=.9;tr=0.;fz=.02;}
 bump*=smoothstep(.12,.6,dot(n,v));vec3 r1=cross(dy,n),r2=cross(n,dx);float det=dot(dx,r1);vec3 sg=sign(det)*(dFdx(bump)*r1+dFdy(bump)*r2);n=normalize(abs(det)*n-sg*.72);
 vec3 c=lit(al,n,v,ao,ro,sp,tr,fz);c=min(c,vec3(1.1));if(k==7)c+=skyc(reflect(-v,n))*.22;
 if(k==1||k==0)c*=mix(1.,.45,smoothstep(.35,0.,P.y));o=outc(c,P);}`;
FS.cuff=FS.body;
FS.blade=LIGHT+`in vec3 P,Nn,Ty,L;in vec4 m;uniform float glint,hold,gk;out vec4 o;
vec3 env(vec3 d,float r){vec3 c=skyc(d)*2.1;vec3 lf=normalize(fire-P);float f=max(dot(d,lf),0.);c+=FC*fl*(pow(f,mix(260.,14.,r))*mix(9.,1.5,r)+pow(f,8.)*.32);float g=smoothstep(.25,-.05,abs(d.y-.02));c+=vec3(.11,.13,.16)*g;return c;}
void main(){vec3 v=normalize(eye-P),n=normalize(Nn);if(dot(n,v)<0.)n=-n;int k=int(m.z+.5);vec3 c;
 if(k==0){float s=m.x,q=m.y;vec4 a=texture(N,vec2(s*7.,q*.35)),b=texture(N,vec2(s*46.,q*2.2)),e=texture(N,vec2(s*2.,q*9.));
  // 研ぎ：長手方向のごく細い筋と地鉄
  float nk=smoothstep(2.4,1.1,-P.z);vec3 sd=normalize(cross(n,Ty));n=normalize(n+sd*(((e.a-.5)*.022+(a.g-.5)*.012)*nk)+Ty*(b.b-.5)*.004*nk);
  vec3 r=reflect(-v,n);float hw=.705+.050*sin(s*46.+3.*a.r)+.030*sin(s*97.+1.)+.05*(a.g-.5);if(s>.945)hw=mix(hw,.86,smoothstep(.945,.985,s));
  float ha=smoothstep(hw-.030,hw+.022,q);float nie=smoothstep(.10,.0,abs(q-hw))*smoothstep(.45,.8,b.a);
  float fr=.60+.40*pow(1.-max(dot(n,v),.16),5.);vec3 ji=mix(env(r,.10),vec3(dot(env(r,.35),vec3(.33))),.45)*vec3(.86,.90,.95)*fr*(.80+.35*(b.g-.5)*(1.-step(q,.36)));
  vec3 lf=fire-P;float d2=dot(lf,lf);float nl=max(dot(n,normalize(lf)),0.);vec3 fro=(env(n,.9)*.55+env(r,.55)*.55)*vec3(.98,1.,1.04)+FC*nl*fl*.9/(d2+.3)+vec3(.045,.055,.07);
  c=mix(ji,fro*1.25,ha*.86);c+=nie*vec3(.5,.55,.62)*(.15+length(fro)*.35);
  if(q<.37)c*=.72+.22*texture(N,vec2(s*9.,q*3.)).g;{float hd=(s*BLN-(BLN-.150))/.055;c*=1.-hold*.55*exp(-hd*hd);c+=hold*vec3(.20,.075,.040)*exp(-hd*hd*.55)*fl;}c+=smoothstep(1.-max(.04,fwidth(q)*1.2),1.,q)*vec3(.30,.34,.40)*(.5+nl);c+=smoothstep(max(.03,fwidth(q)*1.5),.0,abs(q-.36))*vec3(.10,.12,.15);
  if(glint>=0.){float gd=(s-glint)*BLN;c+=vec3(1.,.98,.94)*(exp(-gd*gd*700.)*3.2*gk+exp(-gd*gd*60.)*.35*gk);}
 }else{vec3 al,r=reflect(-v,n);float sp=.3,ro=.35;
  if(k==1){float y=-m.x*118.,a=m.y;float w=a*2.;float d1=abs(fract((y+w/3.1416*1.0)*.5)-.5)*2.,d2=abs(fract((y-w/3.1416*1.0)*.5)-.5)*2.;float ito=max(smoothstep(.30,.42,d1),smoothstep(.30,.42,d2));al=mix(vec3(.26,.245,.21),vec3(.018,.020,.030),ito);al*=.7+.6*texture(N,vec2(y*1.3,a*3.)).a;sp=.05;ro=.9;}
  else if(k==2){vec2 p=L.xz/vec2(.0392,.0418);float r=length(p),an=atan(p.y,p.x);vec4 z=texture(N,L.xz*26.);al=mix(vec3(.018,.015,.013),vec3(.050,.036,.028),z.g);sp=.22+.16*smoothstep(.5,.8,z.b);ro=.45;if(L.y>-.0050){float m=abs(fract(an/1.5708)-.5);/* 透かし */if(r>.60&&r<.80&&m<.36)discard;float ri=smoothstep(.90,.93,r);al=mix(al,vec3(.30,.19,.07),ri);sp=mix(sp,.55,ri);sp*=1.-.6*smoothstep(.06,.0,min(abs(r-.58),abs(r-.82)));}}
  else{al=vec3(.40,.25,.09);sp=.7;ro=.35;}
  vec3 lf=fire-P;float d2=dot(lf,lf);c=al*FC*max(dot(n,normalize(lf)),0.)*5.*fl/(d2+.25)+al*vec3(.08,.10,.15)+env(r,ro)*sp*(k==3?vec3(1.,.72,.34):vec3(1));}
 o=outc(c,P);if(P.z>-1.5)o.a=1.,o.rgb=sqrt(clamp(c/4.,0.,1.));}`.replace(/BLN/g,'.735');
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
FS.final=`uniform sampler2D A,B;uniform float t,dim,flash,stun,asp;in vec2 uv;out vec4 o;
void main(){vec2 u=uv;vec3 c=texture(A,u).rgb;c=c*c*4.;vec3 g=texture(B,u).rgb;c+=g*g*4.*.50;
 vec2 q=uv-.5;c*=1.-1.15*dot(q*vec2(.9,1.),q*vec2(.9,1.));
 if(stun>0.){float r=length(q*vec2(asp*1.25,1.));c*=1.-stun*.72*smoothstep(.20,.70,r);float l=dot(c,vec3(.3,.55,.15));c=mix(c,l*vec3(.80,.94,1.18),stun*.40);}
 c*=1.-dim*.86;c+=flash*vec3(1.,.95,.86)*(.03+1.3*exp(-dot((uv-vec2(.5,.27))*vec2(asp,1.),(uv-vec2(.5,.27))*vec2(asp,1.))*75.));
 c=1.-exp(-c*1.55);c=pow(c,vec3(1./2.2));c=mix(c,c*c*(3.-2.*c),.62);c=pow(c,vec3(1.10));c+=(fract(sin(dot(gl_FragCoord.xy+t*37.,vec2(12.9898,78.233)))*43758.5)-.5)*.022;o=vec4(c,1);}`;
/* ---------- GL ---------- */
function sh(t,s){var o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))console.log(gl.getShaderInfoLog(o),s.slice(0,200));return o;}
function prog(n,v,f){var p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,HD+v));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,HD+f));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))console.log(n,gl.getProgramInfoLog(p));
  var u={},c=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS)||0;for(var i=0;i<c;i++){var a=gl.getActiveUniform(p,i).name;u[a.replace('[0]','')]=gl.getUniformLocation(p,a);}P[n]={p:p,u:u};}
function use(n,uni,tex){var p=P[n];gl.useProgram(p.p);var i=0,k;for(k in tex)if(p.u[k]){gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,tex[k]);gl.uniform1i(p.u[k],i++);}
  gl.activeTexture(gl.TEXTURE0);
  for(k in uni){var l=p.u[k];if(!l)continue;var v=uni[k];if(typeof v==='number')gl.uniform1f(l,v);else if(v.length===2)gl.uniform2fv(l,v);else if(v.length===3)gl.uniform3fv(l,v);else if(v.length===4)gl.uniform4fv(l,v);else gl.uniformMatrix4fv(l,false,v);}
}
function mesh(data,idx,attrs,stride){var a=gl.createVertexArray();gl.bindVertexArray(a);var b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);
  attrs.forEach(function(t,i){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,t[0],t[1],t[2],stride,t[3]);});
  var e=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,e);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,idx,gl.STATIC_DRAW);gl.bindVertexArray(null);return {a:a,b:b,at:attrs,st:stride,n:idx.length,t:idx instanceof Uint32Array?gl.UNSIGNED_INT:gl.UNSIGNED_SHORT};}
function lod(m,idx){/* 同じ頂点を粗く結んだ軽い版 */var a=gl.createVertexArray();gl.bindVertexArray(a);gl.bindBuffer(gl.ARRAY_BUFFER,m.b);m.at.forEach(function(t,i){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,t[0],t[1],t[2],m.st,t[3]);});var e=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,e);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,idx,gl.STATIC_DRAW);gl.bindVertexArray(null);return {a:a,n:idx.length,t:gl.UNSIGNED_INT};}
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
  var t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.DEPTH_COMPONENT24,2048,2048,0,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,null);texp(gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE);
  var f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,t,0);gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);T.sh={t:t,f:f};
  M.trail={a:gl.createVertexArray(),b:gl.createBuffer()};gl.bindVertexArray(M.trail.a);gl.bindBuffer(gl.ARRAY_BUFFER,M.trail.b);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,4,F,false,0,0);gl.bindVertexArray(null);
  M.spk={a:gl.createVertexArray(),b:gl.createBuffer()};gl.bindVertexArray(M.spk.a);gl.bindBuffer(gl.ARRAY_BUFFER,M.spk.b);for(var i=0;i<2;i++){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,4,F,false,32,i*16);gl.vertexAttribDivisor(i,1);}gl.bindVertexArray(null);
  var ar=buildArmor(),cu=buildCuff();M.arN=ar.n;M.arm=mesh(ar.v,ar.i,[[3,F,false,0],[4,F,false,12],[1,F,false,28],[3,gl.BYTE,true,32]],40);M.armL=lod(M.arm,ar.lo);M.cuff=mesh(cu.v,cu.i,[[3,F,false,0],[3,F,false,12],[3,F,false,24]],36);
  var left=9;function done(){if(--left===0)ready=true;}
  [['bgA','bg-light.webp'],['bgC','bg-color.webp'],['bgD','bg-depth.webp'],['bgS','bg-sky.webp'],['AO','armor-ao.webp'],['HN','hand-n.webp'],['HC','hand-c.webp']].forEach(function(a){var im=new Image();im.onload=function(){var t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,im);if(a[0]==='AO')texp(gl.NEAREST);else texp(gl.LINEAR);if(a[0][0]==='H'){gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);}T[a[0]]=t;done();};im.src=BASE+a[1];});
  [['hand','palm.bin'],['grip','grip.bin']].forEach(function(a){fetch(BASE+a[1]).then(function(r){return r.arrayBuffer();}).then(function(b){var d=new Int32Array(b,0,3),n=d[0],w=d[2],S=gl.SHORT,B=gl.BYTE,U=gl.UNSIGNED_BYTE,g=a[0]==='grip';
    M[a[0]]=mesh(new Uint8Array(b,12,n*w),new Uint16Array(b.slice(12+n*w,12+n*w+d[1]*2)),g?[[3,S,false,0],[3,S,false,0],[2,gl.UNSIGNED_SHORT,true,6],[3,B,true,10],[3,B,true,10],[2,U,true,14]]:[[3,S,false,0],[3,S,false,6],[2,gl.UNSIGNED_SHORT,true,12],[3,B,true,16],[3,B,true,19],[2,U,true,22]],w);done();});});
}
function resize(w,h){W=Math.max(8,w|0);H=Math.max(8,h|0);cv.width=W;cv.height=H;if(gl)targets();}

/* ---------- 構え ---------- */
var CAM=[0,1.05,0],PITCH=.105,TY=.6,FIRE=[-1.30,1.32,-.62];
function ik(S,Wr,a,b,pole){var d=sub(Wr,S),l=len(d);var L=Math.min(l,(a+b)*.998);var x=nrm(d);var ca=clamp((a*a+L*L-b*b)/(2*a*L),-1,1),sa=Math.sqrt(1-ca*ca);var p=nrm(sub(pole,mul(x,dot(pole,x))));return add(S,add(mul(x,a*ca),mul(p,a*sa)));}
/* s: step 0-1（踏み込み）/ raise 0-1（フェイント）/ e 0-1-（振り下ろし）/ t 秒 */
var HB={AX:nrm([0,.62,1]),C0:[.0335,.0130,0],WR:[-.0026,-.0600,-.0010]};
function xf(m,p){return [m[0]*p[0]+m[4]*p[1]+m[8]*p[2]+m[12],m[1]*p[0]+m[5]*p[1]+m[9]*p[2]+m[13],m[2]*p[0]+m[6]*p[1]+m[10]*p[2]+m[14]];}
function perp(v,a){return sub(v,mul(a,dot(v,a)));}
/* 柄を握る手の置き方：柄の周りで回し、手首が無理なくひじへ向く角度を選ぶ */
function gripM(at,ky,spine,toEl,g,tilt){ // g=1: 画面右（侍の左手） g=-1: 画面左（鏡うつし）
  var ax=HB.AX,q=nrm(perp([0,-1,0],ax)); // 手の中で「手首の方」
  var side=cross(ky,spine); // 柄に直角でもう一方
  var e=perp(toEl,ky),le=len(e);e=mul(e,1/(le||1));
  // 手の座標の基底 (ax, bk=手の甲の向き, q) → 世界 (ky, D, E)
  var E=nrm(add(spine,mul(e,.62*clamp(le*1.6,0,1))));
  var bk=[-g,0,0],D=mul(cross(E,ky),1); // 右手系を保つ
  var c=cross(q,ax);D=dot(c,bk)>0?D:mul(D,-1);
  // 振り下ろしでは手首が伸びて、柄が手のひらを斜めに通る
  if(tilt){var k2=add(mul(ky,Math.cos(tilt)),mul(E,Math.sin(tilt)));E=sub(mul(E,Math.cos(tilt)),mul(ky,Math.sin(tilt)));ky=k2;}
  // M: ax→ky, bk→D, q→E
  function col(k){var a=ax[k],b=bk[k],w=q[k];return [ky[0]*a+D[0]*b+E[0]*w,ky[1]*a+D[1]*b+E[1]*w,ky[2]*a+D[2]*b+E[2]*w];}
  var X=col(0),Y=col(1),Z=col(2),C=[HB.C0[0]*g,HB.C0[1],HB.C0[2]];
  var O=sub(at,add(add(mul(X,C[0]),mul(Y,C[1])),mul(Z,C[2])));return {m:mat4(X,Y,Z,O),D:D};
}
var BM=new Float32Array(23*16);
function setB(n,X,Y,Z,O){BM.set(mat4(X,Y,Z,O),BN.indexOf(n)*16);}
function rotA(v,a,t){var c=Math.cos(t),s=Math.sin(t);return add(add(mul(v,c),mul(cross(a,v),s)),mul(a,dot(a,v)*(1-c)));}
var SW={v:[0,0,0,0],p:[0,0,0,0]};// ゆれ：0,1=袖の外開き・前後 2,3=草摺の開き・左右
function pose(s){
  var t=s.t,br=Math.sin(t*1.7)*.006,e=s.e,e1=clamp(e,0,1),st=s.step,ra=s.raise,ms=s.miss||0;
  var i,q,root=[.02,0,lerp(-2.72,-2.16,st)+.30*ms-.05*e1*(1-ms)];
  var lean=lerp(-.045,.10,st)-ra*.17+.25*e1+.05*ms,crouch=.035+.060*st-.045*ra+.075*e1,tw=lerp(.12,-.05,st)*(1-e1)-.06*ra;
  var pel=[root[0],.965-crouch,root[2]];
  var up=[0,Math.cos(lean),Math.sin(lean)],fw=[Math.sin(tw),-Math.sin(lean)*Math.cos(tw),Math.cos(lean)*Math.cos(tw)];fw=nrm(sub(fw,mul(up,dot(fw,up))));var rt_=cross(up,fw); // rt_ = 画面の右
  function B(x,y,z){return add(add(add(pel,mul(rt_,x)),mul(up,y)),mul(fw,z));}
  var lift=1-e1;
  var shY=.405+.050*lift+br,shL=B(-.205+.012*lift,shY,.010+.055*e1),shR=B(.205-.012*lift,shY,.010+.055*e1);
  // 刀
  var c0=B(0,.44,.02);
  var ph=lerp(1.42+.10*ra,-.31+.17*ms,e1);var rad=lerp(.560,.690,e1)+.030*ra;
  var ps=lerp(2.30+.34*ra,-.44+.66*ms,Math.pow(e1,.86)*(e1<.18?e1/.18*.6+.4*(e1/.18):1));
  var side=1-sst(.0,.30,e);
  var tsu=add(c0,[-.045*side,Math.sin(ph)*rad,Math.cos(ph)*rad]);tsu[1]+=.01*Math.sin(t*1.7+.6);
  var y=nrm([-.55*side*(1-.25*st)+.012,Math.sin(ps),Math.cos(ps)]),z=[0,-Math.cos(ps),Math.sin(ps)];
  if(s.tr){tsu[0]+=.004*s.tr*Math.sin(t*61);tsu[1]+=.004*s.tr*Math.sin(t*83);y=nrm([y[0]+.008*s.tr*Math.sin(t*71),y[1]+.006*s.tr*Math.sin(t*97),y[2]]);}
  z=nrm(sub(z,mul(y,dot(y,z))));var x=cross(y,z);var ro=lerp(.10,.19,e1);var x2=add(mul(x,Math.cos(ro)),mul(z,Math.sin(ro)));z=add(mul(z,Math.cos(ro)),mul(x,-Math.sin(ro)));x=x2;
  var hw=Math.max(s.hit||0,sst(.45,1,e));if(hw){ // 挟んだ刀は手の高さに、外したときは目の前に、ぴったり合わせる
    var an_=BL-.150*(1-.93*ms),tip=add(tsu,mul(y,an_)),tg=ms?vl(s.palm,s.face,ms):s.palm;var d=sub(tg,tip);tsu=add(tsu,mul(d,.42*hw));tsu[0]=lerp(tsu[0],tg[0]*(1-ms)+tsu[0]*ms,hw);y=nrm(sub(add(tip,mul(d,hw)),tsu));z=nrm(sub(z,mul(y,dot(y,z))));x=cross(y,z);}
  var K={o:tsu,x:x,y:y,z:z};
  // 腕
  var sp=mul(z,-1),AR={};
  [['L',shL,-1,-.060],['R',shR,1,-.200]].forEach(function(a){var g=a[2],at=mad(tsu,y,a[3]);
    var pole=add(mul(rt_,g*lerp(1,.62,e1)),add(mul(fw,.30*lift+.05),mul(up,-.45-.30*e1)));
    var h,Wr=add(at,add(mul(rt_,g*.05),mul(sp,.03))),E,dl=null;for(var k=0;k<7;k++){E=ik(a[1],Wr,.285,.262,pole);var dn_=nrm(sub(E,Wr));dl=dl?nrm(vl(dl,dn_,.5)):dn_;h=gripM(at,y,sp,dl,g,.32*sst(.2,.8,e1));Wr=xf(h.m,[HB.WR[0]*g,HB.WR[1],HB.WR[2]]);}
    var rl=len(sub(Wr,a[1]));if(rl>.545){a[1]=add(a[1],mul(nrm(sub(Wr,a[1])),Math.min(rl-.545,.09)));}
    E=ik(a[1],Wr,.285,.262,pole);AR[a[0]]={S:a[1],E:E,W:Wr,D:h.D,m:h.m,g:g};});
  K.fist={R:AR.R.m,L:AR.L.m};K.reach=[len(sub(AR.L.W,AR.L.S)),len(sub(AR.R.W,AR.R.S))];
  // 胴・頭
  setB('chest',rt_,up,fw,pel);
  var ys=[.485,.41,.33,.16,.02],ax=[.070,.120,.165,.164,.150],az=[.062,.088,.110,.116,.108];
  for(i=0;i<5;i++)ring('torso',i,B(0,ys[i],0),mul(rt_,ax[i]),mul(fw,az[i]));
  var hn=lean*.25-.04*ra-.075*e1-.05*st,hy=-tw*.8;var hu=nrm([0,Math.cos(hn),Math.sin(hn)]),hf=nrm(perp([Math.sin(hy)*0,0,1],hu)),hx=cross(hu,hf);var hc=B(0,.505+.004*lift,.014);
  setB('head',hx,hu,hf,hc);
  for(i=0;i<3;i++)ring('neck',i,mad(hc,hu,-.08+.06*i),[.056,0,0],mul(hf,.058));
  ['L','R'].forEach(function(n){var a=AR[n],g=a.g,d1=nrm(sub(a.E,a.S)),d2=nrm(sub(a.W,a.E));
    // ひじの外側
    var oe=nrm(sub(mul(d1,1),mul(d2,1)));var bend=len(sub(d1,d2));
    var o1=nrm(perp(add(mul(rt_,g*.8),add(mul(oe,.55*clamp(bend,0,1)),mul(up,.12))),d1)),o2=nrm(perp(add(mul(a.D,.75),mul(oe,.65*clamp(bend,0,1))),d2)),o3=nrm(perp(oe,d2));
    setB('uarm'+n,cross(d1,o1),d1,o1,a.S);setB('farm'+n,cross(d2,o2),d2,o2,a.E);BM.set(a.m,BN.indexOf('hand'+n)*16);
    var ey=nrm(perp(add(d1,d2),oe)),ez=nrm(add(mul(oe,1),mul(o2,.25)));ey=nrm(perp(ey,ez));setB('elb'+n,cross(ey,ez),ey,ez,mad(a.E,ez,.047));
    // 布
    var l1=.285,l2=.262,tb=[-.05,.02,.10,.18,.245,.285,.325,.375,.43,.49,.562],rr=[.060,.066,.062,.056,.054,.055,.053,.050,.046,.040,.024];
    for(i=0;i<11;i++){var l=tb[i],p=l<l1?mad(a.S,d1,l):mad(a.E,d2,l-l1),w=sst(l1-.07,l1+.07,l);var dd=nrm(vl(d1,d2,w)),b1=nrm(perp(vl(o1,o2,w),dd)),b2=cross(dd,b1);p=mad(p,oe,-.010*Math.exp(-Math.pow((l-l1)/.03,2))*bend*.5);
      if(i<2){p=vl(p,B(g*.10,shY-.015,-.01),i?.10:.75);}ring('arm'+n,i,p,mul(b2,rr[i]),mul(b1,rr[i]*.95));}
    // 袖：肩から下がる。腕を上げると外へ押される
    var open=.10+.10*sst(-.35,.75,dot(d1,up))+SW.p[0]*g*0+Math.abs(SW.p[0])*.6,back=-.12*sst(-.2,.8,dot(d1,up))+SW.p[1];
    var sy=mul(up,1),sx=mul(rt_,g),sz=fw;var arD=nrm(perp(d1,fw));// 腕の外側へ板を沿わせる
    var dn=nrm(add(mul(up,-1),mul(sx,open)));dn=nrm(add(dn,mul(fw,back)));var fd=dot(d1,fw),wr_=.62*sst(.35,.95,fd);dn=nrm(add(dn,mul(fw,.22*sst(.35,.95,fd))));var zz=nrm(perp(add(mul(fw,Math.cos(wr_)),mul(sx,-Math.sin(wr_))),dn)),xx=cross(mul(dn,-1),zz);
    var ur=sst(-.3,.6,dot(d1,up));var so=add(add(add(a.S,mul(rt_,g*(.020+.002*ur))),mul(up,.030+.044*ur)),mul(fw,-.055*ur));setB('sode'+n,xx,mul(dn,-1),zz,so);
  });
  // 草摺
  [[.052,.174,.142],[.028,.172,.140],[.000,.170,.140]].forEach(function(a,i){ring('obi',i,B(0,a[0],.004),mul(rt_,a[1]),mul(fw,a[2]));});
  for(i=0;i<7;i++){var an=i*6.2831853/7,n=add(mul(rt_,Math.sin(an)),mul(fw,Math.cos(an)));var pc=add(B(0,.030,.004),add(mul(rt_,Math.sin(an)*.160),mul(fw,Math.cos(an)*.134)));
    var tl=.27+.14*st*Math.max(0,Math.cos(an))+.10*e1*Math.max(0,Math.cos(an))+SW.p[2]*(1+.25*Math.sin(i*2.1))+.012*Math.sin(t*1.6+i*1.9)-lean*Math.cos(an)*.55+(.40*st+.10*e1)*Math.max(0,-Math.sin(an))*Math.max(0,Math.cos(an)+.35);
    var gu=nrm(vl(up,[0,1,0],.35)),n2=nrm(perp(n,gu)),xk=cross(gu,n2);var y2=nrm(sub(mul(gu,Math.cos(tl)),mul(n2,-Math.sin(tl)*-1)));var zk=cross(xk,y2);setB('kus'+i,xk,y2,zk,pc);}
  // 脚
  var fz=lerp(.10,.34,st),bz=lerp(-.10,-.26,st);
  [['L',-1,fz,-.17],['R',1,bz,.19]].forEach(function(a){var g=a[1],ft=[root[0]+a[3],.0,lerp(-2.72,-2.16,st)+a[2]],hp=B(g*.088,-.02,0),an=add(ft,[0,.085,-.02]);
    var kn=ik(hp,an,.43,.40,[g*.25,0,1]);var th=nrm(sub(kn,hp)),sh=nrm(sub(kn,an));
    var us=[0,.25,.5,.75,.95,1.12,1.24],wx=[.090,.094,.096,.100,.100,.084,.060];for(var i=0;i<7;i++){var u=us[i];q=u<1?vl(hp,kn,u):vl(kn,an,u-1);var dd=nrm(vl(th,mul(sh,-1),sst(.8,1.15,u)));var b2=nrm(perp([0,0,1],dd)),b1=cross(dd,b2);q[0]+=.004*Math.sin(t*1.3+u*3+g)*u;ring('leg'+a[0],i,q,mul(b1,wx[i]),mul(b2,wx[i]*1.04));}
    var hz=nrm(perp(add(fw,mul(rt_,g*.32)),th)),hy2=mul(th,-1);setB('hai'+a[0],cross(hy2,hz),hy2,hz,add(add(hp,mul(hz,.103)),mul(th,.02)));
    var s2=nrm(perp([g*.15,0,1],sh));setB('shin'+a[0],cross(sh,s2),sh,s2,an);
    for(i=0;i<4;i++){q=mad(an,sh,.33-.125*i);ring('shin'+a[0],i,q,mul(cross(sh,s2),.056-.004*i),mul(s2,.058-.004*i));}
    for(i=0;i<5;i++){q=add(ft,[g*.012*i,.035-.004*i,-.07+.058*i]);ring('foot'+a[0],i,q,[.040+.004*(i===3),0,0],[0,.030-.004*i,.006]);}
  });
  // 鞘・結び目
  var s0=B(.146,.030,.115),s1_=B(.44,-.26,-.50);for(i=0;i<6;i++){var u3=i/5;q=vl(s0,s1_,u3);q=add(q,mul(up,-.030*Math.sin(u3*3.14)));var sd=nrm(sub(s1_,s0)),n1=nrm(cross(sd,up)),n2_=cross(sd,n1);ring('saya',i,q,mul(n1,.0145-.002*u3),mul(n2_,.0215-.003*u3));}
  for(i=0;i<4;i++){ring('knot',i,B(-.045+.03*i,.026,.150),mul(up,.019),mul(fw,.016));}
  [['L',-1],['R',1]].forEach(function(a){for(var i=0;i<6;i++){var u=i/5;var q=B(a[1]*(.014+.026*u),.018-.17*u,.163+.030*Math.sin(u*2.4)+(.010*Math.sin(t*2.1+u*3+a[1])+SW.p[2]*.1)*u);ring('cord'+a[0],i,q,mul(rt_,.0095),mul(fw,.0032));}});
  return K;
}
/* 袖と草摺のゆれ：動きの勢いを受けるばね */
var sv0=null;function springs(s,dt){var k=[s.step*.9+clamp(s.e,0,1)*1.1-s.raise*.8,clamp(s.e,0,1)*1.4+s.raise*.6,s.step*1.5+clamp(s.e,0,1)*.5-s.raise*.5,0];if(!sv0||dt<=0){sv0=k;SW.p=[0,0,0,0];SW.v=[0,0,0,0];return;}
  var n=4,h=dt/n;for(var i=0;i<4;i++){var im=(k[i]-sv0[i]);SW.v[i]+=im*[1.9,-1.6,2.1,0][i];for(var j=0;j<n;j++){SW.v[i]+=(-SW.p[i]*[190,150,130,1][i]-SW.v[i]*[7,6.5,5.5,1][i])*h;SW.p[i]+=SW.v[i]*h;}SW.p[i]=clamp(SW.p[i],-.35,.35);}sv0=k;}
/* ---------- 火の粉・すすきの穂の飛び散り ---------- */
var sp=[],trail=[],lastT=0;
function spawn(n,kind,o){for(var i=0;i<n;i++){var a=Math.random()*6.283;if(kind===0)sp.push({k:0,p:[-1.0+Math.random()*.5,.2+Math.random()*.9,-1.0-Math.random()*.9],v:[.25+Math.random()*.5,.35+Math.random()*.5,-.1],l:1.5+Math.random()*2,a:0,s:.0022+Math.random()*.002});
  else if(kind===1)sp.push({k:1,p:[o[0]+Math.cos(a)*.16,.02+Math.random()*.05,o[2]+Math.sin(a)*.12],v:[Math.cos(a)*(.4+Math.random()*1.1),.5+Math.random()*1.4,.5+Math.sin(a)*.6+Math.random()*.6],l:.5+Math.random()*.6,a:0,s:.003+Math.random()*.005});
  else sp.push({k:2,p:[o[0]+(Math.random()-.5)*.03,o[1]+(Math.random()-.5)*.05,o[2]],v:[Math.cos(a)*(.4+Math.random()*1.4),Math.sin(a)*(.4+Math.random()*1.4)+.4,.2],l:.18+Math.random()*.35,a:0,s:.0006+Math.random()*.0006});}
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
  s.palm=at(.5,s.handY-.012);s.face=add(add(mad(CAM,F,.215),mul(R,.004)),mul(U,.036));
  springs(s,dt);trail=[];if(s.eAt&&s.e>.004&&!s.hold&&!s.miss){for(var i=0;i<=13;i++){var ms=(1-i/13)*46;var sv={};for(var kk in s)sv[kk]=s[kk];sv.e=s.eAt(ms);sv.hit=0;var k0=pose(sv);trail.push([mad(k0.o,k0.y,.10),mad(k0.o,k0.y,BL),i/13]);}}
  var K=pose(s);
  // 演出の種
  if(s.step>.9&&prev.step<=.9)spawn(34,1,[-.15,0,-1.72]);prev.step=s.step;
  if(!s.ok)sp=sp.filter(function(q){return q.k!==2;});prev.ok=s.ok;
  if(Math.random()<dt*5)spawn(1,0);stepSp(dt);
  gl.bindTexture(gl.TEXTURE_2D,T.ring);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,3,160,gl.RGBA,gl.FLOAT,RD);
  var fl=.86+.09*Math.sin(t*9.1)*Math.sin(t*5.3+1)+.07*Math.sin(t*17.7+2);
  // 影
  var ctr=[0,1.12,K.o[2]*.4-1.35+(s.step*.1)],LF=nrm(sub(ctr,FIRE)),lv=lookM(FIRE,LF,[0,1,0]),LP=mm(persp(.78,.78,.35,5),lv);
  var MK=mat4(K.x,K.y,K.z,K.o);
    function hands(){var off=s.offY,out=[],fln=s.stun||0;[['L',-1],['R',1]].forEach(function(a){var g=a[1],c=s.close[a[0]],ce=c*c*(3-2*c);var xo=lerp(.30,.0,s.slide[a[0]]*.62);var p=at(.5+g*xo,s.handY+(-g<0?off:-off));
      var q=add(add(s.palm,mul(R,g*.0005)),mul(U,g*-.004));p=vl(p,q,ce);
      // 開いているときは手のひらをこちらへ少し向け、はさむと指先を前へ倒して合掌に
      var rol=lerp(.26,-.012,ce),yaw=lerp(-.24,-.08,ce),pit=lerp(.10,.16,ce),fl_=.012*Math.sin(t*1.9+g)*(1-ce);
      var X=mul(R,-g),Y=nrm(add(add(U,mul(R,g*(rol*.9+fl_))),mul(F,pit)));X=nrm(perp(X,Y));var Z=cross(X,Y);if(g>0)Z=mul(Z,1);
      // 左手（画面左）は元の形、右手は鏡うつし。どちらも手のひらが内側、親指がこちら
      var th=g<0?1:-1;var Zt=mul(F,-1);Zt=nrm(sub(perp(Zt,Y),mul(X,dot(perp(Zt,Y),X))));
      var Xr=add(mul(X,Math.cos(yaw)),mul(Zt,-Math.sin(yaw))),Zr=add(mul(Zt,Math.cos(yaw)),mul(X,Math.sin(yaw)));
      var jr=(s.tr||0)*.0016;p=add(p,[jr*Math.sin(t*67+g),jr*Math.sin(t*59+g),0]);p=add(p,add(mul(R,g*.016*fln),add(mul(U,-.014*fln),mul(F,-.030*fln))));
      var palm=lerp(.018,.0238,ce);p=add(p,add(mul(Xr,-palm),mul(Y,lerp(-.035,-.052,ce))));
      // Xr=手のひらの向き。鏡うつしの手は形の側で x を反転している
      var mx=g<0?1:-1;var XX=mul(Xr,mx);var m=mat4(XX,Y,Zr,p);out.push([m,mx,ce]);});return out;}
  var hd=hands();
  gl.enable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.disable(gl.CULL_FACE);gl.depthMask(true);
  gl.bindFramebuffer(gl.FRAMEBUFFER,T.sh.f);gl.viewport(0,0,2048,2048);gl.clear(gl.DEPTH_BUFFER_BIT);gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(2.5,6);
  use('dBody',{VP:LP},{Rg:T.ring});draw(M.body);use('dRigid',{VP:LP,M:MK,sc:1},{});draw(M.blade);use('dArm',{VP:LP,Bm:BM},{});draw(M.armL);[[K.fist.R,1],[K.fist.L,-1]].forEach(function(a){use('dHand',{VP:LP,M:a[0],mo:0,mx:a[1]},{});draw(M.grip);});hd.forEach(function(h){use('dHand',{VP:LP,M:h[0],mo:h[2],mx:h[1]},{});draw(M.hand);});
  gl.disable(gl.POLYGON_OFFSET_FILL);
  // 侍・刀・手
  gl.bindFramebuffer(gl.FRAMEBUFFER,T.ms.f);gl.viewport(0,0,W,H);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  var un={VP:VP,LP:LP,eye:CAM,fire:FIRE,fl:fl,t:t,res:[W,H],bgk:[tx/.40*.5,ty/.65*.5],bgo:[ox/.40*.5,oy/.65*.5],glint:s.glint===undefined?-1:s.glint,cut:0,hold:s.ok?1:0,gk:1-.75*(s.miss||0),Ko:K.o,Kx:K.x,Ky:K.y},tx_={Rg:T.ring,N:T.noise,Sh:T.sh.t,BD:T.bgD};
  tx_.AO=T.AO;un.e1=clamp(s.e,0,1);gl.useProgram(P.body.p);gl.uniform1i(P.body.u.a0,M.arN);use('body',un,tx_);draw(M.body);
  un.M=MK;un.sc=1;use('blade',un,tx_);draw(M.blade);
  tx_.AO=T.AO;tx_.HN=T.HN;tx_.HC=T.HC;un.Bm=BM;un.e1=clamp(s.e,0,1);use('arm',un,tx_);draw(H<900?M.armL:M.arm);
  [[K.fist.R,1],[K.fist.L,-1]].forEach(function(a){un.M=a[0];un.mo=0;un.mx=a[1];use('glove',un,tx_);draw(M.grip);});
  hd.forEach(function(h){un.M=h[0];un.mo=h[2];un.mx=h[1];use('hand',un,tx_);draw(M.hand);});
  hd.forEach(function(h){un.M=h[0];un.mx=h[1];use('cuff',un,tx_);draw(M.cuff);});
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
  use('final',{t:t,dim:s.dim||0,flash:s.flash||0,stun:s.stun||0,asp:W/H},{A:T.post.t,B:T.b3.t});full();
  gl.bindVertexArray(null);return true;
}
return {pose:pose,BM:BM,BN:BN,_:function(){RINGS=0;parts={};vb=[];ib=[];buildBody();RD=new Float32Array(160*12);return {RD:RD,parts:parts,vb:vb,ib:ib,SW:SW,blade:buildBlade,armor:buildArmor};},init:init,resize:resize,render:render,ready:function(){return ready;},size:function(){return [W,H];}};
})();
