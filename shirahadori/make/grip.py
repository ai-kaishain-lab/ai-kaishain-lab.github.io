# 柄を握る手：指の節が柄の表面に触れるところまで曲げる
import numpy as np,cv2,pickle
from hmesh import *
AX=np.array([0,.62,1.]);AX/=np.linalg.norm(AX);C0=np.array([.0335,.0130,0]);R=.0168
def dl(p):q=p-C0;q=q-AX*(q@AX);return q
def fing(f):
    c=CH[f];rad=[.0095,.0085,.0078] if f<4 else [.0085,.0075,.0068]
    def cost(x):
        M=mats({0:((0,0,0),[0,0]),**{k:(0,[0,0,0]) for k in range(1,5)},f:(x[3],[x[0],x[1],x[2]])});b=bones(M);j=[b[i] for i in c];e=0
        for i in (1,2,3):
            for t in (.3,.6,.85):
                p=j[i]*(1-t)+j[i+1]*t;d=np.linalg.norm(dl(p))-(R+rad[i-1]);e+=(d*1000)**2*(1 if d>0 else 4)*(.5 if i==1 else 1)
        return e+.002*((x[0]-65)**2+(x[1]-80)**2+(x[2]-45)**2)+.12*(x[3]-(5,1,-3,-7)[f-1])**2+100*sum(max(0,-v) for v in x[:3])
    return min((minimize(cost,s+[0],method='Powell',options=dict(maxiter=6000)) for s in ([60,70,40],[40,90,50],[80,60,30])),key=lambda r:r.fun)
G={}
for f in range(1,5):
    r=fing(f);print(f,round(r.fun,2),r.x.round(0));G[f]=(r.x[3],list(r.x[:3]))
c=CH[0]
def cost(x):
    M=mats({**G,0:((x[0],x[1],x[2]),[x[3],x[4]])});b=bones(M);j=[b[i] for i in c];e=0
    for i,rd in ((1,.0110),(2,.0098)):
        for t in ((.6,1.) if i==1 else (.3,.6,.9)):
            p=j[i]*(1-t)+j[i+1]*t;d=np.linalg.norm(dl(p))-(R+rd);e+=(d*1000)**2*(1 if d>0 else 5)
    tip=j[3];q=dl(tip);# 親指の先は人差し指・中指の上へ回りこむ
    e+=((tip@AX-C0@AX-.030)*300)**2+((q[0]-.024)*400)**2+((q[1]+.012)*200)**2
    n=M[c[2]][:3,:3]@TN;e+=30*(1+n@(q/np.linalg.norm(q)));return e+.004*(x[0]**2+x[1]**2+x[2]**2)*.3+.003*((x[3]-15)**2+(x[4]-25)**2)+50*max(0,-x[4]-5)
r=min((minimize(cost,s,method='Powell',options=dict(maxiter=9000)) for s in ([0,0,0,15,25],[-20,40,20,15,20],[20,60,0,20,30],[0,-40,0,20,30],[30,30,-30,10,10])),key=lambda r:r.fun);x=r.x;print('thumb',r.fun,x.round(0));G[0]=((x[0],x[1],x[2]),[x[3],x[4]])
pickle.dump(G,open('grip.pkl','wb'))
if __name__=='__main__':
    P,W,I,U,IU=base(1);Q=pose(P,W,I,G,8)
    # 柄
    n=24;t=np.arange(n)/n*2*np.pi;u=np.cross(AX,[1,0,0]);u/=np.linalg.norm(u);w=np.cross(AX,u);hv=[];hi=[]
    for k in range(2):
        for a in t:hv.append(C0+AX*(-.10+.2*k)+R*(u*np.cos(a)+w*np.sin(a)))
    for i in range(n):j=(i+1)%n;hi+=[[i,j,n+i],[j,n+j,n+i]]
    hv=np.array(hv);hi=np.array(hi);
    if (np.cross(hv[hi[0,1]]-hv[hi[0,0]],hv[hi[0,2]]-hv[hi[0,0]])@(hv[0]-C0+AX*.1))<0:hi=hi[:,::-1]
    A=np.r_[Q,hv];J=np.r_[I,hi+len(Q)];col=np.r_[np.tile([120,150,215.],(len(Q),1)),np.tile([90,90,90.],(len(hv),1))]
    cv2.imwrite('g.png',np.hstack([draw(A,J,col,a,e,3600,440,700,(.02,-.01,0)) for a,e in ((0,0),(60,0),(90,0),(150,0),(-90,0),(30,40))]))
