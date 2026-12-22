# 手の細部（しわ・爪・血管・腱・手相・きめ）を計算し、法線と色の絵に焼く
import numpy as np,cv2,pickle,sys
from hmesh import *
from scipy.ndimage import map_coordinates,gaussian_filter,distance_transform_edt
rng=np.random.default_rng(4);T=1024
P,W,I,U,IU=base(2);N=normals(P,I)
# UV平面へ描く
pos=np.zeros((T,T,3),np.float32);nor=np.zeros((T,T,3),np.float32);wt=np.zeros((T,T,len(NM)),np.float32);cov=np.zeros((T,T),bool)
for t in range(len(I)):
    uv=U[IU[t]]*T-.5;lo=np.floor(uv.min(0)-1.0).astype(int);hi=np.ceil(uv.max(0)+1.0).astype(int);lo=np.maximum(lo,0);hi=np.minimum(hi,T-1)
    x,y=np.meshgrid(np.arange(lo[0],hi[0]+1),np.arange(lo[1],hi[1]+1));a,b,c=uv;d=(b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1])
    if abs(d)<1e-9:continue
    w1=((x-a[0])*(c[1]-a[1])-(c[0]-a[0])*(y-a[1]))/d;w2=((b[0]-a[0])*(y-a[1])-(x-a[0])*(b[1]-a[1]))/d;w0=1-w1-w2;m=(w0>-.35)&(w1>-.35)&(w2>-.35);ins=(w0>=0)&(w1>=0)&(w2>=0)
    yy,xx=y[m],x[m];f=ins[m]|~cov[yy,xx];yy,xx=yy[f],xx[f];w=np.stack([w0[m][f],w1[m][f],w2[m][f]],1)
    pos[yy,xx]=w@P[I[t]];nor[yy,xx]=w@N[I[t]];wt[yy,xx]=w@W[I[t]];cov[yy,xx]|=ins[m][f]
have=np.abs(nor).sum(-1)>0;nor/=np.linalg.norm(nor,axis=-1,keepdims=True)+1e-9
def sst(a,b,x):
    t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
def vnoise(p,s,seed=0):
    g=np.random.default_rng(seed).random((64,64,64)).astype(np.float32);q=(p*s)%64;return map_coordinates(g,[q[...,0].ravel(),q[...,1].ravel(),q[...,2].ravel()],order=1,mode='grid-wrap').reshape(p.shape[:-1])*2-1
def fbm(p,s,o=4,seed=0):
    r=0;a=.55
    for i in range(o):r=r+a*vnoise(p,s*2.03**i,seed+i);a*=.5
    return r
