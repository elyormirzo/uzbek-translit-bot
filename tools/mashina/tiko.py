# Tiko: "Tico car", Jamshidbek, CC BY 4.0. Zangli teksturasi o'rniga toza bo'yoq; saloni yo'q edi, qo'shildi; g'ildiraklari qayta yasaldi
# ishlatish: python tiko.py tiko.glb chiqish_papkasi
import sys,os,io,struct
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from oqi import glb
from umumiy import *
f,out=sys.argv[1:3]; j,O=glb(f); O=[o for o in O if len(o['I'])>5]
def bolak(P,I):
    _,w=np.unique(P.round(2),axis=0,return_inverse=True); w=w.ravel(); e=np.concatenate([I[:,:2],I[:,1:]]); n,K=connected_components(coo_matrix((np.ones(len(e)),(w[e[:,0]],w[e[:,1]])),(w.max()+1,)*2),False); return n,K[w]
# modelda mashina qiyshiq turadi: yo'nalish va o'lcham g'ildirak markazlaridan
M=[]
for o in O:
    if o['mat']==9:
        n,K=bolak(o['P'],o['I'])
        for k in range(n): q=o['P'][K==k]; M.append((q.min(0)+q.max(0))/2)
M=np.array(M)[:,[0,2]]; d=M[1]-M[0]; baza=np.linalg.norm(d); d/=baza; s=2.335/baza; r0=min(o['P'][:,1].min() for o in O if o['mat']==9)
def bur(P): return np.stack([-d[1]*P[:,0]+d[0]*P[:,2],P[:,1],-(d[0]*P[:,0]+d[1]*P[:,2])],-1)
T=np.concatenate([bur(o['P']) for o in O if o['mat']==9]); cx=(T[:,0].min()+T[:,0].max())/2; B=np.concatenate([bur(o['P']) for o in O if o['mat'] in(3,6)]); cz=(B[:,2].min()+B[:,2].max())/2
ol=lambda P:(bur(P)-[cx,r0,cz])*s; GR=float(np.ptp(T[:,1])*s/2); X=(T[:,0]-cx)*s; yr=float((X.max()-X[X>0].min())/2); gx=float(X.max()-yr)
W=[bur(np.array([[a,0,b]]))[0] for a,b in M]; Z=sorted({round(float((w[2]-cz)*s),3) for w in W}); Z=[min(Z),max(Z)]; GC=[[sx*gx,GR,z] for sx in(-1,1) for z in Z]; print('R',GR,'eni',yr,GC); L=float(np.ptp(B[:,2])*s); print('L',L)
A=Atlas({'bamper':((74,77,80),0,.6,0),'rez':((26,26,27),0,.86,0),'rezina':((36,37,39),0,.7,0),'temir':((168,171,174),0,.4,.5),'orind':((66,68,73),0,.92,0),'salon':((44,45,48),0,.85,0),'tosh':((22,23,24),0,.9,0),'qalpoq':((176,179,182),1,.3,.2)},('10','B 432 AB'))
raw=open(f,'rb').read(); n0=struct.unpack('<I',raw[12:16])[0]; BB=raw[28+n0:]
def rasm(i): v=j['bufferViews'][j['images'][i]['bufferView']]; o=v.get('byteOffset',0); return Image.open(io.BytesIO(BB[o:o+v['byteLength']])).convert('RGB')
x=np.asarray(rasm(5)).astype(float); g=(x*[.3,.59,.11]).sum(-1,keepdims=True); x=np.clip((g-60)*1.35+70,60,245)*[.97,1,1.03] # fara: suratdagi pushti tus olib tashlanadi
UQ=A.rasm(rasm(0),512,128,256,256,[255,50,0]); UO=A.rasm(Image.fromarray(np.clip(x,0,255).astype(np.uint8)),768,128,256,256,[255,45,60])
Q={'kuzov':[],'oyna':[],'raqam':[]}
for o in O:
    P,N,I,m=ol(o['P']),bur(o['N']),o['I'].copy(),o['mat']; k=len(P)
    if m in(8,9): continue
    n,K=bolak(o['P'],I); h=np.array([np.ptp(P[K==i],0).max() if (K==i).any() else 0 for i in range(n)]); I=I[(h>(.1 if m==3 else .05))[K[I[:,0]]]]
    if m in(3,6,7): print(m,'ag\'darildi %.2f'%tashqari(P,N,I,.45,-1.2,1.2),len(I))
    if m==4: Q['oyna'].append((P,N,np.zeros((k,2)),I,np.zeros(k))); continue
    U=A.boyoq(P,L,1.3) if m==3 else UQ(o['U']) if m==0 else UO(o['U']) if m==10 else np.tile(A.UV['bamper' if m==6 else 'rezina'],(k,1)); Q['raqam' if m in(0,10) else 'kuzov'].append((P,N,U,I,np.full(k,int(m==3))))
