# Jentra: "Gentra", uzb_rx7, CC BY 4.0. Tyuning qismlari (antennalar, to'rt quvur, sport disk) olindi; fara, panjara, orqa chiroq, disk va davlat raqami chizib qo'yildi
# ishlatish: python jentra.py 1 gentra.glb papka ; node korin.mjs papka ; python jentra.py 2 gentra.glb papka ; keyin yig.mjs
import sys,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from oqi import glb
from umumiy import *
bos,f,out=sys.argv[1:4]; L=4.515; KOT=.025 # modelda kuzov pasaytirilgan: zavod balandligiga ko'tariladi
j,O=glb(f); TASH={63,72,21,23,26,53,55,57,44,45,46,47,48,34,35,36,43,50,51}; GIL={0,1,2,3,4,5,6,7}; OYNA={23,38}
B=np.concatenate([o['P'] for o in O]); a,b=B.min(0),B.max(0); s=L/(b[2]-a[2]); c=np.array([0,a[1],(a[2]+b[2])/2]); W=[(O[i]['P'].min(0)+O[i]['P'].max(0))/2 for i in (0,2,4,6)]; GR=float(np.ptp(O[0]['P'][:,1])*s/2); yr=float(np.ptp(O[0]['P'][:,0])*s/2)*.8
W=[(w-c)*s for w in W]; gx=float(np.mean([abs(w[0]) for w in W])); GC=[[sx*gx,GR,float(np.mean([w[2] for w in W if w[2]*z>0]))] for sx in(-1,1) for z in(-1,1)]; print('g',GR,yr,GC)
X=[i for i in range(len(O)) if i not in TASH|GIL]; n=np.cumsum([0]+[len(O[i]['P']) for i in X]); P=np.concatenate([(O[i]['P']-c)*s+[0,KOT,0] for i in X]); N=np.concatenate([O[i]['N'] for i in X]); I=np.concatenate([O[i]['I']+n[q] for q,i in enumerate(X)]); M=np.concatenate([np.full(len(O[i]['I']),O[i]['mat']) for i in X]); Y=np.concatenate([np.full(len(O[i]['I']),i) for i in X]); sh=np.isin(M,list(OYNA))
if bos=='1': P.astype('<f4').tofile(out+'/x.P'); I[~sh].astype('<u4').tofile(out+'/x.I'); sys.exit()
k=np.full(len(I),9); k[~sh]=np.fromfile(out+'/x.k','<u4'); al=(k>5)|((M==13)&(k>0))
_,jv=np.unique(P.round(3),axis=0,return_inverse=True); jv=jv.ravel(); yaqin=np.zeros(jv.max()+1,bool); yaqin[jv[I[al&(M==13)]]]=1; al|=(M==13)&(yaqin[jv[I]].sum(1)>1) # ko'rinadigan bo'yoq yonidagisi ham qoladi: aks holda choklarda teshik ochiladi
T_=P[I]; old_=(T_[...,2].max(1)<-2)&(T_[...,1].min(1)>.5)&(T_[...,1].max(1)<.74)&(np.abs(T_[...,0]).max(1)<.45); pan=old_&(k>5)&np.isin(Y,(10,11)); PP=P[np.unique(I[pan])]; print('panjara',len(PP),PP.min(0).round(3),PP.max(0).round(3)); al&=~(np.isin(Y,(10,11,16))&old_); I,M,Y,sh=I[al],M[al],Y[al],sh[al]
A=Atlas({'xrom':((192,195,198),1,.18,.85),'qora':((20,21,23),1,.3,0),'plastik':((34,35,37),0,.7,0),'rez':((26,26,27),0,.86,0),'disk':((176,179,183),1,.28,.55),'tosh':((16,17,18),0,.9,0),'salon':((52,52,55),0,.85,0),'orind':((92,90,88),0,.92,0),'nur':((170,178,184),1,.1,.5),'sariq':((214,112,24),1,.22,0),'qizil':((150,14,18),1,.18,0),'kozgu':((120,130,136),1,.05,.9)},('01','G 777 EA')); u=A.UV
D=lambda w,h,rg:(lambda im:(im,ImageDraw.Draw(im)))(Image.new('RGB',(w,h),rg))
# fara: ichki uzoq chiroq, tashqi yaqin chiroq, chetda sariq burilish
im,d=D(1024,512,'#70777d')
for i in range(512): d.line([0,i,1024,i],fill=tuple(int(v*(.62+.5*(i/512))) for v in(128,136,143)))
d.polygon([(0,512),(0,400),(420,452),(1024,420),(1024,512)],fill='#3a3f44')
def doira(x,y,r,ich):
    for q in np.linspace(1.08,.0,60): v=.5+.5*np.cos((1.08-q)*2.9); d.ellipse([x-r*q,y-r*q,x+r*q,y+r*q],fill=tuple(int(a_+(b_-a_)*v) for a_,b_ in zip(ich,(150,160,168))))
    d.ellipse([x-r*1.08,y-r*1.08,x+r*1.08,y+r*1.08],outline='#3a4046',width=10); d.ellipse([x-r*.45,y-r*.6,x-r*.1,y-r*.35],fill='#d5dee4')
