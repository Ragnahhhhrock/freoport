#!/usr/bin/env python3
"""Builds /markings.js: the painted lines on car parks, hardstand, wharves and narrow service lanes. Wider roads have theirs from roadmarks.js. Never edit that file by hand.
   node tools/fences/occupancy.js work/occ.json && node tools/trees/ground.js work/ground.json && node tools/markings/junctions.js work/junctions.json && python3 tools/markings/build-markings.py work/      needs numpy, scipy, shapely, Pillow
   Bays are fitted by rule to the outline of each car park and yard; they are not traced from aerial photographs. A bay is painted only where every part of it is clear of buildings, stacks, masts, trees, fences, roads, rail and the paths of moving machines, and where a vehicle can get to its open end.
   --map saves a picture of the result as work/markings.png."""
import json,math,os,sys,re
import numpy as np
from PIL import Image,ImageDraw
from scipy import ndimage as nd
from shapely.geometry import Polygon,LineString,Point,box,MultiPoint
from shapely.ops import unary_union,linemerge
from shapely.prepared import prep
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../..');W=sys.argv[1]
occ=json.load(open(W+'/occ.json'));G=json.load(open(W+'/ground.json'));HB=json.load(open(R+'/3d/data/harbour.json'))
X0,Y0,X1,Y1,S=-1200,-1000,2300,1750,.5;NX,NY=int((X1-X0)/S),int((Y1-Y0)/S)
rings=lambda k:[[list(zip(h[::2],h[1::2])) for h in o['r'] if len(h)>5] for o in HB if o['k']==k]
one=lambda k:next(o['v'] for o in HB if o['k']==k)
def poly(k):return unary_union([Polygon(r[0],r[1:]).buffer(0) for r in rings(k)])
def ras(g):
    im=Image.new('1',(NX,NY));d=ImageDraw.Draw(im);px=lambda c:[((x-X0)/S-.5,(y-Y0)/S-.5) for x,y in c]
    for p in (g.geoms if hasattr(g,'geoms') else [g]):
        if p.is_empty or p.geom_type!='Polygon':continue
        if len(p.interiors):
            m=Image.new('1',(NX,NY));e=ImageDraw.Draw(m);e.polygon(px(p.exterior.coords),fill=1)
            for h in p.interiors:e.polygon(px(h.coords),fill=0)
            im.paste(1,mask=m)
        else:d.polygon(px(p.exterior.coords),fill=1)
    return np.array(im)
def dots(P,r):
    a=np.ones((NY,NX),bool)
    for q in P:
        i,j=int((q[0]-X0)/S),int((q[1]-Y0)/S)
        if 0<=i<NX and 0<=j<NY:a[j,i]=0
    return nd.distance_transform_edt(a)*S<=r
grow=lambda m,r:nd.distance_transform_edt(~m)*S<=r
data=lambda f,name:json.JSONDecoder().raw_decode(open(R+f).read().split(name+'=',1)[1])[0]
# ---- what is there ----
import base64
n=G['n'];H=np.zeros((G['ny']*n,G['nx']*n),np.uint8)
for j in range(G['ny']):
    for i in range(G['nx']):H[j*n:(j+1)*n,i*n:(i+1)*n]=np.frombuffer(base64.b64decode(G['h'][j*G['nx']+i]),np.uint8).reshape(n,n)
