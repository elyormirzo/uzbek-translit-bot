# Damas: "Chevrolet Damas", own.guest, CC BY 4.0. Asl modelda tekstura yo'q, material ranglari kichik atlasga yig'iladi
# ishlatish: python damas.py damas.glb chiqish_papkasi
import sys,os,json
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from oqi import glb
from PIL import Image,ImageDraw,ImageFont
from scipy import ndimage as nd
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
f,out=sys.argv[1:3]; j,O=glb(f); O=[o for o in O if len(o['I'])>20]
L=3.5; X=np.concatenate([o['P'] for o in O]); a0,a1=X.min(0),X.max(0); s=L/(a1[0]-a0[0]); cx=(a0[0]+a1[0])/2; y0=a0[1]; print('olcham',(a1-a0)*s)
ol=lambda P:np.stack([-P[:,2]*s,(P[:,1]-y0)*s,(P[:,0]-cx)*s],-1); nol=lambda n:np.stack([-n[:,2],n[:,1],n[:,0]],-1)
# atlas 1024x512: chapda bo'yoq (uzunlik x balandlik: pasti sal changli), o'ngda ranglar va davlat raqami
AT=np.full((512,1024,3),30.); ORM=np.zeros((512,1024,3))+[0,200,0]; r=np.random.default_rng(3)
q=sum(nd.gaussian_filter(r.normal(0,1,(512,512)),(k*.6,k),mode='wrap')*k for k in(3,9,30)); q=q/np.abs(q).max(); v=np.linspace(1,0,512)[:,None]; chang=np.clip((.33-v)/.3,0,1)**1.5*(.75+.5*q); AT[:,:512]=(np.array([238,238,238])*(1-chang[...,None]*np.array([.2,.25,.33])*1.1)); ORM[:,:512]=np.stack([255*(1-.6*np.clip(chang,0,1)),76+90*np.clip(chang,0,1),chang*0],-1)
# material: rang, [yaltirash qavati, g'adir-budirlik, metall]
SW={0:((26,26,27),0,.86,0),1:((150,160,168),1,.1,.9),2:((176,18,20),1,.2,0),4:((44,45,48),0,.88,0),6:((92,93,95),0,.6,0),7:((40,41,43),0,.62,0),8:((200,204,208),1,.15,.35),9:((226,112,30),1,.2,0),10:((34,35,36),0,.85,0),12:((190,16,20),1,.15,0),13:((236,240,244),1,.12,.55),14:((22,23,24),0,.9,0),15:((158,162,166),0,.42,.75)}
UV={}
for i,(m,(c,k,g,t)) in enumerate(SW.items()): x,y=512+i%8*64,i//8*64; AT[y:y+64,x:x+64]=c; ORM[y:y+64,x:x+64]=[k*255,g*255,t*255]; UV[m]=((x+32)/1024,(y+32)/512)
im=Image.new('RGB',(512,124),'#1d2023'); d=ImageDraw.Draw(im); d.rounded_rectangle([7,7,504,116],8,fill='#dadad5'); F=ImageFont.truetype('/usr/share/fonts/truetype/crosextra/Carlito-Bold.ttf',92); d.text((60,63),'10',font=F,fill='#15181a',anchor='mm'); d.line([112,8,112,116],fill='#15181a',width=4); d.text((284,63),'D 518 AC',font=F.font_variant(size=84),fill='#15181a',anchor='mm')
for i,cc in enumerate(['#2a8fd0','#fff','#2f9a4c']): d.rectangle([466,38+i*12,494,49+i*12],fill=cc)
AT[388:512,512:]=np.asarray(im); ORM[388:512,512:]=[0,110,0]
sv=lambda n,a,w,k:Image.fromarray(np.clip(a,0,255).astype(np.uint8)).resize(w,Image.LANCZOS).save(f'{out}/{n}.webp',quality=k,method=6)
sv('rang',AT,(1024,512),86); sv('rang-t',AT,(1024,512),80); sv('orm',ORM,(512,256),86)
# g'ildirak markazlari
t=[o for o in O if o['mat']==0][0]; tp=ol(t['P']); GC=[]
for sx in(-1,1):
    for sz in(-1,1): b=tp[(tp[:,0]*sx>0)&(tp[:,2]*sz>0)]; GC.append(((b.min(0)+b.max(0))/2).tolist()); GR=(b.max(0)-b.min(0))[1]/2; yarim=(b.max(0)-b.min(0))[0]/2
