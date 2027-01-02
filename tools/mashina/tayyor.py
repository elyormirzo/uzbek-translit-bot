# Beshta mashina uchun umumiy tayyorlash: python tayyor.py 1 <tur> model.glb papka ; node korin.mjs papka ; python tayyor.py 2 <tur> model.glb papka ; keyin yig.mjs
# shestyorka: "vaz 2106", mirvaliyev2000 · devyatka: "VAZ 2109", mamont nikita · niva: "нива 4х4", Kosmosoff · moskvich: "AZLH-2140 SL Moskvich", zhe_kan · aleko: "AZLK Moskvich 2141", Mona x Supercars. Hammasi CC BY 4.0
# Zavod belgilari, ko'rinmaydigan motor va osti olib tashlanadi, ranglar bitta atlasga yig'iladi, g'ildirak va davlat raqami qayta yasaladi
import sys,os,io,struct
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from oqi import glb
from umumiy import *
bos,tur,f,out=sys.argv[1:5]
K=dict( # L: uzunlik, yon: modelda oldi qayoqda, bo: bo'yoq, oy: oyna, qop: chiroq ustidagi shaffof qopqoq (olinadi), R: shina, raqam: (yozuv, old va orqa balandligi)
 aleko=dict(L=4.35,yon='x',bo=0,oy={2},qop=set(),yoq=set(),R=.295,H=1.4,raqam=(('01','M 214 DA'),.43,.5)),
 moskvich=dict(L=4.25,yon='+',bo=1,oy={10},qop={8},yoq={'Object_35','Object_37','Object_47','Object_49','Object_51','Object_5','Object_14','Object_16','Object_18','Object_19','Object_41','Object_43','Object_45'},R=.315,H=1.47,raqam=(('10','M 140 AB'),.51,.63)),
 niva=dict(L=3.74,yon='+',bo=6,oy={11},qop={19},yoq=set(),R=.327,H=1.65,raqam=(('01','N 121 BA'),.5,.68)),
 devyatka=dict(L=4.006,yon='-',bo=0,oy={1},qop={13},yoq=set(),R=.313,H=1.42,raqam=(('01','D 109 CA'),.42,.75)),
 shestyorka=dict(L=4.166,yon='+',bo=8,oy={15},qop={6,21,44,7},yoq=set(),R=.306,H=1.46,raqam=(('10','S 206 AA'),.37,.65)))[tur]
if bos=='1':
    j,O=glb(f); O=[o for o in O if len(o['I']) and o['nom'] not in K['yoq'] and o['mat'] not in K['qop']]
    if tur=='niva': # SketchUp har yuzani ikki marta yozadi: rangli nusxasi qoladi
        A=np.concatenate([np.concatenate([o['P'][o['I']].reshape(-1,9),np.full((len(o['I']),1),o['mat']==7),np.full((len(o['I']),1),i),np.arange(len(o['I']))[:,None]],1) for i,o in enumerate(O)]); v=np.round(A[:,:9].reshape(-1,3,3),2); ix=np.lexsort(v.transpose(2,0,1),axis=1); v=np.take_along_axis(v,ix[...,None],1).reshape(-1,9); t=np.argsort(A[:,9],kind='stable'); _,u=np.unique(v[t],axis=0,return_index=True); Z=A[t][u]
        for i,o in enumerate(O): o['I']=o['I'][np.sort(Z[Z[:,10]==i][:,11].astype(int))]
        O=[o for o in O if len(o['I'])]
    ca,sa=.99628,.0861 # aleko modeli o'z o'qiga 5 daraja qiyshiq turadi
    bur=lambda P:np.stack([ca*P[:,2]+sa*P[:,0],P[:,1],sa*P[:,2]-ca*P[:,0]],-1) if K['yon']=='x' else P*[-1,1,-1] if K['yon']=='+' else P*1.
    B=np.concatenate([bur(o['P'][np.unique(o['I'])]) for o in O]); a,b=B.min(0),B.max(0); s=K['L']/(b[2]-a[2]); X=B[B[:,1]<a[1]+.09/s][:,0]; c=np.array([(X.min()+X.max())/2,a[1],(a[2]+b[2])/2])
    n=np.cumsum([0]+[len(o['P']) for o in O]); P=np.concatenate([(bur(o['P'])-c)*s for o in O]); I=np.concatenate([o['I']+n[i] for i,o in enumerate(O)]); M=np.concatenate([np.full(len(o['I']),o['mat']) for o in O]); sh=np.isin(M,list(K['oy']))
    np.savez(out+'/a.npz',P=P,N=np.concatenate([bur(o['N']) for o in O]),U=np.concatenate([o['U'] for o in O]),I=I,M=M,sh=sh); P.astype('<f4').tofile(out+'/x.P'); I[~sh].astype('<u4').tofile(out+'/x.I'); print(tur,len(I),P[I].min((0,1)).round(2),P[I].max((0,1)).round(2)); sys.exit()
