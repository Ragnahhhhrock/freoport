#!/usr/bin/env python3
"""Sculpts the figures of the out-of-copyright monuments and writes 3d/data/statues.bin, which 3d/statues.js draws.
     python3 tools/statues/sculpt.py [--view]      needs numpy, scikit-image, fast-simplification, trimesh (--view also Pillow; saves /tmp/statues.png)
   Each figure is a solid made of rounded limbs, cloth and features melted together, shaped by eye from the photographs listed in tools/refs/SOURCES.md,
   then turned into a mesh. Units are metres on a 1.8 m person; statues.js scales each to its published height. x is the figure's left, y up, z the way it faces.
   Only monuments whose sculptors died long ago are done this way (Pietro Porcelli, 1872-1943, and an unnamed Italian carver, 1923). Do not add recent sculptures: they are still their artists' work.
   File: uint32 header length, JSON header, then for each mesh int16 x,y,z (1/8000 m), int8 normal x,y,z and shade (127 is fully open to the sky; padded to 4 bytes) and uint16 triangles."""
import json,os,struct,sys
import numpy as np
from skimage.measure import marching_cubes
import fast_simplification as fs
F=np.float32
V=lambda *a:np.array(a,F)
def smin(a,b,k):
    h=np.clip(.5+.5*(b-a)/k,0,1);return b+(a-b)*h-k*h*(1-h)
def smax(a,b,k):return -smin(-a,-b,k)
def un(k,*d):
    r=d[0]
    for q in d[1:]:r=smin(r,q,k)
    return r
def rot(ax=0,ay=0,az=0):
    ax,ay,az=np.radians([ax,ay,az]);c,s=np.cos,np.sin
    X=np.array([[1,0,0],[0,c(ax),-s(ax)],[0,s(ax),c(ax)]]);Y=np.array([[c(ay),0,s(ay)],[0,1,0],[-s(ay),0,c(ay)]]);Z=np.array([[c(az),-s(az),0],[s(az),c(az),0],[0,0,1]])
    return (Y@X@Z).astype(F)
def cone(p,a,b,ra,rb):
    a,b=V(*a),V(*b);d=b-a;t=np.clip(((p-a)@d)/(d@d),0,1);return np.linalg.norm(p-a-t[...,None]*d,axis=-1)-(ra+(rb-ra)*t)
def tube(p,pts,r):
    n=len(pts);r=r if isinstance(r,(list,tuple)) else [r]*n;d=None
    for i in range(n-1):
        q=cone(p,pts[i],pts[i+1],r[i],r[i+1]);d=q if d is None else np.minimum(d,q)
    return d
def ell(p,c,r,R=None):
    q=p-V(*c)
    if R is not None:q=q@R
    r=V(*r);k0=np.linalg.norm(q/r,axis=-1);k1=np.linalg.norm(q/(r*r),axis=-1)+1e-9;return k0*(k0-1)/k1
def box(p,c,h,r=.004,R=None):
    q=p-V(*c)
    if R is not None:q=q@R
    q=np.abs(q)-(V(*h)-r);return np.linalg.norm(np.maximum(q,0),axis=-1)+np.minimum(q.max(-1),0)-r
def loft(p,S,e=2.4):
    """a solid through level sections (y, x, z, half width, half depth)"""
    S=np.array(S,F);y=p[...,1];f=lambda k:np.interp(y,S[:,0],S[:,k]).astype(F);rx,rz=f(3),f(4)
    q=(np.abs((p[...,0]-f(1))/rx)**e+np.abs((p[...,2]-f(2))/rz)**e)**(1/e);d=(q-1)*np.minimum(rx,rz)*.92
    return np.maximum(d,np.maximum(S[0,0]-y,y-S[-1,0]))
def folds(p,a,b,amp,n,tw=1.3,seed=0):
    """creases running round a sleeve or trouser leg between a and b, deepest near the joint"""
    a,b=V(*a),V(*b);d=b-a;L=np.linalg.norm(d);q=(p-a)@d/L;w=np.cross(d/L,V(.31,.2,.93));w/=np.linalg.norm(w);u=np.cross(d/L,w);A=np.arctan2((p-a)@w,(p-a)@u)
    return amp*np.sin(q/L*n*6.28+tw*np.sin(A+seed)+seed)*np.sin(np.clip(q/L,0,1)*3.14)**.5*(.6+.4*np.sin(A*2+seed*3))
