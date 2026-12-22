import numpy as np
from hpose import *
from scipy.optimize import minimize
def loop(P,A,I):
    """Loop分割。P:位置, A:いっしょに補間する量（線形）, I:三角形"""
    n=len(P);E={};Et=[];mid=np.zeros_like(I);opp={}
    for t,(a,b,c) in enumerate(I):
        for k,(u,v,w) in enumerate(((a,b,c),(b,c,a),(c,a,b))):
            e=(min(u,v),max(u,v))
            if e not in E:E[e]=len(Et);Et.append(e);opp[e]=[]
            opp[e].append(w);mid[t,k]=n+E[e]
    Et=np.array(Et);EP=np.zeros((len(Et),P.shape[1]));EA=(A[Et[:,0]]+A[Et[:,1]])/2
    nb=[[] for _ in range(n)];bd=[[] for _ in range(n)]
    for i,(u,v) in enumerate(Et):
        o=opp[(u,v)]
        if len(o)==2:EP[i]=.375*(P[u]+P[v])+.125*(P[o[0]]+P[o[1]])
        else:EP[i]=.5*(P[u]+P[v]);bd[u].append(v);bd[v].append(u)
        nb[u].append(v);nb[v].append(u)
    Q=np.zeros_like(P)
    for i in range(n):
        if len(bd[i])==2:Q[i]=.75*P[i]+.125*(P[bd[i][0]]+P[bd[i][1]])
        elif nb[i]:
            k=len(nb[i]);b=(.625-(.375+.25*np.cos(2*np.pi/k))**2)/k;Q[i]=(1-k*b)*P[i]+b*P[nb[i]].sum(0)
    a,b,c=I.T;x,y,z=mid.T
    return np.r_[Q,EP],np.r_[A,EA],np.concatenate([np.c_[a,x,z],np.c_[x,b,y],np.c_[z,y,c],np.c_[x,y,z]])
def usub(U,IU):
    E={};mid=np.zeros_like(IU);L=[]
    for t,(a,b,c) in enumerate(IU):
        for k,(u,v) in enumerate(((a,b),(b,c),(c,a))):
            e=(min(u,v),max(u,v))
            if e not in E:E[e]=len(U)+len(L);L.append((U[u]+U[v])/2)
            mid[t,k]=E[e]
    a,b,c=IU.T;x,y,z=mid.T
    return np.r_[U,np.array(L)],np.concatenate([np.c_[a,x,z],np.c_[x,b,y],np.c_[z,y,c],np.c_[x,y,z]])
def normals(P,I):
    f=np.cross(P[I[:,1]]-P[I[:,0]],P[I[:,2]]-P[I[:,0]]);N=np.zeros_like(P)
    for k in range(3):np.add.at(N,I[:,k],f)
    return N/(np.linalg.norm(N,axis=1,keepdims=True)+1e-12)
def base(level):
    ix,inv=weld(P0);W=np.zeros((len(P0),len(NM)));np.add.at(W,(np.arange(len(P0))[:,None],D['J']),D['W']);W/=W.sum(1,keepdims=True)
    P=P0[ix].copy();Wt=W[ix];I=inv[D['I']];U=D['UV'].copy();IU=D['I'].copy();ok=(I[:,0]!=I[:,1])&(I[:,1]!=I[:,2])&(I[:,0]!=I[:,2]);I=I[ok];IU=IU[ok]
    fn=np.cross(P[I[:,1]]-P[I[:,0]],P[I[:,2]]-P[I[:,0]]);fn/=np.linalg.norm(fn,axis=1,keepdims=True)+1e-12
    ok=~((fn[:,1]<-.75)&(P[I][:,:,1].max(1)<P[:,1].min()+.02));I=I[ok];IU=IU[ok]
    # 指を少し太く、関節をやや張らせる
    N=normals(P,I);fw=Wt[:,[ji(f+'-phalanx-'+s) for f in F_ for s in (('proximal','distal') if f=='thumb' else ('proximal','intermediate','distal'))]].sum(1)+Wt[:,[ji(f+'-tip') for f in F_]].sum(1)
    P=P+N*(.0010*np.clip(fw,0,1)+.0004)[:,None]
    # 手首を前腕へ延ばす
    ed={}
    for t in I:
        for u,v in ((t[0],t[1]),(t[1],t[2]),(t[2],t[0])):ed[(u,v)]=1
    B={u:v for (u,v) in ed if (v,u) not in ed};s=next(iter(B));L=[s]
    while B[L[-1]]!=s:L.append(B[L[-1]])
    c=P[L].mean(0);prev=L;PP=[P];WW=[Wt];II=[I];n=len(P);ax=np.array([-.10,-1,-.03]);ax/=np.linalg.norm(ax)
    for k in range(1,9):
        q=P[L]-c;y=q@ax;q=q-np.outer(y,ax)*min(1,k/2.);sc=1+.045*k;PP.append(c+q*np.array([sc*1.02,1,sc])+ax*(.017*k));WW.append(Wt[L]*0+np.eye(len(NM))[ji('wrist')]);cur=np.arange(n,n+len(L));n+=len(L);m=len(L);uu=lambda i,k:[.012+.35*i/m,.02+.285*k/8]
        for i in range(len(L)):
            j=(i+1)%len(L);a,b,d,e=prev[i],prev[j],cur[i],cur[j];II+= [np.array([[b,a,d],[b,d,e]])];q0=len(U);U=np.r_[U,np.array([uu(i,k-1),uu(i+1,k-1),uu(i,k),uu(i+1,k)])];IU=np.r_[IU,[[q0+1,q0,q0+2],[q0+1,q0+2,q0+3]]]
        prev=list(cur)
    P=np.concatenate(PP);Wt=np.concatenate(WW);I=np.concatenate(II)
    U=np.round(U,6);U,inv2=np.unique(U,axis=0,return_inverse=True);IU=inv2.reshape(-1)[IU]
    for _ in range(level):P,Wt,I=loop(P,Wt,I);U,IU=usub(U,IU)
    return P,Wt/Wt.sum(1,keepdims=True),I,U,IU
