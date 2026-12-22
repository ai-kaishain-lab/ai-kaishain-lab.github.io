import numpy as np,cv2,sys,os
W=1024;H=1664;a=np.fromfile('field.raw',np.float32).reshape(H,W,9).copy();out='./'
def dn(x,s):
    y=np.log2(x+.004).astype(np.float32);m=cv2.medianBlur(y,3);y=np.where(np.abs(y-m)>.9,m,y);return np.exp2(cv2.bilateralFilter(y,5,s,1.3))-.004
L=np.stack([dn(a[...,i],.5) for i in range(3)],-1);print([np.percentile(L[...,i],99.8) for i in range(3)])
Q=cv2.IMWRITE_WEBP_QUALITY
cv2.imwrite(out+'bg-light.webp',(np.sqrt(np.clip(L/np.array([.25,.7,.8]),0,1))*255).astype(np.uint8)[...,::-1],[Q,86])
c=cv2.bilateralFilter(np.clip(a[...,3:6],0,3),7,.3,2);cv2.imwrite(out+'bg-color.webp',cv2.resize((np.sqrt(np.clip(c/3,0,1))*255).astype(np.uint8)[...,::-1],(512,832),interpolation=cv2.INTER_AREA),[Q,88])
cv2.imwrite(out+'bg-depth.webp',(np.sqrt(np.clip(a[...,6],0,1))*255).astype(np.uint8),[Q,85])
cv2.imwrite(out+'bg-sky.webp',np.stack([np.zeros((H,W)),np.clip(a[...,7],0,1)*255,a[...,8]*255],-1).astype(np.uint8),[Q,86])