yy=((np.arange(NY)*S+Y0+S/2)-G['y0']).astype(int);xx=((np.arange(NX)*S+X0+S/2)-G['x0']).astype(int)
tall=(H>=28);near=np.zeros_like(tall)
for x,y in G['parked']:near[max(0,int(y+2-G['y0'])-4):int(y+2-G['y0'])+5,max(0,int(x+4-G['x0'])-4):int(x+4-G['x0'])+5]=1   # parked cars are placed by this script, so they do not count
for x,y in one('newcars'):near[int(y-G['y0'])-4:int(y-G['y0'])+5,int(x-G['x0'])-3:int(x-G['x0'])+4]=1
tall&=~(near&(H<46));lab,k=nd.label(tall,np.ones((3,3)));size=np.bincount(lab.ravel());tall&=size[lab]>3                    # single people, birds and vehicles caught in the picture; posts come from the lists below
tall=tall[np.ix_(yy,xx)];ground=((H>=21)&(H<=25))[np.ix_(yy,xx)]
RW=[0,5,7,11,15,18];roads=[(c,w,LineString(list(zip(f[::2],f[1::2])))) for c,w,f in G['road'] if len(f)>3]
Proad,Pkerb,Plot,Pind,Pbld,Pland=poly('road'),poly('kerb'),poly('lot'),poly('ind'),unary_union([poly('bld'),poly('spec')]),poly('land')
Prail=unary_union([poly(k) for k in('ballast','sleep','rails')]);soft=unary_union([poly('sand'),poly('park')])
Y=json.loads(re.search(r'GROUND=(\[.*?\]);\n',open(R+'/3d/yards-data.js').read()).group(1));ST=json.loads(re.search(r'STACKS=(\[.*?\]);\n',open(R+'/3d/yards-data.js').read()).group(1));SL=json.loads(re.search(r'SLOTS=(\[.*?\]);\n',open(R+'/3d/yards-data.js').read()).group(1));SH=json.loads(re.search(r'SHEDS=(\[.*?\]);',open(R+'/3d/yards-data.js').read()).group(1))
Pgr=unary_union([Polygon(list(zip(r[0][::2],r[0][1::2]))).buffer(0) for c,r in Y])
fence=data('/3d/fences-data.js','FENCES');gates=data('/3d/fences-data.js','GATES')
Pf=unary_union([LineString(list(zip(p[::2],p[1::2]))) for _,p in fence]+[LineString(list(zip(p[::2],p[1::2]))) for _,p in gates])
def rect(x,y,L,w,a):
    c,s=math.cos(a),math.sin(a);return Polygon([(x+u*c-v*s,y+u*s+v*c) for u,v in((-L/2,-w/2),(L/2,-w/2),(L/2,w/2),(-L/2,w/2))])
Pst=unary_union([rect(x,y,12.2 if l else 6.1,2.44,a) for x,y,a,l,_ in ST]+[rect(s[0],s[1],s[2],s[3],math.radians(s[4])) for s in SH])
T=data('/3d/trees-data.js','TREES={v')if False else json.loads(re.search(r'v:(\[.*?\])',open(R+'/3d/trees-data.js').read()).group(1));trunk=[(T[i]/10,T[i+1]/10) for i in range(0,len(T),5)]
wk=json.JSONDecoder().raw_decode(open(R+'/people-data.js').read().split('WALKS=',1)[1])[0]
walk=[(wk['s'][i]/10,wk['s'][i+1]/10) for i in range(0,len(wk['s']),3)]+[(w[i]/10,w[i+1]/10) for w in wk['w'] for i in range(0,len(w),2)]+[(wk['c'][i]/10,wk['c'][i+1]/10) for i in range(0,len(wk['c']),2)]+[(t[0],t[1]) for t in wk['t']]+[tuple(p[:2]) for p in G['stops'] if len(p)>1]
walk+=[tuple(map(int,q.split(','))) for q in json.load(open(W+'/junctions.json'))['feet']]
used=dots([tuple(map(int,s.split(','))) for s in occ['occ']],1.1)
big=unary_union([l.buffer(w/2+2.3) for c,w,l in roads if c>1]);small=unary_union([l.buffer(w/2+2.4) for c,w,l in roads if c==1])
QN,TL=-74,-332;B=occ['blocks']
# places with their own paint: the terminals' stacks, aisles, lane and wharf (3d/markings.js), the truck stop, Port Beach, North Mole, the Rottnest ferry landing, and the car compound on Victoria Quay
own=unary_union([box(x-.5,y-.5,x+w+8.3,y+h+.5) for x,y,w,h in B]+[box(16,TL-9,1345,TL+9),box(45,QN-52,1352,QN+3),box(10,TL-19,72,TL+19),box(480,-920,712,-676),box(1370,-1000,2480,-560),box(-1145,-735,-1025,-620),box(-155,330,-60,376)])
Rr=ras(Proad);Rk=ras(Pkerb);Rb=grow(ras(Pbld),.8)
block=Rb|grow(ras(Prail),1.6)|tall|~nd.binary_erosion(ras(Pland),iterations=5)|grow(ras(Pst),1)|dots(G['poles'],1.9)|dots(G['signs']+G['lights'],.7)|grow(ras(Pf.buffer(.6)),.6)|ras(own)|ras(soft)
tr=dots(trunk,.9);foot=dots(walk,1)
inlot=ras(Plot);pave=Pkerb.intersection(Plot.buffer(.4)).intersection(small).difference(big);Rpave=ras(pave)                     # kerbs inside a car park are paved over, so its bays open straight on to the aisles
hard=(ras(Pind)|ras(Pgr))&~inlot
rows=[];lines=[];arrows=[];taken=np.zeros((NY,NX),bool)
# ---- fitting rows of bays into a patch of clear ground ----
STY={ # pitch, depth, slant, rows in one module [offset, side the open end is on], module, clear space needed at the open end, and at the closed end
 'car':(2.5,5.2,0,[(0,-1),(5.25,1)],17.2,5.2,0),'par':(6.2,2.3,0,[(0,1)],7.5,3.2,0),
 'truck':(4.6,15.2,.5,[(0,0)],30.5,8,8),'truckL':(4.6,15.2,-.5,[(0,0)],30.5,8,8),'slot':(2.9,12.5,0,[(0,-1),(13.1,1)],39,9,0),'cargo':(10,8,0,[(0,-1),(8,1)],28,9,0)}