doira(330,300,120,(84,93,101)); doira(630,250,165,(58,66,74)); d.polygon([(850,90),(1000,120),(1010,330),(880,390),(835,240)],fill='#d8832c')
for i in range(6): d.line([860+i*24,110,872+i*24,370],fill='#f0a552',width=4)
FR=A.rasm(im,512,128,256,128,[255,24,110])
# panjara: qora to'r, xrom hoshiya va o'rtada ko'ndalang xrom
im,d=D(1024,256,'#0d0e10')
for i in range(-30,110): d.line([i*16,0,i*16+150,256],fill='#5a6066',width=4); d.line([i*16,256,i*16+150,0],fill='#5a6066',width=4)
d.rectangle([0,0,1024,30],fill='#d3d7da'); d.rectangle([0,226,1024,256],fill='#c3c8cc'); d.rectangle([0,0,20,256],fill='#cbd0d3'); d.rectangle([1004,0,1024,256],fill='#cbd0d3')
PJ=A.rasm(im,512,256,256,64,[255,60,90])
# orqa chiroq: qizil, o'rtasida oq orqaga yurish va sariq burilish
im,d=D(256,512,'#8f0d13')
for y in range(0,512,16): d.line([0,y,256,y],fill='#a8161b',width=3)
for y,rg,rg2 in((250,'#c9ced2','#eef2f4'),(318,'#d27a2a','#eba158')): d.rounded_rectangle([26,y,230,y+56],14,fill=rg); [d.line([x,y+4,x,y+52],fill=rg2,width=3) for x in range(40,226,16)]
d.ellipse([62,70,194,202],outline='#c93a3c',width=14); d.ellipse([96,104,160,168],fill='#c4282c')
OR=A.rasm(im,768,128,96,192,[255,30,0])
Q={'kuzov':[],'oyna':[],'raqam':[]}; nor=lambda v:(v-v.min())/np.ptp(v)
def silliq(t,b): # modelda har yuza alohida va yassi: nuqtalar ulanadi, bo'yoq tashqariga qaratiladi, 38 gradusdan o'tkir qirralar saqlanadi
    J=I[t].copy(); i,v=np.unique(J,return_inverse=True); _,a,w=np.unique(P[i].round(3),axis=0,return_index=True,return_inverse=True); p=P[i][a]; J=w.ravel()[v.ravel()].reshape(-1,3); tut=(J[:,0]!=J[:,1])&(J[:,1]!=J[:,2])&(J[:,0]!=J[:,2]); J=J[tut]; n0=np.cross(p[J[:,1]]-p[J[:,0]],p[J[:,2]]-p[J[:,0]]); tashq=0
    if b: # har asl qism o'z ichida bir xil yo'nalgan: ichkariga qaraganlari butunligicha ag'dariladi
        yy=Y[t][tut]; e=np.concatenate([J[:,:2],J[:,1:]]); ee=np.concatenate([yy,yy])[:,None]*len(p)+e; uu,ee=np.unique(ee,return_inverse=True); ee=ee.reshape(-1,2); _,K=connected_components(coo_matrix((np.ones(len(ee)),(ee[:,0],ee[:,1])),(len(uu),)*2),False); K=K[ee[:len(J),0]]; cc=p[J].mean(1); ov=(n0*np.stack([cc[:,0],cc[:,1]-.75,cc[:,2]-np.clip(cc[:,2],-1.1,1.2)],-1)).sum(1); g_=np.bincount(K,ov)<0; fl=g_[K]; J[fl]=J[fl][:,::-1]; tashq=fl.mean()
    n0=np.cross(p[J[:,1]]-p[J[:,0]],p[J[:,2]]-p[J[:,0]]); ar=np.linalg.norm(n0,axis=1,keepdims=True)+1e-12; n1=n0/ar; bur=J.ravel(); yz=np.repeat(np.arange(len(J)),3); o=np.argsort(bur,kind='stable'); bosh=np.searchsorted(bur[o],np.arange(len(p)+1)); NN=np.zeros((len(bur),3))
    for h in range(len(p)):
        c_=o[bosh[h]:bosh[h+1]]; f_=yz[c_]
        if len(f_): g_=n1[f_]@n1[f_].T; NN[c_]=(g_>.79)@n0[f_]
    NN/=np.linalg.norm(NN,axis=1,keepdims=True)+1e-12; kk=np.concatenate([bur[:,None],NN.round(2)],1); _,a,w=np.unique(kk,axis=0,return_index=True,return_inverse=True); print('silliq',len(J),'nuqta',len(a),'ag\'darildi %.2f'%tashq); return p[bur[a]],NN[a],w.ravel().reshape(-1,3)
