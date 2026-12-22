# 焼いた結果 → ならして、画像に書き出す
import numpy as np,cv2,sys,os,json
N=int(sys.argv[1]);src=sys.argv[2];out=sys.argv[3];q=int(sys.argv[4]) if len(sys.argv)>4 else 80
os.makedirs(out,exist_ok=True)
a=np.fromfile(src,np.float32).reshape(N,N,14)
L=a[...,:7].copy();chro=a[...,7:10];em=a[...,10];dep=a[...,11];fu=a[...,12]
# ざらつき取り：対数の明るさで、突出した点を消してから弱い平滑化（模様は色側の輪郭を手がかりに残す）
tot=L.sum(-1)
def despeck(x):
    m=cv2.medianBlur(x.astype(np.float32),3);d=np.abs(x-m);lim=.35*m+.004
    return np.where(d>lim,m+np.clip(x-m,-lim,lim)*.5,x)
res=[]
for i in range(7):
    x=np.log2(despeck(L[...,i])+.0015).astype(np.float32)
    x=cv2.bilateralFilter(x,5,.45 if i!=6 else .7,1.4)
    res.append(np.exp2(x)-.0015)
L=np.clip(np.stack(res,-1),0,None)
MX=[]
y,x=np.mgrid[0:N,0:N]/(N-1)*2-1
for i in range(7):
    if i==6: L[...,6]=cv2.bilateralFilter(cv2.medianBlur(L[...,6].astype(np.float32),5),7,.02,2.5)
    m=float(np.percentile(L[...,i],99.95));MX.append(m)
    g=(np.sqrt(np.clip(L[...,i]/m,0,1))*255).astype(np.uint8)
    cv2.imwrite(f'{out}/l{i}.webp',g,[cv2.IMWRITE_WEBP_QUALITY,q if i<6 else 60])
em=cv2.medianBlur(em,3);cv2.imwrite(f'{out}/em.webp',(np.sqrt(np.clip(em/1.4,0,1))*255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,q])
d=np.clip((dep+.5),0,1);cv2.imwrite(f'{out}/dep.webp',(d*255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,q])
c=cv2.bilateralFilter(np.clip(chro,0,3).astype(np.float32),7,.3,2);c=np.sqrt(np.clip(c/3,0,1))
c=cv2.resize(c,(N//2,N//2),interpolation=cv2.INTER_AREA)
cv2.imwrite(f'{out}/col.webp',(c[...,::-1]*255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,92])
# 炎の出どころ（R:手前 G:奥）
f=np.clip(fu,0,1);front=f*np.clip((dep-.02)/.08,0,1);back=f*np.clip((.10-dep)/.08,0,1)
s=np.stack([np.zeros_like(f),back,front],-1);s=cv2.resize(cv2.GaussianBlur(s,(0,0),N/400),(256,256),interpolation=cv2.INTER_AREA)
cv2.imwrite(f'{out}/src.png',(np.clip(s,0,1)*255).astype(np.uint8))
json.dump(MX,open(f'{out}/max.json','w'));print([round(m,3) for m in MX])
print(sum(os.path.getsize(f'{out}/{n}') for n in os.listdir(out))//1024,'KB')