Z=np.load(out+'/a.npz'); P,N,U,sh=Z['P'],Z['N'],Z['U'],Z['sh']; k=np.zeros(len(sh),int); k[~sh]=np.fromfile(out+'/x.k','<u4'); al=(k>5)|((k>0)&(Z['M']==K['bo']))|sh; I,M,sh=Z['I'][al],Z['M'][al],sh[al]; T=P[I]; c=T.mean(1); lo,hi=T.min(1),T.max(1)
RANG={'xrom':((188,191,194),1,.2,.85),'kumush':((150,153,156),1,.35,.5),'qora':((24,25,27),1,.42,0),'bamper':((50,52,54),0,.6,0),'rez':((26,26,27),0,.86,0),'temir':((158,162,166),0,.42,.5),'qalpoq':((188,192,196),1,.2,.6),'tosh':((20,21,22),0,.9,0),'salon':((46,47,50),0,.85,0),'orind':((74,68,62),0,.92,0),'nur':((168,176,181),1,.1,.5),'sariq':((214,112,24),1,.22,0),'qizil':((150,14,18),1,.18,0),'kozgu':((120,130,136),1,.05,.9)}
if tur=='aleko': RANG={k:v for k,v in RANG.items() if k in('qora','rez','temir','qalpoq','tosh','salon')} # qolgan joyni suratlari egallaydi
A=Atlas(RANG,K['raqam'][0]); GR=K['R']
W=[]; q=T.reshape(-1,3); q=q[(q[:,1]<.09)&(np.abs(q[:,0])>.4)]
for z in(-1,1): w=q[q[:,2]*z>0]; W.append(float((w[:,2].min()+w[:,2].max())/2))
a=np.abs(q[:,0]); gx,yr=float((a.min()+a.max())/2),float(min(.1,(a.max()-a.min())/2)); GC=[[sx*gx,GR,z] for sx in(-1,1) for z in W]; print('gildirak',gx,yr,W)
bo_=M==K['bo']; gil=(M!=K['bo'])&~sh
g2=np.zeros(len(M),bool)
for z in W: g2|=(np.hypot(T[...,1]-GR,T[...,2]-z).max(1)<GR*1.04)&(np.abs(T[...,0]).min(1)>gx-yr-.06)
gil=gil&g2; r=np.full(len(M),'tosh',object); m=lambda *a:np.isin(M,a); x,y,z=np.abs(c[:,0]),c[:,1],c[:,2]; ol=gil.copy()
if tur=='shestyorka':
    r[m(9,12,17,20,36,35,34,42,43,47,32,48)]='qora'; r[m(10,18,48)]='xrom'; r[m(14,38,39,40,51,52)]='salon'; r[m(16,30)]='orind'; r[m(53,54)]='nur'; r[m(0,3)]='sariq'; r[m(1,2,4)]='qizil'; r[m(5)]='nur'; r[m(9)&(x<.52)&(z<-1.93)&(y>.56)&(y<.76)]='xrom'
if tur=='devyatka':
    r[m(4,27,26,28,29,21)]='qora'; r[m(24,25)]='bamper'; r[m(2,31,35,37,18,15,16,3,5,32,33,36,38)]='salon'; r[m(14)]='orind'; r[m(6,34,22)]='kozgu'; r[m(28)]='nur'; r[m(30)]='qizil'; r[m(27)&(z<-1.72)&(x>.62)&(y>.56)&(y<.74)]='sariq'; ol|=m(7,8,9,10,11,12)|(m(4)&(z>1.7)&(y>.74)&(y<.93)&(x>.12))
if tur=='niva':
    r[m(7,21,9)]='qora'; r[m(15)]='salon'; r[m(7)&(y>.5)&(z>-.62)&(z<1.4)&(x<.74)]='orind'; r[m(14)]='kumush'; r[m(17,20)]='xrom'; r[m(9)&(z>1.6)&(y<.9)]='xrom'; r[m(24,22)]='nur'; r[m(18,27)]='sariq'; r[m(12,26)]='qizil'; ol|=m(14)&(z>1.5)&(y>.55)
if tur=='moskvich':
    r[m(3)]='bamper'; r[m(4,6)]='xrom'; r[m(2)]='salon'; r[m(5)]='kozgu'; r[m(0)]='temir'; ol|=m(9)|(m(0)&(y<.52))
