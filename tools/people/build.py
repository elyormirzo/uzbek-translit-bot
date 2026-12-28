import sys,base64,io,subprocess,hashlib
from parts import *
from PIL import Image,ImageDraw,ImageFilter
from scipy.spatial import cKDTree
from scipy.ndimage import gaussian_filter,distance_transform_edt
A=1024; AH=1280; TX=D+'skins/textures/' # varaq 1024 x 1280: yuzga 512 x 512 joy
CELL=dict(cloth=(0,0,640,640),limb=(640,0,384,256),hair=(640,256,384,384),head=(0,640,512,512),shoe=(512,640,256,256),fab=(768,640,256,256),scalp=(512,896,256,128),eye=(768,896,256,256),cap=(512,1024,256,256),prop=(768,1152,128,128),lash=(0,1152,384,96),lash2=(0,1248,256,32))
hx=lambda c:np.array([int(c[i:i+2],16) for i in(1,3,5)],float)
def rasters(p,ci,k,sz):
    m=Image.new('L',(sz,sz));d=ImageDraw.Draw(m)
    for u in p['u'][ci==k]: d.polygon([(p['t'][q][0]*sz,(1-p['t'][q][1])*sz) for q in u],fill=255,outline=255)
    return np.array(m.filter(ImageFilter.MaxFilter(5)))>0