h=np.zeros((T,T),np.float32) # 高さ mm
x,y,z=pos[...,0],pos[...,1],pos[...,2]
dors=sst(-.05,.55,-nor[...,0]);palm=sst(-.05,.55,nor[...,0])
nail=np.zeros_like(h);crease=np.zeros_like(h);tipm=np.zeros_like(h);knk=np.zeros_like(h);lun=np.zeros_like(h);side=np.zeros_like(h)
wob=fbm(pos,160,3,11)
for f in range(5):
    c=CH[f][1:] if f else CH[0];J=JP[c];fw=wt[...,c].sum(-1);act=fw>.35
    dn=np.array([-1.,0,0]) if f else -TN
    for k in range(1,len(c)):  # 関節 k（指先を含む）
        a,b=J[k-1],J[k];d=(b-a)/np.linalg.norm(b-a);n=dn-d*(dn@d);n/=np.linalg.norm(n);l=np.cross(d,n)
        q=pos-b;s=(q@d)*1000;t=(q@l)*1000;u=(q@n)*1000;R=np.sqrt(t*t+u*u)+1e-6;up=nor@n
        if k<len(c)-1:
            big=(1.25 if k==1 else 1.0)*(1.1 if f==0 else 1)
            near=np.exp(-(s/7.)**2)*act
            # 甲側：楕円に重なるしわ
            o=0
            for q0,am in ((-4.6,.45),(-2.9,.7),(-1.2,1),(.5,1),(2.2,.75),(3.9,.45)):
                bend=q0*(1-.055*np.abs(t)*.6)+np.sign(q0+.01)*(-.020*t*t)*.55+.45*wob+.25*np.sin(t*.9+q0*3)
                o=o-am*np.exp(-((s-bend)/.33)**2)
            h+=o*.30*big*sst(.15,.75,up)*near;crease=np.maximum(crease,-o*.7*sst(.15,.75,up)*near)
            knk=np.maximum(knk,sst(.0,.8,up)*np.exp(-(s/6.5)**2)*act);h+=.35*sst(.2,.9,up)*np.exp(-(s/6.)**2)*act
            # 腹側：深い横じわ
            for q0,am in (((-1.0,1),(1.1,.85)) if k==1 else ((0,1),)):
                e=np.exp(-((s-q0-.35*wob-.012*t*t*(1 if q0>0 else -1))/.62)**2)*np.clip(.75+.5*fbm(pos,200,2,70+k),.3,1.1);m=sst(.0,.75,-up)*act;h-=e*.46*am*m;crease=np.maximum(crease,e*am*m*.55)
                for q1 in (-2.3,2.1):h-=.13*np.exp(-((s-q0-q1-.6*wob)/.35)**2)*m*np.clip(.4+fbm(pos,170,2,80+k),0,1)
            h+=.30*(np.exp(-((s-3.4)/2.6)**2)+np.exp(-((s+3.4)/2.6)**2))*sst(0,.7,-up)*act
        else:
            tipm=np.maximum(tipm,sst(-16,-4,s)*act)
            # 爪：b は指先
            Lw=(7.4 if f==0 else 6.1 if f<4 else 5.0);Ln=(13.0 if f==0 else 11.2 if f<4 else 9.4);s0=1.2 if f==0 else 1.8
            a_=np.arctan2(t,np.maximum(u,.01))*(8.2 if f==0 else 7.0)*.92;v=(s-(s0-Ln/2))/(Ln/2);w_=a_/Lw
            e=(np.abs(w_)**3.2+np.abs(np.where(v<0,v*1.02,v*.96))**3.0)**(1/3.1);m=act*sst(-.15,.12,up)
            ed=np.where(m>0,e,9.)
            nl=sst(1.02,.955,ed);nail=np.maximum(nail,nl);rim=np.exp(-((ed-1.03)/.045)**2)
            fold=np.exp(-((ed-1.13)/.085)**2)*(v<.55)
            h+=nl*(.10+.16*sst(-.9,1,v))-rim*.42*(1-.6*sst(.5,1,v))+fold*.26
            h+=nl*.005*np.sin(a_*7+2*wob);lun=np.maximum(lun,nl*sst(.18,-.12,np.hypot(w_*.95,(v+1.15)*1.35)-.42)*(1 if f in(0,1,2) else .5))
# 腱と骨、血管（甲側）
def dcurve(pts):
    """平面(z,y)の曲線までの距離 mm"""
    pts=np.array(pts);tt=np.linspace(0,len(pts)-1,90);i=np.clip(tt.astype(int),0,len(pts)-2);f=tt-i
    p0=pts[np.maximum(i-1,0)];p1=pts[i];p2=pts[i+1];p3=pts[np.minimum(i+2,len(pts)-1)];f=f[:,None]
    C=.5*(2*p1+(p2-p0)*f+(2*p0-5*p1+4*p2-p3)*f**2+(3*p1-p0-3*p2+p3)*f**3);D=np.full(z.shape,9e9,np.float32)
    for k in range(len(C)-1):
        a,b=C[k],C[k+1];ab=b-a;u=np.clip(((z-a[0])*ab[0]+(y-a[1])*ab[1])/(ab@ab+1e-12),0,1);D=np.minimum(D,(z-a[0]-u*ab[0])**2+(y-a[1]-u*ab[1])**2)
    return np.sqrt(D)*1000
back=dors*sst(-.30,-.02,y)*(wt[...,CH[0]].sum(-1)<.5)
for f in range(1,5):
    a=JP[CH[f][1]];w0=np.array([-.001+.0035*(2.5-f),-.052]);dd=dcurve([w0,[.55*a[2]+.45*w0[0],-.012],[a[2],a[1]-.004]]);h+=.75*np.exp(-(dd/1.9)**2)*back*sst(-.06,-.03,y)*sst(a[1]+.004,a[1]-.012,y)
    q=np.hypot((z-a[2])*1000,(y-a[1]+.001)*1000*.85);h+=1.0*np.exp(-(q/6.8)**2)*dors;knk=np.maximum(knk,np.exp(-(q/8.)**2)*dors)
