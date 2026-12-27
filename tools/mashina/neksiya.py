# Neksiya: "Daewoo - Nexia\Cielo", sMoKi, CC BY 4.0 -> toza oq kuzov, bitta umumiy tekstura (atlas), o'yin o'lchami
# ishlatish: python neksiya.py nexia.glb chiqish_papkasi
import sys,os,io,json,struct
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from oqi import glb
from PIL import Image,ImageDraw,ImageFont
from scipy import ndimage as nd
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
f,out=sys.argv[1:3]; j,O=glb(f); raw=open(f,'rb').read(); n0=struct.unpack('<I',raw[12:16])[0]; B=raw[28+n0:]
def rasm(i): v=j['bufferViews'][j['images'][i]['bufferView']]; o=v.get('byteOffset',0); return np.asarray(Image.open(io.BytesIO(B[o:o+v['byteLength']])).convert('RGB')).astype(np.float32)
gA,bA,bO,bN,wA,wN=rasm(0),rasm(3),rasm(4),rasm(5),rasm(6),rasm(8); N=1024
def tas(U,I): # uchburchaklarni teksturada bo'yash
    m=Image.new('L',(N,N),0); d=ImageDraw.Draw(m); u=U*N
    for t in I: d.polygon([tuple(u[k]) for k in t],fill=255)
    return np.asarray(m)>0
