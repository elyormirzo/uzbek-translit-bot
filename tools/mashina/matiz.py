# Matiz: "Daewoo-matiz", elijahforonda631, CC BY 4.0. Tomi kuzov rangida, tyuning disk/tormoz/truba, zavod belgisi va kapot ostidagi motor olib tashlanadi
# ishlatish: python matiz.py matiz.glb chiqish_papkasi
import sys,os,io
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from PIL import Image
from oqi import glb
from umumiy import *
f,out=sys.argv[1:3]; j,O=glb(f); nz=lambda n:int(n.split('_')[1])
GIL={4,5,7,9,10,12,28,32,67,293,295,297}; TASH={22,56,58,60,63,73,133,135}|set(range(228,265))|{272}
t=[o for o in O if nz(o['nom'])==32][0]['P']; t2=[o for o in O if nz(o['nom'])==295][0]['P']; GR=float(np.ptp(t[:,1])/2)
P=np.concatenate([o['P'] for o in O if nz(o['nom']) not in GIL]); L=float(np.ptp(P[:,2])); cz=float(P[:,2].max()+P[:,2].min())/2; y0=float(t[:,1].min()); print('L',L,'y0',y0,'R',GR)
ol=lambda P:np.stack([-P[:,0],P[:,1]-y0,-(P[:,2]-cz)],-1); nol=lambda n:n*[-1,1,-1]
yr=float((t[t[:,0]>0][:,0].max()-t[t[:,0]>0][:,0].min())/2); gx=float(t[:,0].max())-yr
GC=[[sx*gx,GR,float(-((q[:,2].max()+q[:,2].min())/2-cz))] for sx in(-1,1) for q in(t,t2)]; print(GC,yr)
A=Atlas({'qora':((38,39,41),0,.62,0),'rez':((26,26,27),0,.86,0),'yalt':((30,31,33),1,.2,0),'nur':((236,240,244),1,.12,.55),'kul':((130,134,138),0,.5,0),'sariq':((228,120,34),1,.2,0),'qizil':((176,16,20),1,.18,0),'temir':((158,162,166),0,.42,.75),'salon':((58,59,62),0,.85,0),'orind':((74,76,80),0,.9,0),'tosh':((22,23,24),0,.9,0),'qalpoq':((200,204,208),1,.15,.35)},('01','H 619 BB'))
raw=open(f,'rb').read(); import struct; n0=struct.unpack('<I',raw[12:16])[0]; B=raw[28+n0:]; v=j['bufferViews'][j['images'][4]['bufferView']]; o0=v.get('byteOffset',0); chir=A.rasm(Image.open(io.BytesIO(B[o0:o0+v['byteLength']])),768,128,256,256,[255,50,0])
RANG={0:'kul',2:'tosh',3:'sariq',5:'nur',25:'nur',19:'nur',6:'yalt',7:'qora',8:'kul',11:'qizil',12:'qora',15:'qora',16:'salon',23:'salon',27:'salon',21:'orind',24:'orind',20:'qora',26:'qora',28:'qora',29:'qizil',36:'sariq',37:'qora',39:'kul'}
Q={'kuzov':[],'oyna':[],'raqam':[]}; H=1.46
for o in O:
    n,m=nz(o['nom']),o['mat']; P,N,I=ol(o['P']),nol(o['N']),o['I'].copy(); k=len(P)
    if n in GIL or n in TASH or m in(4,9): continue # 4, 9: chiroq ustidagi shaffof qopqoqlar
    b=1 if m==1 or n==144 else 0
    if b or m in(3,5,6,11,13,25,36): print(n,'ag\'darildi %.2f'%tashqari(P,N,I,.45))
    if m==14: Q['oyna'].append((P,N,np.zeros((k,2)),I,np.zeros(k))); print('oyna',P.min(0).round(2),P.max(0).round(2)); continue
    U=A.boyoq(P,L,H) if b else chir(o['U']) if m==13 else np.tile(A.UV[RANG.get(m,'qora')],(k,1)); Q['raqam' if m in(3,13,36) else 'kuzov'].append((P,N,U,I,np.full(k,b),int(b or m in(5,11,25)))) # mayda chiroqlar soddalashmaydigan bo'lakda
Q['raqam']+=raqamlar(np.concatenate([a[0][np.unique(a[3])] for a in Q['kuzov']]),A.UV,.44,.74)
Q['gild'],Q['kamgild']=gildirak(GR,yr,A.UV['rez'],A.UV['temir'],A.UV['qalpoq'],A.UV['tosh']); A.yoz(out); yoz(out,Q,GC,GR)