def samp(M,x,y):
    i=((x-X0)/S).astype(int);j=((y-Y0)/S).astype(int);ok=(i>=0)&(j>=0)&(i<NX)&(j<NY);return np.where(ok,M[np.clip(j,0,NY-1),np.clip(i,0,NX-1)],False)
def stamp(M,g):
    """adds polygon g to raster M, touching only the part it covers"""
    for p in (g.geoms if hasattr(g,'geoms') else [g]):
        if p.is_empty or p.geom_type!='Polygon':continue
        x0,y0,x1,y1=p.bounds;i0,j0=max(0,int((x0-X0)/S)-1),max(0,int((y0-Y0)/S)-1);i1,j1=min(NX,int((x1-X0)/S)+2),min(NY,int((y1-Y0)/S)+2)
        if i1<=i0 or j1<=j0:continue
        im=Image.new('1',(i1-i0,j1-j0));d=ImageDraw.Draw(im);d.polygon([((x-X0)/S-.5-i0,(y-Y0)/S-.5-j0) for x,y in p.exterior.coords],fill=1);M[j0:j1,i0:i1]|=np.array(im)
def fit(js,is_,lab,no,acc,style,angs,least):
    """js, is_: pixels of patch number no. Tries each direction and phase, keeps the one that holds the most bays."""
    p,D,k,mod,per,need,back=STY[style];px=np.stack([is_*S+X0,js*S+Y0],1);best=(0,)
    q=.25 if len(px)<30000 else .5
    for a in angs:
        c,s=math.cos(a),math.sin(a);v=-px[:,0]*s+px[:,1]*c;u=px[:,0]*c+px[:,1]*s-k*v;m=max(need,back)+1
        u0,u1,v0,v1=u.min()-1,u.max()+1,v.min()-m,v.max()+m;U,V=np.meshgrid(np.arange(u0,u1,q),np.arange(v0,v1,q));uu=U+k*V;x=uu*c-V*s;y=uu*s+V*c
        F=samp(lab,x,y)==no;A=samp(acc,x,y)&~samp(taken,x,y)|samp(Rr,x,y);cF=np.vstack([np.zeros((1,F.shape[1]),int),np.cumsum(F,0)]);cA=np.vstack([np.zeros((1,F.shape[1]),int),np.cumsum(A,0)]);d=int(round(D/q));nd_=int(need/q);nb=int(back/q);nv=F.shape[0]
        for ph in np.arange(0,per,.5):
            tot=0;hug=0;L=[]
            off=ph-per
            while off<v1-v0:
                for o,side in mod:
                    r=int(round((off+o)/q))
                    if r-nd_<0 or r+d+nd_>nv:continue
                    full=cF[r+d]-cF[r]>=d
                    if not full.any():continue
                    lo=cA[r]-cA[r-nd_]>=nd_-1;hi=cA[r+d+nd_]-cA[r+d]>=nd_-1
                    if back:e=full&lo&hi
                    else:e=full&(lo if side<0 else hi)
                    z=np.flatnonzero(np.diff(np.concatenate([[0],e.astype(int),[0]])))
                    for a0,a1 in zip(z[::2],z[1::2]):
                        N=int((a1-a0)*q/p+1e-6)
                        if N>=least:
                            tot+=N;g=((a1-a0)*q-N*p)/2;L.append((u0+a0*q+g,v0+r*q,N,side))
                off+=per
            if tot>best[0]:best=(tot,a,L)
    return best
