import numpy as np,cv2,subprocess
a=[]
for k in '01':subprocess.check_call(['./ao',f'a{k}.in',f'a{k}.out']);a.append(np.fromfile(f'a{k}.out','u1'))
n=len(a[0]);w=512;h=-(-n//w)
im=np.zeros((h*2,w),np.uint8)
for i in (0,1):im[i*h:i*h+h].reshape(-1)[:n]=a[i]
cv2.imwrite('out/armor-ao.webp',im,[cv2.IMWRITE_WEBP_QUALITY,82]);import os;print(n,h,os.path.getsize('out/armor-ao.webp'),a[0].mean(),a[1].mean())