def drape(p,n,amp,cx=0,cz=0,seed=0):
    A=np.arctan2(p[...,0]-cx,p[...,2]-cz);return amp*(np.sin(A*n+seed)+.5*np.sin(A*n*1.9+seed*2.1))

# ---------- parts ----------
def head(p,c,R,o):
    """a man's head. c is the middle of the skull, R turns it. o: hair, beard, tache, hat"""
    q=(p-V(*c))@R;P=lambda *a:a
    d=ell(q,(0,.028,-.012),(.075,.087,.096));d=un(.03,d,ell(q,(0,-.045,.02),(.058,.075,.068)));d=un(.022,d,ell(q,(0,-.098,.052),(.03,.022,.026)))
    for s in(-1,1):
        d=un(.02,d,ell(q,(s*.044,-.028,.052),(.022,.018,.022)));d=smin(d,cone(q,(s*.012,.022,.083),(s*.044,.02,.07),.0085,.007),.012)   # cheekbone, brow
        d=smax(d,-ell(q,(s*.031,.003,.0975),(.0175,.0098,.0145)),.01);d=un(.002,d,ell(q,(s*.031,.001,.0772),(.0122,.0098,.0098)));d=smax(d,-ell(q,(s*.0305,.0015,.0885),(.0036,.0036,.0035)),.0015)
        d=np.minimum(d,cone(q,(s*.02,.0095,.0845),(s*.043,.0088,.077),.0027,.0022));d=np.minimum(d,cone(q,(s*.021,-.0078,.0825),(s*.041,-.007,.0765),.002,.0016))  # lids
        ear=smax(ell(q,(s*.079,-.002,-.008),(.0085,.032,.019),rot(12,s*14,0)),-ell(q,(s*.087,.0,-.002),(.006,.02,.0095)),.005);d=un(.006,d,ear)
    d=un(.008,d,cone(q,(0,.02,.086),(0,-.022,.108),.0075,.0105));
    for s in(-1,1):d=un(.006,d,ell(q,(s*.0115,-.026,.097),(.0085,.0075,.0095)))
    d=np.minimum(d,smin(ell(q,(0,-.053,.0815),(.024,.0052,.0085)),ell(q,(0,-.0625,.079),(.021,.006,.0085)),.003));d=smax(d,-ell(q,(0,-.0575,.092),(.02,.0014,.012)),.003)
    n=lambda f,g,h:np.sin(q[...,0]*f+2*np.sin(q[...,1]*g))*np.sin(q[...,1]*h+q[...,2]*f*.6)
    if 'beard' in o:
        L=o['beard'];b=un(.02,ell(q,(0,-.083,.045),(.056,.036+L*.4,.05)),ell(q,(0,-.10-L*.4,.052),(.043,.03+L*.5,.038)))
        for s in(-1,1):b=un(.014,b,cone(q,(s*.068,-.012,.012),(s*.054,-.075,.04),.011,.02))
        b=smax(b,-ell(q,(0,-.0585,.095),(.021,.0055,.022)),.006);d=un(.006,d,b+n(150,60,95)*.0026)
    if 'tache' in o:
        for s in(-1,1):d=un(.004,d,tube(q,[(s*.003,-.0425,.0985),(s*.02,-.0465,.0935),(s*.038,-.0585,.0775),(s*.046,-.072,.064)][:4 if o['tache']>1 else 3],[.0085,.0092,.0072,.004][:4 if o['tache']>1 else 3])+np.sin(q[...,0]*420)*.0011)
    if o.get('hair')=='sides':
        h=smax(ell(q,(0,.018,-.022),(.0865,.09,.1)),q[...,1]-.045,.012);h=smax(h,(q[...,2]-.018)+.35*q[...,1],.01);h=smax(h,-.045-q[...,1],.02);d=un(.006,d,h+n(190,50,70)*.0022)
    if o.get('hair')=='full':
        h=ell(q,(.004,.031,-.022),(.0845,.0915,.099));h=smax(h,q[...,2]*1.0-q[...,1]-.026+.16*np.abs(q[...,0]-.02),.008);h=smax(h,-.05-q[...,1],.02);w=np.sin((q[...,0]-.02)*70+np.sign(q[...,0]-.02)*q[...,2]*95+q[...,1]*40);d=un(.005,d,h+w*.0026+n(210,60,80)*.0012)
    if o.get('hair')=='short':
        h=smax(ell(q,(0,.03,-.02),(.083,.092,.099)),-.055-q[...,1],.02);h=smax(h,q[...,2]*.8-q[...,1]-.0,.01);d=un(.005,d,h+n(200,60,80)*.0016)
    if o.get('hat')=='slouch':
        y=q[...,1]-(.052+.10*q[...,2]*.2);r=np.sqrt((q[...,0]*1.03)**2+(q[...,2]+.008)**2);br=np.abs(y+.03*np.cos(np.arctan2(q[...,0],q[...,2])*2)*(r/.17)**2)-.0045;br=smax(br,r-.172,.006)
        cr=smax(ell(q,(0,.082,-.012),(.092,.093,.108)),.05-q[...,1],.004);cr=smax(cr,-ell(q,(0,.182,.0),(.02,.03,.085)),.02)
        for s in(-1,1):cr=smax(cr,-ell(q,(s*.074,.158,.06),(.026,.03,.04)),.015)
        bd=smax(ell(q,(0,.082,-.012),(.0965,.097,.112)),np.abs(q[...,1]-.075)-.014,.002);d=np.minimum(d,un(.008,br,cr));d=np.minimum(d,bd)
    return d