def qosh(jo,t,uv,b,qul=0):
    if jo=='kuzov' and t.any(): p_,n_,J=silliq(t,b); Q[jo].append((p_,n_,uv(p_),J,np.full(len(p_),b),qul)); return
    if t.any(): i,v=np.unique(I[t],return_inverse=True); Q[jo].append((P[i],N[i],uv(i),v.reshape(-1,3),np.full(len(i),b),qul)); print(jo,int(t.sum()),end=' ')
y=P[I][...,1].mean(1); z=P[I][...,2].mean(1); x=np.abs(P[I][...,0]).mean(1); tek=lambda nm:lambda i:np.tile(u[nm],(len(i),1)); m=lambda *a:np.isin(M,a); ob=lambda *a:np.isin(Y,a)
fa=ob(52)&(y>.5); oq=ob(49); ol=fa|oq|sh
qosh('raqam',fa,lambda i:FR(np.stack([.002+.996*nor(np.abs(P[i,0])*.72+P[i,2]*.69),.998-.996*nor(P[i,1])],-1)),0)
qosh('raqam',oq,lambda i:OR(np.stack([.002+.996*nor(np.abs(P[i,0])-P[i,2]*.6),.998-.996*nor(P[i,1])],-1)),0)
qosh('raqam',ob(52)&~fa,tek('nur'),0); ol|=ob(52)
lab=m(13)&(x>.5)&(np.minimum.reduce([np.hypot(y-GR-.01,z-g[2]) for g in GC])<GR*1.12)&(np.abs(N[I].mean(1)[:,0])<.5) # g'ildirak o'yig'ining ichki labi
qosh('kuzov',m(13)&~lab&~ol,lambda p:A.boyoq(p,L,1.45),1,1); ol|=m(13); qosh('kuzov',lab,tek('tosh'),0)
RG={6:'tosh',7:'tosh',33:'nur',9:'xrom',10:'qora',11:'orind',12:'salon',14:'qora',15:'tosh',16:'tosh',17:'plastik',18:'plastik',19:'salon',20:'salon',21:'salon',22:'salon',25:'sariq',26:'sariq',27:'qizil',34:'plastik',36:'kozgu',37:'qora',8:'salon'}
for v in np.unique(M[~ol]): qosh('raqam' if v in(25,26,27,36) else 'kuzov',~ol&(M==v)&(Y!=22),tek(RG[int(v)]),0)
qosh('raqam',Y==22,tek('xrom'),0); qosh('oyna',sh,lambda i:np.zeros((len(i),2)),0)
# panjara yuzasi: to'rning chetlari bo'ylab silliq to'rtburchaklar
bx=np.linspace(-1,1,25)*(np.abs(PP[:,0]).max()-.012); V=[];T=[]; ch=[(w,PP[np.abs(np.abs(PP[:,0])-w)<.03][:,1]) for w in np.linspace(.0,.36,13)]; ost,ust=[np.polyfit([w for w,_ in ch],[g(e) for _,e in ch],4) for g in(np.min,np.max)]; kf=np.linalg.lstsq(np.stack([np.ones(len(PP)),PP[:,0]**2,PP[:,1],PP[:,0]**4],-1),PP[:,2],rcond=None)[0]
for q,w in enumerate(bx):
    lo,hi=np.polyval(ost,abs(w))+.008,np.polyval(ust,abs(w))-.012
    for r in range(4): h=lo+(hi-lo)*r/3; V.append([w,h,kf@[1,w*w,h,w**4]-.004,q/24,1-r/3])
