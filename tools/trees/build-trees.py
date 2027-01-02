#!/usr/bin/env python3
"""Builds /3d/trees-data.js: every tree and large shrub around the port as x, y, crown radius, height (tenths of a metre) and kind.
   python3 tools/trees/detect.py work/                        trees mapped in OpenStreetMap, and crowns measured from above
   node tools/trees/ground.js work/ground.json                what already stands on the ground in the model
   node tools/fences/occupancy.js work/occ.json               everywhere something drives or walks
   python3 tools/trees/build-trees.py work/                   needs numpy scipy shapely
   python3 tools/trees/build-trees.py work/ --roads           only takes low leaves off the roads, in the trees already there (no detect.py needed); run it after tools/roads/build-edges.py
   Mapped trees come first, then crowns seen from above that no mapped tree accounts for. A trunk that would stand on a road, footpath, rail line, building, bay, stack or water
   moves to the nearest clear ground, up to 6 m; if there is none, the tree is left out. Crowns stop short of walls, rails and the port's truck routes.
   Kinds come from OpenStreetMap tags and from streets checked in photos (ZONES); everywhere else the kind is a guess from size, height and colour."""
import json,math,os,sys,base64
import numpy as np
from scipy import ndimage as nd
from shapely.geometry import Point,Polygon,LineString
from shapely.prepared import prep
from shapely.ops import unary_union
ROOT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../..');W=sys.argv[1]
J=lambda f:json.load(open(os.path.join(W,f)))
C,S=math.cos(math.radians(50)),math.sin(math.radians(50))
def xy(la,lo):
    e=(lo-115.74)*111320*math.cos(math.radians(-32.05));n=(-32.05-la)*110900;return e*C-n*S,e*S+n*C
KIND=['norfolk','fig','plane','peppermint','gum','teatree','palm','shrub','streetplane','streetfig'];K={k:i for i,k in enumerate(KIND)}
rnd=lambda x,y,s=0:(math.sin(x*12.9898+y*78.233+s*37.719)*43758.5453)%1
# ---- the ground, as 1 m grids
g=J('ground.json');n=g['n'];X0,Y0=g['x0'],g['y0'];NX,NY=g['nx']*n,g['ny']*n
H=np.zeros((NY,NX),np.uint8)
for k,h in enumerate(g['h']):
    j,i=divmod(k,g['nx']);H[j*n:j*n+n,i*n:i*n+n]=np.frombuffer(base64.b64decode(h),np.uint8).reshape(n,n)
from PIL import Image,ImageDraw
def ras(polys,lines=()):
    im=Image.new('1',(NX,NY));d=ImageDraw.Draw(im)
    for r in polys:
        for k,f in enumerate(r):
            p=[(f[i]-X0-.5,f[i+1]-Y0-.5) for i in range(0,len(f),2)]
            if len(p)>2:d.polygon(p,fill=0 if k else 1)
    for f,w in lines:
        p=[(f[i]-X0-.5,f[i+1]-Y0-.5) for i in range(0,len(f),2)];d.line(p,fill=1,width=max(1,round(w)))
    return np.array(im)
def dots(P):
    a=np.zeros((NY,NX),bool)
    for x,y in P:
        i,j=int(round(x-X0-.5)),int(round(y-Y0-.5))
        if 0<=i<NX and 0<=j<NY:a[j,i]=1
    return a
dist=lambda a:nd.distance_transform_edt(~a).astype(np.float32)
HB=json.load(open(ROOT+'/3d/data/harbour.json'));poly=lambda *k:[o['r'] for o in HB if o['k'] in k]
one=lambda k:next((o['v'] for o in HB if o['k']==k),[])
land=ras(poly('land'))&(H>=21);dSea=nd.distance_transform_edt(land).astype(np.float32)
wall=(H>=30)|ras(poly('bld','spec'));dWall=dist(wall)
roads=[(f,w) for c,w,f in g['road'] if len(f)>3]
dRoad=dist(ras(poly('road'),roads))
rail=ras(poly('ballast','sleep','rails'))
for a,b in zip(g['rail'],g['rail'][1:]):
    if math.dist(a,b)<12:
        for t in range(12):
            i,j=int(a[0]+(b[0]-a[0])*t/12-X0),int(a[1]+(b[1]-a[1])*t/12-Y0)
            if 0<=i<NX and 0<=j<NY:rail[j,i]=1
