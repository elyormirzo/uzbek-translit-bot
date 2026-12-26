import numpy as np,json,re,os
R=os.environ['MH_DATA'].rstrip('/')+'/'; D=os.environ['MH_ASSETS'].rstrip('/')+'/'
def load_base():
    V=[];T=[];F={};g=None
    for l in open(R+'3dobjs/base.obj'):
        p=l.split()
        if not p: continue
        if p[0]=='v': V.append([float(x) for x in p[1:4]])
        elif p[0]=='vt': T.append([float(x) for x in p[1:3]])
        elif p[0]=='g': g=p[1]
        elif p[0]=='f': F.setdefault(g,[]).append([[int(y) if y else 0 for y in x.split('/')[:2]] for x in p[1:]])
    return np.array(V),np.array(T),F
BV,BT,BF=load_base()
def target(name,a,V):
    if a==0: return
    for l in open(R+'targets/'+name+'.target'):
        if l[0]=='#': continue
        p=l.split()
        if len(p)==4: V[int(p[0])]+=a*np.array([float(x) for x in p[1:]])
SK=json.load(open(R+'rigs/default.mhskel')); W0=json.load(open(R+'rigs/default_weights.mhw'))['weights']
BN=list(SK['bones']); BI={b:i for i,b in enumerate(BN)}
WM=np.zeros((len(BV),len(BN)))
for b,l in W0.items():
    for i,w in l: WM[i,BI[b]]=w
s=WM.sum(1); WM[s>0]/=s[s>0][:,None]
RB=['hips','spine','chest','neck','head','uaL','faL','haL','uaR','faR','haR','thL','shL','foL','thR','shR','foR']
KEY={'root':0,'spine03':1,'spine01':2,'neck01':3,'head':4,'upperarm01.L':5,'lowerarm01.L':6,'wrist.L':7,'upperarm01.R':8,'lowerarm01.R':9,'wrist.R':10,'upperleg01.L':11,'lowerleg01.L':12,'foot.L':13,'upperleg01.R':14,'lowerleg01.R':15,'foot.R':16}
def rb(b):
    while b not in KEY: b=SK['bones'][b]['parent']
    return KEY[b]
RM=np.zeros((len(BN),17))
for b in BN: RM[BI[b],rb(b)]=1
def order():
    out=[];seen=set()
    def go(b):
        if b in seen: return
        p=SK['bones'][b]['parent']
        if p: go(p)
        seen.add(b); out.append(b)
    for b in BN: go(b)
    return out
ORD=order()
def joint(V,j): return V[SK['joints'][j]].mean(0)
def heads(V): return {b:joint(V,SK['bones'][b]['head']) for b in BN},{b:joint(V,SK['bones'][b]['tail']) for b in BN}
def align(a,b):
    a=a/np.linalg.norm(a);b=b/np.linalg.norm(b);v=np.cross(a,b);c=a@b;K=np.array([[0,-v[2],v[1]],[v[2],0,-v[0]],[-v[1],v[0],0]]);return np.eye(3)+K+K@K/(1+c)
def rot(ax,t):
    ax=ax/np.linalg.norm(ax);K=np.array([[0,-ax[2],ax[1]],[ax[2],0,-ax[0]],[-ax[1],ax[0],0]]);return np.eye(3)+np.sin(t)*K+(1-np.cos(t))*K@K
