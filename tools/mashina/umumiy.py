# Modellarni o'yinga tayyorlashning umumiy qismi: ranglar atlasi, davlat raqami, toza g'ildirak, faylga yozish
import json
import numpy as np
from PIL import Image,ImageDraw,ImageFont
from scipy import ndimage as nd
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
class Atlas: # 1024x512: chapda bo'yoq (uzunlik x balandlik, pasti sal changli), o'ngda ranglar 64x64, pastda raqam
    def __init__(s,SW,raqam):
        s.AT=np.full((512,1024,3),30.); s.ORM=np.zeros((512,1024,3))+[0,200,0]; r=np.random.default_rng(3)
        q=sum(nd.gaussian_filter(r.normal(0,1,(512,512)),(k*.6,k),mode='wrap')*k for k in(3,9,30)); q=q/np.abs(q).max(); v=np.linspace(1,0,512)[:,None]; c=np.clip((.33-v)/.3,0,1)**1.5*(.75+.5*q)
        s.AT[:,:512]=238*(1-c[...,None]*np.array([.22,.275,.36])); s.ORM[:,:512]=np.stack([255*(1-.6*np.clip(c,0,1)),76+90*np.clip(c,0,1),c*0],-1); s.UV={}
        for i,(m,(rg,k,g,t)) in enumerate(SW.items()): x,y=512+i%8*64,i//8*64; s.AT[y:y+64,x:x+64]=rg; s.ORM[y:y+64,x:x+64]=[k*255,g*255,t*255]; s.UV[m]=((x+32)/1024,(y+32)/512)
        im=Image.new('RGB',(512,124),'#1d2023'); d=ImageDraw.Draw(im); d.rounded_rectangle([7,7,504,116],8,fill='#dadad5'); F=ImageFont.truetype('/usr/share/fonts/truetype/crosextra/Carlito-Bold.ttf',92); d.text((60,63),raqam[0],font=F,fill='#15181a',anchor='mm'); d.line([112,8,112,116],fill='#15181a',width=4); d.text((284,63),raqam[1],font=F.font_variant(size=84),fill='#15181a',anchor='mm')
        for i,cc in enumerate(['#2a8fd0','#fff','#2f9a4c']): d.rectangle([466,38+i*12,494,49+i*12],fill=cc)
        s.AT[388:512,512:]=np.asarray(im); s.ORM[388:512,512:]=[0,110,0]
    def rasm(s,im,x,y,w,h,orm): # tayyor rasmni atlasga qo'yish; uv -> atlas uv
        s.AT[y:y+h,x:x+w]=np.asarray(im.convert('RGB').resize((w,h),Image.LANCZOS)); s.ORM[y:y+h,x:x+w]=orm; return lambda u:np.stack([(x+1+(u[:,0]%1)*(w-2))/1024,(y+1+(u[:,1]%1)*(h-2))/512],-1)
    def boyoq(s,P,L,H): return np.stack([np.clip((P[:,2]/L+.5)*.49+.005,.004,.494),np.clip(1-P[:,1]/H,.01,.99)],-1)
    def yoz(s,out):
        for n,a,w,k in(('rang',s.AT,(1024,512),86),('rang-t',s.AT,(1024,512),80),('orm',s.ORM,(512,256),86)): Image.fromarray(np.clip(a,0,255).astype(np.uint8)).resize(w,Image.LANCZOS).save(f'{out}/{n}.webp',quality=k,method=6)
def tashqari(P,N,I,y=.95,z0=-1.1,z1=1.3): # ko'zguda nusxalangan yarmida normal ichkariga qarasa soya adashadi: bo'lak-bo'lak (ko'pchilik ovozi bilan) tashqariga
    e=np.concatenate([I[:,[0,1]],I[:,[1,2]]]); n,K=connected_components(coo_matrix((np.ones(len(e)),(e[:,0],e[:,1])),(len(P),)*2),False)
    v=(N*np.stack([P[:,0],P[:,1]-y,P[:,2]-np.clip(P[:,2],z0,z1)],-1)).sum(1); a=np.zeros(len(P)); ar=np.linalg.norm(np.cross(P[I[:,1]]-P[I[:,0]],P[I[:,2]]-P[I[:,0]]),axis=1); np.add.at(a,I.ravel(),np.repeat(ar,3)); d=(np.bincount(K,v*a,n)<0)[K]; N[d]*=-1; yuz=d[I[:,0]]; I[yuz]=I[yuz][:,::-1]; return yuz.mean()