def boot(p,ank,toe,h=.0,w=.047):
    a,t=V(*ank),V(*toe);d=t-a;d[1]=0;d/=np.linalg.norm(d);s=np.array([d[2],0,-d[0]],F);g=ank[1]-.085
    at=lambda f,y,x=0:tuple(a+d*f+s*x+V(0,y-ank[1],0));L=np.linalg.norm((t-a)[[0,2]])
    b=un(.03,cone(p,at(-.035,g+.05),at(L*.55,g+.055),w*.86,w*.9),cone(p,at(L*.5,g+.047),at(L-.045,g+.038),w*.98,w*.82),cone(p,at(-.01,g+.06),at(0,g+.13+h),w*.92,w*.98))
    b=smax(b,g+.004-p[...,1],.004);sole=smax(un(.02,cone(p,at(-.035,g+.01),at(L*.5,g+.01),w*.98,w*.96),cone(p,at(L*.5,g+.01),at(L-.045,g+.01),w*1.08,w*.94)),np.abs(p[...,1]-g-.012)-.013,.004)
    return un(.004,b,sole)
def hand(p,w,k,n,curl=.6,r=.0,fist=False,spread=1,thumb=1):
    """wrist w, knuckles k, n points out of the back of the hand. Fingers curl towards the palm"""
    w,k,n=V(*w),V(*k),V(*n);d=k-w;L=np.linalg.norm(d);d/=L;n=n-(n@d)*d;n/=np.linalg.norm(n);s=np.cross(d,n)*thumb
    D=box(p,tuple((w+k)/2+d*.004),(.037,.0135,L/2),.013,np.stack([s,n,d],1).astype(F));D=un(.012,D,ell(p,tuple(w),(.027,.027,.027)))
    for i,(o,l) in enumerate([(.03,.9),(.0105,1),(-.0095,.95),(-.028,.75)]):
        q=k+s*o*spread;a=0;pts=[tuple(q)]
        for j,m in enumerate([.04,.026,.02]):
            a+=curl*(1.25 if j else .8)*(1.0+.06*i);v=d*np.cos(a)-n*np.sin(a);q=q+v*m*l;pts.append(tuple(q))
        D=smin(D,tube(p,pts,[.0105,.0098,.009,.0078]),.005)
    q=w+d*.02+s*.03;t1=q+(d*.6+s*.55-n*.35)*.04;t2=t1+(d*.8-n*.45+s*(-.25 if fist else .1))*.034
    return smin(D,tube(p,[tuple(q),tuple(t1),tuple(t2)],[.015,.0118,.0092]),.007)
def sleeve(p,s,e,w,r=(.07,.058,.046),amp=.006,seed=0):
    d=un(.022,cone(p,s,e,r[0],r[1])+folds(p,s,e,amp*.9,2.6,1.5,seed),cone(p,e,w,r[1],r[2])+folds(p,e,w,amp,2.2,1.6,seed+1.7));return un(.03,d,ell(p,e,(r[1]*1.02,)*3))