def clothimg(name,p,ci,cols,sz=1024,dress=None):
    d=D+'clothes/'+name+'/'+name; im=np.array(Image.open(d+'_diffuse.png').convert('RGB').resize((sz,sz),Image.LANCZOS),float)
    ao=np.array(Image.open(d+'_ao.png').convert('L').resize((sz,sz)),float)/255 if os.path.exists(d+'_ao.png') else np.ones((sz,sz))
    sh=np.ones((sz,sz))
    if os.path.exists(d+'_normal.png'):
        n=np.array(Image.open(d+'_normal.png').convert('RGB').resize((sz,sz),Image.LANCZOS),float)/127.5-1; sh=np.clip(1+.8*n[:,:,1]+.35*n[:,:,0],.45,1.45)
    o=im.copy()
    for k,c in cols.items():
        if c is None: continue
        m=rasters(p,ci,k,sz); c,mode=c if isinstance(c,tuple) else (c,'lum'); L=im.mean(2)
        if mode=='flat': f=np.ones_like(L)
        else: f=np.clip(L/max(1,np.median(L[m])),.45,1.5)**(dict(lum=.8,soft=.45).get(mode,.12))
        if mode=='stripe': f=f*(1-.12*((np.arange(sz)//5)%3==0))[None,:]
        o[m]=(f[:,:,None]*hx(c))[m]
    if dress is not None:
        P=posmap(p['t'],p['u'],p['v'],sz,p['f']); k=np.isfinite(P[:,:,0]); q=P[k]; tan=np.arctan2(q[:,0],q[:,2]-.2)*1.7; slv=np.abs(q[:,0])>1.95; a=np.where(slv,q[:,2]*1.2,tan); b_=np.where(slv,np.hypot(q[:,0],q[:,1]-5),q[:,1]); o[k]=dress[(-b_*64).astype(int)%512,(a*64).astype(int)%512]
    return np.clip(o*(.45+.55*ao)[:,:,None]*sh[:,:,None],0,255)
P_=lambda *c:[(118,56,c[0]),(92,42,c[1]),(66,28,c[2]),(36,14,c[3])]
PAL=dict(xon=P_('#15131a','#f2c230','#1f8a4c','#f4efe2'),kok=P_('#f3ede0','#16245e','#f0b92e','#c42b45'),qizil=P_('#f6efe2','#1c1620','#e9a824','#2a7f8c'),yashil=P_('#f4eedd','#0f4a3c','#e6b03a','#b8283e'),och=P_('#ffffff','#2f8f9a','#f3e6cf','#d8486a'),bin=P_('#fbf5ea','#5a2a78','#f0c44c','#d23f7c'))
def fabric(kind,c,c2='#ffffff',fold=True):
    r=np.random.RandomState(4); im=Image.new('RGB',(512,512),c);d=ImageDraw.Draw(im)
    if kind=='atlas': # xonatlas: cho'zilgan abr gullari, chekkasi "yuvilgan"
        o=np.zeros((512,512,3))+hx(c); Y,X=np.mgrid[0:512,0:512]; j=gaussian_filter(r.normal(0,1,(1,512)),(0,1.2),mode='wrap')*13
        for q in range(4):
            x0=q*128+64; off=(q%2)*128
            for y0 in(0,256):
                dy=np.abs((Y-y0-off+j+128)%256-128); dx=np.abs((X-x0+256)%512-256)
                for h,w,cl in PAL[c2]: o[(dx/w+(dy/h)**1.35)<1]=hx(cl)
                dy2=np.abs((Y-y0-off-128+j+128)%256-128); dx2=np.abs(dx-50)
                for h,w,cl in PAL[c2][1:4]: o[(dx2/(w*.3)+(dy2/(h*.75))**1.3)<1]=hx(cl)
        return np.clip(gaussian_filter(o,(1.6,.5,0),mode='wrap'),0,255)
    if kind=='adras': # adras: keng yo'llar va oy-bodom naqsh
        o=np.zeros((512,512,3))+hx(c); Y,X=np.mgrid[0:512,0:512]; j=gaussian_filter(r.normal(0,1,(1,512)),(0,1.4),mode='wrap')*11; L=PAL[c2]
        o[(X%128)<22]=hx(L[0][2]); o[((X%128)>8)&((X%128)<14)]=hx(L[1][2])
        for q in range(4):
            dx=np.abs((X-(q*128+75)+256)%512-256); dy=np.abs((Y-(q%2)*85+j+85.33)%170.66-85.33); e=np.hypot(dx/44,dy/66)
            for k,l in enumerate(L[:4]): o[(e<1-.24*k)]=hx(l[2])
        return np.clip(gaussian_filter(o,(1.6,.5,0),mode='wrap'),0,255)
    if kind=='flower':
        for i in range(260):
            x,y=r.rand(2)*512;s=4+r.rand()*6
            for a in range(5): d.ellipse([x+np.cos(a*1.257)*s-s*.55,y+np.sin(a*1.257)*s-s*.55,x+np.cos(a*1.257)*s+s*.55,y+np.sin(a*1.257)*s+s*.55],fill=[c2,'#d9b0b8','#c9a45a'][i%3])
            d.ellipse([x-s*.4,y-s*.4,x+s*.4,y+s*.4],fill='#e9d9a0')
    a=np.array(im,float); x=np.arange(512)/512*TAU*9; fold=1+.13*np.sin(x)+.07*np.sin(x*2.3+1) if fold else np.ones(512); return np.clip(a*fold[None,:,None],0,255)
TAU=2*np.pi
sm=lambda x:(lambda t:t*t*(3-2*t))(np.clip(x,0,1))
def posmap(t,u,P,sz,f): # tekstura nuqtasi -> 3D o'rin
    o=np.full((sz,sz,P.shape[1]),np.nan)
    for a,g in zip(u,f):
        q=np.stack([t[a][:,0]*sz,(1-t[a][:,1])*sz],1); x0,y0=np.maximum(np.floor(q.min(0)).astype(int)-1,0);x1,y1=np.minimum(np.ceil(q.max(0)).astype(int)+2,sz)
        if x1<=x0 or y1<=y0: continue
        X,Y=np.meshgrid(np.arange(x0,x1)+.5,np.arange(y0,y1)+.5); (ax,ay),(bx,by),(cx,cy)=q; d=(by-cy)*(ax-cx)+(cx-bx)*(ay-cy)
        if abs(d)<1e-9: continue
        l=((by-cy)*(X-cx)+(cx-bx)*(Y-cy))/d; m=((cy-ay)*(X-cx)+(ax-cx)*(Y-cy))/d; k=1-l-m; e=1.5/max(1,abs(d)**.5); w=(l>-e)&(m>-e)&(k>-e); o[y0:y1,x0:x1][w]=(np.stack([l,m,k],2)[w])@P[g]
    return o
def samples(path,png,V,n,r): # alfa bilan sirtdan nuqtalar
    p=clo(path,V); a=np.array(Image.open(D+path+'/'+png).convert('RGBA')); q=p['v'][p['f']]; ar=np.linalg.norm(np.cross(q[:,1]-q[:,0],q[:,2]-q[:,0]),axis=1); i=r.choice(len(q),n,p=ar/ar.sum()); b=r.rand(n,2); s=b.sum(1)>1; b[s]=1-b[s]; b=np.hstack([1-b.sum(1,keepdims=True),b]); P=(q[i]*b[:,:,None]).sum(1); t=(p['t'][p['u'][i]]*b[:,:,None]).sum(1); H,W=a.shape[:2]
    return P,a[np.clip(((1-t[:,1])*H).astype(int),0,H-1),np.clip((t[:,0]*W).astype(int),0,W-1)]
def chuqur(b,V): # burun yoni, ko'z kosasi, lab osti: yuzaning botiqligi (soya) va bo'rtiqligi (yorug')
    n=normals(V[:len(V)],b['f']); e=np.vstack([b['f'][:,[0,1]],b['f'][:,[1,2]],b['f'][:,[2,0]]]); e=np.vstack([e,e[:,::-1]]); k=np.maximum(np.bincount(e[:,0],minlength=len(V)),1)[:,None]; o=[]; v=V.copy()
    for q in range(1,19):
        z=np.stack([np.bincount(e[:,0],v[e[:,1],a],minlength=len(V)) for a in range(3)],1)/k; v=np.where(k>1,z,v)
        if q in(2,6,18): o.append(((v-V)*n).sum(1))
    return np.stack(o,1)
def face(sk,b,hd,V,c,r,lab,kip): # soch chizig'i, qosh, soqol, lab va yonoq teriga chiziladi
    H,_=heads(V); up,lo=H['oris05'],H['oris01']; u=(H['eye.L'][1]-lo[1])/.7376; fem=c['g']=='female'; CH=chuqur(b,V); M=posmap(BT,b['u'][hd],np.hstack([V,CH]),2048,b['f'][hd]); ch=M[:,:,3:]; M=M[:,:,:3]; k=np.isfinite(M[:,:,0]); q=M[k]; S=sk[k].copy(); my=(up[1]+lo[1])/2; nz=np.clip(r.normal(1,.16,len(q)),.4,1.6)
    x=np.abs(q[:,0])/u; y=(q[:,1]-my)/u; front=q[:,2]>H['head'][2]+.35*u
    mix=lambda S,w,col:S*(1-w[:,None])+w[:,None]*np.asarray(col,float)
    S=mix(S,.35*sm((.1-y)/.1)*0,S.mean(0))
    # chuqurliklar, teri donasi va dog'-dug'i
    G=ch[k]/u*(1-.6*c['age']); f=1-np.clip(G[:,0]*6,-.08,.18)-np.clip(G[:,1]*2.6,-.06,.18)-np.clip(G[:,2]*1.0,-.05,.14)*front; dona=np.zeros(k.shape); z=r.normal(0,1,k.shape); z=gaussian_filter(z,1.1); dona=z/z.std(); d2=gaussian_filter(r.normal(0,1,k.shape),16); d2/=d2.std(); o_=c['age']; f=np.clip(f,.55,1.15)[:,None]; S=S*np.where(f<1,f**np.array([.82,1.0,1.04]),f)*(1+(.018-.006*o_)*dona[k])[:,None]; S=S*np.array([1.045,.965,.95]); S=S*(1+.016*(1-.7*o_)*d2[k][:,None]*np.array([.5,1.3,1.4])); w=.09*np.exp(-((x)/.2)**2-((y-.52)/.17)**2)*front; S=mix(S,w,[206,104,88])
    # yonoq va lab
    if fem or c.get('kid'):
        w=.15*np.exp(-((x-.5)/.22)**2-((y-.36)/.18)**2)*front; S=mix(S,w,[214,112,96])
    lip=sm(1.25-np.hypot(x/.27,(y+.01)/.115))*front; red=np.clip((sk[k][:,0]-sk[k][:,1]-52)/30,0,1); S=mix(S,(.34 if fem else .1)*lip*red,c.get('labc',[178,70,74]) if fem else [156,92,82]); w=lip*red*np.clip(np.sin(q[:,0]/u*150+2*dona[k])*.07,0,1); S=S*(1-w[:,None])
    d=cKDTree(lab).query(q)[0]/u; S=mix(S,(.7 if fem else .62)*np.exp(-(d/.032)**2)*front*sm((.33-x)/.14),[84,34,32])
    hc=hx(c.get('hairc',c['hair'][1] if c.get('hair') else '#2a211b'))
    st=c.get('st',0)
    if st: # soqol o'rni
        line=.13+.42*sm((x-.42)/.33); w=sm((line-y)/.16)*sm((y+.62)/.22)*(1-sm(1.2-np.hypot(x/.3,(y+.01)/.115)))*(q[:,2]>H['head'][2]-.02*u); S=mix(S,np.clip(st*w*nz,0,.93),hc*.9 if st>.4 else [78,72,70])
    if c.get('mus'): w=sm((.31-x)/.06)*sm((y-.085)/.03)*sm((.25-.12*x-y)/.04)*front; S=mix(S,np.clip(c['mus']*w*nz,0,.95),hc*.8)
    if c.get('hair'):
        P,a=samples('hair/'+c['hair'][0],c['hair'][0]+'_diffuse.png',V,60000,r); P=P[a[:,3]>150]; d=cKDTree(P).query(q)[0]/u; ear=(x>.7)&(y<1.05)&(q[:,2]>H['head'][2]-.45*u); w=sm(((.17 if c.get('buzz') or c.get('cap') else .11)-d)/.1)*sm((y-.48)/.3)*(~ear)*np.where(q[:,2]>H['head'][2]+.5*u,sm((y-1.0)/.12),1); S=mix(S,np.clip(w*(.74 if c.get('buzz') else .8)*nz,0,.95),hc*(.95 if c.get('buzz') else .92))
    d=cKDTree(kip).query(q)[0]/u; S=mix(S,((.42 if fem and not c.get('kid') else .36)*np.exp(-(d/.032)**2)+.05*np.exp(-(d/.12)**2))*front,[44,28,24])
    P,a=samples('eyebrows/'+c['brow'],c['brow']+'.png',V,50000,r); P=P.copy(); P[:,1]+=u*(c.get('tilt',(.24 if c['brow']=='eyebrow004' else .15) if fem else .03)*(.40-np.abs(P[:,0])/u)); d,i=cKDTree(P[:,:2]).query(q[:,:2]); w=np.where((d<.03*u)&front,a[i,3]/255,0)
    B=np.zeros(k.shape);B[k]=w;B=gaussian_filter(B,1.0); S=mix(S,np.clip(B[k]*(.86 if fem else .94)*np.clip(1+.22*dona[k],.5,1.3),0,.93),hx(c.get('browc','#2e241d')))
    o=sk.copy();o[k]=S; d,ij=distance_transform_edt(~k,return_indices=True); z=(~k)&(d<60); o[z]=o[ij[0][z],ij[1][z]]; return np.clip(o,0,255)
class Ch:
    def __init__(s): s.parts=[];s.at=np.zeros((AH,A,4),np.uint8);s.at[:,:,3]=255;s.at[:,:,:3]=120
    def put(s,cell,img,p,lod,cut=False,pad=.004,lock=False):
        used=p['t'][p['u'].ravel()]; a=np.maximum(used.min(0)-pad,0);b=np.minimum(used.max(0)+pad,1); x,y,w,h=CELL[cell]; H,W=img.shape[:2]
        im=Image.fromarray(img.astype(np.uint8)).crop((int(a[0]*W),int((1-b[1])*H),max(int(b[0]*W),int(a[0]*W)+1),max(int((1-a[1])*H),int((1-b[1])*H)+1))).resize((w-4,h-4),Image.LANCZOS); q=np.array(im)
        if q.shape[2]==3: q=np.dstack([q,np.full(q.shape[:2],255,np.uint8)])
        elif not cut: q[:,:,3]=255
        s.at[y+2:y+h-2,x+2:x+w-2]=q
        for e,(i,j) in enumerate(((y,y+2),(y+1,y+2),(y+h-1,y+h-3),(y+h-2,y+h-3))): s.at[i,x:x+w]=s.at[j,x:x+w]
        for i,j in((x,x+2),(x+1,x+2),(x+w-1,x+w-3),(x+w-2,x+w-3)): s.at[y:y+h,i]=s.at[y:y+h,j]
        t=(p['t']-a)/(b-a); t=np.stack([(x+2+t[:,0]*(w-4))/A,(y+2+(1-t[:,1])*(h-4))/AH],1); s.add(p['v'],p['w'],p['f'],p['u'],t,lod,p.get('n'),lock,p.get('d'))
    def add(s,v,w,f,u,t,lod,n=None,lock=False,d=None):
        if n is None: n=normals(v,f)
        key=np.stack([f.ravel(),u.ravel()],1); k,i=np.unique(key,axis=0,return_inverse=True); s.parts.append(dict(v=v[k[:,0]],w=w[k[:,0]],n=n[k[:,0]],d=np.zeros((len(k),2,3)) if d is None else d[k[:,0]],t=t[k[:,1]],f=i.reshape(-1,3),lod=lod,lock=lock))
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
def tube(pts,r,bone,n=7,K=26):
    pts=np.array(pts,float)
    from math import floor
    def at(t):
        q=t*(len(pts)-1);i=min(int(q),len(pts)-2);f=q-i;P=lambda k:pts[min(max(k,0),len(pts)-1)];a,b,c,d=P(i-1),P(i),P(i+1),P(i+2);return .5*(2*b+(c-a)*f+(2*a-5*b+4*c-d)*f*f+(3*b-a-3*c+d)*f**3)
    def fn(u,t):
        p=at(u);d=at(min(1,u+.01))-at(max(0,u-.01));d/=np.linalg.norm(d);a=np.cross(d,[.3,.2,1]);a/=np.linalg.norm(a);b=np.cross(d,a);return p+r*(np.cos(t*TAU)*a+np.sin(t*TAU)*b)
    p=surf(K,n,fn,bone); m=p['v'].reshape(K+1,n+1,3); c=m[:,:n].mean(1,keepdims=True); return flipf(p) if np.einsum('ij,ij->i',normals(p['v'],p['f']),(m-c).reshape(-1,3)).sum()<0 else p
SW={}
LASH=lambda c:'eyelashes01'
def solid(ch,p,col,lod=(120,40)): # rangli katakcha
    L=ch.sw; 
    if col not in L: L.append(col)
    i=L.index(col); x,y,w,h=CELL['prop']; cx=x+(i%4)*32+16; cy=y+(i//4)*32+16; ch.at[cy-16:cy+16,cx-16:cx+16,:3]=hx(col); t=np.full_like(p['t'],0);t[:,0]=cx/A;t[:,1]=cy/AH; ch.add(p['v'],p['w'],p['f'],p['u'],t,lod,d=p.get('d'))
KOZ=[('eye-left-closure',1),('eye-right-closure',1)]; OGIZ=[('mouth-open',.38),('mouth-parling',.25)]
def shakl(c): # har kimning o'z yuzi: bosh shakli, burun, iyak, ko'z va lab nisbatlari
    r=np.random.RandomState(500+c['id']*7); f=c['g']=='female'; m=.55 if c.get('kid') else 1; o=[]; U=lambda a,b:r.uniform(a,b)*m
    def z(n,p,q,a):
        v=r.uniform(-1,1)*a*m; o.append((n+(q if v>0 else p),abs(v)))
    H=(['oval','diamond','invertedtriangular','round'] if f else ['oval','rectangular','square','diamond','triangular'])[c['id']%(4 if f else 5)]; o.append(('head/head-'+H,U(.25,.5) if f else U(.35,.7)))
    a=.38 if f else .6
    z('nose/nose-scale-vert','-decr','-incr',a); z('nose/nose-width2','-decr','-incr',a); z('nose/nose-point-width','-decr','-incr',a*.8); z('nose/nose','-base-down','-base-up',a*.7); z('nose/nose-scale-depth','-decr','-incr',a*.6)
    o.append(('nose/nose-hump-incr',U(0,.12) if f else U(0,.5))); z('chin/chin-width','-decr','-incr',a); z('chin/chin-height','-decr','-incr',a*.7); z('mouth/mouth-scale-horiz','-decr','-incr',a*.7); z('mouth/mouth','-trans-down','-trans-up',a*.4); z('forehead/forehead-scale-vert','-decr','-incr',a*.7); o.append(('eyebrows/eyebrows-trans-up',U(.05,.3)))
    if f: o+=[('mouth/mouth-cupidsbow-incr',U(.1,.5))]
    else: o+=[('chin/chin-bones-incr',U(.1,.6))]
    v=[r.uniform(-1,1)*k*m for k in(.3,.35,.4,.5)]+[U(.1,.5)]
    for d in 'lr':
        for (n,p,q),w in zip((('eye-trans','-in','-out'),('eye-corner2','-down','-up'),('eye-height3','-decr','-incr'),('eye-eyefold','-down','-up')),v): o.append((f'eyes/{d}-{n}{q if w>0 else p}',abs(w)))
        o.append((f'cheek/{d}-cheek-bones-incr',v[4]))
    return o
def kozrasm(c): # ko'z: jigarrang gardish, tolalar, qorachiq, qovoq soyasi va yorug'lik aksi
    n=1024; im=np.array(Image.open(D+'eyes/materials/brown_eye.png').convert('RGB'),float); r=np.random.RandomState(c['id']+90); Y,X=np.mgrid[0:n,0:n]/n; mid=hx(['#7a4a24','#5f3719','#8a5a2e','#6b4a26','#4f2e17'][c['id']%5]); im=im*[.98,1.0,1.02]
    for cx,cy in((.705,.2975),(.29,.71)):
        d=np.hypot(X-cx,Y-cy); a=np.arctan2(Y-cy,X-cx); R0=.108; t=np.clip(d/R0,0,1); z=gaussian_filter(r.normal(0,1,720),1.3,mode='wrap'); z/=z.std(); tol=z[((a+np.pi)/(2*np.pi)*719).astype(int)]
        L=(.75+.55*np.sin(np.clip((t-.32)/.55,0,1)*np.pi))*(1+.13*tol)*(1-.72*np.clip((t-.8)/.2,0,1)**1.5); I=mid*L[:,:,None]*(1+.28*np.clip((Y-cy)/R0,-1,1))[:,:,None]; k=np.clip((.40-t)/.05,0,1)[:,:,None]; I=I*(1-k)+np.array([10,7,6])*k; w=np.clip((R0-d)/.007,0,1)[:,:,None]; im=im*(1-w)+I*w
        im*=(1-.38*np.clip((cy-.055-Y)/.07,0,1)*(d<.3))[:,:,None]
        for ox,oy,rr,g in((-.034,-.036,.019,1),(.036,.04,.011,.35)): w=(np.clip((rr-np.hypot(X-cx-ox,Y-cy-oy))/.006,0,1)*g)[:,:,None]; im=im*(1-w)+np.array([255,253,248])*w
    return np.clip(im,0,255)
def make(c):
    r=np.random.RandomState(c['seed']); V=BV.copy(); g=c['g']; o=c['age']; wt=c.get('w',0); mu=c.get('m',.05); young='child' if c.get('kid') else 'young'
    for age,a in((young,1-o),('old',o)):
        for W_,b in(('averageweight',1-abs(wt)),('maxweight' if wt>0 else 'minweight',abs(wt))):
            for M_,m in(('averagemuscle',1-mu*.5),('maxmuscle' if g=='male' else 'minmuscle',mu*.5)): target(f'macrodetails/universal-{g}-{age}-{M_}-{W_}',a*b*m,V)
        for race,q in(('asian',c['asia']),('caucasian',1-c['asia'])): target(f'macrodetails/{race}-{g}-{age}',a*q,V)
    E='expression/units/caucasian/'
    for t,a in (('eyebrows-left-inner-up',.2),('eyebrows-right-inner-up',.2),('eyebrows-left-up',.12),('eyebrows-right-up',.12),('mouth-corner-puller',.3+.15*r.rand())): target(E+t,a,V)
    for t in c.get('t',()): target(t[0],t[1],V)
    for d_ in 'lr':
        target(f'eyes/{d_}-eye-scale-incr',.42 if g=='female' else .2,V); target(f'eyes/{d_}-eye-height2-incr',.16 if g=='female' else .1,V); target(f'armslegs/{d_}-upperarm-shoulder-muscle-decr',.7,V)
    if g=='female':
        for n_,a_ in(('nose/nose-volume-decr',.3),('mouth/mouth-lowerlip-volume-incr',.35),('mouth/mouth-upperlip-volume-incr',.4),('head/head-oval',.5),('chin/chin-width-decr',.45),('chin/chin-bones-decr',.55),('chin/chin-height-decr',.15),('mouth/mouth-scale-horiz-decr',.35),('nose/nose-width2-decr',.3),('nose/nose-point-width-decr',.35),('nose/nose-point-up',.2),('nose/nose-hump-decr',.25),('forehead/forehead-nubian-decr',.2)): target(n_,a_,V)
    for n_,a_ in shakl(c): target(n_,a_,V)
    ap,J=pose(V); ch=Ch(); ch.sw=[]
    V2=[V.copy(),V.copy()] # qimirlash: 0 ko'z yumish, 1 gapirganda og'iz ochilishi
    for t_,a_ in KOZ: target(E+t_,a_,V2[0])
    for t_,a_ in OGIZ: target(E+t_,a_,V2[1])
    fin=lambda p:dict(p,v=ap(p['v'],p['w']),w=p['w']@RM)
    dele=set()
    for nm,cols in c['wear']:
        p=clo('clothes/'+nm,V); ci=comps(p); dele|=p['dele']; img=clothimg(nm,p,ci,{k:x for k,x in enumerate(cols) if x!='-'},dress=fabric(*c['skirt'],fold=False) if c.get('dress') else None); keep=np.isin(ci,[k for k in range(ci.max()+1) if k>=len(cols) or cols[k]!='-']); q=fin(p); 
        if c.get('skirt'): q['v']=q['v']+normals(q['v'],q['f'])*(.02+.07*sm((1.9-p['v'][:,1])/.8))[:,None]
        q=sub(q,keep); ch.put('cloth',img,q,(c.get('ct',2700),620))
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
        T,iu=np.unique(np.round(np.array(T),5),axis=0,return_inverse=True);q['u']=iu.ravel()[np.array(U)].reshape(-1,3);q['t']=T; fl=q['v'].copy(); h=np.clip((a1-yy)/(a1-a0),0,1); fl[used]=v[used]+normals(v,q['f'])[used]*(-.03+.24*sm(h[used]/.2)+.2*h[used]+.13*sm((h[used]-.15)/.5)*np.sin(k[used]*9+1.5*np.sin(k[used]*2)))[:,None]; q['v']=fl; q['n']=normals(fl,q['f']); fb=fabric(*c['skirt'],fold=False); Y,X=np.mgrid[0:512,0:512]; an=X/512/.9*np.pi; fi=fb[(Y/512*(a1-a0)*64).astype(int)%512,(an*1.9*64).astype(int)%512]*(1+.17*np.sin(an*9+1.5*np.sin(an*2))*sm((Y/512-.1)/.4))[:,:,None]; ch.put('fab',np.clip(fi,0,255),q,(1100,180),pad=0)
        z=np.arange(13380); m=(V[z,1]>lo+.7)&(V[z,1]<1.0)&(np.abs(V[z,0])<3.2)&(WM[z][:,[BI[b] for b in BN if rb(b) in(0,1,11,12,14,15)]].sum(1)>.5); dele|=set(z[m].tolist())
    # tana
    im=[np.array(Image.open(TX+n+'.png').convert('RGB'),float) for n in c['skin']]; sk=sum(im)/len(im)*np.array(c.get('tone',(1,1,1))); sk=255*(np.clip(sk*np.array([1.03,.985,.945]),0,255)/255)**(.88 if g=='female' else .94)
    b=basegrp('body',V); full=fin(b); n=normals(full['v'],full['f']); dl=np.array(sorted(dele)); vis=~np.isin(b['f'],dl).any(1); hw=(WM@RM)[:,3:5].sum(1); hd=(hw[b['f']].mean(1)>.5)&(BT[b['u']][:,:,0].min(1)>.62)&(BT[b['u']][:,:,1].min(1)>.14); mouth=(hw[b['f']].mean(1)>.5)&~hd&(BT[b['u']][:,:,1].mean(1)<.66); vis&=~mouth; lab=np.intersect1d(np.unique(b['f'][mouth]),np.unique(b['f'][hd])); H1=heads(V)[0]; lab=lab[(np.abs(V[lab,1]-(H1['oris05'][1]+H1['oris01'][1])/2)<.35)&(V[lab,2]>H1['head'][2]+.4)]; lp='eyelashes/'+LASH(c); kp=clo(lp,V); kv=kp['v']; dd,_=cKDTree(full_:=V[np.unique(b['f'][hd])]).query(kv); kv=kv[dd<np.quantile(dd,.45)]; sk=face(sk,b,hd,V,c,r,V[lab],kv); H_=heads(V)[0]; cc=V[b['f']].mean(1); fr=hd&(cc[:,2]>H_['head'][2]+.28*(H_['eye.L'][1]-H_['oris01'][1])/.7376)&(cc[:,1]>H_['oris01'][1]-.45)&(np.abs(cc[:,0])<.82)
    n[lab]=n[lab]*.25+np.array([0,-.1,.9]); n[lab]/=np.linalg.norm(n[lab],axis=1)[:,None] # lab chetida oq chiziq bo'lmasin
    q=dict(full,n=n,d=np.stack([ap(v_,b['w'])-full['v'] for v_ in V2],1)); mz=V[b['f']].mean(1)[:,2]
    u_=(H1['eye.L'][1]-H1['oris01'][1])/.7376; lz=ap(V[lab],WM[lab]); solid(ch,rbox([0,lz[:,1].mean()-.03*u_,lz[:,2].max()-.30*u_],[.70*u_,.30*u_,.20*u_],4,.6,10,6),'#2e0f10',(90,12)) # og'iz ichi
    ch.put('head',sk,sub(q,vis&hd&fr),(2300,420),lock=True)
    if (vis&hd&~fr).any(): ch.put('scalp',sk,sub(q,vis&hd&~fr),(700,110),lock=True)
    if (vis&~hd).any(): ch.put('limb',sk,sub(q,vis&~hd),(1700,240),lock=True)
    e=clo('eyes/low-poly',V); ch.put('eye',kozrasm(c),fin(e),(180,40))
    def card(path,png,cell,col,lod,k=1.0):
        p=clo(path,V); a=np.array(Image.open(D+path+'/'+png).convert('RGBA'),float); m=a[:,:,3]>90; L=a[:,:,:3].mean(2); f=(np.clip(L/max(1,np.median(L[m])),.35,1.9)**(1.6 if cell=='hair' else 1.1))[:,:,None]*hx(col); f[~m]=hx(col)*.8; a[:,:,:3]=np.clip(f,0,255); a[:,:,3]=np.clip(a[:,:,3]*k,0,255); q=fin(p); 
        if cell=='lash': q['d']=np.stack([ap(clo(path,v_)['v'],p['w'])-q['v'] for v_ in V2],1)
        if cell=='hair': yb=q['v'][:,1]; q['v'][:,1]=np.where(yb>top+.03,top+.03+(yb-top-.03)*.45,yb) # tepasi cho'qqaymasin
        if cell=='hair': # qirrali ko'rinmasin: yorug'lik yumaloq bosh bo'yicha tushadi
            o_=np.array([0,J[4][1]+.75,J[4][2]+.1]); z=q['v']-np.stack([0*q['v'][:,0],np.minimum(q['v'][:,1]-.15,o_[1]),0*q['v'][:,0]+o_[2]],1); z/=np.linalg.norm(z,axis=1)[:,None]; n_=normals(q['v'],q['f'])*.35+z*.65; q['n']=n_/np.linalg.norm(n_,axis=1)[:,None]
        ch.put(cell,a,q,lod,cut=True); return q
    card(lp,LASH(c)+'.png','lash','#17100d',(240,8),1.15 if g=='female' else .9)
    hd_=full['v'][np.unique(b['f'][hd])]; top=hd_[:,1].max(); mid=J[4]
    if c.get('hair') and not c.get('buzz'):
        h=c['hair']; card('hair/'+h[0],h[0]+'_diffuse.png','hair',h[1],(1800,620),1.6)
    if c.get('beard'): beard(ch,full,b,sk,V,hd,q)
    if c.get('cap'): cap(ch,top,hd_,J,c['cap'])
    for pr in c.get('prop',()): PROP[pr](ch,J,full,c)
    # birlashtirish
    js=[dict(pos=p['v'].ravel().tolist(),att=np.hstack([p['n'],p['t']*20]).ravel().tolist(),idx=p['f'].ravel().tolist(),targets=p['lod'],lock=p['lock']) for p in ch.parts]
    fn=f't{c["id"]}'; json.dump(js,open(fn+'.json','w')); subprocess.run(['node',(p_ if os.path.exists(p_:=os.path.abspath('simp.mjs')) else os.path.join(os.path.dirname(os.path.abspath(__file__)),'simp.mjs')),fn+'.json',fn+'o.json'],check=True); so=json.load(open(fn+'o.json'))
    P_=np.vstack([p['v'] for p in ch.parts]);N=np.vstack([p['n'] for p in ch.parts]);T=np.vstack([p['t'] for p in ch.parts]);W=np.vstack([p['w'] for p in ch.parts]); DD=np.vstack([p['d'] for p in ch.parts]); off=np.cumsum([0]+[len(p['v']) for p in ch.parts]); lods=[np.concatenate([np.array(x[l],int)+off[i] for i,x in enumerate(so)]) for l in(0,1)]
    us=np.unique(np.concatenate(lods)); mp=np.zeros(len(P_),int); 
    lo1=np.unique(lods[1]); us=np.concatenate([lo1,np.setdiff1d(us,lo1)]); mp[us]=np.arange(len(us)); lods=[mp[x] for x in lods]
    y0=P_[us][:,1].min(); sc=c['h']/(top-y0); P_=(P_[us]-[0,y0,mid[2]*.5])*sc; J=(J-[0,y0,mid[2]*.5])*sc
    ix=np.argsort(-W[us],1)[:,:4]; ww=np.take_along_axis(W[us],ix,1); ww/=ww.sum(1)[:,None]; wq=np.round(ww*255).astype(int); wq[:,0]+=255-wq.sum(1)
    dd=DD[us]*sc; qi=np.where(np.abs(dd).max((1,2))>2e-4)[0]; mk=max(1e-6,np.abs(dd).max())
    im=Image.fromarray(ch.at); bio=io.BytesIO(); im.save(bio,'WEBP',quality=72,alpha_quality=60,method=6); im.save(fn+'.png')
    e=lambda a,t:base64.b64encode(a.astype(t).tobytes()).decode()
    out=dict(n=len(us),nl=len(lo1),p=e(np.round(P_/2.2*32767),'<i2'),u=e(np.round(T[us]*65535),'<u2'),o=e(np.round(N[us]*127),'i1'),b=e(ix,'u1'),w=e(wq,'u1'),i=[e(x,'<u2') for x in lods],j=np.round(J,4).tolist(),qi=e(qi,'<u2'),qd=e(np.round(dd[qi]/mk*32767),'<i2'),qk=round(float(mk),6),t='data:image/webp;base64,'+base64.b64encode(bio.getvalue()).decode())
    print(c['id'],'v',len(us),'tri',[len(x)//3 for x in lods],'webp',len(bio.getvalue())//1024,'KB',flush=True); return out
def beard(ch,full,b,sk,V,hd,q): # kalta oq soqol: teridan biroz ko'tarilgan qatlam
    H=heads(V)[0]; my=(H['oris05'][1]+H['oris01'][1])/2; cc=V[b['f']].mean(1); x=np.abs(cc[:,0]); y=cc[:,1]-my; m=hd&(y<.02+.4*sm((x-.3)/.4))&(y>-.55)&(cc[:,2]>H['head'][2]+.12)&(np.hypot(x/.28,(y+.01)/.12)>1.1)&(y<.55); z=sub(q,m); us=np.unique(z['f']); v=full['v'].copy(); n=normals(full['v'],full['f']); yy=V[us,1]-my; d=.03+.09*sm((-yy)/.35)*(1-sm((np.abs(V[us,0])-.35)/.4)); v[us]=v[us]+n[us]*d[:,None]; v[us,1]-=.16*sm((-yy-.1)/.3)*(1-sm((np.abs(V[us,0])-.3)/.35)); rs=np.random.RandomState(1); tl=gaussian_filter(rs.normal(0,1,(2048,2048)),(1.6,16),mode='wrap'); tl/=tl.std(); t2=gaussian_filter(rs.normal(0,1,(2048,2048)),(6,40),mode='wrap'); t2/=t2.std(); ch.put('fab',np.clip(188*(1+.17*tl+.10*t2),70,250)[:,:,None]*np.array([1,.985,.95]),dict(z,v=v+n*(.018*np.random.RandomState(2).normal(0,1,(len(v),1)))),(520,60))
def cap(ch,top,hd,J,kind=1):
    im=Image.new('RGB',(1024,1024),'#101013');d=ImageDraw.Draw(im); oq='#f1efe8'
    def qal(cx,cy,b,a,eg,bur): # qalampir nusxa: egik tomchi, ichida ikki qavat naqsh
        t=np.linspace(0,TAU,60); c_,s_=np.cos(bur),np.sin(bur)
        def P(k): x=a*k*np.sin(t)*np.abs(np.sin(t/2))**1.3; y=-b*k*np.cos(t)+b*.18*(1-k); x=x+eg*np.clip((b-y)/(2*b),0,1)**2.4; return [(cx+X*c_-Y_*s_,cy+X*s_+Y_*c_) for X,Y_ in zip(x,y)]
        d.line(P(1)+P(1)[:2],fill=oq,width=9,joint='curve'); d.line(P(.66)+P(.66)[:2],fill=oq,width=5,joint='curve'); d.polygon(P(.36),fill=oq)
        for x,y in P(1.24)[14:47:3]: d.ellipse([x-5,y-5,x+5,y+5],fill=oq)
    for x in range(4): qal(x*256+128,215,118,74,46,0); d.line([(x*256,0),(x*256,392)],fill='#2a2a2e',width=7)
    d.rectangle([0,396,1024,404],fill=oq)
    for x in range(16): # gardish: mehrob qator, ichida mayda qalampir
        X=x*64+32
        for k,w in((29,6),(20,4)): d.arc([X-k,520-k,X+k,520+k+60],180,360,fill=oq,width=w); d.line([(X-k,550),(X-k,800)],fill=oq,width=w); d.line([(X+k,550),(X+k,800)],fill=oq,width=w)
        d.ellipse([X-8,560,X+8,600],fill=oq); d.ellipse([X-5,630,X+5,650],fill=oq); d.ellipse([X-8,690,X+8,740],fill=oq); d.ellipse([X-6,452,X+6,464],fill=oq)
    d.rectangle([0,820,1024,832],fill=oq); d.rectangle([0,900,1024,1024],fill='#0c0c0e'); im=im.resize((256,256),Image.LANCZOS)
    if kind==2:
        im=Image.new('RGB',(256,256),'#7a1130');d=ImageDraw.Draw(im); K=['#f2b632','#e8447a','#2f9e62','#f6efe0','#2b7fc0']
        for y in range(0,256,16):
            for x in range(0,256,16):
                q=(x//16+y//16); m=(abs((x//16)%8-3.5)+abs((y//16)%8-3.5)); d.polygon([(x+8,y),(x+16,y+8),(x+8,y+16),(x,y+8)],fill=K[int(m)%5]); d.ellipse([x+6,y+6,x+10,y+10],fill='#1a1118')
        d.rectangle([0,236,256,256],fill='#15101a')
    q=hd[hd[:,1]>top-.75]; rx=np.abs(q[:,0]).max()+.05; z0,z1=q[:,2].min()-.05,q[:,2].max()+.05; cz=(z0+z1)/2;rz=(z1-z0)/2
    def fn(u,t):
        a=u*TAU+np.pi/4; sq=(abs(np.cos(a))**5+abs(np.sin(a))**5)**(-1/5); k=max(0,min(1,(t-.0)/.62)); q_=min(1,t/.4); g_=max(0,t-.4)/.6; y=top+.05+.28*(1-q_**2.2)-g_*(.56 if kind==1 else .48); r=.9*q_**.8 if t<.4 else .9+.04*min(1,g_/.2)+.06*g_; m=.62*(1-.55*g_)
        s_=1+(sq-1)*m; return [np.cos(a)*rx*r*s_,y,cz+np.sin(a)*rz*r*s_]
    p=surf(40,14,fn,4)
    if np.einsum('ij,ij->i',normals(p['v'],p['f']),p['v']-np.array([0,top-.5,cz])).sum()<0: p=flipf(p)
    ch.put('cap',np.array(im,float),p,(500,120),pad=0)
def hand(J,s): 
    w=J[7 if s=='L' else 10]; return w+np.array([0,-.95,.12])
def p_bag(ch,J,full,c):
    v=full['v'];chest=J[2]; k=J[5][0]/1.42; bz=v[(np.abs(v[:,0])<1)&(np.abs(v[:,1]-chest[1])<.6)][:,2].min()-.12; col=c.get('bagc','#2b3038')
    solid(ch,rbox([0,chest[1]-.55*k,bz-.62*k],[2.7*k,4.0*k,1.35*k],2,.45),col,(260,60)); solid(ch,rbox([0,chest[1]-1.3*k,bz-1.35*k],[2.1*k,1.9*k,.45*k],2,.45),'#%02x%02x%02x'%tuple(int(q*.7) for q in hx(col)),(140,40)); fz=v[(np.abs(np.abs(v[:,0])-1.1*k)<.3)&(np.abs(v[:,1]-chest[1])<.5)][:,2].max()+.16; ty=v[(np.abs(np.abs(v[:,0])-1.15)<.25)&(v[:,1]>chest[1])][:,1]; sy=J[5][1]+.52*k
    for s in(-1,1): solid(ch,tube([[s*1.05*k,chest[1]+1.0*k,bz-.1],[s*1.12*k,sy+.12,J[5][2]-.1],[s*1.2*k,chest[1]+.6*k,fz-.05],[s*1.3*k,chest[1]-.6*k,fz-.12],[s*1.5*k,chest[1]-1.7*k,J[2][2]+.3*k],[s*1.35*k,chest[1]-2.0*k,bz-.1]],.13*k,2),'#1c2026',(150,30))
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
def p_kokil(ch,J,full,c): # ikki o'rilgan soch, oldinga tashlangan
    v=full['v']; col=c['hair'][1]
    for s in(-1,1):
        P=[[s*.62,J[4][1]+.05,J[4][2]-.35],[s*.74,J[3][1]+.25,J[3][2]-.05]]
        for y in(-.35,-1.0,-1.8,-2.6,-3.3):
            yy=J[3][1]+y; m=(np.abs(v[:,1]-yy)<.25)&(np.abs(v[:,0]-s*.85)<.3)&(v[:,2]>0); P.append([s*(.84+.02*y),yy,(v[m][:,2].max() if m.any() else 1)+.16])
        P=np.array(P); 
        for i in range(3,len(P)): P[i,2]=max(P[i,2],P[i-1,2]-.12)
        q=tube(P,.15,2,8,54); n=9; V_=q['v'].reshape(55,n,3); ce=V_[:,:8].mean(1,keepdims=True); k=np.arange(55)/54; r=(1+.28*np.abs(np.sin(k*np.pi*13)))*np.interp(k,[0,.1,.9,.95,1],[.9,1,.75,.5,.8]); q['v']=(ce+(V_-ce)*r[:,None,None]).reshape(-1,3)
        w=np.zeros((55*n,17)); a=np.repeat(np.clip(k/.22,0,1),n); w[:,4]=1-a;w[:,2]=a; q['w']=w; solid(ch,q,col,(620,70))
PROP=dict(kokil=p_kokil,bag=p_bag,non=p_non,phone=p_phone,hbag=p_hbag)
def p_brief(ch,J,full,c):
    h=hand(J,'L'); solid(ch,rbox([h[0],h[1]-1.75,h[2]],[.9,2.6,3.6],7,.3),'#231a17',(160,40)); solid(ch,tube([[h[0],h[1]-.5,h[2]-.6],[h[0],h[1]-.05,h[2]-.45],[h[0],h[1]-.05,h[2]+.45],[h[0],h[1]-.5,h[2]+.6]],.09,7),'#15100e',(80,16))
PROP['brief']=p_brief
ym=['young_lightskinned_male_diffuse2','young_lightskinned_male_diffuse3'];yf=['young_lightskinned_female_diffuse2','young_lightskinned_female_diffuse3'];mm=['middleage_lightskinned_male_diffuse2'];mf=['middleage_lightskinned_female_diffuse2'];om=['old_lightskinned_male_diffuse'];of=['old_lightskinned_female_diffuse']
SH=lambda k:[('torso/torso-scale-horiz-decr',k)]
B1='#2c221b';B2='#3a2a20'
C=[
 dict(id=0,g='female',age=.5,asia=.45,w=.45,h=1.57,skin=of+mf*2,t=SH(.4),tone=(1,.96,.94),wear=[('female_elegantsuit01',['-',('#7d3b57','flat')])],dress=1,skirt=('atlas','#a3164a','xon'),hair=('ponytail01','#4d4641'),cap=2,prop=['kokil'],shoe=['shoes03'],brow='eyebrow004',browc='#5a4a40'),
 dict(id=1,g='male',age=.0,asia=.5,w=-.25,h=1.76,t=SH(0.90),skin=ym,wear=[('male_casualsuit02',['#39465c',('#27405f','flat')])],hair=('short01',B1),shoe=['shoes05'],brow='eyebrow009',st=.16,prop=['bag','phone']),
 dict(id=2,g='male',age=.35,asia=.4,w=.35,h=1.73,t=SH(0.70),skin=mm,wear=[('male_casualsuit03',[('#cdbd9e','plain'),('#2e3036','soft')])],hair=('short04',B1),shoe=['shoes03'],brow='eyebrow009',st=.3,prop=['non']),
 dict(id=3,g='male',age=.85,asia=.5,w=.1,h=1.69,t=SH(0.70),skin=om,wear=[('male_elegantsuit01',[('#4a4640','soft'),None])],hair=('short04','#aaa59c'),cap=1,shoe=['shoes03'],brow='eyebrow012',browc='#8d867c',st=.12,tone=(.93,.97,1.02)),
 dict(id=4,g='female',t=SH(.7),age=.0,asia=.45,w=-.1,h=1.65,skin=yf,tone=(.98,.93,.89),wear=[('female_elegantsuit01',['-',('#e6ddd0','flat')])],dress=1,skirt=('adras','#f3e6cf','och'),hair=('long01','#3b2a20'),shoe=['shoes03'],brow='eyebrow001',prop=['hbag'],bagc='#b98a5a'),
 dict(id=5,g='male',age=.3,asia=.4,w=.2,h=1.77,t=SH(0.70),skin=mm,wear=[('male_elegantsuit01',[None,None])],hair=('short04',B2),shoe=['shoes03'],brow='eyebrow009',st=.2,prop=['brief']),
 dict(id=6,g='male',age=.0,asia=.6,w=-.25,h=1.72,t=SH(0.90),skin=ym,tone=(.95,.92,.9),wear=[('male_casualsuit03',[('#eceae4','plain'),('#1f2126','soft')])],hair=('short04','#1f1916'),buzz=1,shoe=['shoes03'],brow='eyebrow009',st=.14,prop=['phone']),
 dict(id=7,g='female',t=SH(.7),age=.05,asia=.5,w=0,h=1.62,skin=yf,tone=(.98,.93,.89),wear=[('female_elegantsuit01',['-',('#f2efe8','flat')])],skirt=('adras','#1d3f73','kok'),hair=('ponytail01',B1),shoe=['shoes03'],brow='eyebrow002',prop=['hbag','phone'],bagc='#1d1b1f'),
 dict(id=8,g='male',age=.2,asia=.5,w=.15,h=1.75,t=SH(0.80),skin=ym,tone=(.92,.88,.85),wear=[('male_casualsuit05',[None,None,None,'#3b4657'])],hair=('short04',B1),shoe=['shoes01','#4a3022'],brow='eyebrow009',st=.55),
 dict(id=9,g='male',age=.0,asia=.35,w=0,h=1.79,t=SH(0.90),skin=ym,tone=(.97,.95,.93),wear=[('male_casualsuit04',[('#d9dcdc','flat'),'#34363e'])],hair=('short02','#32251c'),shoe=['shoes06'],brow='eyebrow009',st=.15,prop=['phone']),
 dict(id=10,g='female',t=SH(.7),age=.12,asia=.45,w=.1,h=1.62,skin=yf,tone=(.98,.93,.89),wear=[('female_elegantsuit01',['-',('#3e6a63','flat')])],dress=1,skirt=('adras','#0f6a5c','yashil'),hair=('ponytail01','#33251d'),shoe=['shoes03'],brow='eyebrow001',browc='#3a2c24',prop=['kokil','hbag']),
 dict(id=11,g='male',age=.1,asia=.55,w=.1,h=1.72,t=SH(0.80),skin=ym,tone=(.9,.86,.82),wear=[('male_casualsuit03',[('#9db7d6','soft'),('#33353c','soft')])],hair=('short02','#1d1714'),shoe=['shoes01','#4a3022'],brow='eyebrow009',st=.22),
 dict(id=12,g='male',kid=1,age=.0,asia=.5,w=-.1,h=1.36,skin=ym[:1],wear=[('male_casualsuit03',[('#f1f0ec','plain'),('#22283a','soft')])],hair=('short04',B1),shoe=['shoes03'],brow='eyebrow006',prop=['bag'],bagc='#2456a0'),
 dict(id=13,g='female',kid=1,age=.0,asia=.5,w=-.1,h=1.33,skin=yf,wear=[('female_elegantsuit01',['-',('#f1f0ec','flat')])],skirt=('plain','#262b40'),hair=('ponytail01',B1),shoe=['shoes03'],brow='eyebrow006',prop=['bag'],bagc='#b8447c'),
 dict(id=14,g='female',t=SH(.7),age=.05,asia=.45,w=.05,h=1.64,skin=yf,tone=(.98,.93,.89),wear=[('female_elegantsuit01',['-',('#7d3b57','flat')])],dress=1,skirt=('atlas','#1f4fb0','kok'),hair=('ponytail01','#2a1e18'),cap=2,shoe=['shoes03'],brow='eyebrow004',prop=['kokil']),
 dict(id=15,g='male',age=.4,asia=.45,w=.85,h=1.74,skin=mm,tone=(.93,.88,.84),wear=[('male_casualsuit04',[('#5d6f63','flat'),('#3a3a40','soft')])],hair=('short04','#241d19'),buzz=1,shoe=['shoes01','#33241c'],brow='eyebrow009',st=.28,mus=.9),
 dict(id=16,g='male',age=.95,asia=.5,w=-.1,h=1.68,t=SH(0.80),skin=om,wear=[('male_elegantsuit01',[('#39352f','soft'),('#5b5346','soft')])],hair=('short04','#cfcac0'),cap=1,shoe=['shoes01','#2a1f19'],brow='eyebrow012',browc='#b9b4aa',st=.8,beard=1,tone=(.93,.97,1.02)),
 dict(id=17,g='female',t=SH(.7),age=.25,asia=.4,w=.25,h=1.61,skin=yf+mf,tone=(.98,.93,.89),wear=[('female_elegantsuit01',['-',('#8d4a55','flat')])],dress=1,skirt=('atlas','#5a2a86','bin'),hair=('long01','#2c201a'),shoe=['shoes03'],brow='eyebrow001',prop=['hbag']),
 dict(id=18,g='male',age=.0,asia=.45,w=-.15,h=1.78,t=SH(0.90),skin=ym,wear=[('male_casualsuit06',[('#3b3f46','flat'),None])],hair=('short04','#241c17'),shoe=['shoes06'],brow='eyebrow009',st=.12,prop=['phone']),
 dict(id=19,g='female',t=SH(.7),age=.35,asia=.5,w=.5,h=1.59,skin=mf+yf[:1],tone=(.98,.93,.88),wear=[('female_elegantsuit01',['-',('#7d3b57','flat')])],dress=1,skirt=('atlas','#0f7a4a','xon'),hair=('ponytail01','#2f241e'),cap=2,shoe=['shoes03'],brow='eyebrow002',browc='#3a2c24',prop=['kokil','hbag'],bagc='#4a2f26'),
 # 20-27: talaba qizlar va bolalar (yo'lkada yuradi)
 dict(id=20,g='female',t=SH(.7),age=.0,asia=.5,w=-.1,h=1.65,skin=yf,tone=(.98,.93,.89),wear=[('female_elegantsuit01',['-',('#f3f1eb','flat')])],skirt=('plain','#20263a'),hair=('long01','#2a1d17'),shoe=['shoes03'],brow='eyebrow001',prop=['bag'],bagc='#c7a27c'),
 dict(id=21,g='female',t=SH(.7),age=.0,asia=.55,w=-.1,h=1.62,skin=yf,tone=(.98,.93,.89),wear=[('male_casualsuit02',['#4a5a74',('#c98a3c','flat')])],hair=('ponytail01','#241a15'),shoe=['shoes05'],brow='eyebrow004',prop=['kokil','bag'],bagc='#3a3f4a'),
 dict(id=22,g='female',t=SH(.7),age=.0,asia=.45,w=0,h=1.63,skin=yf,tone=(.98,.93,.89),wear=[('female_elegantsuit01',['-',('#7d3b57','flat')])],dress=1,skirt=('adras','#b23a5a','qizil'),hair=('long01','#2e211a'),shoe=['shoes03'],brow='eyebrow001',prop=['bag'],bagc='#22252c'),
 dict(id=23,g='female',t=SH(.7),age=.0,asia=.4,w=-.05,h=1.67,skin=yf,tone=(.98,.93,.89),wear=[('male_casualsuit03',[('#a9c3de','soft'),('#2b2d35','soft')])],hair=('long01','#4a3022'),shoe=['shoes06'],brow='eyebrow002',browc='#3a2c24',prop=['hbag'],bagc='#8a5a3c'),
 dict(id=24,g='female',kid=1,age=.0,asia=.5,w=-.05,h=1.2,skin=yf,wear=[('female_elegantsuit01',['-',('#7d3b57','flat')])],dress=1,skirt=('atlas','#d0416a','xon'),hair=('ponytail01','#2a1e18'),cap=2,shoe=['shoes03'],brow='eyebrow006',prop=['kokil']),
 dict(id=25,g='male',kid=1,age=.0,asia=.5,w=-.1,h=1.28,skin=ym[:1],wear=[('male_casualsuit04',[('#c8433a','flat'),'#41536e'])],hair=('short01',B1),shoe=['shoes05'],brow='eyebrow006'),
 dict(id=26,g='female',kid=1,age=.0,asia=.45,w=-.1,h=1.3,skin=yf,wear=[('male_casualsuit02',['#46597a',('#e2b84a','flat')])],hair=('ponytail01','#33241c'),shoe=['shoes05'],brow='eyebrow006',prop=['kokil','bag'],bagc='#7a4fa0'),
 dict(id=27,g='male',kid=1,age=.0,asia=.55,w=.0,h=1.15,skin=ym[:1],wear=[('male_casualsuit02',['#39465c',('#3f8a6a','flat')])],hair=('short04','#1f1815'),shoe=['shoes06'],brow='eyebrow006',prop=['bag'],bagc='#d2642c'),
]
if __name__=='__main__':
    from concurrent.futures import ProcessPoolExecutor
    ids=[int(x) for x in sys.argv[1].split(',')] if len(sys.argv)>1 else range(len(C))
    with ProcessPoolExecutor(4) as ex: r=list(ex.map(make,[dict(C[i],seed=i) for i in ids]))
    old={}
    for i,x in zip(ids,r): json.dump(x,open(f'c{i}.json','w'))
    g=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../game/')
    for f,a,b in(('people.js',0,12),('people2.js',12,20),('people3.js',20,28)): # faqat o'zgargan fayl yoziladi
        if not any(a<=i<b for i in ids): continue
        l=[json.load(open(f'c{i}.json')) for i in range(a,b)]; x="// Odamlar: MakeHuman (makehumancommunity.org, CC0) aktivlaridan yig'ilgan. Suyaklar: "+' '.join(RB)+"\nexport const PEOPLE = "+json.dumps(l,separators=(',',':'))+"\n"; open(g+f,'w').write(x); print(f,len(x)//1024,'KB')