GC=[GC[0],GC[1],GC[2],GC[3]]; print('gild',np.round(GC,3),GR,yarim)
Q={'kuzov':[],'oyna':[],'gild':[],'raqam':[]}; WC=np.array(GC[2]) # namuna: o'ng old g'ildirak
def qosh(t,P,N,U,I,b): 
    if len(I): Q[t].append((P,N,U,I,np.full(len(P),b)))
kor={}
for o in O:
    P,N,I,m=ol(o['P']),nol(o['N']),o['I'].copy(),o['mat']; n=len(P)
    t_=(np.cross(P[I[:,1]]-P[I[:,0]],P[I[:,2]]-P[I[:,0]])*N[I].sum(1)).sum(1)<0; I[t_]=I[t_][:,::-1]; tes=globals().get('tes',0)+int(t_.sum()) # aylanish tartibi normalga mos bo'lsin
    if m in(2,3,7,8,9,12): # normal ichkariga qarasa soya hisobi adashadi: tashqariga
        d=(N*np.stack([P[:,0],P[:,1]-.95,P[:,2]-np.clip(P[:,2],-1.1,1.3)],-1)).sum(1)<0; yuz=d[I].sum(1)>1; N[d]*=-1; I[yuz]=I[yuz][:,::-1]
    # bir joydagi nuqtalarni bitta deb hisoblab bo'laklarga ajratamiz
    _,w=np.unique(np.round(P,4),axis=0,return_inverse=True); w=w.ravel(); e=np.concatenate([I[:,[0,1]],I[:,[1,2]]]); _,K=connected_components(coo_matrix((np.ones(len(e)),(w[e[:,0]],w[e[:,1]])),(w.max()+1,)*2),False); K=K[w]
    gi=np.zeros(len(I),bool); nk=K.max()+1
    for c in GC:
        dd=np.hypot(P[:,1]-c[1],P[:,2]-c[2]); ok=(dd<GR*1.03)&(np.abs(P[:,0]-c[0])<yarim+.09); yomon=np.bincount(K,~ok,nk)>0; g=~yomon[K[I[:,0]]]; gi|=g
        gi|=(m!=3)&((np.hypot(P[:,1]-c[1],P[:,2]-c[2])<GR*1.0)&(np.abs(P[:,0]-c[0])<yarim*1.3))[I].all(1) # asl g'ildirak qoldiqlari: o'rniga toza yasalgani qo'yiladi
    if m in(0,10,7,14,15,13,8): 
        kor[m]=kor.get(m,0)+int(gi.sum())
        I=I[~gi]
    y=P[I][...,1]; z=P[I][...,2]
    if m==11: continue
    if m==5: I=I[~((y.max(1)<1.06)&(z.max(1)<-1.2))]; qosh('oyna',P,N,np.zeros((n,2)),I,0); continue # fara ustidagi shaffof qopqoq kerak emas
    if m==3: U=np.stack([np.clip((P[:,2]/L+.5)*.49+.005,.004,.494),np.clip(1-P[:,1]/(a1[1]-a0[1])/s,.01,.99)],-1); qosh('kuzov',P,N,U,I,1)
    else: qosh('kuzov',P,N,np.tile(UV[m],(n,1)),I,0)
print("g'ildirakka",kor,'teskari',tes)
A=np.concatenate([a[0][np.unique(a[3])] for a in Q['kuzov']])
for sg,y in((-1,.47),(1,.76)):
    m=(np.abs(A[:,0])<.3)&(np.abs(A[:,1]-y)<.1); z=(A[m,2].min() if sg<0 else A[m,2].max())+sg*.012; print('raqam',sg,z); xs=[-.26*sg,.26*sg]
    qosh('raqam',np.array([[xs[0],y-.063,z],[xs[1],y-.063,z],[xs[1],y+.063,z],[xs[0],y+.063,z]]),np.tile([0.,0,sg],(4,1)),np.array([[513,511],[1023,511],[1023,389],[513,389]])/[1024,512],np.array([[0,1,2],[0,2,3]]),0)