def lapels(p,front,y0,y1,sp=.085,w=.05,th=.010):
    """two folded lapels lying on the chest. front(y) is the chest surface"""
    d=None;y=p[...,1];f=np.interp(y,*front).astype(F)-(np.abs(p[...,0])**2)*1.7
    t=np.clip((y-y0)/(y1-y0),0,1)
    for s in(-1,1):
        x=s*p[...,0];mid=.006+sp*.62*t;hw=w*(.22+.9*t)*np.where(t>.8,1-(t-.8)*1.4,1);q=smax(np.abs(x-mid-hw*.45)-hw*.5,np.abs(p[...,2]-f)-th,.006);q=smax(q,np.maximum(y0-y,y-y1),.006);d=q if d is None else np.minimum(d,q)
    return d
def buttons(p,L,r=.0105):
    d=None
    for c in L:
        q=ell(p,c,(r,r,r*.55));d=q if d is None else np.minimum(d,q)
    return d

# ---------- the figures ----------
def oconnor(p):
    """C.Y. O'Connor by Pietro Porcelli, 1911: right hand to his chin, the elbow resting on the left forearm, a roll of plans in the left hand, long coat open below the waist"""
    hipL,hipR=(.09,.93,-.01),(-.09,.93,.0);knL,knR=(.105,.51,.02),(-.135,.51,.075);anL,anR=(.105,.10,-.03),(-.165,.10,.06)
    legs=un(.02,cone(p,hipL,knL,.098,.072)+folds(p,hipL,knL,.004,2,1.4,1),cone(p,knL,anL,.071,.062)+folds(p,knL,anL,.007,2.6,1.9,2));legs=np.minimum(legs,un(.02,cone(p,hipR,knR,.098,.074)+folds(p,hipR,knR,.004,2,1.2,3),cone(p,knR,anR,.073,.063)+folds(p,knR,anR,.007,2.6,1.9,4.4)))
    legs=smax(legs,.055-p[...,1],.006);d=np.minimum(legs,np.minimum(boot(p,(.105,.085,-.03),(.145,0,.17)),boot(p,(-.168,.085,.06),(-.27,0,.235))))
    body=loft(p,[(.40,.005,.01,.232,.178),(.55,.004,.01,.222,.168),(.78,0,.005,.198,.15),(.98,0,0,.172,.132),(1.09,0,.0,.166,.13),(1.24,0,.0,.179,.142),(1.36,0,-.004,.176,.133),(1.44,0,-.01,.148,.104),(1.50,0,-.014,.092,.078),(1.535,0,-.014,.066,.062)],2.2)
    lo=np.clip((1.0-p[...,1])/.55,0,1);body=body+drape(p,7,.011,0,0,.6)*lo
    gap=np.where(p[...,1]<1.02,.006+.105*np.clip((1.02-p[...,1])/.6,0,1)**1.15,-.02).astype(F);x=p[...,0]+.012
    cut=np.maximum(np.maximum(np.abs(x)-gap,.02-p[...,2]),p[...,1]-1.03)     # the coat falls open in front
    ins=loft(p,[(.38,.005,.01,.214,.160),(.55,.004,.01,.205,.150),(.78,0,.005,.182,.133),(.93,0,0,.156,.117)],2.3)+drape(p,7,.011,0,0,.6)*lo;ins=np.maximum(ins,p[...,1]-.9)
    coat=smax(smax(body,-ins,.006),-cut,.012);coat=un(.004,coat,smax(np.abs(np.abs(x)-gap-.006)-.007,np.abs(body)-.006,.004)+np.maximum(0,p[...,1]-1.0)*4+np.maximum(0,-p[...,2])*4)
    coat=smax(coat,-(smax(np.abs(p[...,0])-.0035,np.maximum(p[...,1]-.95,p[...,2]+.02),.002)),.006)                # vent behind
    coat=smax(coat,.40-p[...,1]+.012*np.sin(np.arctan2(p[...,0],p[...,2])*3),.006);d=np.minimum(d,coat)
    d=np.minimum(d,smax(ell(p,(0,.94,.02),(.15,.12,.11)),p[...,1]-1.05,.01))
    front=([.98,1.09,1.24,1.36,1.46],[.132,.132,.146,.139,.108]);d=un(.004,d,lapels(p,front,1.1,1.485,.1,.062,.0085))
    shR,shL=(-.176,1.405,-.012),(.178,1.405,-.012);elR,elL=(-.25,1.165,.115),(.255,1.165,.08);wrR,wrL=(-.108,1.455,.178),(-.085,1.158,.232)
    d=un(.03,d,ell(p,(-.158,1.412,-.014),(.072,.062,.07),rot(0,0,18)),ell(p,(.158,1.412,-.014),(.072,.062,.07),rot(0,0,-18)))
    d=un(.014,d,sleeve(p,shL,elL,wrL,(.066,.057,.05),.0055,.4));d=np.minimum(d,smax(cone(p,(-.052,1.158,.23),wrL,.0525,.0535),-.075-p[...,0]+0,.004)*1.0+0)
    d=un(.006,d,sleeve(p,shR,elR,wrR,(.066,.056,.046),.0055,2.1));u=V(*wrR)-V(*elR);u/=np.linalg.norm(u);c=V(*wrR)-u*.03;d=np.minimum(d,cone(p,tuple(c-u*.022),tuple(c),.0495,.0495));d=np.minimum(d,cone(p,tuple(V(*wrR)-u*.02),tuple(V(*wrR)+u*.02),.034,.032))
    d=np.minimum(d,hand(p,(-.10,1.468,.182),(-.058,1.528,.2),(-.75,.1,.62),.85,thumb=-1))
    d=np.minimum(d,hand(p,(-.095,1.155,.24),(-.17,1.14,.262),(-.1,.45,.9),.75,thumb=1))
    d=np.minimum(d,tube(p,[(-.315,1.118,.262),(-.07,1.146,.222)],.030));d=smax(d,np.maximum(-.31-p[...,0],-9),.003);d=smax(d,-cone(p,(-.34,1.115,.265),(-.26,1.124,.253),.0215,.0215),.003)   # the roll of plans, open at its end
    fl=np.abs((p[...,2]-.246)+.15*(p[...,0]+.2)+.010*np.sin(p[...,0]*45))-.0075;d=np.minimum(d,smax(fl,np.maximum(np.abs(p[...,0]+.235+.35*(p[...,1]-1.06))-.05,np.abs(p[...,1]-1.065)-.052),.004))
    d=np.minimum(d,cone(p,(0,1.47,-.005),(-.002,1.575,.008),.06,.056));col=smax(np.abs(np.sqrt(p[...,0]**2+(p[...,2]+.002)**2)-.066)-.006,np.abs(p[...,1]-1.523-.25*(-p[...,2]))-.02,.004);d=np.minimum(d,smax(col,p[...,2]-.055+0,.004));d=un(.006,d,ell(p,(-.012,1.497,.098),(.024,.017,.014)),cone(p,(-.005,1.485,.11),(0,1.40,.135),.014,.02))
    d=np.minimum(d,buttons(p,[(.075,1.10,.135),(.085,1.03,.132)]))
    return d