def fill(M,acc,style,least,area,angsof,rounds=2,cap=None):
    got=0
    for rd in range(rounds):
        fr=M&~(taken|Rr);lab,k=nd.label(fr);sl=nd.find_objects(lab);sz=np.bincount(lab.ravel());add=0
        for i in range(1,k+1):
            if sz[i]*S*S<area:continue
            js,is_=np.nonzero(lab[sl[i-1]]==i);js=js+sl[i-1][0].start;is_=is_+sl[i-1][1].start
            b=fit(js,is_,lab,i,acc,style,angsof((js,is_),sl[i-1]),least)
            if not b[0]:continue
            p,D,sk,mod,per,need,back=STY[style];_,a,L=b;c,s=math.cos(a),math.sin(a)
            for u,v,N,side in L:
                uu=u+sk*v;x=uu*c-v*s;y=uu*s+v*c;rows.append([style,round(x,2),round(y,2),round(a,4),N,side]);add+=N
                P=lambda e,f:((uu+e+sk*f)*c-(v+f)*s,(uu+e+sk*f)*s+(v+f)*c)
                m=need if style!='car' else 5.2
                stamp(taken,Polygon([P(-.2,-(m if side<=0 or back else 0)),P(N*p+.2,-(m if side<=0 or back else 0)),P(N*p+.2,D+(m if side>=0 or back else 0)),P(-.2,D+(m if side>=0 or back else 0))]))
                if style in('truck','truckL','cargo','slot') and N>=5:                               # which way to drive past them
                    for e in np.arange(9,N*p-6,26):
                        for f,way in((-(m*.55),0),(D+m*.55,math.pi)):
                            if side and (f<0)!=(side<0):continue
                            g=P(e,f);arrows.append([round(g[0],1),round(g[1],1),round(a+way,3)])
        got+=add
        if not add:break
    print(style,got);return got
def edges_of(geoms):
    E=[]
    for g in geoms:
        for r in [g.exterior,*g.interiors]:
            c=list(r.coords)
            for p,q in zip(c,c[1:]):
                L=math.dist(p,q)
                if L>5:E.append((L,(p[0]+q[0])/2,(p[1]+q[1])/2,math.atan2(q[1]-p[1],q[0]-p[0])%math.pi))
    return np.array(E)
Elot=edges_of(Plot.geoms)
Erd=np.array([(math.dist(p,q),(p[0]+q[0])/2,(p[1]+q[1])/2,math.atan2(q[1]-p[1],q[0]-p[0])%math.pi) for c,w,l in roads for p,q in zip(l.coords,list(l.coords)[1:]) if math.dist(p,q)>5])
Eb=edges_of([g for g in Pbld.geoms if g.area>150])
def angs(comp,sl,sources=(Elot,Erd),most=3):
    y0,y1,x0,x1=sl[0].start*S+Y0,sl[0].stop*S+Y0,sl[1].start*S+X0,sl[1].stop*S+X0;h={}
    js,is_=comp;hull=MultiPoint(np.stack([is_[::7]*S+X0,js[::7]*S+Y0],1)).minimum_rotated_rectangle
    if hull.geom_type=='Polygon':
        c=list(hull.exterior.coords);a=max(((math.dist(p,q),math.atan2(q[1]-p[1],q[0]-p[0])%math.pi) for p,q in zip(c,c[1:4])))[1];h[round(a/.03)]=[1e6,a]
    for E in sources:
        e=E[(E[:,1]>x0-9)&(E[:,1]<x1+9)&(E[:,2]>y0-9)&(E[:,2]<y1+9)]
        for L,_,_,a in e:
            t=h.setdefault(round(a/.03),[0,a]);t[0]+=L
            if L>t[0]-L:t[1]=a if t[0]<1e6 else t[1]
    best=[v[1] for v in sorted(h.values(),key=lambda v:-v[0])[:most]];return best+[(a+math.pi/2)%math.pi for a in best[:2]]
# ---- the car compound beside Berth E: bays where cars are driven to and stored ----
def fixed(style,x,y,a,N,side=0):rows.append([style,round(x,2),round(y,2),round(a,4),N,side])
nc={}
for x,y in one('newcars'):nc.setdefault(y,[]).append(x)
for y,L in nc.items():
    L.sort();a=b=L[0]
    for x in L[1:]+[1e9]:
        if x-b>14:                                                                                    # a gap too wide to be empty bays
            fixed('store',a-1.35,y-2.6,0,round((b-a)/2.7)+1);stamp(taken,box(a-2,y-4,b+2,y+4));a=x
        b=x
