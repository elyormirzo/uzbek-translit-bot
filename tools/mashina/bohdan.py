# Sariq avtobus: "Bohdan bus", Vishchun, CC BY 4.0. Zavod yozuvi va belgisi, xorijiy yo'nalish taxtasi va raqamlari olib tashlandi; yaltiroqlik xaritasi suratidan yasaldi
# ishlatish: python bohdan.py bohdan_bus.glb ../../game/bohdan.js   (g'ildiraklari kuzov bilan bitta bo'lak: faqat ko'cha oqimi uchun)
import sys,os,io,struct,json,base64
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from PIL import Image,ImageDraw,ImageFont,ImageFilter,ImageOps
from oqi import glb
f,out=sys.argv[1:3]; j,O=glb(f); o=O[0]; P,N,U,I=o['P'],o['N'],o['U'],o['I']; L=7.2; s=L/np.ptp(P[:,2]); cz=(P[:,2].min()+P[:,2].max())/2; P=(P-[0,P[:,1].min(),cz])*[-s,s,-s]; N=N*[-1,1,-1]; print('uv',U.min(0),U.max(0),'quti',P.min(0).round(2),P.max(0).round(2))
raw=open(f,'rb').read(); n0=struct.unpack('<I',raw[12:16])[0]; BB=raw[28+n0:]; v=j['bufferViews'][j['images'][0]['bufferView']]; k=v.get('byteOffset',0); im=Image.open(io.BytesIO(BB[k:k+v['byteLength']])).convert('RGB'); q=1024/900
F=lambda n,b=1:ImageFont.truetype('/usr/share/fonts/truetype/crosextra/Carlito-%s.ttf'%('Bold' if b else 'Regular'),n)
def yamoq(x0,y0,x1,y1): # chetidagi ranglar orasini silliq to'ldirish
    x0,y0,x1,y1=[round(t*q) for t in(x0,y0,x1,y1)]; a=np.asarray(im).astype(float); t=np.linspace(0,1,y1-y0)[:,None,None]; r=a[y0-2:y0,x0:x1].mean(0)[None]*(1-t)+a[y1:y1+2,x0:x1].mean(0)[None]*t; im.paste(Image.fromarray(np.clip(r,0,255).astype(np.uint8)),(x0,y0))
yamoq(122,139,166,155); yamoq(131,167,152,187)
def yorliq(x0,y0,x1,y1,yoz,fon,c,kozgu=0,n=80): # yozuvli taxtacha
    w,h=round((x1-x0)*q),round((y1-y0)*q); K=8; t=Image.new('RGB',(w*K,h*K),fon); d=ImageDraw.Draw(t); f_=F(n)
    while d.textlength(yoz,font=f_)>w*K*.9: n-=2; f_=F(n)
    d.text((w*K/2,h*K/2),yoz,font=f_,fill=c,anchor='mm'); t=t.resize((w,h),Image.LANCZOS); im.paste(ImageOps.mirror(t) if kozgu else t,(round(x0*q),round(y0*q)))
yorliq(117,231,165,243,'01 285 KBA','#e6e6e1','#14171a',0,96); yorliq(115,507,161,520,'01 285 KBA','#e6e6e1','#14171a',0,96); yorliq(562,402,649,434,'VOKZAL','#f2efe4','#a3151a',1,200); yorliq(108,24,176,40,'VOKZAL','#f2efe4','#a3151a',0,110)
a=np.asarray(im).astype(float); sariq=(a[...,0]>120)&(a[...,2]<a[...,0]*.55); R=np.where(sariq,96,34).astype(np.uint8); d=ImageDraw.Draw(R:=Image.fromarray(R))
for b in((380,196,470,285),(470,312,716,344),(20,690,300,815),(380,196,470,322)): d.rectangle(b,fill=225)
R=R.filter(ImageFilter.GaussianBlur(1.2)); orm=Image.merge('RGB',(Image.new('L',R.size,255),R,Image.new('L',R.size,0)))
def webp(i,k,w=1024): b=io.BytesIO(); i.resize((w,w),Image.LANCZOS).save(b,'webp',quality=k,method=6); return 'data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode()
Z=lambda a,t:base64.b64encode(a.astype(t).tobytes()).decode()
im.save(os.environ.get('SURAT') or os.devnull,'png') if os.environ.get('SURAT') else None
M=dict(q=4,p=Z(np.round(P/4*32767),'<i2'),n=Z(np.round(N*127),'i1'),u=Z(np.round(np.clip(U,0,1)*65535),'<u2'),i=Z(I,'<u2'),rang=webp(im,88),orm=webp(orm,70,512)); assert len(P)<65536
open(out,'w').write('// Sariq avtobus: "Bohdan bus", Vishchun (sketchfab.com/vishchun), CC BY 4.0, o\'zgartirilgan. Manba: README\nexport const M = '+json.dumps(M)+'\n'); print(len(I),'uchburchak',os.path.getsize(out)//1024,'KB')