# shina va (telefon uchun) disk: aylanma yuza. Nuqtalar: [x, radius]
def aylanma(K,n,mat):
    K=np.array(K,float); K[:,1]*=GR; a=np.linspace(0,2*np.pi,n+1); d=np.gradient(K,axis=0); nn=np.stack([-d[:,1],d[:,0]],-1); nn/=np.linalg.norm(nn,axis=1,keepdims=True)+1e-9; nn*=-1 if (nn[:,1].sum() if mat==0 else nn[:,0].sum())<0 else 1
    P=np.array([[x,np.cos(t)*r,np.sin(t)*r] for t in a for x,r in K]); N=np.array([[u,np.cos(t)*v,np.sin(t)*v] for t in a for u,v in nn]); k=len(K); I=[]
    for i in range(n):
        for h in range(k-1): c=i*k+h; I+=[[c,c+1,c+k],[c+1,c+k+1,c+k]]
    return P,N,np.tile(UV[mat],(len(P),1)),np.array(I),np.zeros(len(P))
w=yarim; SH=[[-w,.68],[-w*1.02,.84],[-w*.86,.96],[-w*.6,1],[w*.6,1],[w*.86,.96],[w*1.02,.84],[w,.68],[w*.8,.655]]
# po'lat disk: chuqurcha, 8 ta teshik, o'rtada qalpoq
DK=[[w*.8,.665],[w*.86,.645],[w*.72,.62],[w*.3,.585],[w*.28,.52],[w*.5,.44],[w*.52,.36],[w*.4,.27],[w*.42,.2]]; QP=[[w*.42,.2],[w*.78,.185],[w*.86,.13],[w*.88,.001]]
def teshik(n):
    P=[];I=[]
    for i in range(8):
        t=(i+.5)/8*2*np.pi; c=np.array([w*.43,np.cos(t)*.49*GR,np.sin(t)*.49*GR]); u=np.array([0,-np.sin(t),np.cos(t)]); v=np.array([-.35,np.cos(t),np.sin(t)]); k=len(P); P+=[c+(u*np.cos(x)*.052+v*np.sin(x)*.036)*GR for x in np.linspace(0,2*np.pi,n,endpoint=False)]; I+=[[k,k+h,k+h+1] for h in range(1,n-1)]
    return np.array(P),np.tile([1.,0,0],(len(P),1)),np.tile(UV[14],(len(P),1)),np.array(I),np.zeros(len(P))
Q['gild']=[aylanma(SH,32,0),aylanma(DK,32,15),aylanma(QP,16,8),teshik(10)]; Q['kamgild']=[aylanma(SH[::2],16,0),aylanma(DK[::2],16,15),aylanma(QP[::3],8,8),teshik(5)]
J={}
for t,L_ in Q.items():
    n=0; I_=[]
    for a in L_: I_.append(a[3]+n); n+=len(a[0])
    P,N,U,b=[np.concatenate([a[i] for a in L_]) for i in(0,1,2,4)]; I=np.concatenate(I_); J[t]=len(I)
    # bir xil nuqtalarni birlashtirish, soddalashtirish yaxshi ishlashi uchun
    k=np.concatenate([np.round(P,4),np.round(N,1),np.round(U,3),b[:,None]],1); _,i0,inv=np.unique(k,axis=0,return_index=True,return_inverse=True); I=inv.ravel()[I]; I=I[(I[:,0]!=I[:,1])&(I[:,1]!=I[:,2])&(I[:,0]!=I[:,2])]; P,N,U,b=P[i0],N[i0],U[i0],b[i0]
    for x,a in dict(P=P.astype('<f4'),N=N.astype('<f4'),U=U.astype('<f4'),I=I.astype('<u4'),b=b.astype('u1')).items(): a.tofile(f'{out}/{t}.{x}')
json.dump(dict(gild=GC,R=GR),open(f'{out}/m.json','w')); print(J)
