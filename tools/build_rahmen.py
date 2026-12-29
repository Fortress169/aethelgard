#!/usr/bin/env python3
"""Malt aus assets/ui/card_epic.webp die Kartenrahmen für das Fenster „Wähle ein Fundstück“: assets/ui/fund_<Art>.webp,
357×795 Bildpunkte = 119×265 im Spiel (dreifache Größe, davon 3 oben für den Edelstein). Eine Karte aus zwei Familien
legt das Spiel aus zwei Rahmen zusammen (css/wahl.css). Danach tools/build_sw.py laufen lassen."""
import colorsys, os
from PIL import Image
import numpy as np
A=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','assets','ui','')
a=np.asarray(Image.open(A+'card_epic.webp').convert('RGBA')).astype(float)/255
H0,W0=a.shape[:2];half=W0//2;a=a.copy();a[:,:half]=a[:,::-1][:,:half]
r,g,b=a[...,0],a[...,1],a[...,2];mx=a[...,:3].max(-1);mn=a[...,:3].min(-1);d=mx-mn;h=np.zeros_like(mx);m=d>1e-6
i=(mx==r)&m;h[i]=((g-b)[i]/d[i])%6
i=(mx==g)&m;h[i]=(b-r)[i]/d[i]+2
i=(mx==b)&m;h[i]=(r-g)[i]/d[i]+4
h*=60;s=np.where(mx>0,d/np.maximum(mx,1e-6),0)
w=np.clip(np.clip(1-np.abs(h-288)/48,0,1)*3,0,1)*np.clip((s-.18)/.2,0,1)
def rgb(H,S,V):
    H=(H%360)/60;c=V*S;x=c*(1-np.abs(H%2-1));z=np.zeros_like(c);k=H.astype(int)%6
    return np.stack([np.choose(k,[c,x,z,z,x,c]),np.choose(k,[x,c,c,x,z,z]),np.choose(k,[z,z,x,c,c,x])],-1)+(V-c)[...,None]
FA={'jagd':(8,1.12,.72),'dorn':(98,.95,.95),'bluete':(40,1.15,.62),'mond':(214,1.05,.85),'pilz':(284,1,.95),'silber':(222,.24,.42),'kristall':(184,1,.8),'erz':(24,1.05,.72)}
WARM=('bluete','erz')   # diese Farben sind selbst goldbraun
RR={}
for n,(t,sk,ex) in FA.items():
    c=rgb(t+(h-288)*.2,np.clip(s*sk,0,1),np.clip(mx**ex,0,1));o=a.copy();o[...,:3]=a[...,:3]*(1-w[...,None])+c*w[...,None];RR[n]=o
W,H,Z=357,786,9   # 119x262 bei dreifacher Größe, Z = Platz für den Edelstein oben
s=.77
def heller(im,n):
    a=np.asarray(im).astype(float)/255;mx=a[...,:3].max(-1);mn=a[...,:3].min(-1);d=mx-mn+1e-6;s0=d/np.maximum(mx,1e-6)
    r,g,b=a[...,0],a[...,1],a[...,2];h=np.where(mx==r,((g-b)/d)%6,np.where(mx==g,(b-r)/d+2,(r-g)/d+4))*60
    gold=(h>18)&(h<62) if n not in WARM else np.zeros_like(h,bool)
    w=np.where(gold,0,np.clip((s0-.25)/.2,0,1));yy=np.arange(a.shape[0])[:,None];xx=np.arange(a.shape[1])[None]
    if n in WARM: w=np.where((np.minimum(xx,a.shape[1]-1-xx)>24)&(np.minimum(xx,a.shape[1]-1-xx)<45)|(yy>a.shape[0]-48)&(yy<a.shape[0]-22),.8,0)*(s0>.3)
    f=1+w*(.38 if n not in WARM else .22)
    a[...,:3]=np.clip(a[...,:3]*f[...,None],0,1);return Image.fromarray((a*255).round().astype('uint8'))
def bau(n):
    im=heller(Image.fromarray((RR[n]*255).round().astype('uint8')),n)
    al=np.asarray(im)[...,3]>128
    ys=np.where(al[:,im.width//4])[0];xs=np.where(al[im.height//2])[0]
    x0,x1,y1=xs[0]-4,xs[-1]+5,ys[-1]+5
    u=im.crop((x0,im.height//2,x1,y1));w,h=u.size
    k=lambda i,a,b:i.resize((max(1,a),max(1,b)),Image.LANCZOS)
    B,T=152,150              # Ecke samt Schnörkel, der Rest ist glatt
    b,t=round(B*s),round(T*s);hh=H//2
    o=Image.new('RGBA',(W,hh))
    for li in (0,1):
        q=u if li==0 else u.transpose(Image.FLIP_LEFT_RIGHT)
        teil=Image.new('RGBA',(W//2+1,hh))
        teil.paste(k(q.crop((0,h-T,B,h)),b,t),(0,hh-t))
        teil.paste(k(q.crop((B-6,h-T,B,h)),W//2+1-b,t),(b,hh-t))
        teil.paste(k(q.crop((0,h-T-60,B,h-T)),b,hh-t),(0,0))
        if li: teil=teil.transpose(Image.FLIP_LEFT_RIGHT);o.paste(teil,(W-W//2-1,0))
        else: o.paste(teil,(0,0))
    f=Image.new('RGBA',(W,H+Z));f.paste(o,(0,H-hh+Z));f.paste(o.transpose(Image.FLIP_TOP_BOTTOM),(0,Z))
    c=im.width//2;g=im.crop((c-27,12,c+27,80));a=np.asarray(g).copy()
    yy,xx=np.mgrid[0:68,0:54];a[...,3]=np.where(np.abs(xx-26.5)/27+np.maximum(0,np.abs(yy-33)-16)/28<=1.0,a[...,3],0)
    g=k(Image.fromarray(a),46,58);f.alpha_composite(g,(W//2-23,0))
    f.save(f'{A}fund_{n}.webp',quality=88,method=6);return f
for n in FA: bau(n)