g=lambda f:JP[CH[f][1]][2]
VE=[[(-.004,-.15),(-.008,-.09),(-.013,-.045),(-.010,-.012),((g(3)+g(4))/2,.020),((g(3)+g(4))/2+.001,.034)],[(-.013,-.045),(-.022,-.02),(g(4)-.004,.006)],[(-.010,-.012),(.001,.004),((g(2)+g(3))/2,.024),((g(2)+g(3))/2,.036)],[(.012,-.15),(.010,-.095),(.013,-.052),(.012,-.022),((g(1)+g(2))/2,.012),((g(1)+g(2))/2,.030)],[(.012,-.022),(.001,.004)],[(.013,-.052),(.004,-.075),(-.008,-.09)],[(.012,-.022),(.022,-.004),(.026,.018)]]
vein=np.zeros_like(h)
for i,c in enumerate(VE):
    dd=dcurve([(a+.0012*np.sin(9*a*100+i),b) for a,b in c]);vein=np.maximum(vein,np.exp(-(dd/(1.5 if i in(0,3) else 1.15))**2)*dors*sst(-.17,-.13,y))
vein*=.75+.4*fbm(pos,60,2,5);h+=.62*vein
# 手相
pf=palm*(wt[...,CH[0][1:]].sum(-1)<.6)
LN=[[(.030,.010),(.016,.012),(.004,.004),(-.002,-.016),(.002,-.045)],[(.030,.010),(.012,.014),(-.008,.006),(-.024,-.010)],[(.012,.034),(.004,.022),(-.014,.014),(-.034,.012)],[(-.002,-.040),(-.003,-.010),(-.002,.016)],[(.018,-.056),(-.004,-.0585),(-.024,-.055)],[(.016,-.061),(-.004,-.0635),(-.022,-.060)]]
for i,c in enumerate(LN):
    dd=dcurve(c)+.25*np.abs(wob);e=np.exp(-(dd/(.62 if i<3 else .50))**2)*pf*(1 if i<3 else .5)*np.clip(.62+.7*fbm(pos,95,2,60+i),.12,1);h-=e*(.85 if i<3 else .4);crease=np.maximum(crease,e*.42)
for i in range(46):
    a=np.array([rng.uniform(-.030,.028),rng.uniform(-.05,.03)]);an=rng.normal(.4,.9);l=rng.uniform(.006,.018);b=a+l*np.array([np.cos(an),np.sin(an)]);dd=dcurve([a,(a+b)/2+rng.normal(0,.0012,2),b]);h-=.16*np.exp(-(dd/.28)**2)*pf
# きめ：甲は網目、手のひらは細い線、骨の上は粗い
def cells(p,s,seed):
    q=p*s;i=np.floor(q).astype(int);f1=np.full(p.shape[:-1],9.,np.float32);f2=f1.copy();R=np.random.default_rng(seed).random((32,32,32,3)).astype(np.float32)
    for dx in(-1,0,1):
        for dy in(-1,0,1):
            for dz in(-1,0,1):
                j=i+np.array([dx,dy,dz]);r=R[j[...,0]%32,j[...,1]%32,j[...,2]%32];d=np.sqrt((((j+r)-q)**2).sum(-1));m=d<f1;f2=np.where(m,f1,np.minimum(f2,d));f1=np.where(m,d,f1)
    return f2-f1