OC=((-.012,1.668,.012),rot(9,-14,3),dict(hair='sides',beard=.018,tache=2))
def soldier(p):
    """North Fremantle, 1923: a First World War infantryman resting on arms reversed, head bowed, both hands on the butt"""
    hL,hR=(.082,.92,0),(-.082,.92,0);kL,kR=(.088,.50,.035),(-.088,.50,.02);aL,aR=(.088,.10,-.02),(-.088,.10,-.03)
    d=None
    for h,k,a,s in((hL,kL,aL,1),(hR,kR,aR,2.2)):
        l=un(.02,cone(p,h,k,.108,.07)+folds(p,h,k,.005,2.2,1.3,s),cone(p,k,a,.066,.05));wr=(V(*k)*.86+V(*a)*.14)
        pt=cone(p,(a[0],.44,k[2]*.8),(a[0],.12,a[2]),.066,.052);pt=un(.02,pt,ell(p,(a[0],.36,-.025),(.056,.1,.05)))+.0028*np.sin((p[...,1]+.35*(p[...,0]-a[0])*s)*150);l=np.minimum(l,smax(pt,p[...,1]-.455,.006));d=l if d is None else np.minimum(d,l)
    d=np.minimum(d,np.minimum(boot(p,(.088,.085,-.02),(.15,0,.165)),boot(p,(-.088,.085,-.03),(-.16,0,.15))))
    b=loft(p,[(.76,0,.004,.184,.138),(.90,0,0,.176,.134),(1.05,0,0,.158,.122),(1.10,0,0,.156,.121),(1.24,0,0,.176,.138),(1.36,0,-.004,.174,.131),(1.44,0,-.01,.146,.102),(1.50,0,-.012,.09,.076),(1.535,0,-.012,.066,.062)],2.2);b=b+drape(p,8,.008,0,0,1)*np.clip((1.04-p[...,1])/.25,0,1)+.004*np.sin(p[...,1]*85+3*np.sin(p[...,0]*14))*np.exp(-((p[...,1]-1.13)/.06)**2)
    b=smax(b,-(np.maximum(np.maximum(np.abs(p[...,0]-.02)-.004-.05*np.clip(.98-p[...,1],0,1),p[...,1]-1.04),.03-p[...,2])),.005);d=np.minimum(d,b)
    belt=smax(loft(p,[(1.0,0,0,.172,.133),(1.14,0,0,.168,.131)],2.3),np.abs(p[...,1]-1.075)-.025,.003);d=np.minimum(d,belt);d=np.minimum(d,box(p,(0,1.075,.131),(.03,.028,.008),.004))
    f=([.9,1.05,1.1,1.24,1.36,1.46],[.134,.123,.123,.14,.134,.1])
    for s in(-1,1):
        zz=np.interp(p[...,1],*f).astype(F)-(p[...,0]**2)*1.9;d=un(.004,d,smax(np.maximum(np.abs(p[...,0]-s*.088)-.047,np.abs(p[...,1]-1.285)-.05),np.abs(p[...,2]-zz)-.011,.007));d=np.minimum(d,smax(np.maximum(np.abs(p[...,0]-s*.088)-.05,np.abs(p[...,1]-1.325+.25*(.05-np.abs(p[...,0]-s*.088)))-.012),np.abs(p[...,2]-zz)-.0155,.004))
        d=un(.004,d,smax(np.maximum(np.abs(p[...,0]-s*.105)-.056,np.abs(p[...,1]-.93)-.058),np.abs(p[...,2]-(.137-(p[...,0]**2)*1.8))-.016,.008));d=np.minimum(d,cone(p,(s*.075,1.498,-.012),(s*.165,1.445,-.012),.018,.022))
    d=un(.028,d,ell(p,(-.156,1.412,-.012),(.072,.062,.07),rot(0,0,18)),ell(p,(.156,1.412,-.012),(.072,.062,.07),rot(0,0,-18)))
    d=un(.014,d,sleeve(p,(.176,1.405,-.01),(.25,1.17,.085),(.075,1.175,.232),(.064,.054,.043),.005,.7),sleeve(p,(-.176,1.405,-.01),(-.25,1.175,.085),(-.07,1.195,.236),(.064,.054,.043),.005,2.6))
    # rifle: butt under the hands, muzzle on the left toe
    Z=lambda y:.262-(1.17-y)*.09;d=np.minimum(d,box(p,(0,1.075,Z(1.075)),(.0225,.10,.062),.012,rot(-5,0,0)));d=np.minimum(d,un(.02,cone(p,(0,.98,Z(.98)),(0,.86,Z(.86)-.01),.026,.021),cone(p,(0,.86,Z(.86)-.01),(0,.30,Z(.3)),.022,.0165)));d=np.minimum(d,cone(p,(0,.30,Z(.3)),(.02,.055,Z(.05)),.0115,.0105));d=np.minimum(d,box(p,(0,.80,Z(.8)+.035),(.012,.045,.018),.004));d=np.minimum(d,cone(p,(.012,.87,Z(.87)),(.055,.855,Z(.85)),.007,.009))
    for y in(.62,.36):d=np.minimum(d,cone(p,(0,y-.007,Z(y)),(0,y+.007,Z(y)),.0245,.0245))
    d=np.minimum(d,hand(p,(.066,1.178,.24),(.0,1.195,.268),(-.05,.95,.3),.75,thumb=1));d=np.minimum(d,hand(p,(-.066,1.20,.243),(.0,1.222,.272),(.05,.95,.3),.75,thumb=-1))
    d=np.minimum(d,cone(p,(0,1.46,-.008),(0,1.58,.012),.062,.056));col=smax(np.abs(np.sqrt(p[...,0]**2+(p[...,2]-.0)**2)-.068)-.008,np.abs(p[...,1]-1.525)-.024,.005);d=np.minimum(d,col)
    d=np.minimum(d,buttons(p,[(.0,y,z) for y,z in((1.40,.125),(1.32,.14),(1.23,.143),(1.15,.131),(1.0,.133))],.009));return d