kich=(hi[:,0]-lo[:,0]<.09)&(np.abs(T[...,0]).max(1)<.07)&(z<-1.8)&(y>.55)&(y<.78)&~bo_&~sh # panjara o'rtasidagi zavod belgisi
print('belgi',{int(v):int((kich&(M==v)).sum()) for v in np.unique(M[kich])},[(int(a),q.round(2).tolist()) for a,q in list(zip(M[kich],c[kich]))[:6]]); ol|=kich
if tur=='aleko': ol|=m(3)
if tur=='devyatka': ol|=m(27)&(z<-1.7)&(y>.575)&(y<.715)&(x>.3)&(x<.61)&(hi[:,0]-lo[:,0]<.12)
rasm=None; rm=oq=np.zeros(len(M),bool)
if tur in('aleko','moskvich'):
    raw=open(f,'rb').read(); n0=struct.unpack('<I',raw[12:16])[0]; j=glb(f)[0]; v=j['bufferViews'][j['images'][{'aleko':2,'moskvich':15}[tur]]['bufferView']]; o0=v.get('byteOffset',0); im=Image.open(io.BytesIO(raw[28+n0+o0:28+n0+o0+v['byteLength']])).convert('RGB'); jo=(512,64,512,322) if tur=='aleko' else (768,128,256,256); rasm=A.rasm(im,*jo,[150,90,0] if tur=='aleko' else [255,45,0]); rm=m(1) if tur=='aleko' else m(7)
bo=m(K['bo'])
if tur=='aleko': ar=bo&(T[...,2].min(1)>-.9)&(T[...,2].max(1)<-.64)&(T[...,1].min(1)>.95)&(T[...,1].max(1)<1.07)&(np.abs(T[...,0]).max(1)<.62)&(hi[:,0]-lo[:,0]<.5); print('artgich',ar.sum()); bo=bo&~ar; r[ar]='qora'
Q={'kuzov':[],'oyna':[],'raqam':[]}
def qosh(jo,t,uv,b,qul=0):
    if t.any(): i,v=np.unique(I[t],return_inverse=True); p,nn,J=P[i],N[i].copy(),v.reshape(-1,3); print(jo,b,int(t.sum()),"ag'darildi %.2f"%tashqari(p,nn,J,.6) if b else ''); Q[jo].append((p,nn,uv(i),J,np.full(len(i),b),qul))
if tur=='aleko': # suratidagi oq kuzov bo'laklari ham bo'yoq rangini oladi
    px=np.asarray(im).astype(float); u=U[I]; w=px[np.clip(((u[...,1]%1)*512).astype(int),0,511),np.clip(((u[...,0]%1)*512).astype(int),0,511)]; cu=u.mean(1)%1; cp=px[(cu[:,1]*511).astype(int),(cu[:,0]*511).astype(int)]; oq=rm&(cp.min(1)>150)&(np.ptp(cp,axis=1)<25)&(cu[:,1]>.62)&(cu[:,1]<.88)|rm&(cp.min(1)>170)&((cu[:,1]<.21)&(cu[:,0]<.36)|(cu[:,0]>.8)&(cu[:,1]>.3)&(cu[:,1]<.63)); print('oq bolak',oq.sum()); ol|=rm&(x<.05)&(hi[:,0]-lo[:,0]<.09)&(z<-1.98)&(y>.56)
    t=rm&(cu[:,0]>.54)&(cu[:,0]<.61)&(cu[:,1]>.355)&(cu[:,1]<.43)&(z<-1.7); print('belgi',t.sum(),c[t].round(2).tolist()[:4]); ol|=t; q=np.asarray(im).copy(); q[186:216,284:306]=q[186:216,282:284].mean((0,1)); im=Image.fromarray(q); rasm=A.rasm(im,*jo,[150,90,0]) # panjaradagi zavod belgisi
    qosh('kuzov',oq&~ol,lambda i:rasm(U[i]),1,1); rm=rm&~oq
qosh('kuzov' if tur=='moskvich' else 'raqam',bo&~ol,lambda i:A.boyoq(P[i],K['L'],K['H']),1) # bo'yalgan yuza soddalashtirilmaydi (raqam bo'lagi), aks holda tomi yirtiladi
if rasm: qosh('raqam',rm&~ol,lambda i:rasm(U[i]),0)
rest=~bo&~sh&~ol&~rm&~oq
for nom in RANG: qosh('raqam' if nom in('nur','sariq','qizil','kozgu') else 'kuzov',rest&(r==nom),lambda i:np.tile(A.UV[nom],(len(i),1)),0)
qosh('oyna',sh,lambda i:np.zeros((len(i),2)),0); u=A.UV
b=[(i/8,j/8,1-(i+j)/8) for i in range(9) for j in range(9-i)]; Q['raqam']+=raqamlar(np.einsum('kj,njd->nkd',np.array(b),T[~sh&~ol]).reshape(-1,3),u,*K['raqam'][1:]) # katta uchburchak ichida nuqta bo'lmasligi mumkin
Q['gild'],Q['kamgild']=gildirak(GR,yr,u['rez'],u['temir'],u['qalpoq'],u['tosh']); A.yoz(out); yoz(out,Q,GC,GR)