P2=pos*np.array([1,.62,1],np.float32)
ce=cells(P2,780,1);ce2=cells(P2,1500,2);sk=(1-nail)
h+=sk*(1-palm*.75)*(-.055*sst(.22,.0,ce)-.022*sst(.25,0,ce2))*(1+1.1*knk)
rg=np.sin((y*1.0+.35*z+.0016*fbm(pos,120,3,21))*2*np.pi/.00052);h+=palm*sk*.011*rg
h+=sk*(.05*fbm(pos,420,3,31)+.10*fbm(pos,110,3,32))
w1=1-np.abs(fbm(pos*np.array([.6,1.25,.8],np.float32),330,2,51))*3.2;w2=1-np.abs(fbm(pos*np.array([.6,.7,1.3],np.float32),230,2,52))*3.6
h-=palm*sk*(.085*sst(.45,1,w1)+.10*sst(.55,1,w2))*np.clip(.55+fbm(pos,60,2,53),.1,1.1)
h+=sk*(.16*fbm(pos,150,2,54)+.30*fbm(pos,62,2,55))*(.5+.5*palm)
# 毛穴
h-=sk*dors*.05*sst(.32,.05,1-cells(pos,430,7)*.0-np.clip(vnoise(pos,900,9),0,1))
# 高さ→法線（UVに沿った向きで）
hm=h/1000;du=np.gradient(pos,axis=1);dv=np.gradient(pos,axis=0);hu=np.gradient(hm,axis=1);hv=np.gradient(hm,axis=0)
E_=(du*du).sum(-1);F1=(du*dv).sum(-1);G_=(dv*dv).sum(-1);dt=E_*G_-F1*F1+1e-18;a=(G_*hu-F1*hv)/dt;b=(E_*hv-F1*hu)/dt;gr=a[...,None]*du+b[...,None]*dv
Tn=du/(np.linalg.norm(du,axis=-1,keepdims=True)+1e-12);Bn=np.cross(nor,Tn);sg=np.sign((Bn*dv).sum(-1))[...,None];Bn=Bn*sg
nt=np.stack([-(gr*Tn).sum(-1),-(gr*Bn).sum(-1)],-1);bad=~have|(E_>4e-6)|(G_>4e-6);nt[bad]=0;nt=np.clip(nt,-1.6,1.6);nn=np.concatenate([nt,np.ones((T,T,1))],-1);nn/=np.linalg.norm(nn,axis=-1,keepdims=True)
# 色（リニア）
mo=fbm(pos,45,4,41);m2=fbm(pos,210,3,42)
col=np.array([.520,.305,.205])*(1-palm[...,None])+np.array([.610,.365,.265])*palm[...,None]
col=col*(1+.13*mo[...,None]+.09*m2[...,None])
bl=fbm(pos,78,3,61);b2=fbm(pos,300,2,62) # 血の色のむら
col=col*(1+np.stack([.05*bl+.03*b2,-.17*bl-.10*b2,-.20*bl-.12*b2],-1)*(.45+.75*palm[...,None]))
def mixc(c,t,k):return c*(1-k[...,None])+np.array(t)*k[...,None]
col=mixc(col,[.500,.215,.145],np.clip(.55*knk+.50*tipm*(1-nail)+.25*palm*sst(.0,.6,mo),0,.75));col=mixc(col,[.40,.285,.235],np.clip(vein*.38,0,.5));col=mixc(col,[.330,.135,.085],np.clip(crease*.55,0,.7))
rim=palm*sst(.012,.030,np.hypot((z+.002)*1.0,(y+.004)*.8))*sst(-.07,-.045,y);col=mixc(col,[.585,.245,.180],.42*rim*np.clip(.7+.8*bl,0,1)) # 手のひらのふちは赤く、中央は白っぽい
wv=np.zeros_like(h)
for c in ([(.006,-.17),(.003,-.12),(.006,-.075),(.001,-.050)],[(-.008,-.17),(-.010,-.115),(-.004,-.07)],[(.003,-.12),(-.010,-.095)]):wv=np.maximum(wv,np.exp(-(dcurve(c)/2.2)**2))
col=mixc(col,[.34,.27,.25],.34*wv*palm*sst(-.045,-.06,y))
nc=np.array([.640,.375,.300])*(1+.05*m2[...,None]);nc=nc*(1-lun[...,None]*.5)+np.array([.74,.60,.52])*lun[...,None]*.5;col=col*(1-nail[...,None])+nc*nail[...,None]
col*=(1-.35*np.exp(-((h+.35)/.16)**2)[...,None]*sk[...,None])
rough=np.clip(.46+.10*palm+.10*m2-.08*tipm,0.2,.8)*(1-nail)+.17*nail
def fill(a):
    ix=distance_transform_edt(~have,return_distances=False,return_indices=True);return a[ix[0],ix[1]]
O=sys.argv[1] if len(sys.argv)>1 else 'out/';import os;os.makedirs(O,exist_ok=True)
nn=fill(nn);col=fill(col);rough=fill(rough);cav=fill(np.clip(1-crease*.7-.3*sst(-.05,-.6,h),0,1))
q=[cv2.IMWRITE_WEBP_QUALITY,88]
cv2.imwrite(O+'hand-n.webp',(np.stack([rough,nn[...,1]*.5+.5,nn[...,0]*.5+.5],-1)*255).astype(np.uint8),q)
cv2.imwrite(O+'hand-c.webp',(np.sqrt(np.clip(col,0,1))*255).astype(np.uint8)[...,::-1],q)
cv2.imwrite('hprev.png',np.hstack([cv2.imread(O+'hand-n.webp'),cv2.imread(O+'hand-c.webp')]))
# 頂点：2姿勢＋AO用
pr,op=pickle.load(open('poses.pkl','rb'));key=np.stack([I.ravel(),IU.ravel()],1);u,ix,inv=np.unique(key,axis=0,return_index=True,return_inverse=True);IX=inv.reshape(-1,3)
disp=np.zeros(len(P));np.savez('hand.npz',P=P,W=W,I=I,A=pose(P,W,I,pr),B=pose(P,W,I,op),vi=u[:,0],uv=U[u[:,1]],IX=IX);print('頂点',len(u),'三角形',len(IX))
os.system(f'ls -la {O}')