SO=((0,1.662,.03),rot(17,0,0),dict(hair='short',hat='slouch'))
def brown(p):
    """Maitland Brown, the bust on the Explorers' Monument (Porcelli, 1913): bearded, wavy hair, open coat over a waistcoat"""
    b=loft(p,[(1.215,0,-.0,.115,.085),(1.25,0,-.0,.15,.105),(1.31,0,-.004,.19,.128),(1.39,0,-.006,.182,.125),(1.45,0,-.01,.148,.1),(1.50,0,-.012,.092,.076),(1.535,0,-.012,.068,.064)],2.2);b=un(.03,b,ell(p,(.182,1.385,-.015),(.09,.07,.076),rot(0,0,-16)),ell(p,(-.182,1.385,-.015),(.09,.07,.076),rot(0,0,16)))
    b=smax(b,np.abs(p[...,0])-.262+.25*np.abs(p[...,1]-1.40),.012);b=smax(b,-(p[...,1]-1.225-(p[...,0]**2)*1.75),.012)+.004*np.sin(p[...,0]*40+p[...,1]*25)*np.clip(np.abs(p[...,0])*8-1,0,1)
    f=([1.2,1.25,1.31,1.39,1.46],[.09,.108,.13,.128,.1]);b=un(.004,b,lapels(p,f,1.235,1.51,.17,.07,.009));b=np.minimum(b,buttons(p,[(0,y,z) for y,z in((1.27,.115),(1.315,.131),(1.36,.131),(1.405,.123))],.0085))
    b=np.minimum(b,cone(p,(0,1.46,-.006),(0,1.58,.01),.064,.058));b=un(.005,b,ell(p,(0,1.487,.088),(.034,.017,.018)),smax(np.abs(np.sqrt(p[...,0]**2+p[...,2]**2)-.069)-.007,np.abs(p[...,1]-1.52)-.022,.004))
    return np.minimum(b,un(.004,loft(p,[(1.06,0,0,.115,.1),(1.085,0,0,.115,.1),(1.0851,0,0,.1,.085),(1.1,0,0,.085,.07),(1.2,0,0,.08,.066),(1.225,0,0,.1,.08)],4)))
