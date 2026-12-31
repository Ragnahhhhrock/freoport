#!/usr/bin/env python3
"""Builds /3d/railfence-data.js: the fences on both sides of the railway, as lines in model metres.
   node tools/fences/rail-ground.js work/rail.json && node tools/trees/ground.js work/ground.json && python3 tools/fences/build-rail-fences.py work/      needs shapely, numpy, Pillow
   The line to fence is everything within a few metres of a track, station platforms included. The fence follows its edge and steps in or out, metre by metre, to stay clear of roads, buildings,
   walking routes, posts, trees and the ground vehicles cover. It stops only at a crossing, at a building that closes the gap itself, at the river bridge and where a road passes under the railway.
   Any other gap over 2 m is printed and stops the script. OpenStreetMap fence lines (coast) are followed where there are some."""
import base64,json,math,os,re,sys
import numpy as np
from PIL import Image,ImageDraw
from shapely.geometry import Polygon,LineString,Point,box
from shapely.ops import unary_union
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../..');W=sys.argv[1]
r=json.load(open(W+'/rail.json'));g=json.load(open(W+'/ground.json'));H=json.load(open(R+'/3d/data/harbour.json'))
# fences mapped in OpenStreetMap, ways 1030848948-61, 1085236372-3
OSM=[[tuple(map(float,q.split(','))) for q in l.split()] for l in ['-455,952.9 -475.1,896.2 -492.5,848.8 -497.9,833.7','-371.1,1249.2 -371.4,1233 -372.6,1222.2 -374.4,1204.1 -376.8,1190.2 -379.4,1176.5 -384.8,1153.4 -391.2,1131.7 -396.9,1114.9 -403.4,1097.2 -412.9,1079.8 -421.1,1056.2 -440.7,1007.1 -452.3,972 -455.5,962.5',
 '-453,1533.7 -457.3,1544.7 -463.8,1559.8 -475.5,1581 -490.6,1609.1 -502.6,1631.4 -528.7,1678.2 -539.7,1695.1','-531.5,1702.7 -522.8,1686.1 -513.5,1671.3 -494.8,1636.9 -469.3,1590.5 -449.9,1555.3 -437,1531.9',
 '-544.5,1703.5 -563.5,1730.8 -578.6,1749.9 -609.1,1786.9 -634.3,1817.2 -650.8,1836.1 -680.6,1867 -737.2,1917','-729,1923 -699.4,1897.7 -672.4,1873.2 -660,1861 -628.5,1826.5 -601.4,1793.4 -573.1,1758.7 -550.6,1730 -532.6,1704.9']]
src=open(R+'/3d/harbourrail.js').read();FOOT=[(float(a),float(b),float(s)) for a,b,s in re.findall(r"\['[^']+',(-?[\d.]+),(-?[\d.]+),'\w+',(-?\d+),",src)]
assert len(FOOT)==10
X0,Y0,X1,Y1,Q=-800,-1300,3300,1960,.5;NX,NY=int((X1-X0)/Q),int((Y1-Y0)/Q)
T=r['tracks'];END=(1321,-400) # the rail terminal starts at x 1321: the port's own fence takes over
tr={k:[p for p in v if not(k=='freight' and p[0]<END[0] and p[1]<END[1])] for k,v in T.items()}
ln={k:LineString([p[:2] for p in v]) for k,v in tr.items()};tracks=unary_union(list(ln.values())+[LineString([(244,521),(430,521),(513,513)])])
def on(a,b,d):l=math.dist(a,b);return(a[0]+(a[0]-b[0])/l*d,a[1]+(a[1]-b[1])/l*d)
full=unary_union([LineString([on(v[0],v[3],60)]*(k=='freight')+[q[:2] for q in v]+[on(v[-1],v[-4],60)]) for k,v in T.items()]+[tracks]) # the whole line, carried on past the edge of the model
# ---- what is in the way
def raster(polys,grow=0):
    im=Image.new('1',(NX,NY));d=ImageDraw.Draw(im);f=lambda c:[((x-X0)/Q,(y-Y0)/Q) for x,y in c]
    for p in polys:
        p=p.buffer(grow) if grow else p
        for q in getattr(p,'geoms',[p]):
            if q.is_empty:continue
            if q.interiors:
                t=Image.new('1',(NX,NY));e=ImageDraw.Draw(t);e.polygon(f(q.exterior.coords),fill=1)
                for h in q.interiors:e.polygon(f(h.coords),fill=0)
                im.paste(1,(0,0),t)
            else:d.polygon(f(q.exterior.coords),fill=1)
    return np.array(im)
