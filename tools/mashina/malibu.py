# Malibu: "Chevrolet Malibu 2022", slavanik24250794, CC BY 4.0. Zavod belgisi va yozuvi olib tashlandi, davlat raqami qo'shildi
# ishlatish: python malibu.py malibu.glb chiqish_papkasi
import sys,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from oqi import glb
from umumiy import *
f,out=sys.argv[1:3]; j,O=glb(f)
def bolak(P,I):
    _,w=np.unique(P.round(3),axis=0,return_inverse=True); w=w.ravel(); e=np.concatenate([I[:,:2],I[:,1:]]); n,K=connected_components(coo_matrix((np.ones(len(e)),(w[e[:,0]],w[e[:,1]])),(w.max()+1,)*2),False); return n,K[w]
gmi=lambda o:(o['nom'] or '').startswith('Object_') and int(o['nom'][7:])>=29
B=np.concatenate([o['P'] for o in O if not gmi(o)]); L=4.93; s=L/np.ptp(B[:,2]); cz=(B[:,2].min()+B[:,2].max())/2
SH=[o for o in O if o['mat']==11]; C=[(o['P'].min(0)+o['P'].max(0))/2 for o in SH]; r0=min(o['P'][:,1].min() for o in SH)
ol=lambda P:(P-[0,r0,cz])*[-s,s,-s]; bur=lambda N:N*[-1,1,-1] # modelda oldi +Z da
W=np.array([ol(c[None])[0] for c in C]); GR=float(np.ptp(SH[0]['P'][:,1])*s/2); gx=float(np.abs(W[:,0]).mean()); Z=[float(W[W[:,2]<0,2].mean()),float(W[W[:,2]>0,2].mean())]; GC=[[a*gx,GR,z] for a in(-1,1) for z in Z]; print('R',GR,GC)
A=Atlas({'xrom':((196,199,202),1,.16,.9),'qora':((20,21,23),1,.2,0),'qizil':((168,18,16),1,.22,0),'disk':((172,175,179),1,.26,.55),'oq':((236,240,244),1,.2,0),'sariq':((226,120,24),1,.3,0),'stop':((112,14,14),1,.3,0),'charm':((46,46,49),0,.75,0),'shina':((34,35,37),0,.85,0),'raqamJ':((30,31,33),0,.7,0)},('01','S 001 AA'))
M=['','xrom','qora','qizil','disk','oq','sariq','stop','charm','','disk','shina']; Q={'kuzov':[],'oyna':[],'raqam':[],'gild':[]}; k0=int(np.argmax(np.where(W[:,2]<0,W[:,0],-9)))
for o in O:
    m=o['mat']
    P,N,I=ol(o['P']),bur(o['N']),o['I'].copy()
    if gmi(o):
        c=(P.min(0)+P.max(0))/2
        if abs(c[2]-W[k0][2])<.12 and c[0]>0 and not any(a[6]==m for a in Q['gild']): d=P-[gx,GR,Z[0]]; n,K=bolak(P,I); yo=np.array([len(d[K==i])>0 and np.hypot(*((d[K==i].min(0)+d[K==i].max(0))/2)[1:])<.012 and np.ptp(d[K==i],axis=0)[1:].max()<.075 and m in(1,2) for i in range(n)]); print('gildirak belgisi',m,[(int((K[I[:,0]]==i).sum()),((d[K==i].min(0)+d[K==i].max(0))/2).round(3).tolist(),np.ptp(d[K==i],axis=0).round(3).tolist()) for i in range(n) if (K==i).any()] if m!=11 else ''); I=I[~yo[K[I[:,0]]]]; Q['gild'].append((d,N,np.tile(A.UV[M[m]],(len(P),1)),I,np.zeros(len(P)),0,m))
        continue
    if m in(1,2): # zavod belgisi va yozuv
        n,K=bolak(P,I); yo=np.zeros(n,bool); qoraga=np.zeros(len(P),bool)
        for i in range(n):
            q=P[K==i]
            if len(q)<3: continue
            c=(q.min(0)+q.max(0))/2; h=np.ptp(q,axis=0); y=c[1]/s
            if abs(c[2])>2.2 and (abs(c[0])<.02 and h[0]<.2 and (.6<y<.69 or .95<y<1.02) or .3<abs(c[0])/s<.52 and .98<y<1.05 and h.max()<.04) or abs(c[0])>.85 and h.max()<.045 and .62<y<.72 and -1<c[2]<-.5: yo[i]=1
            if m==1 and h[1]>.23 and h[2]<.21 and abs(c[0])>.65 and abs(c[2])<1.3: qoraga[K==i]=1 # eshik ustunlari: xrom emas, qora
        print('belgi',yo.sum()); I=I[~yo[K[I[:,0]]]]
    if m==9: Q['oyna'].append((P,N,np.zeros((len(P),2)),I,np.zeros(len(P)))); continue
    U=A.boyoq(P,L,1.4) if m==0 else np.tile(A.UV[M[m]],(len(P),1)); b=np.full(len(P),int(m==0))
    if m in(1,2): U[qoraga]=A.UV['qora']
    if m in(0,1,2,5): # g'ildirak o'yig'ining ichki labi osmonni aks ettirib oqarmasin
        T=P[I].mean(1); nx=np.abs(N[I].mean(1)[:,0])*(m==0); t=np.zeros(len(I),bool)
        for z in Z: t|=(np.hypot(T[:,1]-GR,T[:,2]-z)<GR*(1.32 if m==0 else 1.5))&(T[:,1]<.85)&(nx<.55)&(np.abs(T[:,0])>.55)
        print('lab',t.sum()); J=I[t]; u,v=np.unique(J,return_inverse=True); Q['kuzov'].append((P[u],N[u],np.tile(A.UV['raqamJ'],(len(u),1)),v.reshape(-1,3),np.zeros(len(u)))); I=I[~t]
    Q['kuzov'].append((P,N,U,I,b))
H=np.concatenate([a[0][np.unique(a[3])] for a in Q['kuzov']]); Q['raqam']+=raqamlar(H,A.UV,.47,.72); A.yoz(out); yoz(out,Q,GC,GR)