kul=lambda c:(c*[.3,.59,.11]).sum(-1,keepdims=True)
body=[o for o in O if o['mat']==1 and len(o['I'])>9000][0]; U,I,P=body['U'],body['I'],body['P']; print('uv',U.min(0),U.max(0))
e=np.concatenate([I[:,[0,1]],I[:,[1,2]]]); k,L=connected_components(coo_matrix((np.ones(len(e)),(e[:,0],e[:,1])),(len(P),)*2),False); T=L[I[:,0]]
W=np.random.default_rng(1).dirichlet([1,1,1],(len(I),24)); qs=q=np.clip((np.einsum('tsk,tkc->tsc',W,U[I])*N).astype(int),0,N-1); c=bA[q[...,1],q[...,0]]
kok=((c[...,2]>c[...,0]*1.12)&(c[...,2]>45)).mean(1); p=P[I]; ar=np.linalg.norm(np.cross(p[:,1]-p[:,0],p[:,2]-p[:,0]),axis=1)+1e-9
ul=np.bincount(T,kok*ar,k)/np.bincount(T,ar,k); bt=ul[T]>.2; bv=ul[L]>.2 # bo'yaladigan uchburchak va nuqtalar
orqa=(p[...,2].max(1)<-1.85)&(p[...,1].min(1)>.58)&(p[...,1].max(1)<.86)&~bt; q=c.mean(1); fon=np.bincount(T,q[:,0]*ar,k)/np.bincount(T,ar,k)>95; ch=orqa&fon[T] # orqa chiroq
# --- rang
B1,B0=tas(U,I[bt]),tas(U,I[~bt]); kp=nd.uniform_filter(((bA[...,2]>bA[...,0]*1.12)&(bA[...,2]>45)).astype(np.float32),9)>.35 # bo'laklar ustma-ust tushgan joyda asl ko'k rangga qaraladi
qop=B1[qs[...,1],qs[...,0]].mean(1)>.5; ustma=nd.binary_dilation(tas(U,I[~bt&qop]))&~nd.binary_erosion(tas(U,I[~bt&~qop])); qolgan=nd.binary_dilation(B0&~nd.binary_erosion(B1))
mb=((nd.binary_dilation(B1,iterations=3)&~qolgan)|(B1&kp)|nd.binary_erosion(B1))&(~ustma|kp)
mc=nd.binary_dilation(tas(U,I[ch]),iterations=2)&~(nd.binary_erosion(B1)&kp); mb&=~mc; l=kul(bA)
med=np.median(l[mb]); gm=nd.gaussian_filter(mb.astype(np.float32),3); blur=(nd.gaussian_filter(l[...,0]*mb,3)/np.maximum(gm,1e-3))[...,None]; toza=np.clip((blur/med-.25)/.35,0,1); A=np.where(mb[...,None],238*(.35+.65*toza),0)
cb=np.stack([nd.median_filter(bA[...,i],9) for i in range(3)],-1); boshqa=np.where(l>140,l,nd.gaussian_filter(l[...,0],1.2)[...,None]*.62+4); A=np.where(mb[...,None],A,boshqa); A=np.where(mc[...,None]&~mb[...,None],np.clip((cb-kul(cb))*2.3+kul(cb)*1.05,0,255),A)
met=bO[...,2:3]/255; rg=np.where(mb[...,None],.3,np.clip(bO[...,1:2]/255*.85,.35,.8)); rg=np.where(mc[...,None],.25,rg); met=np.where(mb[...,None]|mc[...,None],0,met*(l>140))
# --- atlas 1536x1024: chapda kuzov, o'ngda g'ildirak, pastda old chiroq va raqam
def joy(a,w,h): return np.asarray(Image.fromarray(np.clip(a,0,255).astype(np.uint8)).resize((w,h),Image.LANCZOS)).astype(np.float32)
AT=np.zeros((1024,1536,3),np.float32); ORM=np.zeros_like(AT); NR=np.zeros_like(AT)+[128,128,255]; AT[:,:1024]=A; NR[:,:1024]=bN; ORM[:,:1024]=np.concatenate([(mb|mc)[...,None]*1.,rg,met],-1)*255
wl=kul(wA); wq=np.where((wA[...,0:1]-wA[...,2:3])>22,wl*.75,wA*.5+wl*.5); AT[:512,1024:]=joy(wq,512,512); NR[:512,1024:]=joy(wN,512,512); wm=joy(np.repeat((wl>95)*1.,3,-1)*255,512,512)/255; ORM[:512,1024:]=np.stack([np.zeros((512,512)),.85-.45*wm[...,0],wm[...,0]*.7],-1)*255
X0=int(.79*N); lz=gA[:int(.75*N),X0:]; lz=np.stack([nd.median_filter(lz[...,i],13) for i in range(3)],-1); q=kul(lz); chz=6*np.sin(np.arange(lz.shape[0])/2.6)[:,None,None]; lz=np.clip((lz-q)*1.5*(lz[...,0:1]>lz[...,2:3]+35)+np.clip((q-90)*1.35+118,95,238)*[.97,1,1.03]+chz,0,255) # fara: dog'siz shisha, mayda qirralar
AT[512:896,1024:1280]=joy(lz,256,384); NR[512:896,1024:1280]=[128,128,255]; ORM[512:896,1024:1280]=[255,60,60]
r=Image.new('RGB',(512,124),'#1d2023'); d=ImageDraw.Draw(r); d.rounded_rectangle([7,7,504,116],8,fill='#dadad5'); F=ImageFont.truetype('/usr/share/fonts/truetype/crosextra/Carlito-Bold.ttf',92); d.text((60,63),'01',font=F,fill='#15181a',anchor='mm'); d.line([112,8,112,116],fill='#15181a',width=4); d.text((284,63),'A 274 BA',font=F.font_variant(size=84),fill='#15181a',anchor='mm')
for i,cc in enumerate(['#2a8fd0','#fff','#2f9a4c']): d.rectangle([466,38+i*12,494,49+i*12],fill=cc)
AT[900:1024,1024:1536]=np.asarray(r); ORM[900:1024,1024:1536]=[0,110,0]
AT[512:896,1280:]=np.linspace(14,120,256)[None,:,None]; ORM[512:896,1280:]=[0,200,0]
for nom,a,w in [('rang',AT,(1536,1024)),('orm',ORM,(768,512)),('nor',NR,(1536,1024))]: joy(a,*w).astype(np.uint8); Image.fromarray(joy(a,*w).astype(np.uint8)).save(f'{out}/{nom}.webp',quality=84 if nom=='rang' else 80,method=6)
Image.fromarray(joy(AT,768,512).astype(np.uint8)).save(f'{out}/rang-t.webp',quality=82,method=6)
# --- geometriya: old tomoni -z ga qaraydi
SX,SY,SZ=1.02,1.084,1.084; zz=np.concatenate([o['P'][:,2] for o in O]); cz=(zz.min()+zz.max())/2; y0=min(o['P'][:,1].min() for o in O)
def ol(P): return np.stack([-P[:,0]*SX,(P[:,1]-y0)*SY,-(P[:,2]-cz)*SZ],-1)
def nol(n): m=np.stack([-n[:,0]/SX,n[:,1]/SY,-n[:,2]/SZ],-1); return m/(np.linalg.norm(m,axis=1,keepdims=True)+1e-9)
UK=U*[2/3,1]; mbs=mb[qs[...,1],qs[...,0]].mean(1) # bitta nuqtadan rang oladigan qora qismlar (rezina, tozalagich, o'rindiq): atlasdagi kulrang yo'lakka
for t in np.unique(T[~bt&(mbs>.5)]):
    z=T==t; v=np.unique(I[z])
    if ul[t]<.2 and np.ptp(U[v],0).max()<.03: UK[v]=[(1284+np.clip(c[z].mean()*.95-14,0,105)/106*248)/1536,.68]