BR=((0,1.662,.012),rot(-1,0,0),dict(hair='full',beard=.03,tache=2))
def dolphin(p):
    """one of the four bronze dolphins at the corners of O'Connor's pedestal: head down on the step, tail curled over into a scroll"""
    P=[(0,.93,.10),(0,.86,.115),(0,.72,.10),(0,.55,.095),(0,.38,.125),(0,.23,.20),(0,.13,.32),(0,.095,.43)];R=[.045,.052,.063,.082,.102,.112,.10,.07]
    P=np.array(P);t=np.linspace(0,len(P)-1,25);P2=np.stack([np.interp(t,range(len(P)),P[:,i]) for i in range(3)],1);
    for _ in range(3):P2[1:-1]=(P2[:-2]+2*P2[1:-1]+P2[2:])/4
    r=np.interp(t,range(len(P)),R);d=tube(p,[tuple(q) for q in P2],list(map(float,r)));al=p[...,1]*1.0-p[...,2]*.4;A=np.arctan2(p[...,0],p[...,2]-np.interp(p[...,1],P2[::-1,1],P2[::-1,2]))
    d=d+.0035*np.sin(al*150)*np.sin(A*9)*np.clip((p[...,1]-.2)*8,0,1)
    d=un(.02,d,ell(p,(0,.125,.40),(.075,.06,.10)),cone(p,(0,.075,.44),(0,.055,.535),.045,.026));d=smax(d,-box(p,(0,.058,.53),(.07,.006,.075),.003,rot(6,0,0)),.006)
    for s in(-1,1):
        d=un(.006,d,ell(p,(s*.062,.16,.415),(.016,.02,.022)));d=smax(d,-ell(p,(s*.076,.16,.42),(.007,.009,.009)),.004);d=un(.008,d,cone(p,(s*.03,.20,.42),(s*.06,.192,.36),.014,.012))
        for i in range(4):d=un(.02,d,cone(p,(s*.075,.2-i*.012,.26-i*.01),(s*(.165-.008*i),.05+.026*i,.20-.045*i),.024,.015))           # fan of fins
    for i in range(6):q=.30+i*.095;z=np.interp(q,P2[::-1,1],P2[::-1,2]);d=un(.01,d,cone(p,(0,q,z+.07),(0,q+.03,z+.125-.004*i),.018,.007))
    sc=None
    for s in(-1,1):                                                                                                                            # the scroll across the top
        for k in range(16):
            a,b=k*.42,(k+1)*.42;q=lambda a:(0,.955+(.075-.0088*a)*np.sin(a),.115+(.075-.0088*a)*np.cos(a));u,v=q(a),q(b);c=box(p,tuple((np.array(u)+np.array(v))/2),(.092,.011,.021),.008,rot(np.degrees(-np.arctan2(v[1]-u[1],v[2]-u[2])),0,0));sc=c if sc is None else np.minimum(sc,c)
        break
    return smax(un(.012,d,sc),.004-p[...,1],.004)