dRail=dist(rail)
occ=J('occ.json') if os.path.exists(os.path.join(W,'occ.json')) else {'occ':[],'blocks':[]}
used=dots([tuple(map(int,s.split(','))) for s in occ['occ']])
s=open(ROOT+'/people-data.js').read();walks=json.JSONDecoder().raw_decode(s[s.index('{'):])[0]
walk=dots([(walks['s'][i]/10,walks['s'][i+1]/10) for i in range(0,len(walks['s']),3)]+[(w[i]/10,w[i+1]/10) for w in walks['w'] for i in range(0,len(w),2)]+[(walks['c'][i]/10,walks['c'][i+1]/10) for i in range(0,len(walks['c']),2)]+[(t[0],t[1]) for t in walks['t']]+[tuple(p[:2]) for p in g['stops'] if len(p)>1])
dMove=np.minimum(dist(used),dist(walk))
stacks=ras([[[x,y,x+w,y,x+w,y+h,x,y+h]] for x,y,w,h in occ.get('blocks',[])]+[[[x,y,x+m*13,y,x+m*13,y+18,x,y+18]] for x,y,m,_ in one('depot')])
dYard=dist(stacks|dots(g['parked']+[(x,y) for x,y in one('newcars')]))
dPost=dist(dots(g['signs']+g['lights']+g['poles']))
lot=ras(poly('lot'));sand=ras(poly('sand'));quay=ras(poly('ind'))
truck=dist(used&ras(poly('road'),roads))
at=lambda a,x,y:a[min(NY-1,max(0,int(y-Y0))),min(NX-1,max(0,int(x-X0)))]
inside=lambda x,y:X0+2<x<X0+NX-2 and Y0+2<y<Y0+NY-2
ok_=(land&(dSea>1.6)&(dWall>1.3)&(dRoad>1.0)&(dRail>2.6)&(dMove>1.1)&(dYard>3.4)&(dPost>1.6)&~stacks)
# files that draw their own planting: Port Beach and Leighton dunes, the truck stop, Fishing Boat Harbour palm
OWN=[(1395,-960,2480,-640),(480,-920,712,-676)]
own=lambda x,y:any(a<x<c and b<y<d for a,b,c,d in OWN) or math.hypot(x+430.4,y-935.3)<19
def place(x,y,far=6):
    if not inside(x,y):return None
    if at(ok_,x,y):return x,y
    for r in np.arange(1,far+.1,.7):
        for k in range(int(8+r*3)):
            a=k/int(8+r*3)*6.2832+r;u,v=x+math.cos(a)*r,y+math.sin(a)*r
            if inside(u,v) and at(ok_,u,v):return u,v
    return None
# ---- streets and parks where the kind was read from photographs: (kind, points lat lon, metres either side)
ll=lambda P:[xy(*p) for p in P]
PARK=[list(zip(o['r'][0][::2],o['r'][0][1::2])) for o in HB if o['k']=='park'];ESP=next(p for p in PARK if Polygon(p).buffer(0).contains(Point(-320,925)))
ZONES=[('norfolk',ESP,0),  # Esplanade Reserve
 ('norfolk',[(-255,1126),(-155,1142),(-14,1168),(60,1183)],16),                     # Norfolk Street, in model metres like the reserve
 ('norfolk',ll([(-32.0540,115.7426),(-32.0533,115.7436),(-32.0521,115.7461)]),13),  # railway side of Phillimore Street
 ('norfolk',ll([(-32.0586,115.7446),(-32.0594,115.7462),(-32.0604,115.7480)]),16),  # Mews Road and the harbour car parks
 ('norfolk',ll([(-32.0305,115.7522),(-32.0312,115.7532)]),28),                      # Alfred Road park
 ('fig',ll([(-32.0501,115.7500)]),9),('fig',ll([(-32.0533,115.74826)]),8),('fig',ll([(-32.05348,115.7486)]),8), # Proclamation Tree, Kings Square
 ('gum',ll([(-32.0590,115.7478),(-32.0606,115.7488),(-32.0630,115.7502)]),16),      # Marine Terrace, south of the reserve
 ('plane',ll([(-32.0500,115.7500),(-32.0517,115.7489),(-32.0530,115.7482)]),14),    # Adelaide Street
 ('plane',ll([(-32.0524,115.7469),(-32.0530,115.7484),(-32.0537,115.7497)]),14),    # Queen Street
 ('plane',ll([(-32.0509,115.7477),(-32.0524,115.7469),(-32.0539,115.7460)]),14),    # Cantonment Street
 ('plane',ll([(-32.0535,115.7480),(-32.0540,115.7475),(-32.0543,115.7464)]),14),    # Kings Square south side and High Street mall
 ('plane',ll([(-32.0538,115.7489),(-32.0547,115.7482)]),10),                        # Newman Court
 ('plane',[(10,790),(-22,900),(-8,1040),(0,1160)],15),                              # South Terrace
 ('plane',ll([(-32.0548,115.7419),(-32.0547,115.7432),(-32.0535,115.7448)]),10),    # Phillimore Street, town side
 ('teatree',ll([(-32.0290,115.7518),(-32.0320,115.7521),(-32.0345,115.7523),(-32.0372,115.7527)]),42)] # both sides of the railway, North Fremantle