near=tracks.buffer(40);SEC=unary_union([LineString(list(zip(q[::2],q[1::2]))) for _,q in json.loads(re.search(r'FENCES=(\[.*?\]);\n',open(R+'/3d/fences-data.js').read(),re.S).group(1))])
def P(k):
    out=[]
    for q in H:
        if q['k']!=k:continue
        p=Polygon(list(zip(q['r'][0][::2],q['r'][0][1::2])),[list(zip(h[::2],h[1::2])) for h in q['r'][1:]]).buffer(0).intersection(near)
        if not p.is_empty:out.append(p)
    return out
road=P('road');bld=P('bld');land=unary_union(P('land'));roadU=unary_union(road);bldU=unary_union(bld)
n=g['n'];A=np.vstack([np.hstack([np.frombuffer(base64.b64decode(g['h'][j*g['nx']+i]),np.uint8).reshape(n,n) for i in range(g['nx'])]) for j in range(g['ny'])])
# heights are in tenths of a metre above the water, and the flat ground is at 2.2 m: anything over half a metre is in the way
tall=np.zeros((NY,NX),bool);a=(A>27).repeat(2,0).repeat(2,1);ox,oy=int((g['x0']-X0)/Q),int((g['y0']-Y0)/Q)
yy=min(NY,oy+a.shape[0]);xx=min(NX,ox+a.shape[1]);tall[max(0,oy):yy,0:xx]=a[max(0,-oy):yy-oy,-ox:xx-ox]
def ease(m,c):  # c cells wider all round
    o=m.copy()
    for dy in range(-c,c+1):
        for dx in range(-c,c+1):
            if dx*dx+dy*dy<=c*c+.5:o|=np.roll(np.roll(m,dy,0),dx,1)
    return o
own=raster([LineString(l).buffer(1.1) for l in OSM]+[Point(x,y).buffer(11) for x,y,_ in FOOT]) # today's coast fences and the crossing mazes are allowed for separately
wall=ease(tall,4);tall=ease(tall&~own,1)
sw=np.zeros((NY,NX),bool)
for x,y in r['sweep']:sw[int((y-Y0)/Q),int((x-X0)/Q)]=1
walks=[unary_union([Polygon([a[:2],b[:2],b[2:],a[2:]]).buffer(.05) for a,b in zip(w,w[1:])]) for w in r['walks'] if len(w)>1]+[LineString(l) for l in r['links']] # each footpath has two edges
tv=open(R+'/3d/trees-data.js').read();tv=json.loads(re.search(r'v:(\[[^\]]*\])',tv).group(1))
trunks=[Point(tv[i]/10,tv[i+1]/10).buffer(.6) for i in range(0,len(tv),5)];trunks=[t for t in trunks if t.intersects(near)]
hard=tall|ease(sw,1)|raster(road,.6)|raster(bld,.35)|raster([w.buffer(.8) for w in walks if w.intersects(near)])|raster(trunks)|raster([Point(x+4,y+2).buffer(1.6) for x,y in r['parked'] if near.contains(Point(x,y))])|~raster([land.buffer(-1.2)])
ramps=unary_union([Polygon([(a[0],a[1]),(b[0],b[1]),(b[2],b[3]),(a[2],a[3])]).buffer(.45) for S in r['ramps'] for a,b in zip(S,S[1:]) if a[4]>.05 or b[4]>.05])
hard|=raster([ramps]);soft=raster(P('lot'))
at=lambda M,x,y:M[min(NY-1,max(0,int((y-Y0)/Q))),min(NX-1,max(0,int((x-X0)/Q)))]
# ---- the ground to fence in
STN=[box(119,512,200,527),box(200,512,361.5,524)] # Fremantle station: platforms, and the concourse up to the building
K=unary_union([l.buffer(4.4) for l in ln.values()]+[LineString([(244,521),(430,521),(513,513)]).buffer(3.6)]+STN).buffer(12).buffer(-12).simplify(.15)
fr=ln['freight'];up=ln['up'];dn=ln['down']
cross=[(x,y,w/2+9) for _,x,y,w in r['xg']]
opens=[Point(*a[:2]).buffer(9) for S in r['ramps'] for a in S if a[5]]+[LineString([(1486,435),(1662,316)]).buffer(16)]
opens=unary_union(opens);NF=r['nfx'][0]
gate=unary_union([LineString([r['nfx'][0],[r['nfx'][1][i]*2-r['nfx'][0][i] for i in(0,1)]]).buffer(1.6,cap_style=2),box(186,524,202,531)]) # the crossing at North Fremantle, and the way into the station hall
RINGS=[K.exterior]+[Polygon(h).exterior for h in K.interiors if Polygon(h).area>900] if K.geom_type=='Polygon' else sum([[q.exterior]+[Polygon(h).exterior for h in q.interiors if Polygon(h).area>900] for q in K.geoms],[])
OFF=np.arange(-1.6,9.1,.25);osm=unary_union([LineString(l) for l in OSM])
fx=[]  # crossings on foot, in the track's own directions
for x,y,s in FOOT:
    k=fr.project(Point(x,y))+0;d=fr.interpolate(k+1),fr.interpolate(k-1);tx,ty=d[0].x-d[1].x,d[0].y-d[1].y;l=math.hypot(tx,ty);p=fr.interpolate(k);tx,ty=tx/l,ty/l;south=ty<0 # the drawn line runs south, freight's runs north
    p=(p.x-tx*s,p.y-ty*s);fx.append((*p,tx,ty))