# ---------- solid to mesh ----------
def normals(f,v,e=.0035):
    N=np.stack([f(v+V(*a)*e)-f(v-V(*a)*e) for a in((1,0,0),(0,1,0),(0,0,1))],1);return N/(np.linalg.norm(N,axis=1,keepdims=True)+1e-9)
def mesh(f,lo,hi,h,n,shade=1):
    ax=[np.arange(a,b+h,h,dtype=F) for a,b in zip(lo,hi)];D=np.empty([len(a) for a in ax],F);Y,Z=np.meshgrid(ax[1],ax[2],indexing='ij')
    for i in range(0,len(ax[0]),24):
        x=ax[0][i:i+24];p=np.stack(np.broadcast_arrays(x[:,None,None],Y[None],Z[None]),-1).astype(F);D[i:i+24]=f(p)
    v,t,_,_=marching_cubes(D,0,spacing=(h,)*3);v=(v+V(*lo)).astype(F);t=t[:,::-1].astype(np.int32)
    import trimesh;m=trimesh.Trimesh(v,t,process=False);c=m.split(only_watertight=False);keep=[q for q in c if len(q.faces)>60];m=trimesh.util.concatenate(keep);v,t=np.asarray(m.vertices,F),np.asarray(m.faces,np.int32)
    if (m.volume)<0:t=t[:,::-1]
    v,t=fs.simplify(v,t.astype(np.int64),target_count=n);v=v.astype(F);t=t.astype(np.int64)
    N=normals(f,v);o=np.zeros(len(v),F)     # how much each point is tucked into a fold: darker in the bronze
    for k,s in((.012,.45),(.03,.33),(.07,.22)):o+=s*np.clip(1-f(v+N*k)/k,0,1)
    return v,t,np.concatenate([N,np.clip(1-o*shade,0,1)[:,None]],1)
def join(*M):
    v,t,s,n=[],[],[],0
    for a in M:v.append(a[0]);t.append(a[1]+n);s.append(a[2]);n+=len(a[0])
    return np.concatenate(v),np.concatenate(t),np.concatenate(s)
def person(f,H,lo,hi,nb,nh,hb=.008,hh=.0042):
    c,R,o=H;return join(mesh(f,lo,hi,hb,nb),mesh(lambda p:head(p,c,R,o),(c[0]-.2,c[1]-.19,c[2]-.2),(c[0]+.2,c[1]+.23,c[2]+.2),hh,nh))
def build(q):
    s=lambda n:int(n*q)
    return{'oconnor':person(oconnor,OC,(-.42,-.02,-.3),(.42,1.62,.36),s(15000),s(9000)),
     'soldier':person(soldier,SO,(-.4,-.02,-.28),(.4,1.62,.4),s(14000),s(8000)),
     'brown':person(brown,BR,(-.32,1.04,-.2),(.32,1.62,.22),s(7000),s(9000),.006),
     'dolphin':mesh(dolphin,(-.22,-.01,-.03),(.22,1.09,.62),.0075,s(5000))}
if __name__=='__main__':
    H,B=[],b''
    for lvl,q in((0,1),(1,.22)):
        for k,(v,t,s) in build(q).items():
            assert len(v)<65536;a=np.round(v*8000);assert np.abs(a).max()<32767
            H.append({'k':k,'l':lvl,'v':len(v),'t':len(t),'o':len(B)});b=a.astype('<i2').tobytes()+np.round(s*127).astype('i1').tobytes();b+=b'\0'*(-len(b)%4);b+=t.astype('<u2').tobytes();b+=b'\0'*(-len(b)%4);B+=b;print(k,lvl,len(v),len(t))
    h=json.dumps(H,separators=(',',':')).encode();h+=b' '*(-len(h)%4);out=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../3d/data/statues.bin');open(out,'wb').write(struct.pack('<I',len(h))+h+B);print(os.path.getsize(out)//1024,'KB')
