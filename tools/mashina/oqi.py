import json,struct,numpy as np
def glb(f):
    b=open(f,'rb').read();n=struct.unpack('<I',b[12:16])[0];j=json.loads(b[20:20+n]);B=b[28+n:]
    D={5121:np.uint8,5123:np.uint16,5125:np.uint32,5126:np.float32};C={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}
    def acc(i):
        a=j['accessors'][i];v=j['bufferViews'][a['bufferView']];d=np.dtype(D[a['componentType']]);c=C[a['type']];o=v.get('byteOffset',0)+a.get('byteOffset',0);st=v.get('byteStride') or d.itemsize*c
        r=np.frombuffer(B,np.uint8,count=st*(a['count']-1)+d.itemsize*c,offset=o); r=np.lib.stride_tricks.as_strided(r,(a['count'],d.itemsize*c),(st,1)).copy(); return np.frombuffer(r.tobytes(),d).reshape(a['count'],c)
    out=[]
    def yur(i,M):
        x=j['nodes'][i];m=np.eye(4)
        if 'matrix' in x: m=np.array(x['matrix']).reshape(4,4).T
        else:
            if 'scale' in x: m=np.diag([*x['scale'],1.])
            if 'rotation' in x:
                a,b_,c,w=x['rotation'];R=np.eye(4);R[:3,:3]=[[1-2*(b_*b_+c*c),2*(a*b_-c*w),2*(a*c+b_*w)],[2*(a*b_+c*w),1-2*(a*a+c*c),2*(b_*c-a*w)],[2*(a*c-b_*w),2*(b_*c+a*w),1-2*(a*a+b_*b_)]];m=R@m
            if 'translation' in x: t=np.eye(4);t[:3,3]=x['translation'];m=t@m
        M=M@m
        if 'mesh' in x:
            for p in j['meshes'][x['mesh']]['primitives']:
                A=p['attributes']
                if 'NORMAL' not in A: continue
                P=acc(A['POSITION'])@M[:3,:3].T+M[:3,3];nn=acc(A['NORMAL'])@np.linalg.inv(M[:3,:3]);nn/=np.linalg.norm(nn,axis=1,keepdims=True)+1e-9;I=acc(p['indices']).reshape(-1,3).astype(int)
                if np.linalg.det(M[:3,:3])<0: I=I[:,::-1]
                out.append(dict(nom=x.get('name'),mat=p.get('material'),P=P,N=nn,U=acc(A['TEXCOORD_0']) if 'TEXCOORD_0' in A else np.zeros((len(P),2)),I=I))
        for c in x.get('children',[]): yur(c,M)
    for r in j['scenes'][j.get('scene',0)]['nodes']: yur(r,np.eye(4))
    return j,out