GATE=1.75
def why(x,y):
    p=Point(x,y)
    if any(abs((x-a)*u+(y-b)*v)<GATE+3.6 and abs((x-a)*v-(y-b)*u)<11 for a,b,u,v in fx):return 'foot crossing'
    if math.hypot(x-NF[0],y-NF[1])<9:return 'North Fremantle crossing'
    if any(math.hypot(x-a,y-b)<w+6 and roadU.distance(p)<9 for a,b,w in cross):return 'level crossing'
    if opens.distance(p)<14:return 'bridge'
    if x>3240 or y>1915 or(x<1326 and y<-400):return 'edge of the model or terminal'
    if SEC.distance(p)<14 and y>400:return 'port fence'
    if bldU.distance(p)<3 or at(wall,x,y):return 'building'
    return None
out=[];gaps={}
for ring in RINGS:
    ccw=ring.is_ccw;N=int(ring.length);ring_pts=[ring.interpolate(i/N,normalized=True) for i in range(N)]
    inner=ring is not RINGS[0]
    st=[]
    for i in range(N):
        a,b=ring_pts[(i-4)%N],ring_pts[(i+4)%N];dx,dy=b.x-a.x,b.y-a.y;l=math.hypot(dx,dy) or 1;nx,ny=(dy/l,-dx/l) if ccw else (-dy/l,dx/l);p=ring_pts[i]
        if inner:nx,ny=-nx,-ny
        if K.contains(Point(p.x+nx*.6,p.y+ny*.6)):nx,ny=-nx,-ny
        ok=[];cost=[]
        for o in OFF:
            x,y=p.x+nx*o,p.y+ny*o;bad=at(hard,x,y)
            if not bad and (full.distance(Point(x,y))<2.65 or y>1920 or x>3255 or(x<1323 and y<-400)):bad=True
            if not bad and any(abs((x-a)*u+(y-b)*v)<GATE and abs((x-a)*v-(y-b)*u)<16 for a,b,u,v in fx):bad=True
            if not bad and gate.contains(Point(x,y)):bad=True
            if not bad and (opens.contains(Point(x,y)) or SEC.distance(Point(x,y))<1):bad=True
            ok.append(not bad);c=abs(o)*.18+(1.5 if at(soft,x,y) else 0)
            if y>820 and osm.distance(Point(x,y))<.35:c-=3
            cost.append(c)
        st.append((p,nx,ny,ok,cost))
    good=[any(s[3]) for s in st]
    # start at a place with no room, so that no run is cut in two
    i0=next((i for i in range(N) if not good[i]),0);st=st[i0:]+st[:i0]
    J=len(OFF);runs=[];cur=None
    def finish(cur):
        if not cur:return
        k=int(np.argmin(cur['c'][-1]));L=[];O=[]
        for i in range(len(cur['c'])-1,-1,-1):
            p,nx,ny=cur['s'][i][:3];L.append((p.x+nx*OFF[k],p.y+ny*OFF[k]));O.append(OFF[k]);k=cur['b'][i][k] if i else k
        for _ in range(2): # no flaring out along a road or round an abutment at the ends
            n=0
            while len(O)>n and O[-1-n]>1.3:n+=1
            if n==len(O) and n>40 or n<len(O) and n>30:n=0 # a long stretch is where the fence belongs
            if n:L=L[:-n];O=O[:-n]
            L.reverse();O.reverse()
        if len(L)>5:runs.append(L[::-1])
    jump=np.abs(OFF[:,None]-OFF[None,:]);step=np.where(jump>2.6,1e9,jump*.8+jump**2*.6)
    for s in st:
        c=np.where(s[3],s[4],1e9)
        if cur is not None:
            t=cur['c'][-1][None,:]+step;b=t.argmin(1);v=t[np.arange(J),b]+c
            if v.min()<1e8:cur['c'].append(v);cur['b'].append(b);cur['s'].append(s);continue
            finish(cur);cur=None
        if any(s[3]):cur={'c':[c],'b':[None],'s':[s]}
    finish(cur);out+=[q for q in runs if len(q)>2]
