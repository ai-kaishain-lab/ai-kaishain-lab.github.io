# 手の形をまとめる：自分の手（開く／挟む の2姿勢）と、柄を握る手
import numpy as np,pickle,subprocess,sys
from hmesh import *
pr,op=pickle.load(open('poses.pkl','rb'));G=pickle.load(open('grip.pkl','rb'))
def ao(V,I,q,n,md,rays=160):
    np.array([len(V),len(I),len(q),rays],np.int32).tofile('ao.in')
    with open('ao.in','ab') as f:V.astype('f4').tofile(f);I.astype('i4').tofile(f);q.astype('f4').tofile(f);n.astype('f4').tofile(f);np.array([md],'f4').tofile(f)
    subprocess.check_call(['./ao','ao.in','ao.out']);return np.fromfile('ao.out','u1')
def mirror(V,I,x):W=V.copy();W[:,0]=2*x-W[:,0];return W,I[:,::-1]
P,W,I,U,IU=base(1)
key=np.stack([I.ravel(),IU.ravel()],1);u,inv=np.unique(key,axis=0,return_inverse=True);IX=inv.reshape(-1,3);vi=u[:,0];uv=np.clip(U[u[:,1]]%1.0000001,0,1)
def out(name,poses,occ):
    cols=[];
    for ps,oc in zip(poses,occ):
        A=pose(P,W,I,ps,8)
        if ps is pr: # 合掌：付け根のふくらみは相手の手に押されて平らになる
            k=np.clip((.045+A[:,1]*0+.0)/.045,0,1);x=A[:,0];m=(x>.0145)&(A[:,1]>-.075);A[m,0]=.0145+.0055*(1-np.exp(-(x[m]-.0145)/.0055))
        N=normals(A,I)
        if name=='grip.bin':A=A+N*.0007
        V,J=oc(A,I);a=ao(V,J,A,N,.05);cols.append((A[vi],N[vi],a[vi]))
        print(name,a.mean(),a.min())
    n=len(vi);b=[]
    q=np.concatenate([np.round(c[0]*1e5) for c in cols],1).astype('<i2');nn=np.concatenate([np.round(c[1]*127) for c in cols],1).astype('i1');aa=np.stack([c[2] for c in cols],1);uu=np.round(uv*65535).astype('<u2')
    if name=='grip.bin':aa=np.repeat(aa,2,1);nn=np.c_[nn,nn[:,:1]*0]
    global IXg
    IXg=IX if name!='grip.bin' else IX[(cols[0][0][IX][:,:,1]>-.082).all(1)]
    row=np.concatenate([q.view('u1').reshape(n,-1),uu.view('u1').reshape(n,-1),nn.view('u1'),aa],1)
    if row.shape[1]%4:row=np.c_[row,np.zeros((n,4-row.shape[1]%4),'u1')]
    open('out/'+name,'wb').write(np.array([n,len(IXg)*3,row.shape[1]],'<i4').tobytes()+row.astype('u1').tobytes()+IXg.astype('<u2').tobytes());print(name,row.shape,len(IX))
def both(A,I):V,J=mirror(A,I,.0245);return np.r_[A,V],np.r_[I,J+len(A)]
def withh(A,I):
    from grip import AX,C0,R
    n=20;t=np.arange(n)/n*2*np.pi;a=np.cross(AX,[1,0,0]);a/=np.linalg.norm(a);w=np.cross(AX,a);hv=np.array([C0+AX*(-.12+.24*k)+R*(a*np.cos(x)+w*np.sin(x)) for k in range(2) for x in t]);hi=[]
    for i in range(n):j=(i+1)%n;hi+=[[i,j,n+i],[j,n+j,n+i]]
    return np.r_[A,hv],np.r_[I,np.array(hi)+len(A)]
out('hand.bin',(op,pr),(lambda A,I:(A,I),both));out('grip.bin',(G,),(withh,))
print('wrist',JP[ji('wrist')])
A=pose(P,W,I,pr,8);print('press palm max x',A[:,0].max(),np.percentile(A[(np.abs(A[:,2])<.03)][:,0],[90,98,100]))
