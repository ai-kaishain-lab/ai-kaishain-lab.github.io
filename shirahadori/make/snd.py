# 効果音：録音は使わず、物の振動と空気の音を計算して作る（44.1kHz ステレオ）
import numpy as np,subprocess
from scipy.signal import fftconvolve,butter,sosfilt
S=44100;rng=np.random.default_rng(21)
def T(d):return np.arange(int(S*d))/S
def bp(x,a,b,o=2):return sosfilt(butter(o,[a,min(b,S*.47)],'band',fs=S,output='sos'),x)
def lp(x,a,o=2):return sosfilt(butter(o,a,'low',fs=S,output='sos'),x)
def hp(x,a,o=2):return sosfilt(butter(o,a,'high',fs=S,output='sos'),x)
def N(d):return rng.standard_normal(int(S*d))
def put(o,x,t,g=1,pan=0):
    i=int(t*S);n=min(len(x),len(o)-i)
    if n<=0:return
    l=np.cos((pan+1)*np.pi/4);r=np.sin((pan+1)*np.pi/4);o[i:i+n,0]+=x[:n]*g*l*1.414;o[i:i+n,1]+=x[:n]*g*r*1.414
def modes(d,fs,am,t60,ph=None):
    t=T(d);x=np.zeros_like(t)
    for f,a,k in zip(fs,am,t60):x+=a*np.exp(-6.9*t/k)*np.sin(2*np.pi*f*t+rng.uniform(0,6.28))
    n=int(.0006*S);x[:n]*=np.linspace(0,1,n);return x
def plate(big=0): # 漆をかけた小さな板どうしが当たる「カチャ」
    f0=rng.uniform(700,1500) if big else rng.uniform(1300,3200);k=9;fs=f0*np.array([1,1.58,2.14,2.65,2.92,3.6,4.23,5.1,6.2])*rng.uniform(.96,1.04,k)
    x=modes(.14,fs,rng.uniform(.4,1,k)*np.linspace(1,.35,k),rng.uniform(.018,.060,k)*(1.6 if big else 1));c=bp(N(.02),1500,9000)*np.exp(-T(.02)/.0012);x[:len(c)]+=c*.55;return x
def ring(): # 鎖・金具の「チリ」
    k=6;fs=rng.uniform(4200,8800)*np.array([1,1.31,1.77,1.93,2.05,2.2])[:k];fs=fs[fs<17000];return modes(.22,fs,rng.uniform(.3,1,len(fs)),rng.uniform(.05,.16,len(fs)))
def cloth(d,env):x=bp(N(d),350,3800,1);m=np.interp(T(d),np.linspace(0,d,int(d*60)+2),np.abs(rng.standard_normal(int(d*60)+2))**1.3);return x*m*env(T(d)/d)
def clatter(d,n,shape,big=.3,g=1,jing=.35):
    o=np.zeros((int(S*(d+.3)),2))
    for _ in range(n):
        t=d*shape();put(o,plate(rng.random()<big),t,g*rng.lognormal(-1.1,.65),rng.uniform(-.55,.55))
    for _ in range(int(n*jing)):put(o,ring(),d*shape(),g*.10*rng.lognormal(-.4,.6),rng.uniform(-.6,.6))
    return o
_ir=None
def field(o,wet=.16,tail=.9): # 夜の野原：遠くの林からうっすら返る
    d=tail;t=T(d);L=[]
    for c in (0,1):
        n=N(d)*np.exp(-t/.16)*.5+N(d)*np.exp(-t/.34)*.16*(t>.05);n[:int(.012*S)]=0;n=hp(lp(n,2600),160);
        for q in (.021,.034,.047,.071):n[int((q+.002*c)*S)]+=rng.uniform(2,5)*np.sign(rng.standard_normal())
        L.append(n/np.sqrt((n**2).sum()))
    x=np.r_[o,np.zeros((int(S*d),2))];w=np.stack([fftconvolve(o[:,c],L[c])[:len(x)] if len(o)+len(L[c])-1>=len(x) else np.pad(fftconvolve(o[:,c],L[c]),(0,len(x)-len(o)-len(L[c])+1)) for c in (0,1)],1);return x+w*wet