u=A.UV; q=Q['kuzov']
for a in list(q): # yon qora chiziq modelda faqat bir tomonda: ikkinchi tomonga ko'zguda nusxalanadi
    P,N,U,I=a[:4]; c=P[I]; t=(np.abs(c[...,2]).max(1)<1)&(c[...,1].min(1)>.2)&(c[...,1].max(1)<.5)&(np.abs(c[...,0]).min(1)>.55)&(a[4][I[:,0]]==0)
    if t.any(): e=np.array([-1,1,1]); print('chiziq',t.sum(),c[t].min((0,1)).round(2),c[t].max((0,1)).round(2)); q.append((P*e,N*e,U,I[t][:,::-1],a[4]))
Q['raqam']+=[quti((sx*.73,.875,-.535),(.16,.1,.036),u['rezina'],3.2,8) for sx in(-1,1)] # oynachalar: telefon nusxasida ham qolsin
for sx in(-.3,.3): q+=[quti((sx,.44,.1),(.44,.16,.5),u['orind']),quti((sx,.72,.36),(.42,.56,.13),u['orind'],egil=.22),quti((sx,1.04,.44),(.25,.15,.09),u['orind'],2.6,10,.15)]
q+=[quti((0,.44,.86),(1.1,.16,.48),u['orind']),quti((0,.72,1.12),(1.1,.52,.13),u['orind'],egil=.25),quti((0,.7,-.62),(1.18,.26,.42),u['salon'],4),quti((-.3,.86,-.5),(.34,.1,.2),u['salon']),quti((0,.24,.2),(1.16,.05,2.1),u['salon'],8)]
t=np.linspace(0,2*np.pi,21); c=np.linspace(0,2*np.pi,7); P=np.array([[np.cos(a)*(.17+.014*np.cos(b)),np.sin(a)*(.17+.014*np.cos(b)),.014*np.sin(b)] for a in t for b in c]); N=np.array([[np.cos(a)*np.cos(b),np.sin(a)*np.cos(b),np.sin(b)] for a in t for b in c]); e=np.array([[1,0,0],[0,np.cos(-.45),-np.sin(-.45)],[0,np.sin(-.45),np.cos(-.45)]]); q.append((P@e.T+[-.3,.84,-.3],N@e.T,np.tile(u['tosh'],(len(P),1)),np.array([x for i in range(20) for h in range(6) for x in([i*7+h,i*7+7+h,i*7+h+1],[i*7+h+1,i*7+7+h,i*7+8+h])]),np.zeros(len(P))))
Q['raqam']+=raqamlar(np.concatenate([a[0][np.unique(a[3])] for a in Q['kuzov']]),u,.36,.6)
w=yr; DK=[[w*.8,.665],[w*.9,.645],[w*.82,.6],[w*.84,.5],[w*.95,.42],[w*.98,.2],[w*.98,.001]]
Q['gild'],Q['kamgild']=gildirak(GR,yr,u['rez'],u['qalpoq'],u['qalpoq'],u['tosh'],20,.545,DK,.026); A.yoz(out); yoz(out,Q,GC,GR)