Z=[]
for k,P,w in ZONES:
    Z.append((k,prep((Polygon(P) if not w else LineString(P) if len(P)>1 else Point(P[0])).buffer(w))))
def zone(x,y):
    p=Point(x,y)
    for k,a in Z:
        if a.contains(p):return k
# ---- no low leaves over a road (Malcolm, 2 Jan 2027): anything a tree carries below CLEAR metres stays behind the kerb; higher crowns may reach over the street
# LOW: how far each shape in 3d/trees.js reaches from its trunk, as a share of the crown radius, up to each 1/25 of its height. Measured from the shapes; `node tools/audit/trees.js` checks the result
CLEAR=4.4
LOW={'norfolk':[.13,.94]+[1.28]*23,'fig':[.28]*4+[.83,.94,.99,1.01,1.01,1.03,1.06,1.06]+[1.11]*13,'plane':[.07]*7+[.49,.98,.98,1.02,1.1,1.1,1.13]+[1.16]*11,'peppermint':[.11,.11,.81,.95,.95,.99,1.04,1.04]+[1.1]*17,
 'gum':[.12]*10+[.15,.55,.83,.86,.87,.92,.97,1.01]+[1.05]*7,'teatree':[.15,.87,.87,.96,.96,.96]+[1.14]*19,'palm':[.12]*11+[1.04,1.08,1.1]+[1.11]*11,'shrub':[1.09]*9+[1.2]*16,
 'streetplane':[.12]*10+[1.16]*15,'streetfig':[.3]*9+[1.11]*16} # the two street kinds are the same trees with the crown pruned up over the traffic, as councils do
import shapely
ROAD=unary_union([Polygon(list(zip(r[0][::2],r[0][1::2])),[list(zip(q[::2],q[1::2])) for q in r[1:]]).buffer(0) for r in poly('road')]);EDGE=ROAD.boundary;shapely.prepare(ROAD);shapely.prepare(EDGE)
def kerb(x,y):
    p=Point(x,y);d=EDGE.distance(p);return -d if ROAD.contains(p) else d