def fin(o,peak,name,fade=.05,sat=1.0,pc=99.8):
    o=o/(np.percentile(np.abs(o).max(1),pc));o=np.tanh(o*sat)/np.tanh(sat);n=int(fade*S);
    e=np.abs(o).max(1);last=np.nonzero(e>.0012)[0][-1]+1;o=o[:min(len(o),last+n)];o[-n:]*=np.linspace(1,0,n)[:,None]**2;o*=peak
    (np.clip(o,-1,1)*32767).astype('<i2').tofile(f'snd/{name}.raw');subprocess.check_call(['ffmpeg','-y','-v','error','-f','s16le','-ar','44100','-ac','2','-i',f'snd/{name}.raw','-c:a','libmp3lame','-b:a','112k',f'snd/{name}.mp3']);print(name,round(len(o)/S,2),'秒',np.sqrt((o**2).mean()).round(3));return o
# ---- 振りかぶり（フェイント）：鎧がこすれて持ち上がる
up=clatter(.55,34,lambda:np.clip(rng.beta(2,2.6),0,1),.2,.8);e=lambda u:np.sin(np.pi*u)**1.2
c=cloth(.62,e);put(up,c,0,.10);a=clatter(.10,7,rng.random,.4,.7);up[int(.50*S):int(.50*S)+len(a)][:len(up)-int(.50*S)]+=a[:len(up)-int(.50*S)]*.55
fin(field(up),.62,'raise',pc=99.6)
# ---- 踏み込み：地面を踏む重い音＋鎧が一度に鳴る
o=np.zeros((int(S*.8),2));t=T(.5)
th=np.sin(2*np.pi*(46*t+38*.045*(1-np.exp(-t/.045))))*np.exp(-t/.10)*(1-np.exp(-t/.0025));put(o,np.tanh(2.2*th)*.8+bp(N(.5),160,520,1)*np.exp(-t/.030)*1.3,0,1.35)
put(o,lp(N(.2),420)*np.exp(-T(.2)/.035),0,1.9);g=bp(N(.34),900,6500,1);gr=(rng.random(len(g))<.010)*rng.lognormal(0,.8,len(g));gr=fftconvolve(gr,np.exp(-T(.006)/.0012))[:len(g)];put(o,g*gr*np.exp(-T(.34)/.085),.004,.42) # 砂利と枯れ草
cl=clatter(.16,30,lambda:rng.beta(1.1,3.2),.5,1.0,.5);o[int(.012*S):int(.012*S)+len(cl)]+=cl[:len(o)-int(.012*S)]*.62;c2=clatter(.22,12,rng.random,.25,.6);o[int(.17*S):int(.17*S)+len(c2)]+=c2[:len(o)-int(.17*S)]*.30
fin(field(o,.13),.92,'step',sat=1.5)
# ---- 太刀風：0.36秒めで刃が目の前へ。樋が鳴る高い成分と、押される空気の低い成分
d=.60;t=T(d);pk=.36;v=np.exp(-((t-pk)/np.where(t<pk,.105,.050))**2) # 速さ
def sweep(f0,f1,q,am):
    n=N(d);X=np.zeros(len(t));y1=y2=0.;f=f0+(f1-f0)*v**1.2;f=np.where(t>pk,f*(1-.35*(1-np.exp(-(t-pk)/.03))),f)
    w=2*np.pi*f/S;r=np.exp(-w/(2*q));a1=2*r*np.cos(w);a2=-r*r;gn=(1-r)*np.sqrt(np.maximum(1-2*r*np.cos(2*w)+r*r,1e-9))
    for i in range(len(t)):y=gn[i]*n[i]+a1[i]*y1+a2[i]*y2;y2=y1;y1=y;X[i]=y
    return X/np.abs(X).max()*am