stamp(taken,box(836,372,1024,446))
for c in range(8):
    x=854+c*20;Z=[y for y in np.arange(376.5,444,3) if not (block[int((y-Y0)/S):int((y+3-Y0)/S),int((x-2.7-X0)/S):int((x+2.7-X0)/S)]|Rr[int((y-Y0)/S):int((y+3-Y0)/S),int((x-2.7-X0)/S):int((x+2.7-X0)/S)]).any()]
    run=[]
    for y in Z+[1e9]:
        if run and y-run[-1]>3.1:
            if len(run)>1:fixed('lane',x+2.6,run[0],math.pi/2,len(run))
            run=[]
        run.append(y)
# ---- car parks ----
carfree=(inlot|Rpave)&~(used&~grow(Rr,1.5))&~block&~tr&~foot&~Rr&~(Rk&~Rpave)
access=(carfree|Rr)
# the public car parks (and the Woolstores' own): bays stand along both sides of the mapped aisles first, as they do on the aerial pictures, and along strips one bay deep beside a street. Each is kept only if it holds more bays than the general rule below finds.
# [name, x, y inside the car park, bays on the City's map of July 2026 (0: private, not on it)]
PUBLIC=[('Parry Street',330,1185,172),('Esplanade',-345,1085,196),('Leisure Centre',980,735,142),('Fremantle Prison',262,1310,98),('Queen Street',363,1040,26),('Fremantle Oval',104,1180,70),('Ellen Street',0,0,107),('Marine Terrace',-470,770,38),('Queen Street, private',172,655,0),('Woolstores',325,655,0),('Woolstores, Elder Place',228,612,0),('Point Street, upper',415,745,0)]
def rowcheck(u0,v0,a,N,ok):
    """which of N bays from corner (u0, v0) along heading a are wholly on clear ground"""
    c,s_=math.cos(a),math.sin(a);e=np.arange(.15,2.5,.45);f=np.arange(.15,5.2,.45);E_,F_=np.meshgrid(e,f);o=[]
    for i in range(N):
        uu=E_+i*2.5;x=u0+uu*c-F_*s_;y=v0+uu*s_+F_*c;o.append(bool(samp(ok,x,y).all()))
    return o
def runs(u0,v0,a,o,side,least=2):
    c,s_=math.cos(a),math.sin(a);n=0;i=0
    while i<len(o):
        j=i
        while j<len(o) and o[j]:j+=1
        if j-i>=least:
            x,y=u0+i*2.5*c,v0+i*2.5*s_;rows.append(['car',round(x,2),round(y,2),round(a,4),j-i,side]);n+=j-i
            P=lambda e,f:(x+e*c-f*s_,y+e*s_+f*c);m=5.2;stamp(taken,Polygon([P(-.2,-(m if side<0 else 0)),P((j-i)*2.5+.2,-(m if side<0 else 0)),P((j-i)*2.5+.2,5.2+(m if side>0 else 0)),P(-.2,5.2+(m if side>0 else 0))]))
        i=max(j,i+1)
    return n