V=np.array(V); T=[t for q in range(24) for r in range(3) for g in [q*4+r] for t in((g,g+1,g+4),(g+1,g+5,g+4))]; T=np.array(T); nn=np.cross(V[T[0,1],:3]-V[T[0,0],:3],V[T[0,2],:3]-V[T[0,0],:3]); T=T if nn[2]<0 else T[:,::-1]; Q['raqam'].append((V[:,:3],np.tile([0,.1,-.99],(len(V),1)),PJ(V[:,3:]*.996+.002),T,np.zeros(len(V))))
H=np.concatenate([P[np.unique(I[~sh])]]+[np.einsum('k,nkd->nd',np.array(e),P[I[m(13)]]) for e in((.34,.33,.33),(.5,.5,0),(0,.5,.5),(.5,0,.5),(.7,.15,.15),(.15,.7,.15),(.15,.15,.7))]); Q['raqam']+=raqamlar(H,u,.43,.69)
# zavod diski: besh juft kegay
def quyma(n,kam):
    SH,_k=gildirak(GR,yr,u['rez'],u['disk'],u['disk'],u['tosh'],DK=[[yr*.8,.665],[yr*.9,.655],[yr*.9,.625],[yr*.55,.6],[-yr*.3,.59],[-yr*.3,.0]]); g=_k if kam else SH; g=[g[0],g[1]]; w=g[1]; r=np.hypot(w[0][:,1],w[0][:,2])/GR; w[2][(r<.61)|(w[0][:,0]<0)]=u['tosh']
    for i in range(5):
        for e in(-1,1):
            t=(i/5)*2*np.pi; a0,a1=t+e*.13,t+e*.235; p=[]
            for rr,an,h,xx in((.12,a0,.05,.80),(.38,(a0+a1)/2,.036,.78),(.64,a1,.036,.9)):
                ca,sa=np.cos(an),np.sin(an); c0=np.array([0,ca*rr*GR,sa*rr*GR]); tt=np.array([0,-sa,ca])*h*GR
                p+=[c0-tt*1.25+[yr*(xx-.5),0,0],c0-tt+[yr*xx,0,0],c0+tt+[yr*xx,0,0],c0+tt*1.25+[yr*(xx-.5),0,0]]
            p=np.array(p); V=[];T=[];NN=[]
            for s0 in(0,4):
                for q in range(3):
                    v=p[[s0+q,s0+q+1,s0+q+5,s0+q+4]]; nr=np.cross(v[1]-v[0],v[2]-v[0]); nr/=np.linalg.norm(nr); k0=len(V); mar=np.array([0,np.cos(t),np.sin(t)]); tash=np.array([1.,0,0]) if q==1 else v.mean(0)-p[s0:s0+8].mean(0); fl=nr@tash<0; V+=list(v); NN+=[-nr if fl else nr]*4; T+=[[k0,k0+2,k0+1],[k0,k0+3,k0+2]] if fl else [[k0,k0+1,k0+2],[k0,k0+2,k0+3]]
            g.append((np.array(V),np.array(NN),np.tile(u['disk'],(len(V),1)),np.array(T),np.zeros(len(V))))
    g+=[a for a in gildirak(GR,yr,u['rez'],u['disk'],u['disk'],u['tosh'])[int(kam)][2:3]]; h=g[-1]; h[0][:,0]+=0; h[0][:,1:]*=.95; return g
Q['gild'],Q['kamgild']=quyma(32,0),quyma(16,1); print(); A.yoz(out); yoz(out,Q,GC,GR)