def low(k,r,h):return r*LOW[k][min(24,max(0,math.ceil(CLEAR/h*25)-1))]
CAP={'norfolk':7,'streetplane':9,'streetfig':9,'palm':4,'gum':4.2,'plane':3.6}
HELD={tuple(q) for q in g.get('held',[])} # trees another file takes out or changes by their position (K.replant)
def offroad(keep):
    grid={}
    for t in keep:grid.setdefault((t[0]//4,t[1]//4),[]).append(t)
    n=[0,0,0];out=[]
    for t in keep:
        x,y,r,h=t[:4];k=KIND[t[4]];M=.2 # clear of the kerb itself
        def best(k,h,far):
            b=None
            for q in np.arange(0,far+.1,.5):
                for c in range(1 if q==0 else 16):
                    u,v=x+math.cos(c*.3927)*q,y+math.sin(c*.3927)*q;d=kerb(u,v)
                    if d<.6:continue
                    if q:
                        if not(inside(u,v) and at(ok_,u,v)) or any(o is not t and math.hypot(o[0]-u,o[1]-v)<1.1 for a in(-1,0,1) for e in(-1,0,1) for o in grid.get((u//4+a,v//4+e),[])):continue
                        lim=min(at(dWall,u,v)+.6,at(dRail,u,v)-1.2,at(dYard,u,v)-1.2)
                    else:lim=99
                    for i in range(20):
                        s=r*(1-i*.05);g=max(1.2 if k!='shrub' else .7,min(h,s*CAP.get(k,2.6)))
                        if low(k,s,g)<=d-M and s<=lim+.05:break
                    else:continue
                    if s<max(.6,r*.3):continue
                    cost=i*.2+(q and .25+q*.3)
                    if b is None or cost<b[0]:b=(cost,u,v,s,g,k)
            return b
        if (round(x*10),round(y*10)) in HELD or low(k,r,h)<=kerb(x,y)-M:out.append(t);continue
        b=best(k,h,4)
        # a tall plane or fig beside a street keeps its size, with the crown lifted over the traffic
        if k in('plane','fig') and h>=8.5:
            c=best('street'+k,max(h,11.1 if k=='plane' else 12.3),3)
            if c and (b is None or c[0]+.3<b[0]):b=c
        if b is None:b=best(k,h,7)
        if b is None:n[2]+=1;grid[(t[0]//4,t[1]//4)].remove(t);continue
        n[0 if b[1:3]==(x,y) else 1]+=1;grid[(t[0]//4,t[1]//4)].remove(t);w=[*b[1:5],K[b[5]],*t[5:]];grid.setdefault((w[0]//4,w[1]//4),[]).append(w);out.append(w)
    print('low leaves over a road: %d trimmed, %d stepped back, %d removed for want of room'%tuple(n));return out
def write(keep):
    v=[]
    for t in keep: # crowns round down, so that none grows back over a kerb
        v+=[round(t[0]*10),round(t[1]*10),int(t[2]*10+1e-6),round(t[3]*10),int(t[4])]
    open(TP,'w').write(HEAD+'export const TREES={v:['+','.join(map(str,v))+']};\n')
TP=ROOT+'/3d/trees-data.js'
HEAD='/* Trees and large shrubs: x, y, crown radius, height (tenths of a metre), kind (order of KINDS in trees.js). Built by tools/trees/build-trees.py.\n   Positions from OpenStreetMap (c) OpenStreetMap contributors, ODbL, and measured from aerial imagery and the Meta / World Resources Institute canopy height map. Most kinds are estimates. */\n'
if '--roads' in sys.argv:
    import re
    T=[int(q) for q in re.search(r'v:\[([^\]]*)\]',open(TP).read()).group(1).split(',')]
    write(offroad([[T[i]/10,T[i+1]/10,T[i+2]/10,T[i+3]/10,T[i+4],''] for i in range(0,len(T),5)]));sys.exit()
OSM=J('osm.json')
parks=[Polygon(ll(p)) for t,p in OSM['W'] if len(p)>3 and (t.get('leisure') in('park','garden','pitch','golf_course','dog_park') or t.get('landuse') in('grass','recreation_ground'))]
parks=prep(unary_union([p.buffer(0) for p in parks]))
bush=prep(unary_union([Polygon(ll(p)).buffer(0) for t,p in OSM['W'] if len(p)>3 and t.get('natural') in('scrub','heath','dune')]))
def tagged(t):
    s=' '.join(f'{a}={b}' for a,b in t.items()).lower()
    for w,k in(('palm','palm'),('platan','plane'),('plane tree','plane'),('type=fig','fig'),('jacaranda','plane'),('jakaranda','plane'),('paperbark','peppermint'),('olea','shrub'),('needleleaved','norfolk')):
        if w in s:return k
def guess(x,y,r,h,L,gr):
    u=rnd(x,y)
    if at(sand,x,y) or bush.contains(Point(x,y)):return 'shrub' if r<2.2 else 'teatree'
    if r<1.7:return 'shrub'
    if h>13:return 'gum'
    if r>6.5:return 'gum' if u<.6 else 'fig'
    if L<44:return 'teatree' if u<.55 else 'peppermint' if u<.85 else 'gum'
    return 'peppermint' if u<.42 else 'gum' if u<.72 else 'plane' if u<.82 else 'teatree'
D=[(*xy(a,b),r,h,L,gn) for a,b,r,h,L,rr,gn,bb in J('det.json')];D=[d for d in D if inside(d[0],d[1])]
from scipy.spatial import cKDTree
DT=cKDTree([d[:2] for d in D]);T=[(*xy(a,b),t) for a,b,t in OSM['T']]
for t,p in OSM['W']: # mapped rows of trees, one every 7 m
    if t.get('natural')=='tree_row' and len(p)>1:
        l=LineString(ll(p));m=max(1,round(l.length/7));T+=[(*l.interpolate(i/m,normalized=True).coords[0],t) for i in range(m+1)]
T=[t for t in T if inside(t[0],t[1])];TT=cKDTree([t[:2] for t in T])
FULL={'norfolk':(3.2,9,30),'fig':(.95,9,19),'plane':(1.7,6,16),'peppermint':(1.5,4,12),'gum':(1.9,6,24),'teatree':(1.05,2.5,9),'palm':(2.9,7,13),'shrub':(1.0,.8,4)}
out=[];lost={'mapped':0,'seen':0}
def add(x,y,r,h,k,src,far=6):
    if own(x,y):return
    p=place(x,y,far)
    if not p:lost[src]+=1;return
    a,lo,hi=FULL[k]
    # height: the canopy map where it has one (it reads low), otherwise the usual shape of the kind
    h=min(hi,max(lo,h*1.15,r*a+(6 if k=='norfolk' else 0)));r=min(r,h/{'norfolk':3.4,'gum':1.5,'palm':2.2,'plane':1.25,'peppermint':1.1}.get(k,.62))
    if k=='palm':r=min(4.6,max(3.2,r))
    def room(x,y):
        lim=min(at(dWall,x,y)+.6,at(dRail,x,y)-1.2,at(dYard,x,y)-1.2,at(truck,x,y)+(.2 if h<13 else 1.2));dr=at(dRoad,x,y)
        lim=min(lim,dr+(3.2 if h>=9 and k in('plane','fig','gum') else .5)) # only high crowns reach out over a street
        return min(lim,max(dr,1.6)+.3) if k=='norfolk' else lim # its branches start low
    x,y=p;lim=room(x,y)
    if lim<r*.8 and r>2.5: # a big tree squeezed by a wall moves to where its crown fits best
        for q in range(1,far+1):
            for c in range(16):
                u,v=p[0]+math.cos(c*.3927)*q,p[1]+math.sin(c*.3927)*q
                if inside(u,v) and at(ok_,u,v) and room(u,v)>lim+.6 and lim<r:x,y=u,v;lim=room(u,v)
    if r>lim:
        if lim<max(.9,r*.33):lost[src]+=1;return
        h=max(min(h,lim*{'norfolk':5.6,'palm':4,'gum':4.2,'plane':3.6}.get(k,2.6)),lo*.55);r=lim
    out.append([x,y,r,h,K[k],src])
for i,(x,y,t) in enumerate(T):
    q=TT.query((x,y),k=min(5,len(T)))[0];near=q[1] if len(q)>1 else 99
    d,j=DT.query((x,y));dr=D[j][2] if d<max(4,D[j][2]) else 0;hh=D[j][3] if d<max(4,D[j][2]) else 0
    k=tagged(t) or zone(x,y)
    r=max(1.3,min(dr or 2.4,near*.62 if near<9 else 99))
    if k=='norfolk':r=min(6.2,max(r,min(3,near*.6)))
    if not k:k=guess(x,y,r,hh,60,80)
    add(x,y,r,hh,k,'mapped',9)
# the dark grove at the harbour end of the Esplanade Reserve: mature Norfolk Island pines about 7 m apart (street photo), not mapped one by one
gx,gy=xy(-32.05805,115.74318)
for i in range(-4,5):
    for j in range(-3,4):
        x=gx+i*7+(j%2)*3.5;y=gy+j*6.4
        if ((x-gx)/27)**2+((y-gy)/17)**2<1:add(x+rnd(x,y)*2-1,y+rnd(y,x)*2-1,4.3,27,'norfolk','seen',3)
for x,y,r,h,L,gn in D:
    if r<1.15 or not at(land,x,y):continue
    m=TT.query((x,y))[0]
    if m<max(4,r*1.15):continue
    pk=parks.contains(Point(x,y))
    if pk and (L>50 and h<4 or zone(x,y)=='norfolk'):continue # lawn, and the reserve's mapped pines
    if at(quay,x,y) and r<1.8:continue
    if at(dWall,x,y)>170 and at(dRoad,x,y)>60 and r<2.6:continue
    k=zone(x,y) or guess(x,y,r,h,L,gn)
    if k=='plane' and r<1.6 or k=='norfolk' and r<1.4:k='shrub'
    add(x,y,min(r*1.12,11),h,k,'seen')
# no two trunks closer than a third of their crowns
out.sort(key=lambda t:(t[5]!='mapped',-t[2]));keep=[];cell={}
for t in out:
    a,b=int(t[0]//8),int(t[1]//8)
    if any(math.hypot(t[0]-q[0],t[1]-q[1])<max(1,(.3 if t[5]=='mapped' else .46 if t[4]==5 else .58)*(t[2]+q[2])*(1 if t[5]!='mapped' or q[5]!='mapped' else .6)) for i in range(a-2,a+3) for j in range(b-2,b+3) for q in cell.get((i,j),())):continue
    keep.append(t);cell.setdefault((a,b),[]).append(t)
keep=offroad(keep)
keep.sort(key=lambda t:(int(t[0]//200),t[1]))
import collections
cnt=collections.Counter(KIND[t[4]] for t in keep);print(len(keep),dict(cnt),'mapped',sum(t[5]=='mapped' for t in keep),'left out',lost,'tallest',max(t[3] for t in keep))
# every trunk must stand on clear ground
bad=[t for t in keep if not at(ok_,t[0],t[1])];assert not bad,bad[:3]
write(keep)