LOTS=list(Plot.geoms if hasattr(Plot,'geoms') else [Plot]);OSML=[Polygon(list(zip(q[::2],q[1::2]))).buffer(0) for q in data('/geo.js','GEO')['park_lot']]
for name,x,y,want in PUBLIC:
    L=[q for q in OSML if q.distance(Point(x,y))<1] if name!='Ellen Street' else [q for q in OSML if 540<q.centroid.x<800 and 930<q.centroid.y<1095 and q.area/max(q.length/2,1)<6]
    if not L:print('no outline for',name);continue
    Z=unary_union(L);M=ras(Z.buffer(1.7))&(inlot|(name=='Ellen Street'));mine=M&(carfree|(~inlot&~block&~tr&~Rr&~foot if name=='Ellen Street' else False))
    keep=(rows[:],taken.copy());got=0
    if name=='Ellen Street':
        for q in L:
            r=list(q.minimum_rotated_rectangle.exterior.coords);p0,p1=max(zip(r,r[1:]),key=lambda e:math.dist(*e));a=math.atan2(p1[1]-p0[1],p1[0]-p0[0]);ce=q.centroid;ln=math.dist(p0,p1);best=(0,)
            for dv in np.arange(-1.5,1.6,.25):
                u0,v0=ce.x-ln/2*math.cos(a)-(dv-2.6)*-math.sin(a)*-1,ce.y-ln/2*math.sin(a)+(dv-2.6)*math.cos(a);o=rowcheck(u0,v0,a,int(ln/2.5),mine&~taken);best=max(best,(sum(o),dv,u0,v0,o),key=lambda t:t[0])
            if best[0]:
                _,dv,u0,v0,o=best;t=lambda f:samp(Rr,np.array([ce.x-f*math.sin(a)]),np.array([ce.y+f*math.cos(a)]))[0];side=1 if any(t(f) for f in(3.5,4.5,6)) else -1;got+=runs(u0,v0,a,o,side)
    else:
        S_=[]
        for c,w,l in roads:
            if c>1 or not l.intersects(Z):continue
            P=list(l.simplify(.8).coords)
            for p,q in zip(P,P[1:]):
                if math.dist(p,q)>6:S_.append((math.dist(p,q),p,q,w))
        for ln,p,q,w in sorted(S_,key=lambda t:-t[0]):
            for p,q in((p,q),(q,p)):                                                                  # one side of the aisle, then the other
                a=math.atan2(q[1]-p[1],q[0]-p[0]);nx,ny=-math.sin(a),math.cos(a);best=(0,)
                for h in(w/2+.12,w/2+.4,w/2+.8):
                    for sh in np.arange(0,2.5,.5):
                        u0,v0=p[0]+nx*h+math.cos(a)*(sh-2.5),p[1]+ny*h+math.sin(a)*(sh-2.5);o=rowcheck(u0,v0,a,int(ln/2.5)+2,mine&~taken);best=max(best,(sum(o),-h,u0,v0,o),key=lambda t:t[0])
                if best[0]>1:got+=runs(best[2],best[3],a,best[4],-1)
    lane=(rows[:],taken.copy());fill(mine,access,'car',2,24,angs,3);n1=got+sum(r[4] for r in rows[len(lane[0]):]);lane=(rows[:],taken.copy())
    rows[:]=keep[0];taken[:]=keep[1];fill(mine,access,'car',2,24,angs,3);n2=sum(r[4] for r in rows[len(keep[0]):])
    if n1>=n2:rows[:]=lane[0];taken[:]=lane[1]
    # no more bays than the real car park has: the row furthest from its middle gives some up
    mineR=rows[len(keep[0]):];tot=sum(r[4] for r in mineR)
    if want and tot>want:
        mineR.sort(key=lambda r:r[4]);over=tot-want
        for r in mineR:
            d=min(over,r[4]);r[4]-=d;over-=d
            if not over:break
        rows[len(keep[0]):]=[r for r in mineR if r[4]>0]
    print('%-26s %4d bays (general rule %d, real %s)'%(name,sum(r[4] for r in rows[len(keep[0]):]),n2,want or '-'));carfree&=~(M|ras(Z.buffer(.4)))
