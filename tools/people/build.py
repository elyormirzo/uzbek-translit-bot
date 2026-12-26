import sys,base64,io,subprocess,hashlib
from parts import *
from PIL import Image,ImageDraw,ImageFilter
A=1024; TX=D+'skins/textures/'
CELL=dict(cloth=(0,0,640,640),head=(640,0,384,384),limb=(640,384,384,256),hair=(0,640,384,384),shoe=(384,640,256,256),eye=(640,640,128,128),brow=(768,640,256,128),prop=(640,768,128,128),fab=(768,768,256,256),cap=(640,896,128,128),lash=(384,896,256,128))
hx=lambda c:np.array([int(c[i:i+2],16) for i in(1,3,5)],float)
def rasters(p,ci,k,sz):
    m=Image.new('L',(sz,sz));d=ImageDraw.Draw(m)
    for u in p['u'][ci==k]: d.polygon([(p['t'][q][0]*sz,(1-p['t'][q][1])*sz) for q in u],fill=255,outline=255)
    return np.array(m.filter(ImageFilter.MaxFilter(5)))>0
def clothimg(name,p,ci,cols,sz=1024):
    d=D+'clothes/'+name+'/'+name; im=np.array(Image.open(d+'_diffuse.png').convert('RGB').resize((sz,sz),Image.LANCZOS),float)
    ao=np.array(Image.open(d+'_ao.png').convert('L').resize((sz,sz)),float)/255 if os.path.exists(d+'_ao.png') else np.ones((sz,sz))
    sh=np.ones((sz,sz))
    if os.path.exists(d+'_normal.png'):
        n=np.array(Image.open(d+'_normal.png').convert('RGB').resize((sz,sz),Image.LANCZOS),float)/127.5-1; sh=np.clip(1+.55*n[:,:,1]+.25*n[:,:,0],.55,1.4)
    o=im.copy()
    for k,c in cols.items():
        if c is None: continue
        m=rasters(p,ci,k,sz); c,mode=c if isinstance(c,tuple) else (c,'lum'); L=im.mean(2)
        if mode=='flat': f=np.ones_like(L)
        else: f=np.clip(L/max(1,np.median(L[m])),.45,1.5)**(dict(lum=.8,soft=.45).get(mode,.12))
        if mode=='stripe': f=f*(1-.12*((np.arange(sz)//5)%3==0))[None,:]
        o[m]=(f[:,:,None]*hx(c))[m]
    return np.clip(o*(.45+.55*ao)[:,:,None]*sh[:,:,None],0,255)
def fabric(kind,c,c2='#ffffff'):
    r=np.random.RandomState(4); im=Image.new('RGB',(512,512),c);d=ImageDraw.Draw(im)
    if kind=='atlas': # xonatlas: abr naqshi
        pal=[c2,'#e8c14a','#1c1a22','#e9e2d2']
        for x in range(0,512,64):
            for y in range(-32,512,128):
                y+=(x//64%2)*64
                for q,(w,h) in enumerate(((30,58),(21,42),(12,26),(5,12))):
                    for s in range(-w,w+1,2):
                        e=h*(1-abs(s)/w)+r.rand()*9; d.line([(x+32+s,y+64-e),(x+32+s,y+64+e)],fill=pal[q],width=2)
    if kind=='flower':
        for i in range(260):
            x,y=r.rand(2)*512;s=4+r.rand()*6
            for a in range(5): d.ellipse([x+np.cos(a*1.257)*s-s*.55,y+np.sin(a*1.257)*s-s*.55,x+np.cos(a*1.257)*s+s*.55,y+np.sin(a*1.257)*s+s*.55],fill=[c2,'#d9b0b8','#c9a45a'][i%3])
            d.ellipse([x-s*.4,y-s*.4,x+s*.4,y+s*.4],fill='#e9d9a0')
    a=np.array(im,float); x=np.arange(512)/512*TAU*9; fold=1+.13*np.sin(x)+.07*np.sin(x*2.3+1) if kind!='scarf' else np.ones(512); return np.clip(a*fold[None,:,None],0,255)
TAU=2*np.pi
class Ch:
    def __init__(s): s.parts=[];s.at=np.zeros((A,A,4),np.uint8);s.at[:,:,3]=255;s.at[:,:,:3]=120
    def put(s,cell,img,p,lod,cut=False,pad=.004,lock=False):
        used=p['t'][p['u'].ravel()]; a=np.maximum(used.min(0)-pad,0);b=np.minimum(used.max(0)+pad,1); x,y,w,h=CELL[cell]; H,W=img.shape[:2]
        im=Image.fromarray(img.astype(np.uint8)).crop((int(a[0]*W),int((1-b[1])*H),max(int(b[0]*W),int(a[0]*W)+1),max(int((1-a[1])*H),int((1-b[1])*H)+1))).resize((w-4,h-4),Image.LANCZOS); q=np.array(im)
        if q.shape[2]==3: q=np.dstack([q,np.full(q.shape[:2],255,np.uint8)])
        elif not cut: q[:,:,3]=255
        s.at[y+2:y+h-2,x+2:x+w-2]=q
        for e,(i,j) in enumerate(((y,y+2),(y+1,y+2),(y+h-1,y+h-3),(y+h-2,y+h-3))): s.at[i,x:x+w]=s.at[j,x:x+w]
        for i,j in((x,x+2),(x+1,x+2),(x+w-1,x+w-3),(x+w-2,x+w-3)): s.at[y:y+h,i]=s.at[y:y+h,j]
        t=(p['t']-a)/(b-a); t=np.stack([(x+2+t[:,0]*(w-4))/A,(y+2+(1-t[:,1])*(h-4))/A],1); s.add(p['v'],p['w'],p['f'],p['u'],t,lod,p.get('n'),lock)
    def add(s,v,w,f,u,t,lod,n=None,lock=False):
        if n is None: n=normals(v,f)
        key=np.stack([f.ravel(),u.ravel()],1); k,i=np.unique(key,axis=0,return_inverse=True); s.parts.append(dict(v=v[k[:,0]],w=w[k[:,0]],n=n[k[:,0]],t=t[k[:,1]],f=i.reshape(-1,3),lod=lod,lock=lock))
def normals(v,f):
    n=np.zeros_like(v);c=np.cross(v[f[:,1]]-v[f[:,0]],v[f[:,2]]-v[f[:,0]])
    for i in range(3): np.add.at(n,f[:,i],c)
    return n/np.maximum(np.linalg.norm(n,axis=1),1e-9)[:,None]
def sub(p,m): q=dict(p);q['f']=p['f'][m];q['u']=p['u'][m];return q
def surf(nu,nv,fn,bone):
    v=np.array([fn(i/nu,j/nv) for i in range(nu+1) for j in range(nv+1)],float); t=np.array([[i/nu,1-j/nv] for i in range(nu+1) for j in range(nv+1)]);F=[]
    for i in range(nu):
        for j in range(nv): a=i*(nv+1)+j;b=a+nv+1;F+=[[a,b,a+1],[b,b+1,a+1]]
    w=np.zeros((len(v),17))
    if isinstance(bone,int): w[:,bone]=1
    else: w[:]=bone
    F=np.array(F);return dict(v=v,w=w,f=F,u=F.copy(),t=t)
def flipf(p): p['f']=p['f'][:,::-1].copy();p['u']=p['u'][:,::-1].copy();return p
def rbox(c,s,bone,e=.35,nu=20,nv=12):
    sp=lambda x,q:np.sign(x)*abs(x)**q
    p=surf(nu,nv,lambda u,t:[c[0]+s[0]/2*sp(np.cos(u*TAU),e)*sp(np.sin(t*np.pi),e),c[1]+s[1]/2*sp(np.cos(t*np.pi),e),c[2]+s[2]/2*sp(np.sin(u*TAU),e)*sp(np.sin(t*np.pi),e)],bone); return flipf(p) if (np.einsum('ij,ij->i',normals(p['v'],p['f']),p['v']-np.array(c)).sum()<0) else p
def tube(pts,r,bone,n=7):
    pts=np.array(pts,float);K=14
    from math import floor
    def at(t):
        q=t*(len(pts)-1);i=min(int(q),len(pts)-2);f=q-i;P=lambda k:pts[min(max(k,0),len(pts)-1)];a,b,c,d=P(i-1),P(i),P(i+1),P(i+2);return .5*(2*b+(c-a)*f+(2*a-5*b+4*c-d)*f*f+(3*b-a-3*c+d)*f**3)
    def fn(u,t):
        p=at(u);d=at(min(1,u+.01))-at(max(0,u-.01));d/=np.linalg.norm(d);a=np.cross(d,[.3,.2,1]);a/=np.linalg.norm(a);b=np.cross(d,a);return p+r*(np.cos(t*TAU)*a+np.sin(t*TAU)*b)
    p=surf(K,n,fn,bone); m=p['v'].reshape(K+1,n+1,3); c=m[:,:n].mean(1,keepdims=True); return flipf(p) if np.einsum('ij,ij->i',normals(p['v'],p['f']),(m-c).reshape(-1,3)).sum()<0 else p
SW={}
def solid(ch,p,col,lod=(120,40)): # rangli katakcha
    L=ch.sw; 
    if col not in L: L.append(col)
    i=L.index(col); x,y,w,h=CELL['prop']; cx=x+(i%4)*32+16; cy=y+(i//4)*32+16; ch.at[cy-16:cy+16,cx-16:cx+16,:3]=hx(col); t=np.full_like(p['t'],0);t[:,0]=cx/A;t[:,1]=cy/A; ch.add(p['v'],p['w'],p['f'],p['u'],t,lod)
def make(c):
    r=np.random.RandomState(c['seed']); V=BV.copy(); g=c['g']; o=c['age']; wt=c.get('w',0); mu=c.get('m',.05)
    for age,a in(('young',1-o),('old',o)):
        for W_,b in(('averageweight',1-abs(wt)),('maxweight' if wt>0 else 'minweight',abs(wt))):
            for M_,m in(('averagemuscle',1-mu*.5),('maxmuscle' if g=='male' else 'minmuscle',mu*.5)): target(f'macrodetails/universal-{g}-{age}-{M_}-{W_}',a*b*m,V)
        for race,q in(('asian',c['asia']),('caucasian',1-c['asia'])): target(f'macrodetails/{race}-{g}-{age}',a*q,V)
    E='expression/units/caucasian/'
    for t,a in (('eyebrows-left-inner-up',.45),('eyebrows-right-inner-up',.45),('mouth-corner-puller',.22+.1*r.rand())): target(E+t,a,V)
    for t in c.get('t',()): target(t[0],t[1],V)
    ap,J=pose(V); ch=Ch(); ch.sw=[]
    fin=lambda p:dict(p,v=ap(p['v'],p['w']),w=p['w']@RM)
    dele=set()
    for nm,cols in c['wear']:
        p=clo('clothes/'+nm,V); ci=comps(p); dele|=p['dele']; img=clothimg(nm,p,ci,{k:x for k,x in enumerate(cols) if x!='-'}); keep=np.isin(ci,[k for k in range(ci.max()+1) if k>=len(cols) or cols[k]!='-']); q=fin(p); keep&=~(bool(c.get('skirt'))&(p['v'][p['f']][:,:,1].mean(1)<1.35)); q=sub(q,keep); ch.put('cloth',img,q,(c.get('ct',2700),620))
    p=clo('clothes/'+c['shoe'][0],V); im=np.array(Image.open(D+f"clothes/{c['shoe'][0]}/{c['shoe'][0]}_diffuse.png").convert('RGB'),float)
    if len(c['shoe'])>1: im=np.clip(im.mean(2)/max(1,np.median(im.mean(2)))*1.0,.5,1.6)[:,:,None]*hx(c['shoe'][1]); im=np.clip(im,0,255)
    dele|=p['dele']; ch.put('shoe',im,fin(p),(520,90))
    if c.get('skirt'):
        p=basegrp('helper-skirt',V); y=p['v'][:,1]; used=np.unique(p['f']); lo=y[used].min(); q=fin(p); v=q['v']; ed={}
        for f in q['f']:
            for x,z in((0,1),(1,2),(2,0)): ed.setdefault(f[x],set()).add(f[z]); ed.setdefault(f[z],set()).add(f[x])
        ec={}
        for f in q['f']:
            for x,z in((0,1),(1,2),(2,0)): e_=(min(f[x],f[z]),max(f[x],f[z])); ec[e_]=ec.get(e_,0)+1
        bd={i for e_,n_ in ec.items() if n_==1 for i in e_}; inn=[i for i in used if i not in bd]
        for _ in range(9):
            z=v.copy()
            for i in inn: z[i]=v[i]*.4+.6*v[list(ed[i])].mean(0)
            v=z
        k=np.arctan2(v[:,0],v[:,2]-J[0][2]); yy=v[:,1];a0,a1=yy[used].min(),yy[used].max(); T=[];U=[]
        for f in q['f']:
            a=k[f].copy()
            for i,b in zip(f,a): U.append(len(T));T.append([abs(b)/np.pi*.9,(yy[i]-a0)/(a1-a0)])
        T,iu=np.unique(np.round(np.array(T),5),axis=0,return_inverse=True);q['u']=iu.ravel()[np.array(U)].reshape(-1,3);q['t']=T; fl=q['v'].copy(); h=np.clip((a1-yy)/(a1-a0),0,1); fl[used]=v[used]+normals(v,q['f'])[used]*(.17+.08*h[used])[:,None]; q['v']=fl; q['n']=normals(fl,q['f']); ch.put('fab',fabric(*c['skirt']),q,(900,160),pad=0)
        z=np.arange(13380); m=(V[z,1]>lo+.7)&(V[z,1]<1.0)&(np.abs(V[z,0])<3.2)&(WM[z][:,[BI[b] for b in BN if rb(b) in(0,1,11,12,14,15)]].sum(1)>.5); dele|=set(z[m].tolist())
    # tana
    im=[np.array(Image.open(TX+n+'.png').convert('RGB'),float) for n in c['skin']]; sk=sum(im)/len(im)*np.array(c.get('tone',(1,1,1))); sk=np.clip(sk,0,255)
    if c.get('hair') and not c.get('scarf'):
        im_=Image.new('L',(2048,2048));d_=ImageDraw.Draw(im_)
        for f,u in zip(BF['body'],BF['body']):
            y=np.mean([BV[x[0]-1] for x in f],0)
            if y[1]>7.75-(.0 if y[2]>.9 else .35)-(0 if y[2]>.35 else .75) and y[2]<1.18 and not(y[1]<7.4 and abs(y[0])>.72): d_.polygon([(BT[x[1]-1][0]*2048,(1-BT[x[1]-1][1])*2048) for x in f],fill=235)
        mk=np.array(im_.filter(ImageFilter.GaussianBlur(9)),float)[:,:,None]/255; sk=sk*(1-mk)+hx(c['hair'][1])*.9*mk
    b=basegrp('body',V); full=fin(b); n=normals(full['v'],full['f']); dl=np.array(sorted(dele)); vis=~np.isin(b['f'],dl).any(1); hw=(WM@RM)[:,3:5].sum(1); hd=hw[b['f']].mean(1)>.5
    if c.get('scarf'): vis&=~(hd&(V[b['f']][:,:,2].mean(1)<.1)&(V[b['f']][:,:,1].mean(1)>6.2))
    q=dict(full,n=n); ch.put('head',sk,sub(q,vis&hd),(2200,420)); 
    if (vis&~hd).any(): ch.put('limb',sk,sub(q,vis&~hd),(1500,220))
    e=clo('eyes/low-poly',V); ch.put('eye',np.array(Image.open(D+'eyes/materials/brown_eye.png').convert('RGB'),float)*.85,fin(e),(180,40))
    def card(path,png,cell,col,lod,k=1.0):
        p=clo(path,V); a=np.array(Image.open(D+path+'/'+png).convert('RGBA'),float); m=a[:,:,3]>90; L=a[:,:,:3].mean(2); f=np.clip(L/max(1,np.median(L[m])),.45,2.0)[:,:,None]*hx(col); f[~m]=hx(col)*.8; a[:,:,:3]=np.clip(f,0,255); a[:,:,3]=np.clip(a[:,:,3]*k,0,255); q=fin(p); ch.put(cell,a,q,lod,cut=True); return q
    card('eyebrows/'+c['brow'],c['brow']+'.png','brow',c.get('browc','#231a15'),(80,20),1.5); card('eyelashes/eyelashes01','eyelashes01.png','lash','#120e0c',(90,8))
    hd_=full['v'][np.unique(b['f'][hd])]; top=hd_[:,1].max(); mid=J[4]
    if c.get('hair'):
        h=c['hair']; card('hair/'+h[0],h[0]+'_diffuse.png','hair',h[1],(1500,620),1.6)
    if c.get('scarf'): scarf(ch,full,c['scarf'],J,top,hd_,V,ap)
    if c.get('cap'): cap(ch,top,hd_,J)
    for pr in c.get('prop',()): PROP[pr](ch,J,full,c)
    # birlashtirish
    js=[dict(pos=p['v'].ravel().tolist(),att=np.hstack([p['n'],p['t']*20]).ravel().tolist(),idx=p['f'].ravel().tolist(),targets=p['lod'],lock=p['lock']) for p in ch.parts]
    fn=f't{c["id"]}'; json.dump(js,open(fn+'.json','w')); subprocess.run(['node',os.path.join(os.path.dirname(os.path.abspath(__file__)),'simp.mjs'),fn+'.json',fn+'o.json'],check=True); so=json.load(open(fn+'o.json'))
    P_=np.vstack([p['v'] for p in ch.parts]);N=np.vstack([p['n'] for p in ch.parts]);T=np.vstack([p['t'] for p in ch.parts]);W=np.vstack([p['w'] for p in ch.parts]); off=np.cumsum([0]+[len(p['v']) for p in ch.parts]); lods=[np.concatenate([np.array(x[l],int)+off[i] for i,x in enumerate(so)]) for l in(0,1)]
    us=np.unique(np.concatenate(lods)); mp=np.zeros(len(P_),int); 
    lo1=np.unique(lods[1]); us=np.concatenate([lo1,np.setdiff1d(us,lo1)]); mp[us]=np.arange(len(us)); lods=[mp[x] for x in lods]
    y0=P_[us][:,1].min(); sc=c['h']/(top-y0); P_=(P_[us]-[0,y0,mid[2]*.5])*sc; J=(J-[0,y0,mid[2]*.5])*sc
    ix=np.argsort(-W[us],1)[:,:4]; ww=np.take_along_axis(W[us],ix,1); ww/=ww.sum(1)[:,None]; wq=np.round(ww*255).astype(int); wq[:,0]+=255-wq.sum(1)
    im=Image.fromarray(ch.at); bio=io.BytesIO(); im.save(bio,'WEBP',quality=74,alpha_quality=60,method=6); im.save(fn+'.png')
    e=lambda a,t:base64.b64encode(a.astype(t).tobytes()).decode()
    out=dict(n=len(us),nl=len(lo1),p=e(np.round(P_/2.2*32767),'<i2'),u=e(np.round(T[us]*65535),'<u2'),o=e(np.round(N[us]*127),'i1'),b=e(ix,'u1'),w=e(wq,'u1'),i=[e(x,'<u2') for x in lods],j=np.round(J,4).tolist(),t='data:image/webp;base64,'+base64.b64encode(bio.getvalue()).decode())
    print(c['id'],'v',len(us),'tri',[len(x)//3 for x in lods],'webp',len(bio.getvalue())//1024,'KB',flush=True); return out
def scarf(ch,full,s,J,top,hd,V,ap):
    # ro'mol: bosh shakli bo'yicha o'raladi, yuz ochiq; "tug" - orqadan bog'langan, aks holda bo'yinni ham yopadi
    kind,c1,c2,tug=(list(s)+['#ffffff'])[:3]+[len(s)>3 and s[3]]; c=np.array([0,top-1.12,J[4][2]+.45]); q=hd-c; L=np.linalg.norm(q,axis=1); D_=q/L[:,None]
    def rad(d): k=D_@d; m=k>.93; return (np.max(L[m]*np.minimum(1,k[m]*1.02)) if m.any() else .9)
    pts=[(0,.74),(35,.80),(65,.98),(90,1.10),(115,1.06),(140,.98),(180,.93)] if not tug else [(0,.74),(35,.80),(65,.98),(90,1.18),(112,1.55),(135,1.95),(180,2.15)]
    nu,nv=48,18; G=np.zeros((nu+1,nv+1)); DR=np.zeros((nu+1,nv+1,3))
    for i in range(nu+1):
        ph=i/nu*TAU; a=abs((np.degrees(ph)+180)%360-180); th1=np.interp(a,[p[0] for p in pts],[p[1] for p in pts]) # yuz o'qidan chekka
        for j in range(nv+1):
            th=np.pi-(np.pi-th1)*(j/nv); d=np.array([np.sin(th)*np.sin(ph),np.sin(th)*np.cos(ph),np.cos(th)]); DR[i,j]=d; G[i,j]=rad(d)
    for _ in range(3):
        H=G.copy(); H[:nu,1:-1]=(G[:nu,1:-1]*2+np.roll(G[:nu],1,0)[:,1:-1]+np.roll(G[:nu],-1,0)[:,1:-1]+G[:nu,2:]+G[:nu,:-2])/6; H[:,0]=H[:nu,1].mean(); H[nu]=H[0]; G=H
    r=np.random.RandomState(2); w=np.zeros(17); w[4]=1
    def fn(u,t): i=round(u*nu);j=round(t*nv); return c+DR[i,j]*(G[i,j]+.13+.025*np.sin(t*21+3*np.sin(u*TAU))*(t>.35)-(.06 if j==nv else 0))
    p=surf(nu,nv,fn,4)
    if np.einsum('ij,ij->i',normals(p['v'],p['f']),p['v']-c).sum()<0: p=flipf(p)
    p['t']=np.stack([.5+.46*p['t'][:,1]*0+DRx(DR,0),.5+DRx(DR,1)],1); img=fabric(kind,c1,c2); ps=[p]
    if tug:
        k=c+np.array([0,-1.05,-1.2]); ps.append(rbox(k,[.55,.42,.4],4,.8,12,8))
        for s_ in(-1,1): ps.append(rbox(k+np.array([s_*.33,-.75,-.08]),[.62,1.35,.13],4,.6,14,10))
    else:
        v=full['v']; ny=9; y0,y1=c[1]-.95,J[2][1]+.75
        def dr(u,t):
            a=u*TAU; y=y0+(y1-y0)*t*(1+.75*max(0,np.cos(a))**3); d=np.array([np.sin(a),np.cos(a)]); m=(np.abs(v[:,1]-y)<.28)&(np.abs(v[:,0])<2.6); o=np.array([0,J[3][2]+.1]); pr=(v[m][:,[0,2]]-o); n=np.linalg.norm(pr,axis=1); ok=(pr@d)/np.maximum(n,1e-6)>.9; r_=(np.percentile(pr[ok]@d,90) if ok.any() else .6); r_=min(max(r_,.72+.1*t),1.0+.8*t); return [o[0]+d[0]*(r_+.16),y,o[1]+d[1]*(r_+.17+.03*np.sin(a*7+t*6))]
        q=surf(36,ny,dr,4); V_=q['v'].reshape(37,ny+1,3)
        for _ in range(4): X=V_.copy(); X[:36]=(V_[:36]*2+np.roll(V_[:36],1,0)+np.roll(V_[:36],-1,0))/4; X[36]=X[0]; X[:,1:-1]=(X[:,1:-1]*2+X[:,2:]+X[:,:-2])/4; V_=X
        q['v']=V_.reshape(-1,3); t=np.clip((y0-q['v'][:,1])/(y0-y1),0,1); q['w'][:]=0; q['w'][:,4]=(1-t)*.8;q['w'][:,3]=.2*(1-t)+.0; q['w'][:,2]=t; q['w']/=q['w'].sum(1)[:,None]
        if np.einsum('ij,ij->i',normals(q['v'],q['f'])[:,[0,2]],q['v'][:,[0,2]]-[0,J[3][2]]).sum()<0: q=flipf(q)
        ps.append(q)
    for q in ps:
        t=q['t']; tt=np.vstack([t,[[0,0],[1,1]]]); u=np.vstack([q['u'],[[len(t),len(t)+1,len(t)+1]]]) # butun mato katagi
        z=dict(q,t=tt,u=u,f=np.vstack([q['f'],[[0,0,0]]])); ch.put('hair',img,z,(900 if q is p else 420,170 if q is p else 60),pad=0)
def DRx(DR,k): # tekis yoyilma
    d=DR.reshape(-1,3); th=np.arccos(np.clip(-d[:,2],-1,1))/np.pi; a=np.arctan2(d[:,1],d[:,0]); return (np.cos(a) if k==0 else np.sin(a))*th*.55
def cap(ch,top,hd,J):
    im=Image.new('RGB',(256,256),'#121214');d=ImageDraw.Draw(im)
    for x in range(4):
        cx=x*64+32; d.ellipse([cx-13,26,cx+13,96],outline='#f2f0ea',width=4); d.arc([cx-6,16,cx+26,60],120,300,fill='#f2f0ea',width=4); d.ellipse([cx-4,58,cx+4,80],fill='#f2f0ea')
        for y in(150,): d.arc([x*64+4,y,x*64+60,y+60],180,360,fill='#f2f0ea',width=5)
    d.rectangle([0,214,256,219],fill='#f2f0ea')
    q=hd[hd[:,1]>top-.75]; rx=np.abs(q[:,0]).max()+.05; z0,z1=q[:,2].min()-.05,q[:,2].max()+.05; cz=(z0+z1)/2;rz=(z1-z0)/2
    def fn(u,t):
        a=u*TAU+np.pi/4; sq=(abs(np.cos(a))**5+abs(np.sin(a))**5)**(-1/5); k=max(0,min(1,(t-.0)/.62)); y=top+.13+.1*max(0,1-t/.4)-max(0,t-.38)/.62*.72; r=min(1,t/.4)*(.92+.08*t); m=.5*min(1,1.6-t)
        s_=1+(sq-1)*m; return [np.cos(a)*rx*r*s_,y,cz+np.sin(a)*rz*r*s_]
    p=surf(32,10,fn,4)
    if np.einsum('ij,ij->i',normals(p['v'],p['f']),p['v']-np.array([0,top-.5,cz])).sum()<0: p=flipf(p)
    ch.put('cap',np.array(im,float),p,(500,120),pad=0)
def hand(J,s): 
    w=J[7 if s=='L' else 10]; return w+np.array([0,-.95,.12])
def p_bag(ch,J,full,c):
    v=full['v'];chest=J[2]; bz=v[(np.abs(v[:,0])<1)&(np.abs(v[:,1]-chest[1])<.6)][:,2].min()-.12; col=c.get('bagc','#2b3038')
    solid(ch,rbox([0,chest[1]-.55,bz-.62],[2.7,4.0,1.35],2,.45),col,(260,60)); solid(ch,rbox([0,chest[1]-1.3,bz-1.35],[2.1,1.9,.45],2,.45),'#3a414b',(140,40)); fz=v[(np.abs(np.abs(v[:,0])-1.1)<.3)&(np.abs(v[:,1]-chest[1])<.5)][:,2].max()+.16; ty=v[(np.abs(np.abs(v[:,0])-1.15)<.25)&(v[:,1]>chest[1])][:,1]; sy=J[5][1]+.52
    for s in(-1,1): solid(ch,tube([[s*1.05,chest[1]+1.0,bz-.1],[s*1.12,sy+.12,J[5][2]-.1],[s*1.2,chest[1]+.6,fz-.05],[s*1.3,chest[1]-.6,fz-.12],[s*1.5,chest[1]-1.7,J[2][2]+.3],[s*1.35,chest[1]-2.0,bz-.1]],.13,2),'#1c2026',(150,30))
def p_non(ch,J,full,c):
    h=hand(J,'L'); 
    def fn(u,t): r=1.25*np.sin(t*np.pi/2) if t<.5 else 1.25*np.sin(t*np.pi/2); y=(.28 if t<1 else 0)*(1-.55*np.exp(-(r/.45)**2))*np.sqrt(max(0,1-(r/1.26)**6)); return [h[0]+.32+y,h[1]-.6+r*np.cos(u*TAU),h[2]+.1+r*np.sin(u*TAU)]
    for f in(0,1):
        q=surf(28,9,fn,7)
        if f: q['v'][:,0]=2*(h[0]+.32)-q['v'][:,0]-0; q=flipf(q)
        n=normals(q['v'],q['f'])
        if (n[:,0].sum()<0)!=(f==1): q=flipf(q)
        solid(ch,q,'#c98f4a',(200,50))
def p_phone(ch,J,full,c):
    h=hand(J,'R'); solid(ch,rbox([h[0]+.12,h[1]-.25,h[2]+.35],[.14,1.55,.76],10,.18,16,8),'#15161a',(110,20)); 
def p_hbag(ch,J,full,c):
    s=J[8]; x=min(full['v'][(np.abs(full['v'][:,1]-J[0][1])<.8)&(np.abs(full['v'][:,0])<2.6)][:,0])-.55; y=J[0][1]+.3; col=c.get('bagc','#5a3426'); solid(ch,rbox([x,y,.1],[.75,1.9,2.5],1,.45),col,(200,50)); solid(ch,rbox([x-.3,y+.35,.1],[.3,1.0,2.3],1,.45),'#6b4131' if col=='#5a3426' else col,(100,20)); solid(ch,tube([[x,y+.8,-.95],[s[0]+.55,s[1]+.2,s[2]-.95],[s[0]+.72,s[1]+.62,s[2]+.02],[s[0]+.6,s[1]-.3,s[2]+1.25],[x,y+.8,1.15]],.07,2),'#33201a',(120,24))
PROP=dict(bag=p_bag,non=p_non,phone=p_phone,hbag=p_hbag)
def p_brief(ch,J,full,c):
    h=hand(J,'L'); solid(ch,rbox([h[0],h[1]-1.75,h[2]],[.9,2.6,3.6],7,.3),'#231a17',(160,40)); solid(ch,tube([[h[0],h[1]-.5,h[2]-.6],[h[0],h[1]-.05,h[2]-.45],[h[0],h[1]-.05,h[2]+.45],[h[0],h[1]-.5,h[2]+.6]],.09,7),'#15100e',(80,16))
PROP['brief']=p_brief
ym=['young_lightskinned_male_diffuse2','young_lightskinned_male_diffuse3'];yf=['young_lightskinned_female_diffuse2','young_lightskinned_female_diffuse3'];mm=['middleage_lightskinned_male_diffuse2'];mf=['middleage_lightskinned_female_diffuse2'];om=['old_lightskinned_male_diffuse'];of=['old_lightskinned_female_diffuse']
C=[
 dict(id=0,g='female',age=.75,asia=.5,w=.45,h=1.57,skin=of,tone=(.95,.9,.85),wear=[('female_elegantsuit01',['-',('#7d3b57','flat')])],skirt=('atlas','#8c2f56','#2d7f86'),scarf=('flower','#efe9dd','#b5566a',True),shoe=['shoes03'],brow='eyebrow010',browc='#5a4a40'),
 dict(id=1,g='male',age=.0,asia=.55,w=-.2,h=1.76,skin=ym,wear=[('male_casualsuit02',['#39465c',('#27405f','flat')])],hair=('short02','#1c1613'),shoe=['shoes05'],brow='eyebrow001',prop=['bag','phone']),
 dict(id=2,g='male',age=.35,asia=.45,w=.3,h=1.74,skin=mm,wear=[('male_casualsuit03',[('#eceae4','plain'),('#2e3036','soft')])],hair=('short04','#1d1815'),shoe=['shoes03'],brow='eyebrow009',prop=['non']),
 dict(id=3,g='male',age=.85,asia=.5,w=.1,h=1.69,skin=om,wear=[('male_elegantsuit01',[('#4a4640','soft'),None])],hair=('short04','#b9b4ab'),cap=1,shoe=['shoes03'],brow='eyebrow012',browc='#8d867c'),
 dict(id=4,g='female',age=.0,asia=.5,w=-.1,h=1.65,skin=yf,tone=(.95,.89,.84),wear=[('female_casualsuit01',[('#e6ddd0','flat'),'#3f5674'])],hair=('long01','#241814'),shoe=['shoes05'],brow='eyebrow006',prop=['hbag']),
 dict(id=5,g='male',age=.3,asia=.4,w=.2,h=1.78,skin=mm,wear=[('male_elegantsuit01',[None,None])],hair=('short02','#1a1512'),shoe=['shoes03'],brow='eyebrow003',prop=['brief']),
 dict(id=6,g='male',age=.0,asia=.7,w=-.25,h=1.73,skin=ym,tone=(.95,.92,.9),wear=[('male_casualsuit03',[('#f1f0ec','plain'),('#1f2126','soft')])],hair=('short01','#14100e'),shoe=['shoes03'],brow='eyebrow008',prop=['phone']),
 dict(id=7,g='female',age=.05,asia=.6,w=0,h=1.62,skin=yf,tone=(.95,.89,.84),wear=[('female_elegantsuit01',['-',('#a9bfd4','flat')])],skirt=('plain','#23252e'),hair=('ponytail01','#1a1210'),shoe=['shoes03'],brow='eyebrow007',prop=['hbag','phone'],bagc='#1d1b1f'),
 dict(id=8,g='male',age=.2,asia=.5,w=.15,h=1.75,skin=ym,tone=(.92,.88,.85),wear=[('male_casualsuit05',[None,None,None,'#3b4657'])],hair=('short04','#15110f'),shoe=['shoes01','#4a3022'],brow='eyebrow004'),
 dict(id=9,g='male',age=.0,asia=.35,w=0,h=1.8,skin=ym,tone=(.97,.95,.93),wear=[('male_casualsuit04',[('#e9e8e4','flat'),'#24262c'])],hair=('short03','#1b1411'),shoe=['shoes06'],brow='eyebrow002',prop=['phone']),
 dict(id=10,g='female',age=.4,asia=.55,w=.35,h=1.6,skin=mf,tone=(.94,.88,.82),wear=[('female_elegantsuit01',['-',('#3e6a63','flat')])],skirt=('flower','#2f5550','#d8c79a'),scarf=('scarf','#c9b79c'),shoe=['shoes03'],brow='eyebrow005',prop=['hbag']),
 dict(id=11,g='male',age=.1,asia=.6,w=.1,h=1.72,skin=ym,tone=(.9,.86,.82),wear=[('male_casualsuit03',[('#9db7d6','soft'),('#33353c','soft')])],hair=('short04','#120f0d'),shoe=['shoes01','#4a3022'],brow='eyebrow001'),
]
if __name__=='__main__':
    from concurrent.futures import ProcessPoolExecutor
    ids=[int(x) for x in sys.argv[1].split(',')] if len(sys.argv)>1 else range(len(C))
    with ProcessPoolExecutor(4) as ex: r=list(ex.map(make,[dict(C[i],seed=i) for i in ids]))
    old={}
    for i,x in zip(ids,r): json.dump(x,open(f'c{i}.json','w'))
    L=[json.load(open(f'c{i}.json')) for i in range(len(C)) if os.path.exists(f'c{i}.json')]
    s="// Odamlar: MakeHuman (makehumancommunity.org, CC0) aktivlaridan yig'ilgan. Suyaklar: "+' '.join(RB)+"\nexport const PEOPLE = "+json.dumps(L,separators=(',',':'))+"\n"; open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../game/people.js'),'w').write(s); print(len(s)//1024,'KB')