# ---- what kind of fence stands where (from Street View and OpenStreetMap; see the project's rail fence notes)
def kind(x,y):
    if -125<x<62 and 480<y<540 and y>fr.interpolate(fr.project(Point(x,y))).y:return 5          # cream panel wall beside Phillimore Street
    if x<128 and y>400:return 2                         # galvanised wire with a looped top: the coast and the West End
    if x<1500 and y>400:return 0 if y<up_y(x)else 3    # Peter Hughes Drive: black mesh and wires; Beach Street: galvanised mesh
    if y<-300 and x<1700:return 2                       # Tydeman Road level crossing to the terminal
    return 4                                            # North Fremantle: black mesh
def up_y(x):p=min(tr['up'],key=lambda q:abs(q[0]-x));return p[1]
res=[]
for L in out:
    part=[L[0]];k0=kind(*L[0])
    for q in L[1:]:
        k=kind(*q);part.append(q)
        if k!=k0:res.append((k0,part));part=[q];k0=k
    if len(part)>1:res.append((k0,part))
res=[(k,LineString(p).simplify(.18)) for k,p in res if LineString(p).length>1.5]
# carry the ends on to the sides of the mazes and gates at the crossings on foot
def meet(L,e):
    x,y=L[e];z=L[1] if e==0 else L[-2]
    for a,b,u,v in fx:
        k=(x-a)*u+(y-b)*v;w=(x-a)*v-(y-b)*u
        if 1.6<abs(k)<6.5 and abs(w)<7:
            t=abs(k)-1.62;s=-1 if k>0 else 1;q=(x+u*t*s,y+v*t*s)
            if not roadU.buffer(.3).intersects(LineString([(x,y),q])):L.insert(0 if e==0 else len(L),q)
    return L
res=[(k,LineString(meet(meet(list(l.coords),0),-1)).simplify(.05)) for k,l in res]
# ---- checks
bad=0
for k,l in res:
    for s in np.arange(0,l.length,.4):
        p=l.interpolate(s)
        if roadU.contains(p) or bldU.contains(p) or not land.contains(p) or full.distance(p)<2.55 or SEC.distance(p)<.5:bad+=1;print('fouls',round(p.x,1),round(p.y,1),roadU.contains(p),bldU.contains(p),round(tracks.distance(p),2))
allf=unary_union([l for _,l in res]);miss=[]
for ring in RINGS:
    N=int(ring.length);run=[]
    for i in range(N+1):
        p=ring.interpolate(i%N/N,normalized=True)
        if i<N and allf.distance(p)>9.6:run.append(p)
        elif run:
            miss.append(run);run=[]
ends=[Point(l.coords[e]) for _,l in res for e in(0,-1)]
open_=[]
for k,l in res:
    for e in(0,-1):
        p=Point(l.coords[e]);d=min([q.distance(p) for m,q in res if q is not l] or [99])
        if d>1.2:open_.append((round(p.x,1),round(p.y,1),round(d,1),why(p.x,p.y)))
print(len(res),'runs',round(sum(l.length for _,l in res)),'m')
for o in sorted(open_):print('end',o)
un=[o for o in open_ if o[3] is None]
f=lambda q:[round(v,1) for p in q.coords for v in p]
open(R+'/3d/railfence-data.js','w').write('/* Fences beside the railway in model metres. Coast lines partly from OpenStreetMap (c) OpenStreetMap contributors, ODbL. Built by tools/fences/build-rail-fences.py; do not edit by hand.\n   [kind, points]: 0 = black chainmesh and barbed wire, 2 = galvanised wire with a looped top, 3 = galvanised chainmesh, 4 = black chainmesh, 5 = cream panel wall. */\nexport const RAILFENCES='+json.dumps([[k,f(q)] for k,q in res],separators=(',',':'))+';\n')
json.dump([[k,list(l.coords)] for k,l in res],open(W+'/out.json','w'))
print('bad',bad,'unexplained ends',len(un))
sys.exit(1 if bad or un else 0)