fill(carfree,access,'car',2,24,angs,3);fill(carfree,access,'par',2,26,angs,1)
# ---- hardstand ----
FOOT=unary_union([Polygon([(12,1176),(37,1176),(51,1186),(48,1206),(24,1203),(1,1219),(-1,1208),(6,1180)]),box(90,810,245,955),box(-690,190,-380,335),box(-640,700,-470,1040)])                                            # paved for people, not vehicles: Walyalup Koort (Kings Square), the Maritime Museum forecourt, the restaurants at Fishing Boat Harbour
hf=hard&~block&~tr&~foot&~grow(Rr|Rk,.7)&~used&~ras(FOOT)
hacc=hf|Rr|Rk|used&~block
angH=lambda c,s:angs(c,s,(Erd,Eb),3)
zone=lambda *b:ras(unary_union([box(*q) for q in b]))
CARGO=zone((-60,330,700,392),(1240,330,1520,430));SLOT=zone((60,-830,300,-690),(115,-605,455,-436),(600,-392,1190,-240),(560,-600,810,-478),(-400,-500,110,-355),(300,-930,460,-690))
cf=nd.binary_opening(hf,iterations=4)
fill(cf&CARGO,hacc,'cargo',3,300,lambda c,s:[0,-.012,.012],2)
QUAY=grow(~ras(Pland),44)&(zone((1300,-200,1800,260))|zone((-760,-420,20,-60)))                 # cargo is set down beside the open quays
fill(cf&zone((-600,1040,-395,1200)),hacc,'cargo',2,200,angH,2)                                 # boats standing out of the water
fill(cf&QUAY,hacc,'cargo',3,300,angH,2)
fill(cf&SLOT,hacc,'slot',6,500,angH,2)
YARDS=zone((-1200,-1000,2300,-60),(1150,-60,2300,250),(-60,300,1330,500));fill(cf&YARDS,hacc,'truck',5,900,angH,2)
fill(cf&YARDS,hacc,'slot',6,700,angH,2)
n0=len(rows);fill(cf,hacc,'car',6,120,angH,1)
for r in rows[n0:]:r[0]='yard'                                                                        # painted, but no public cars are parked in them
lm=lambda g:linemerge(g) if g.geom_type=='MultiLineString' else g
# ---- lines round the hardstand: white along its edge, yellow round buildings ----
GEO=data('/geo.js','GEO');GL=Polygon(list(zip(GEO['land'][::2],GEO['land'][1::2]))).buffer(0).difference(unary_union([Polygon(list(zip(f[::2],f[1::2]))).buffer(0) for _,f in GEO['water'] if len(f)>5]))
KEEP=unary_union([Polygon(p).buffer(0) for p in json.load(open(W+'/junctions.json'))['bld'] if len(p)>2]).buffer(.35).union(box(X0-500,Y0-500,X1+500,Y1+500).difference(Pland.intersection(GL).buffer(-1.3)))    # no line runs under a building or over the edge of the land
def add(g,col,w,least=4,dash=0):
    g=lm(g.difference(KEEP))
    for l in (g.geoms if hasattr(g,'geoms') else [g]):
        if l.geom_type!='LineString' or l.length<least:continue
        l=l.simplify(.12);lines.append([col,w,dash,[round(v,1) for p in l.coords for v in p]])
Pown=unary_union([own.buffer(1),FOOT]);Phard=unary_union([Pind,Pgr]).difference(unary_union([Plot.buffer(.5),soft.buffer(.6),Proad.buffer(.2),Pkerb.buffer(.6),Prail.buffer(2.2)])).intersection(Pland.buffer(-1.2)).buffer(-.3).buffer(.3)
Pobs=unary_union([Pbld.buffer(.4),Pst.buffer(.5),Pf.buffer(.7)])
g=unary_union([p for p in Phard.geoms if p.area>120]);ln=g.buffer(-.5).boundary.difference(unary_union([Pobs.buffer(.2),Pown]));add(linemerge(ln) if ln.geom_type=='MultiLineString' else ln,'w',.15)
ln=unary_union([p.buffer(2.2,join_style=2).boundary for p in Pbld.geoms if p.area>60]).intersection(Phard.buffer(-1)).difference(unary_union([Pobs,Pown]));add(linemerge(ln) if ln.geom_type=='MultiLineString' else ln,'y',.12)
# keep-clear boxes round the light masts
Rq=ras(Phard)&~block
for x,y in G['poles']:
    if not Phard.contains(Point(x,y)) or Pown.contains(Point(x,y)):continue
    b=2.6;sq=box(x-b,y-b,x+b,y+b)
    if sq.intersects(Pobs) or not Phard.contains(sq):continue
    add(sq.exterior,'y',.12);
    for t in(-3.2,-1.1,1.1,3.2):add(LineString([(x-9,y-9+t),(x+9,y+9+t)]).intersection(sq).difference(Point(x,y).buffer(1.2)),'y',.12,.5)
# ---- roads ----
sig=json.load(open(W+'/junctions.json'));near_=lambda L,x,y,d:any(abs(q[0]-x)<d and abs(q[1]-y)<d for q in L)
deg={};key=lambda p:(round(p[0]),round(p[1]))
for c,w,l in roads:
    P=list(l.coords)
    for i,p in enumerate(P):
        d=deg.setdefault(key(p),[]);d.append((c,w,l,i))