def quti(c,o,uv,n=3.2,k=12,egil=0): # burchaklari yumaloq quti (superellipsoid): o'rindiq va panel uchun. egil - orqaga og'ish
    a=np.linspace(-np.pi/2,np.pi/2,k//2+1); b=np.linspace(-np.pi,np.pi,k+1); f=lambda v:np.sign(v)*np.abs(v)**(2/n); P=np.array([[f(np.cos(i))*f(np.cos(j)),f(np.sin(i)),f(np.cos(i))*f(np.sin(j))] for i in a for j in b]); N=np.sign(P)*np.abs(P)**(n-1); N=N/np.array(o); N/=np.linalg.norm(N,axis=1,keepdims=True)+1e-9; P=P*np.array(o)/2
    e=np.array([[1,0,0],[0,np.cos(egil),-np.sin(egil)],[0,np.sin(egil),np.cos(egil)]]); I=[]; m=k+1
    for i in range(k//2):
        for j in range(k): q=i*m+j; I+=[[q,q+m,q+1],[q+1,q+m,q+m+1]]
    return P@e.T+np.array(c),N@e.T,np.tile(uv,(len(P),1)),np.array(I),np.zeros(len(P)),0
def raqamlar(A,UV,ol,orqa): # A: kuzov nuqtalari
    r=[]
    for sg,y in((-1,ol),(1,orqa)):
        m=(np.abs(A[:,0])<.26)&(np.abs(A[:,1]-y)<.07); z=(A[m,2].min() if sg<0 else A[m,2].max())+sg*.01; print('raqam',sg,round(float(z),3)); x=[-.26*sg,.26*sg]
        r.append((np.array([[x[0],y-.063,z],[x[1],y-.063,z],[x[1],y+.063,z],[x[0],y+.063,z]]),np.tile([0.,0,sg],(4,1)),np.array([[513,511],[1023,511],[1023,389],[513,389]])/[1024,512],np.array([[0,1,2],[0,2,3]]),np.zeros(4)))
    return r
def gildirak(R,w,shina,temir,qalpoq,qora,son=8,rt=.49,DK=None,en=.052): # po'lat disk, 8 teshik; (to'liq, telefon)
    def ay(K,n,uv,tur):
        K=np.array(K,float); K[:,1]*=R; a=np.linspace(0,2*np.pi,n+1); d=np.gradient(K,axis=0); nn=np.stack([-d[:,1],d[:,0]],-1); nn/=np.linalg.norm(nn,axis=1,keepdims=True)+1e-9; nn*=-1 if nn[:,1 if tur else 0].sum()<0 else 1
        P=np.array([[x,np.cos(t)*r,np.sin(t)*r] for t in a for x,r in K]); N=np.array([[u,np.cos(t)*v,np.sin(t)*v] for t in a for u,v in nn]); k=len(K); I=[]
        for i in range(n):
            for h in range(k-1): c=i*k+h; I+=[[c,c+1,c+k],[c+1,c+k+1,c+k]]
        return P,N,np.tile(uv,(len(P),1)),np.array(I),np.zeros(len(P))
    def teshik(n):
        P=[];I=[]
        for i in range(son):
            t=(i+.5)/son*2*np.pi; c=np.array([w*(.43 if son==8 else .84),np.cos(t)*rt*R,np.sin(t)*rt*R]); u=np.array([0,-np.sin(t),np.cos(t)]); v=np.array([-.35,np.cos(t),np.sin(t)]); k=len(P); P+=[c+(u*np.cos(x)*en+v*np.sin(x)*.036)*R for x in np.linspace(0,2*np.pi,n,endpoint=False)]; I+=[[k,k+h,k+h+1] for h in range(1,n-1)]
        return np.array(P),np.tile([1.,0,0],(len(P),1)),np.tile(qora,(len(P),1)),np.array(I),np.zeros(len(P))
    SH=[[-w,.68],[-w*1.02,.84],[-w*.86,.96],[-w*.6,1],[w*.6,1],[w*.86,.96],[w*1.02,.84],[w,.68],[w*.8,.655]]; DK=DK or [[w*.8,.665],[w*.86,.645],[w*.72,.62],[w*.3,.585],[w*.28,.52],[w*.5,.44],[w*.52,.36],[w*.4,.27],[w*.42,.2]]; QP=[[w*.42,.2],[w*.78,.185],[w*.86,.13],[w*.88,.001]]
    return [ay(SH,32,shina,1),ay(DK,32,temir,0),ay(QP,16,qalpoq,0),teshik(10)],[ay(SH[::2],16,shina,1),ay(DK[::2],16,temir,0),ay(QP[::3],8,qalpoq,0),teshik(5)]
def yoz(out,Q,GC,GR): # har bo'lakda 6-qiymat bo'lsa: 1 - tashqi yuza, soddalashtirganda qulflanadi
    J={}; qul=lambda a:a[5] if len(a)>5 else 0
    for t,L_ in Q.items():
        n=0; I_=[]
        for a in L_: I_.append(a[3]+n); n+=len(a[0])
        P,N,U,b=[np.concatenate([a[i] for a in L_]) for i in(0,1,2,4)]; I=np.concatenate(I_); J[t]=len(I); q=np.concatenate([np.full(len(a[0]),qul(a)) for a in L_])
        k=np.concatenate([np.round(P,4),np.round(N,1),np.round(U,3),b[:,None],q[:,None]],1); _,i0,inv=np.unique(k,axis=0,return_index=True,return_inverse=True); I=inv.ravel()[I]; I=I[(I[:,0]!=I[:,1])&(I[:,1]!=I[:,2])&(I[:,0]!=I[:,2])]; P,N,U,b,q=P[i0],N[i0],U[i0],b[i0],q[i0]
        for x,a in dict(P=P.astype('<f4'),N=N.astype('<f4'),U=U.astype('<f4'),I=I.astype('<u4'),b=b.astype('u1'),q=q.astype('u1')).items(): a.tofile(f'{out}/{t}.{x}')
    json.dump(dict(gild=GC,R=GR),open(f'{out}/m.json','w')); print(J)