x=sweep(420,2300,5,1.0)*v**1.3+sweep(300,1250,3,.7)*v+sweep(900,4600,7,.35)*v**2.2+lp(N(d),240)*v**2*.6
o=np.zeros((len(t)+int(.1*S),2));p=np.clip((t-pk)/.12,-1,1)*.35
for c,s in ((0,-1),(1,1)):o[:len(t),c]=x*(1+s*p)
fin(field(o,.045,.6),.80,'swing')
# ---- 挟む：両手が鋼を打つ「パン」＋刃が手の中で鳴って止まる
o=np.zeros((int(S*1.9),2))
for dt,g,pn in ((0,1,-.25),(.0035,.85,.25)):
    n=N(.09);k=bp(n,620,1750,1)*np.exp(-T(.09)/.011)*2.0+bp(n,2000,7500,1)*np.exp(-T(.09)/.0032)*1.5;put(o,k,dt,g*.62,pn)
put(o,np.sin(2*np.pi*(95*T(.2)+1.6*(1-np.exp(-T(.2)/.02))))*np.exp(-T(.2)/.045),0,.75)
fs=np.array([612,1118,1730,2466,3021,3790,4412,5230,6105,7020,8230,9480,10900,12600]);fs=np.r_[fs,fs*1.0021+1.3];am=np.r_[np.array([.10,.20,.34,.46,.42,.40,.34,.30,.24,.20,.15,.11,.07,.05])]*rng.uniform(.8,1.2,14);am=np.r_[am,am*.7]
tk=np.r_[np.array([.5,.7,.95,1.15,1.2,1.1,1.0,.9,.75,.62,.5,.4,.3,.22])];tk=np.r_[tk,tk*.93]
r=modes(1.8,fs,am,tk);tt=T(1.8);r*=.42+.58*np.exp(-tt/.055);r*=1+.32*np.exp(-tt/.35)*np.sin(2*np.pi*23*tt) # 手の中でふるえる
put(o,r,.002,.95,-.05);put(o,hp(N(.03),6000)*np.exp(-T(.03)/.004),.001,.5)
sc=bp(N(.16),3000,9500,1)*np.exp(-((T(.16)-.03)/.035)**2);put(o,sc,.004,.16) # 刃が手のひらをこする
a=clatter(.18,18,lambda:rng.beta(1.2,2.5),.4,.8);o[int(.02*S):int(.02*S)+len(a)]+=a[:len(o)-int(.02*S)]*.30
fin(field(o,.17,1.1),.90,'catch',fade=.3,sat=1.1,pc=99.35)
# ---- 寸止め：風が断ち切られ、刃先だけがかすかに鳴る。そのあと自分の鼓動
o=np.zeros((int(S*2.3),2))
fs=np.array([2210,3480,5120,6930,8870,11200]);fs=np.r_[fs,fs+[2.1,2.7,3.3,3.9,4.5,5.1]];am=np.r_[.35,.6,.8,.6,.38,.18]*1.;am=np.r_[am,am*.8];r=modes(2.2,fs,am,np.r_[1.5,1.7,1.5,1.2,.9,.6,1.4,1.6,1.4,1.1,.8,.5]);r*=1-np.exp(-T(2.2)/.004);put(o,r,.0,.17)
a=clatter(.12,16,lambda:rng.beta(1.1,3),.5,.8);o[:len(a)]+=a*.42;put(o,lp(N(.12),300)*np.exp(-T(.12)/.03),0,.9)
def beat(g):
    t=T(.34);x=np.sin(2*np.pi*(58*t+2.0*(1-np.exp(-t/.022))))*np.exp(-t/.060)*(1-np.exp(-t/.005));x=np.tanh(7*x)*.20+bp(rng.standard_normal(len(t)),180,620,1)*np.exp(-t/.026)*.42;y=np.zeros((len(t),2));y[:,0]=y[:,1]=x*g;return y
