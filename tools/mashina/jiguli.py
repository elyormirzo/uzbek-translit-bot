# Jiguli: "Lada 2107", davidmarton1987, CC BY 4.0. Zavod belgisi, yozuvi va ko'rinmaydigan osti olib tashlandi; saloni va po'lat diskli g'ildirak qo'shildi, davlat raqami yopishtirildi
# ishlatish: python jiguli.py lada_2107.glb chiqish_papkasi
import sys,os,io,struct
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from oqi import glb
from umumiy import *
f,out=sys.argv[1:3]; j,O=glb(f); B=np.concatenate([o['P'] for o in O]); L=4.13; s=L/np.ptp(B[:,2]); cz=(B[:,2].min()+B[:,2].max())/2; n_=lambda o:int(o['nom'].split('_')[1])
SH=[o['P'] for o in O if n_(o) in(49,50)]; GR=.292; KO=.03; yr=.085 # KO: tushirilgan osma biroz ko'tariladi
ol=lambda P:P*[-s,s,-s]+[0,KO,cz*s]; bur=lambda N:N*[-1,1,-1]; GC=[[sx*.672,GR,float((lambda q:(q[:,2].min()+q[:,2].max())/2)(ol(p)))] for sx in(-1,1) for p in SH]; print('shina',[ol(p).max(0).round(3) for p in SH],GC)
A=Atlas({'xrom':((192,195,198),1,.2,.85),'qora':((24,25,27),1,.4,0),'rez':((26,26,27),0,.86,0),'temir':((156,160,164),0,.42,.5),'qalpoq':((186,190,194),1,.2,.6),'tosh':((20,21,22),0,.9,0),'salon':((44,45,48),0,.85,0),'orind':((70,66,62),0,.92,0),'ich':((120,125,128),1,.3,.4)},('10','J 276 BA'))
raw=open(f,'rb').read(); n0=struct.unpack('<I',raw[12:16])[0]; BB=raw[28+n0:]; v=j['bufferViews'][j['images'][2]['bufferView']]; o0=v.get('byteOffset',0); im=Image.open(io.BytesIO(BB[o0:o0+v['byteLength']])); CH=A.rasm(im,768,64,256,256,[255,40,0])
TASH={1,5,2,31,32,33,47,48,49,50,51,55,56,35,53,57,58}; Q={'kuzov':[],'oyna':[],'raqam':[]}
for o in O:
    n,m=n_(o),o['mat']
    if n in TASH: continue
    P,N,I=ol(o['P']),bur(o['N']),o['I'].copy(); k=len(P); b=int(m==3)
    if m==5: U=np.tile(A.UV['tosh'],(k,1)); Q['kuzov'].append((P,N,U,I,np.zeros(k))); continue
    if m==9: Q['oyna'].append((P,N,np.zeros((k,2)),I,np.zeros(k))); print('oyna',P.min(0).round(2),P.max(0).round(2)); continue
    if b: print(n,"ag'darildi %.2f"%tashqari(P,N,I,.6))
    U=A.boyoq(P,L,1.4) if b else CH(o['U']) if m==4 else np.tile(A.UV['xrom' if m==2 else 'qora'],(k,1)); Q['raqam' if m==4 else 'kuzov'].append((P,N,U,I,np.full(k,b),int(b or m==2)))
u=A.UV; q=Q['kuzov']; q.append(quti((0,.62,-1.93),(.62,.2,.03),u['tosh'],8,8))
for sx in(-.33,.33): q+=[quti((sx,.5,.06),(.46,.16,.48),u['orind']),quti((sx,.76,.33),(.44,.54,.13),u['orind'],egil=.2),quti((sx,1.06,.41),(.25,.13,.09),u['orind'],2.6,10,.15)]
q+=[quti((0,.5,.78),(1.2,.16,.46),u['orind']),quti((0,.76,1.0),(1.2,.5,.13),u['orind'],egil=.24),quti((0,.78,-.7),(1.26,.22,.36),u['salon'],4),quti((0,.3,.05),(1.24,.06,2.2),u['salon'],8)]
Q['raqam']+=raqamlar(np.concatenate([a[0][np.unique(a[3])] for a in q]),u,.4,.62)
Q['gild'],Q['kamgild']=gildirak(GR,yr,u['rez'],u['temir'],u['qalpoq'],u['tosh']); A.yoz(out); yoz(out,Q,GC,GR)
