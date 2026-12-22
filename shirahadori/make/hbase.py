# 手の土台（WebXR generic-hand, MIT）を読み、向きをそろえ、指を曲げ、細かく分割する
import numpy as np,struct,json,cv2
G='/home/claude/immersive-web/webxr-input-profiles/packages/assets/profiles/generic-hand/left.glb'
def load():
    b=open(G,'rb').read();n=struct.unpack('<I',b[12:16])[0];j=json.loads(b[20:20+n]);B=b[20+n+8:]
    def acc(i):
        a=j['accessors'][i];v=j['bufferViews'][a['bufferView']];T={5126:'<f4',5123:'<u2',5121:'u1',5125:'<u4'}[a['componentType']];k={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}[a['type']]
        o=v.get('byteOffset',0)+a.get('byteOffset',0);return np.frombuffer(B,T,a['count']*k,o).reshape(-1,k)
    p=j['meshes'][0]['primitives'][0];A=p['attributes'];sk=j['skins'][0]
    names=[j['nodes'][i]['name'] for i in sk['joints']];pos=np.array([j['nodes'][i]['translation'] for i in sk['joints']])
    ibm=acc(sk['inverseBindMatrices']).reshape(-1,4,4)
    mesh=[nd for nd in j['nodes'] if nd.get('name')=='l_handMeshNode'][0]
    return dict(P=acc(A['POSITION']).astype(float),UV=acc(A['TEXCOORD_0']).astype(float),J=acc(A['JOINTS_0']).astype(int),W=acc(A['WEIGHTS_0']).astype(float),I=acc(p['indices']).reshape(-1,3).astype(int),names=names,jp=pos,ibm=ibm)
F=['thumb','index-finger','middle-finger','ring-finger','pinky-finger']
def canon(d):
    # 指の向き=+Y、手のひらの向き=+X、親指側=+Z
    n=d['names'];jp=d['jp'];g=lambda s:jp[n.index(s)]
    c=(g('middle-finger-metacarpal')+g('middle-finger-phalanx-proximal'))/2
    Y=g('middle-finger-phalanx-proximal')-g('wrist');Y/=np.linalg.norm(Y)
    Z=g('index-finger-phalanx-proximal')-g('pinky-finger-phalanx-proximal');Z-=Y*(Z@Y);Z/=np.linalg.norm(Z);X=np.cross(Y,Z)
    R=np.stack([X,Y,Z]);return (d['P']-c)@R.T,(jp-c)@R.T
def draw(P,I,col,az,el,S,W,H,c=(0,0,0),L=(-.55,.45,.7)):
    a,e=np.radians([az,el]);R=np.array([[1,0,0],[0,np.cos(e),-np.sin(e)],[0,np.sin(e),np.cos(e)]])@np.array([[np.cos(a),0,-np.sin(a)],[0,1,0],[np.sin(a),0,np.cos(a)]])
    Q=(P-np.array(c))@R.T;N=np.zeros_like(Q);fn=np.cross(Q[I[:,1]]-Q[I[:,0]],Q[I[:,2]]-Q[I[:,0]])
    for k in range(3):np.add.at(N,I[:,k],fn)
    N/=np.linalg.norm(N,axis=1,keepdims=True)+1e-12;l=np.array(L);l=l/np.linalg.norm(l);s=np.clip(N@l,0,1)*.85+.15
    im=np.full((H,W,3),30,np.uint8);xy=np.stack([W/2+Q[:,0]*S,H/2-Q[:,1]*S],1);T=I[np.argsort(Q[I].mean(1)[:,2])];cc=col*s[:,None]
    for t in T:
        q=xy[t]
        if (q[1,0]-q[0,0])*(q[2,1]-q[0,1])-(q[1,1]-q[0,1])*(q[2,0]-q[0,0])>0:continue
        cv2.fillConvexPoly(im,(q*8).astype(np.int32),cc[t].mean(0).tolist(),shift=3,lineType=cv2.LINE_AA)
    return im
if __name__=='__main__':
    d=load();P,jp=canon(d);print(P.min(0),P.max(0),d['UV'].min(0),d['UV'].max(0))
    for a,b in zip(d['names'],jp):print(a,b.round(4))
    col=np.tile([120,150,215.],(len(P),1))
    v=[draw(P,d['I'],col,a,0,3600,420,860) for a in (0,90,-90,45)]
    uv=np.full((860,860,3),20,np.uint8);U=(d['UV']%1*860).astype(int)
    for t in d['I']:cv2.polylines(uv,[U[t]],True,(180,180,180),1,cv2.LINE_AA)
    cv2.imwrite('h0.png',np.hstack(v+[uv]))