for t0,g in ((.42,1.25),(.60,.85),(1.24,1.1),(1.42,.75)):b=beat(g);i=int(t0*S);o[i:i+len(b)]+=b
fin(field(o,.10,.8),.85,'stop',fade=.25,sat=1.2)
# ---- 夜の野原：すすきを渡る風、鈴虫、かがり火（つなぎ目を重ねて回す）
d=16.;n=int(S*d);tt=np.arange(n)/S;o=np.zeros((n,2))
def loopn(lo,hi): # くり返しても切れ目のない雑音
    f=np.fft.rfftfreq(n,1/S);X=(rng.standard_normal(len(f))+1j*rng.standard_normal(len(f)))*np.exp(-(np.log(np.maximum(f,1)/np.sqrt(lo*hi))/np.log(np.sqrt(hi/lo)))**2)/np.sqrt(np.maximum(f,30));x=np.fft.irfft(X,n);return x/x.std()
def slow(k,seed):
    r=np.random.default_rng(seed);x=sum(np.sin(2*np.pi*i*tt/d+r.uniform(0,6.28))*r.uniform(.4,1)/i**.5 for i in range(1,k));return x/np.abs(x).max()
gust=np.clip(.45+.55*slow(6,3),0,1)
for c in (0,1):
    o[:,c]+=loopn(120,420)*.055*(.5+.7*gust)+loopn(1800,6500)*.030*gust**1.6*(1+.5*slow(40,5+c))
def cricket(f,rate,L,rep,g,pan,off): # 鈴虫：羽の細かなふるえが連なる「リーン」
    t=T(L);x=np.sin(2*np.pi*f*t)+.18*np.sin(2*np.pi*2*f*t);am=np.clip(np.sin(2*np.pi*rate*t),0,1)**.7;en=np.sin(np.pi*np.clip(t/L,0,1))**.55;x=x*am*en
    q=off
    while q<d:
        i=int(q*S);ix=(i+np.arange(len(x)))%n;gg=g*rng.uniform(.75,1.1)
        l=np.cos((pan+1)*np.pi/4);r=np.sin((pan+1)*np.pi/4);np.add.at(o[:,0],ix,x*gg*l);np.add.at(o[:,1],ix,x*gg*r);q+=rep
cricket(4180,27,1.05,1.6,.022,-.6,.2);cricket(4420,30,.95,2.0,.015,.7,.9);cricket(3650,23,1.2,3.2,.010,.25,1.7)
for _ in range(46): # 薪のはぜる音は左から
    q=rng.uniform(0,d);x=bp(N(.03),900,7500,1)*np.exp(-T(.03)/rng.uniform(.0008,.004));g=.05*rng.lognormal(-.6,.8);ix=(int(q*S)+np.arange(len(x)))%n;np.add.at(o[:,0],ix,x*g);np.add.at(o[:,1],ix,x*g*.35)
o/=np.abs(o).max();o*=.5
# 前後に0.3秒ずつ重ねぶんを付けておく（圧縮の頭の無音を避けて回す）
m=int(.3*S);y=np.r_[o[-m:],o,o[:m]];(y*32767).astype('<i2').tofile('snd/amb.raw')
subprocess.check_call('ffmpeg -y -v error -f s16le -ar 44100 -ac 2 -i snd/amb.raw -c:a libmp3lame -b:a 80k snd/amb.mp3',shell=True)

def rep(k):
    x=np.fromfile(f'snd/{k}.raw','<i2').reshape(-1,2).mean(1)/32768;y=hp(x,380);w=int(.05*S);print(k,'全体',[round(20*np.log10(np.sqrt((x[i:i+w]**2).mean())+1e-6)) for i in range(0,min(len(x),w*22),w)]);print('  スマホ相当',[round(20*np.log10(np.sqrt((y[i:i+w]**2).mean())+1e-6)) for i in range(0,min(len(x),w*22),w)])
for k in ('raise','step','swing','catch','stop','amb'):rep(k)
