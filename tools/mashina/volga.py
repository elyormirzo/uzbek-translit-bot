# Volga: "Volga Gaz 3110 LOW POLY", Royd45, CC BY 4.0. Zavod belgisi olib tashlandi, qizil-oq g'ildirak o'rniga oddiy po'lat disk, orqa chiroqlar qizil, davlat raqami qo'shildi
# ishlatish: python volga.py volga.glb chiqish_papkasi
import sys,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from oqi import glb
from umumiy import *
f,out=sys.argv[1:3]; j,O=glb(f); gil=lambda o:o['nom'].startswith('Wheel'); B=np.concatenate([o['P'] for o in O if not gil(o)]); L=4.87; s=L/np.ptp(B[:,2]); cz=(B[:,2].min()+B[:,2].max())/2
SH=[o['P'] for o in O if '_Tire' in o['nom']]; r0=min(p[:,1].min() for p in SH); ol=lambda P:(P-[0,r0,cz])*[-s,s,-s]; bur=lambda N:N*[-1,1,-1]
GR=float(np.ptp(SH[0][:,1])*s/2); yr=float(np.ptp(SH[0][:,0])*s/2); GC=[[float(v) for v in (lambda q:[(q[:,0].min()+q[:,0].max())/2,GR,(q[:,2].min()+q[:,2].max())/2])(ol(p))] for p in SH]; print('R',GR,yr,GC)
A=Atlas({'xrom':((196,199,202),1,.18,.85),'qora':((22,23,25),1,.42,0),'rez':((26,26,27),0,.86,0),'nur':((150,160,166),1,.1,.55),'sariq':((214,112,24),1,.22,0),'qizil':((150,14,18),1,.18,0),'temir':((160,164,168),0,.4,.5),'qalpoq':((190,194,198),1,.2,.6),'tosh':((20,21,22),0,.9,0),'salon':((46,47,50),0,.85,0),'orind':((72,70,68),0,.92,0),'kul':((210,206,204),1,.2,0)},('01','V 115 AA'))
RANG={0:'qora',2:'xrom',4:'sariq',5:'nur',7:'tosh',8:'qizil',9:'qora',10:'rez'}; Q={'kuzov':[],'oyna':[],'raqam':[]}
def bolak(P,I):
    _,w=np.unique(P.round(3),axis=0,return_inverse=True); w=w.ravel(); e=np.concatenate([I[:,:2],I[:,1:]]); n,K=connected_components(coo_matrix((np.ones(len(e)),(w[e[:,0]],w[e[:,1]])),(w.max()+1,)*2),False); return n,K[w]
for o in O:
    if gil(o) or o['mat']==6: continue
    P,N,I,m=ol(o['P']),bur(o['N']),o['I'].copy(),o['mat']; k=len(P)
    if m==3: Q['oyna'].append((P,N,np.zeros((k,2)),I,np.zeros(k))); print('oyna',P.min(0).round(2),P.max(0).round(2)); continue
    if m==7: print('ichki oyna olindi'); continue
    if o['nom']=='Body_Chrome_0': # panjara o'rtasidagi qanotli belgi
        n,K=bolak(P,I); bl=[((P[K==i].min(0)+P[K==i].max(0))/2,np.ptp(P[K==i],axis=0)) for i in range(n)]; yo=np.zeros(n,bool)
        for i,(c,h) in enumerate(bl):
            if c[2]<-2.25: print('old',i,c.round(3),h.round(3),(K==i).sum())
            if c[2]<-2.25 and abs(c[0])<.3 and h[0]>.03 and h[0]<.4 and h[1]<.16: yo[i]=1
        I=I[~yo[K[I[:,0]]]]; print('belgi',yo.sum())
    U=A.boyoq(P,L,1.46) if m==1 else np.tile(A.UV[RANG[m]],(k,1)); Q['kuzov'].append((P,N,U,I,np.full(k,int(m==1)),int(m in(2,4,5,8))))
u=A.UV; q=Q['kuzov']
for sx in(-.36,.36): q+=[quti((sx,.5,.02),(.5,.16,.5),u['orind']),quti((sx,.78,.3),(.48,.58,.14),u['orind'],egil=.2),quti((sx,1.1,.38),(.26,.14,.09),u['orind'],2.6,10,.15)]
q+=[quti((0,.5,.86),(1.3,.16,.5),u['orind']),quti((0,.78,1.14),(1.3,.54,.14),u['orind'],egil=.24),quti((0,.8,-.82),(1.4,.24,.4),u['salon'],4),quti((0,.3,.1),(1.4,.06,2.5),u['salon'],8)]
Q['raqam']+=raqamlar(np.concatenate([a[0][np.unique(a[3])] for a in q]),u,.4,.72)
Q['gild'],Q['kamgild']=gildirak(GR,yr,u['rez'],u['temir'],u['qalpoq'],u['tosh']); A.yoz(out); yoz(out,Q,GC,GR)
