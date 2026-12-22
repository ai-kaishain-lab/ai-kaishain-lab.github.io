import numpy as np
from hbase import *
D=load();P0,JP=canon(D);NM=D['names'];F_=['thumb','index-finger','middle-finger','ring-finger','pinky-finger']
def ji(s):return NM.index(s)
CH={0:[ji('thumb-metacarpal'),ji('thumb-phalanx-proximal'),ji('thumb-phalanx-distal'),ji('thumb-tip')]}
for k in range(1,5):CH[k]=[ji(F_[k]+'-metacarpal'),ji(F_[k]+'-phalanx-proximal'),ji(F_[k]+'-phalanx-intermediate'),ji(F_[k]+'-phalanx-distal'),ji(F_[k]+'-tip')]
def rot(ax,a,c):
    ax=np.array(ax,float);ax/=np.linalg.norm(ax);K=np.array([[0,-ax[2],ax[1]],[ax[2],0,-ax[0]],[-ax[1],ax[0],0]]);R=np.eye(3)+np.sin(a)*K+(1-np.cos(a))*K@K
    M=np.eye(4);M[:3,:3]=R;M[:3,3]=c-R@c;return M
# 位置で溶接（UVの継ぎ目をまたいで分割するため）
def weld(P):
    k=np.round(P*1e6).astype(int);u,ix,inv=np.unique(k,axis=0,return_index=True,return_inverse=True);return ix,inv.reshape(-1)
TN=np.array([.333,.6,-.728]);TN/=np.linalg.norm(TN) # 親指の腹の向き（おおよそ）
def mats(pose):
    """pose: {finger:(splay,[flex...])} 角度は度。thumb: (rotY,rotX,rotZ),[mcp,ip]"""
    M=[np.eye(4) for _ in NM]
    for f in range(1,5):
        c=CH[f];sp,fl,*tw=pose[f];A=np.eye(4);J=JP
        for i in range(1,4):
            o=(A@np.r_[J[c[i]],1])[:3];d=J[c[i+1]]-J[c[i]];d=A[:3,:3]@d;d/=np.linalg.norm(d)
            pn=A[:3,:3]@np.array([1.,0,0]);ax=np.cross(d,pn);R=rot(ax,np.radians(fl[i-1]),o)
            if i==1:R=rot([1,0,0],np.radians(sp),o)@R
            A=R@A;M[c[i]]=A
        M[c[4]]=A
        if len(tw):M[c[0]]=rot([0,1,0],0,J[c[0]])
    c=CH[0];(rx,ry,rz),fl=pose[0];o=JP[c[0]]
    A=rot([1,0,0],np.radians(rx),o)@rot([0,1,0],np.radians(ry),o)@rot([0,0,1],np.radians(rz),o);M[c[0]]=A
    for i in (1,2):
        o=(A@np.r_[JP[c[i]],1])[:3];d=A[:3,:3]@(JP[c[i+1]]-JP[c[i]]);d/=np.linalg.norm(d);pn=A[:3,:3]@TN;ax=np.cross(d,pn);A=rot(ax,np.radians(fl[i-1]),o)@A;M[c[i]]=A
    M[c[3]]=A
    return np.array(M)
def skin(P,J,W,M):
    h=np.c_[P,np.ones(len(P))];T=np.einsum('vk,vkij->vij',W/W.sum(1,keepdims=True),M[J]);return np.einsum('vij,vj->vi',T,h)[:,:3]
def bones(M):return np.array([(M[i]@np.r_[JP[i],1])[:3] for i in range(len(NM))])
PRESS={0:((-22,-2,8),[2,-6]),1:(3.5,[-1,1,0]),2:(1,[0,1,0]),3:(-9,[1,1,0]),4:(-20,[2,2,0])}
OPEN={0:((-6,4,2),[6,6]),1:(5,[9,14,8]),2:(1,[13,17,9]),3:(-6,[16,20,10]),4:(-13,[18,23,12])}
if __name__=='__main__':
    col=np.tile([120,150,215.],(len(P0),1));v=[]
    for ps in (PRESS,OPEN):
        Q=skin(P0,D['J'],D['W'],mats(ps));v+=[draw(Q,D['I'],col,a,0,3000,360,760,(.01,.02,0)) for a in (0,25,90,-50)]
    cv2.imwrite('h1.png',np.hstack(v))