def skinW(P,W,M):
    h=np.c_[P,np.ones(len(P))];return np.einsum('vk,kij,vj->vi',W,M[:,:3,:],h)
def pose(P,W,I,ps,it=14):
    Q=skinW(P,W,mats(ps));t=W[:,ji('thumb-metacarpal')]+W[:,ji('thumb-phalanx-proximal')];k=np.clip(4*t*(1-t),0,1)[:,None]*.9
    E=np.unique(np.sort(np.r_[I[:,:2],I[:,1:],I[:,[2,0]]],1),axis=0);dg=np.bincount(E.ravel(),minlength=len(P))[:,None]
    for _ in range(it):
        S=np.zeros_like(Q);np.add.at(S,E[:,0],Q[E[:,1]]);np.add.at(S,E[:,1],Q[E[:,0]]);Q=Q+(S/np.maximum(dg,1)-Q)*k*.6
    return Q
def solve_thumb(tg,nt,fl0=(4,0),w=.012):
    c=CH[0]
    def cost(x):
        M=mats({**PRESS,0:((x[0],x[1],x[2]),[x[3],x[4]])});b=bones(M);e=0
        for k,t in zip(c[1:],tg):e+=((b[k]-t)**2).sum()
        d=M[c[2]][:3,:3]@TN;n=np.array(nt,float);n/=np.linalg.norm(n);e+=w**2*(1-d@n)+1e-7*((x[3]-fl0[0])**2+(x[4]-fl0[1])**2);return e*1e4
    best=min((minimize(cost,s,method='Powell',options=dict(maxiter=4000)) for s in ([0,0,0,4,0],[-20,30,20,4,0],[-20,-40,30,4,0])),key=lambda r:r.fun);return best
if __name__=='__main__':
    r=solve_thumb([(.012,.004,.045),(.011,.034,.049),(.007,.050,.047)],(.45,-.1,-1));print('press',r.fun,r.x.round(1));p=r.x
    r=solve_thumb([(.026,.003,.044),(.036,.031,.056),(.037,.046,.061)],(.75,-.1,-.8));print('open',r.fun,r.x.round(1));o=r.x
    PRESS.update({0:((p[0],p[1],p[2]),[p[3],p[4]]),1:(2.5,[-2,2,1]),2:(5.5,[-1,2,1]),3:(12.5,[0,2,1]),4:(23,[1,3,1])})
    OPEN.update({0:((o[0],o[1],o[2]),[o[3],o[4]]),1:(-1.0,[7,13,7]),2:(2.5,[11,16,8]),3:(8,[14,19,9]),4:(15,[16,22,11])})
    P,W,I,U,IU=base(2);print(len(P),len(I));v=[];col=np.tile([120,150,215.],(len(P),1))
    for ps in (PRESS,OPEN):
        Q=pose(P,W,I,ps);v+=[draw(Q,I,col,a,0,3000,360,860,(.01,-.01,0)) for a in (0,30,90,-60)]
    cv2.imwrite('h2.png',np.hstack(v));import pickle;pickle.dump((PRESS,OPEN),open('poses.pkl','wb'))