arms=lambda p:sum((1 if i in(0,len(l.coords)-1) and l.coords[0]!=l.coords[-1] else 2) for c,w,l,i in deg[key(p)] if c>1)
port=unary_union([box(-1200,-1000,2300,-60),box(-560,300,1330,470)])
flat=lambda g:g.intersection(land_)
land_=Pland.buffer(-1);zeb=unary_union([Point(z[0],z[1]).buffer(8) for z in sig['zebs']]+[Point(-9e3,0).buffer(1)]);cyc=unary_union([LineString(c) for c in sig['cyc'] if len(c)>1]).buffer(2.4) if sig['cyc'] else Point(-9e3,0).buffer(1)
U=Proad.buffer(-.35).boundary.intersection(land_);mainz=unary_union([l.buffer(w/2+.6,cap_style=2) for c,w,l in roads if c>2]);portz=unary_union([l.buffer(w/2+.6,cap_style=2) for c,w,l in roads if c==2]).intersection(port);any1=unary_union([l.buffer(w/2+.6,cap_style=2) for c,w,l in roads if c==1]).intersection(port)
mouth=unary_union([l.buffer(w/2-.2,cap_style=2) for c,w,l in roads])
own2=unary_union([box(480,-920,712,-676).buffer(-3)])
add(lm(U.intersection(any1).difference(unary_union([mainz,portz,Plot,own2]))),'w',.1,6)
# wider roads are painted by roadmarks.js, from the lanes traffic drives in
# holding lines where a side road meets a bigger one, and arrows along the port's and car parks' own lanes
hold=0
for c,w,l in roads:
    P=list(l.coords)
    if c>1 or P[0]==P[-1]:continue
    for E in(P,P[::-1]):
        e,f=E[-1],E[-2];on=[q for q in deg[key(e)] if q[2] is not l and q[0]>1 and q[0]>=c]
        if sum(1 if q[3] in(0,len(q[2].coords)-1) else 2 for q in on)<2 or l.length<14 or c>1 and all(q[0]==c for q in on) and len(on)>1:continue
        L=math.dist(e,f)
        if L<.5:continue
        mw=max(q[1] for q in on);d=mw/2+.7;back=LineString(E[::-1]);p=back.interpolate(d);q=back.interpolate(d+1.5);dx,dy=(p.x-q.x)/1.5,(p.y-q.y)/1.5
        if near_(sig['stops'],p.x,p.y,13) or near_(sig['zebs'],p.x,p.y,7) or not land_.contains(p) or Pown.contains(p) and own2.contains(p):continue
        if KEEP.contains(p):continue
        a,b=(p.x+dy*.1,p.y-dx*.1),(p.x+dy*(w/2-.35),p.y-dx*(w/2-.35));lines.append(['w',.3,2,[round(v,2) for v in(*a,*b)]]);hold+=1
    if c==1 and l.length>24 and (Plot.buffer(3).contains(l.centroid) or port.contains(l.centroid)) and not own2.contains(l.centroid):
        k=max(1,int(l.length/45))
        for i in range(k):
            t=l.length*(i+.5)/k;p,q=l.interpolate(t),l.interpolate(t+1);dx,dy=q.x-p.x,q.y-p.y;m=math.hypot(dx,dy)
            if m<.5 or not land_.contains(p) or any(len(deg[key(z)])>1 and math.dist(z,(p.x,p.y))<9 for z in P):continue
            a=math.atan2(dy,dx)
            for s in(1,-1):arrows.append([round(p.x+dy/m*1.2*s,1),round(p.y-dx/m*1.2*s,1),round(a+(0 if s>0 else math.pi),3)])
print('holding lines',hold,'arrows',len(arrows),'rows',len(rows),'lines',len(lines),{k:sum(r[4] for r in rows if r[0]==k) for k in {r[0] for r in rows}})
pv=[[[round(v,1) for q in h.coords[:-1] for v in q] for h in [p.exterior,*p.interiors]] for p in (pave.simplify(.08).geoms if hasattr(pave,'geoms') else [pave]) if p.area>1]
J_=lambda o:json.dumps(o,separators=(',',':'))
src=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'markings-head.js')).read()
open(R+'/markings.js','w').write(src.replace('__ROWS__',J_(rows)).replace('__LINES__',J_(lines)).replace('__ARROWS__',J_(arrows)).replace('__PAVE__',J_(pv)))
if '--map' in sys.argv:
    im=np.full((NY,NX,3),(40,90,110),np.uint8);im[ras(Pland)]=(169,161,137);im[hard]=(150,148,140);im[inlot]=(106,109,112);im[Rk]=(185,180,166);im[Rr]=(74,77,81);im[block&~ras(own)&ras(Pland)]=(120,60,60);im[used]=im[used]//2+np.array([0,60,0],np.uint8);I=Image.fromarray(im);I.save(W+'/mask.png')