def pose(V,curl=.5):
    H,T=heads(V); loc={}
    for s,sg in(('L',1),('R',-1)):
        ua=H['lowerarm01.'+s]-H['upperarm01.'+s]; fa=H['wrist.'+s]-H['lowerarm01.'+s]
        A=align(ua,np.array([sg*.1,-1,-.03])); loc['upperarm01.'+s]=('w',A); loc['clavicle.'+s]=('w',rot(np.array([0,0,1.]),-sg*.13))
        loc['lowerarm01.'+s]=('w',align(A@fa,np.array([sg*.03,-1,.1]))@A)
        a=H['upperleg01.'+s]; k=H['lowerleg01.'+s]; f=H['foot.'+s]
        L=align(k-a,np.array([sg*.035,-1,.0])); loc['upperleg01.'+s]=('w',L); loc['lowerleg01.'+s]=('w',align(L@(f-k),np.array([sg*.02,-1,-.05]))@L); loc['foot.'+s]=('w',np.eye(3))
        for b in BN:
            if b.endswith('.'+s) and re.match(r'finger[2-5]-[123]',b): loc[b]=('c',curl*(.7 if '-1' in b else 1))
    W={};P={}
    for b in ORD:
        p=SK['bones'][b]['parent']
        if p is None: W[b]=np.eye(3);P[b]=H[b].copy();continue
        P[b]=P[p]+W[p]@(H[b]-H[p]); Q=W[p]
        if b in loc:
            k,x=loc[b]
            if k=='w': Q=x
            else: # barmoqni kaft tomonga bukish
                s=b[-1]; d=Q@(T[b]-H[b]); side=W['wrist.'+s]@(H['finger2-1.'+s]-H['finger5-1.'+s]); Q=rot(side*(1 if s=='L' else -1),-x)@Q
        W[b]=Q
    M=np.stack([W[b] for b in BN]);HH=np.stack([H[b] for b in BN]);PP=np.stack([P[b] for b in BN])
    def ap(v,w):
        o=np.zeros_like(v)
        for i in range(len(BN)):
            m=w[:,i]>0
            if m.any(): o[m]+=w[m,i:i+1]*((v[m]-HH[i])@M[i].T+PP[i])
        return o
    J=np.stack([P[[k for k,v in KEY.items() if v==i][0]] for i in range(17)])
    return ap,J
def clo(path,V):
    f=[x for x in os.listdir(D+path) if x.endswith('.mhclo')]; f=sorted(f,key=len)[0]; sc=np.ones(3); vs=[];ws=[];off=[];dele=set();mode=None
    for l in open(D+path+'/'+f):
        p=l.split('#')[0].split()
        if not p: continue
        if p[0] in('x_scale','y_scale','z_scale'): a='xyz'.index(p[0][0]); sc[a]=abs(V[int(p[1])][a]-V[int(p[2])][a])/float(p[3])
        elif p[0]=='verts': mode='v'
        elif p[0]=='delete_verts': mode='d'
        elif mode=='d' and p[0][0].isdigit():
            i=0
            while i<len(p):
                if i+2<len(p) and p[i+1]=='-': dele.update(range(int(p[i]),int(p[i+2])+1)); i+=3
                else: dele.add(int(p[i])); i+=1
        elif mode=='v' and p[0][0].isdigit():
            if len(p)==1: vs.append([int(p[0])]*3);ws.append([1,0,0]);off.append([0,0,0])
            else: vs.append([int(x) for x in p[:3]]);ws.append([float(x) for x in p[3:6]]);off.append([float(x) for x in p[6:9]] if len(p)>8 else [0,0,0])
        elif p[0]=='weights': mode=None
    vs=np.array(vs);ws=np.array(ws,float);off=np.array(off,float)
    v=(V[vs]*ws[:,:,None]).sum(1)+off*sc; cw=np.clip(ws,0,1); cw/=cw.sum(1)[:,None]; w=(WM[vs]*cw[:,:,None]).sum(1); w/=w.sum(1)[:,None]
    z=np.load(D+path+'/'+f[:-6]+'.npz') if os.path.exists(D+path+'/'+f[:-6]+'.npz') else np.load(D+path+'/'+[x for x in os.listdir(D+path) if x.endswith('.npz')][0])
    assert len(z['coord'])==len(v),(path,len(z['coord']),len(v))
    F=[];U=[]
    for a,b in zip(z['fvert'],z['fuvs']):
        F.append([a[0],a[1],a[2]]);U.append([b[0],b[1],b[2]])
        if a[3]!=a[0]: F.append([a[0],a[2],a[3]]);U.append([b[0],b[2],b[3]])
    return dict(v=v,w=w,f=np.array(F),u=np.array(U),t=z['texco'].astype(float),dele=dele)
def basegrp(name,V,skip=()):
    F=[];U=[]
    for f in BF[name]:
        i=[x[0]-1 for x in f];t=[x[1]-1 for x in f]
        if any(q in skip for q in i): continue
        for a in range(1,len(f)-1): F.append([i[0],i[a],i[a+1]]);U.append([t[0],t[a],t[a+1]])
    F=np.array(F);U=np.array(U);return dict(v=V,w=WM,f=F,u=U,t=BT)
def comps(p):
    n=len(p['v']);par=np.arange(n)
    def fi(x):
        while par[x]!=x: par[x]=par[par[x]];x=par[x]
        return x
    for a,b,c in p['f']:
        x=fi(a);par[fi(b)]=x;par[fi(c)]=x
    r=np.array([fi(q) for q in p['f'][:,0]]);k,i=np.unique(r,return_inverse=True);return i