Q={'kuzov':[], 'oyna':[], 'gild':[]}; wh=[]
def qosh(t,P_,N_,U_,I_,b_): Q[t].append((P_,N_,U_,I_,b_))
qosh('kuzov',ol(P),nol(body['N']),UK,I,bv)
for o in O:
    if o['mat']==0:
        z=o['P'][o['I']][...,2]; lens=z.min(1)>1.4; u=o['U']; uu=np.stack([(1024+(u[:,0]*N-X0)/(N-X0)*256)/1536,(512+u[:,1]/.75*384)/1024],-1)
        if lens.any(): print('linza',lens.sum(),u[o['I'][lens]].reshape(-1,2).min(0),u[o['I'][lens]].reshape(-1,2).max(0)); qosh('kuzov',ol(o['P']),nol(o['N']),uu,o['I'][lens],np.zeros(len(u),bool))
        if (~lens).any(): qosh('oyna',ol(o['P']),nol(o['N']),u*0,o['I'][~lens],np.zeros(len(u),bool))
    if o['mat']==2:
        pp=ol(o['P']); c=(pp.min(0)+pp.max(0))/2; wh.append(c.tolist())
        if c[0]>0 and not Q['gild']: qosh('gild',pp-c,nol(o['N']),(o['U']%1*[512,512]+[1024,0])/[1536,1024],o['I'],np.zeros(len(pp),bool)); GR=(pp.max(0)-pp.min(0))[1]/2
print('gild',np.round(wh,3),GR)
b=ol(P); 
for s in(-1,1): # davlat raqamlari
    y=.42 if s<0 else .7; m=(abs(b[:,0])<.3)&(abs(b[:,1]-y)<.09); z=(b[m,2].min() if s<0 else b[m,2].max())+s*.012; print('raqam z',s,z)
    xs=[.26*s*-1,.26*s]; v=np.array([[xs[0],y-.063,z],[xs[1],y-.063,z],[xs[1],y+.063,z],[xs[0],y+.063,z]]); u=np.array([[1024,1023],[1535,1023],[1535,901],[1024,901]])/[1536,1024]
    qosh('kuzov',v,np.tile([0,0,s],(4,1)).astype(float),u,np.array([[0,1,2],[0,2,3]]),np.zeros(4,bool))
J={}
for t,L_ in Q.items():
    P_=[];N_=[];U_=[];I_=[];b_=[];s=0
    for a in L_: P_.append(a[0]);N_.append(a[1]);U_.append(a[2]);I_.append(a[3]+s);b_.append(a[4]);s+=len(a[0])
    P_,N_,U_,I_,b_=map(np.concatenate,(P_,N_,U_,I_,b_)); np.savez(f'{out}/{t}.npz',P=P_,N=N_,U=U_,I=I_,b=b_); J[t]=[len(P_),len(I_)]
    for x,a in dict(P=P_.astype('<f4'),N=N_.astype('<f4'),U=U_.astype('<f4'),I=I_.astype('<u4'),b=b_.astype('u1')).items(): a.tofile(f'{out}/{t}.{x}')
json.dump(dict(gild=wh,R=GR,soni=J),open(f'{out}/m.json','w')); print(J,'oq',bt.sum(),'chiroq',ch.sum())
