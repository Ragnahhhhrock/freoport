#!/usr/bin/env python3
"""Builds /port-lights.js (the lights of North Quay and the container yards) and /3d/yards-data.js (stacks, painted ground, buildings) from tools/port/readings.py.
   node tools/fences/occupancy.js occ.json && python3 tools/port/build-port.py occ.json      needs shapely, numpy, Pillow
   Readings are off the Esri aerial of 6 December 2025. Each box takes the colour of the box seen there; the aerial itself is only sampled, never stored.
   A stack is left out, box by box, wherever the model has a road, rail, building, water, fence or anything that moves. A light is moved to the nearest clear ground; its real position stays in readings.py."""
import json,math,os,sys,io,urllib.request
from concurrent.futures import ThreadPoolExecutor
import numpy as np
from PIL import Image
from shapely.geometry import Polygon,Point,LineString,box
from shapely.ops import unary_union
from shapely.prepared import prep
from shapely import affinity
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../..');sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from readings import LIGHTS,Y,GROUND,SLOTS,BUILD
occ=json.load(open(sys.argv[1]));H=json.load(open(R+'/3d/data/harbour.json'))
def P(k):return unary_union([Polygon(list(zip(q['r'][0][::2],q['r'][0][1::2])),[list(zip(h[::2],h[1::2])) for h in q['r'][1:] if len(h)>5]).buffer(0) for q in H if q['k']==k])
V=lambda k:next(q['v'] for q in H if q['k']==k)
AREA=box(-760,-960,1660,40);land=P('land');kerb=unary_union([P('road'),P('kerb')]).intersection(AREA);rail=unary_union([P('ballast'),P('sleep'),P('rails')]).intersection(AREA);bld=P('bld').intersection(AREA)
rows={}
for s in occ['occ']:
    x,y=map(int,s.split(','));rows.setdefault(y,[]).append(x)
strips=[]
for y,X in rows.items():
    X.sort();a=b=X[0]
    for x in X[1:]+[10**6]:
        if x>b+1:strips.append(box(a-.55,y-.55,b+.55,y+.55));a=x
        b=x
used=unary_union(strips)
way=unary_union([box(x-.55,y-.55,x+.55,y+.55) for x,y in occ['way']])  # the yard trucks' one-way loops (truckWay in map/index.html), whether or not one drove there during the scan
B=occ['blocks'];blocks=unary_union([box(x,y,x+w,y+h) for x,y,w,h in B])
QN,TL=-74,-332
aisles=unary_union([box(x+w+.2,TL,x+w+7.8,QN-26) for x,y,w,h in B]+[box(16,TL-6.2,1345,TL+6.2),box(55,QN-52,1345,QN)])      # aisles, truck lane and wharf: kept clear for any carrier or truck
stk=box(366,-433,1166,-409.5)                                                    # reach stackers and their row of boxes beside the train (freight.js)
f=open(R+'/3d/fences-data.js').read();FN=[json.loads(f[f.index('FENCES=')+7:f.index(';\n',f.index('FENCES='))]),json.loads(f[f.index('GATES=')+6:f.index(';\n',f.index('GATES='))])]
fence=unary_union([LineString(list(zip(p[::2],p[1::2]))) for L in FN for _,p in L])
tanks=unary_union([Point(x,z).buffer(r) for x,z,r,h in V('tanks')]);trees=unary_union([Point(t[0],t[1]).buffer(1.2) for t in V('trees')]+[Point(t[0],t[1]).buffer(1.2) for t in V('pines')]);stop=box(484,-905,706,-680);cars=unary_union([box(x-3.4,y-1.6,x+3.4,y+1.6) for x,y in occ['parked']])
base=unary_union([kerb.buffer(.6),rail.buffer(1.4),bld.buffer(.6),fence.buffer(1.3),used.buffer(1),way,aisles,stk,tanks.buffer(1),trees,stop,cars.buffer(.4)]).union(AREA.difference(land.buffer(-3)))
def cells(q):
    x0,y0,x1,y1,ax,n,*r=q;L=12.3 if (r[0] if r else 12)==12 else 6.15;deg=r[1] if len(r)>1 else 0;auto=len(r)>2
    w,h=x1-x0,y1-y0;cx,cy=(x0+x1)/2,(y0+y1)/2;lw,lh=(w,h) if ax=='x' else (h,w)
    nl=max(1,round((lw+.15)/(L+.35)));nw=max(1,int((lh+.35)/2.6));a=math.radians(deg)+(0 if ax=='x' else math.pi/2);c,s=math.cos(a),math.sin(a);o=[]
    for i in range(nl):
        for j in range(nw):
            u=(i-(nl-1)/2)*(L+.35);v=(j-(nw-1)/2)*2.6;o.append((cx+u*c-v*s,cy+u*s+v*c,a,L,n,auto,(i,j,nl,nw)))
    return o
# ---- colours, sampled from the aerial ----
LON,LAT,C,S=115.74,-32.05,math.cos(math.radians(50)),math.sin(math.radians(50));K=111320*math.cos(math.radians(LAT));Z=19;T={}
def tile(t):
    for k in range(4):
        try:return t,np.asarray(Image.open(io.BytesIO(urllib.request.urlopen('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/%d/%d/%d'%(Z,t[1],t[0]),timeout=30).read())).convert('RGB'))
        except Exception as e:err=e
    raise err
def px(x,y):
    ex=x*C+y*S;ey=-x*S+y*C;n=2**Z;la=math.radians(LAT-ey/110900);return ((LON+ex/K+180)/360*n,(1-math.asinh(math.tan(la))/math.pi)/2*n)
def pts(c):
    x,y,a,L=c[:4];ca,sa=math.cos(a),math.sin(a);return [px(x+u*ca-v*sa,y+u*sa+v*ca) for u in np.linspace(-L*.36,L*.36,7) for v in(-.5,0,.5)]
all_=[(n,q,c) for n,v in Y.items() for q in v for c in cells(q)]
need={(int(a),int(b)) for *_,c in all_ for a,b in pts(c)}
with ThreadPoolExecutor(16) as e:T=dict(e.map(tile,need))
def colour(c):
    v=np.array([T[int(a),int(b)][int(b%1*256),int(a%1*256)] for a,b in pts(c)],float);return np.median(v,0),v.std(0).mean()
FL=prep(base);out=[];drop=0;gone=0;keep=[]
from shapely.strtree import STRtree
placed=[]
for name,q,c in all_:
    x,y,a,L,n,auto,(i,j,nl,nw)=c;m,sd=colour(c);sat=m.max()-m.min();lum=m.mean()
    if auto and sat<26 and 62<lum<178:gone+=1;continue                          # bare bitumen or concrete, not a box
    if lum<34:m=np.array([47,61,90.])                                            # in the shadow of the next stack
    g=affinity.translate(affinity.rotate(box(-L/2,-1.22,L/2,1.22),math.degrees(a),origin=(0,0)),x,y)
    if FL.intersects(g) or blocks.buffer(1).intersects(g):drop+=1;continue
    if any(g.distance(p)<.02 for p in placed if abs(p.centroid.x-x)<14 and abs(p.centroid.y-y)<14):drop+=1;continue
    placed.append(g);out.append((name,x,y,a,L,n,m,sat,lum,(i,j,nl,nw)))
# ---- lights ----
stacks=unary_union(placed);R0={'tee':1.5,'crate':2,'crown':2,'post':.8,'low':.7}
nolight=unary_union([kerb.buffer(.5),rail.buffer(1.6),bld.buffer(.5),fence.buffer(.5),used.buffer(.9),way,blocks.buffer(.6),stacks.buffer(.25),aisles,stk,tanks.buffer(.6),cars.buffer(.3)]).union(AREA.difference(land.buffer(-2)))
lit=[];mv=[];lost=[]
for x,y,h,k,how in LIGHTS:
    r=R0[k];N=prep(nolight.intersection(box(x-32,y-32,x+32,y+32)).buffer(r));best=None
    for d in [0]+[i*.5 for i in range(1,56)]:
        for t in range(1 if d==0 else max(8,int(d*5))):
            a=t/max(8,int(d*5))*math.tau;p=(x+math.cos(a)*d,y+math.sin(a)*d)
            if N.intersects(Point(p)) or any(math.dist(p,o[:2])<9 for o in lit):continue
            best=p;break
        if best:break
    if not best:lost.append((x,y,k));continue
    lit.append((round(best[0],1),round(best[1],1),h,k));mv.append((round(d,1),x,y,k))
D=sorted(m[0] for m in mv)
print('boxes on the ground',len(out),'left out for the model\'s roads, rail, buildings and paths',drop,'bare ground',gone)
print('lights',len(lit),'of',len(LIGHTS),'median move',D[len(D)//2],'most',D[-3:],'lost',lost)
open(R+'/port-lights.js','w').write("/* Lights of North Quay, the rail terminal and the container yards: [x, y, height m, kind]. Read off the Esri aerial of 6 December 2025 and street-level photographs; built by tools/port/build-port.py from tools/port/readings.py. Do not edit by hand. */\nconst PORTLIGHTS="+json.dumps([list(l) for l in lit],separators=(',',':'))+';\n')
# ---- stacks: [x, y, turn, long?, [colour of each box from the ground up]] ----
import random;random.seed(5);by={}
hx=lambda m:'#%02x%02x%02x'%tuple(int(max(0,min(255,v))) for v in m)
for o in out:by.setdefault(o[0],[]).append(o)
cols=[];ci={}
def ix(m):
    m=np.array(m,float);h=hx(np.round(m/24)*24)
    if h not in ci:ci[h]=len(cols);cols.append(h)
    return ci[h]
rec=[]
for name,L in by.items():
    for _,x,y,a,ln,n,m,sat,lum,(i,j,nl,nw) in L:
        k=max(1,n-(random.random()<.22)-((j in(0,nw-1)) and nw>3 and random.random()<.3))
        near=[o for o in L if abs(o[1]-x)<16 and abs(o[2]-y)<16]
        rec.append([round(x,2),round(y,2),round(a%math.pi,3),1 if ln>8 else 0,[ix(random.choice(near)[6]) for _ in range(k-1)]+[ix(m)]])
# ---- buildings, ground and painted slots ----
bs=[]
block_=unary_union([kerb.buffer(.3),rail,bld,fence.buffer(.3),used.buffer(.6),way,blocks.buffer(.4),aisles,stacks]+[Point(l[:2]).buffer(2.1) for l in lit])
for x,y,w,d,t,h,k in BUILD:  # as read, or up to 9 m away and down to four fifths of the size
    near=block_.intersection(Point(x,y).buffer(60));best=None
    for sc in(1,.9,.8):
        for q in range(0,19):
            for a in range(1 if q==0 else 16):
                p=(x+math.cos(a*math.pi/8)*q/2,y+math.sin(a*math.pi/8)*q/2);g=affinity.translate(affinity.rotate(box(-w*sc/2,-d*sc/2,w*sc/2,d*sc/2),t,origin=(0,0)),*p)
                if not g.intersects(near):best=[round(p[0],1),round(p[1],1),round(w*sc,1),round(d*sc,1),t,h,k];break
            if best:break
        if best:break
    print('building',k,(x,y),'at '+str(best[:4]) if best else 'no room in the model, left out')
    if best:bs.append(best)
gr=[]
inside=land.buffer(-1.2).difference(unary_union([P('sand'),P('park')]).buffer(.3))
for c,p in GROUND:
    g=Polygon(p).intersection(inside)
    for q in (g.geoms if hasattr(g,'geoms') else [g]):
        if q.area>40:gr.append([c,[[round(v,1) for u in q.simplify(.3).exterior.coords[:-1] for v in u]]+[[round(v,1) for u in h.coords[:-1] for v in u] for h in q.simplify(.3).interiors]])
clean=prep(unary_union([kerb.buffer(.4),rail,bld,stacks.buffer(.1),blocks]));sl=[]
for x0,y0,x1,y1,dx,dy in SLOTS:
    for i in range(int((x1-x0)/dx+1e-6)+1):
        for j in range(int((y1-y0)/dy+1e-6)+1):
            x,y=x0+i*dx,y0+j*dy
            if not clean.intersects(Point(x,y).buffer(.7)):sl+=[round(x,1),round(y,1)]
open(R+'/3d/yards-data.js','w').write("/* Container yards around North Quay and Rous Head, in model metres. Read off the Esri aerial of 6 December 2025; built by tools/port/build-port.py from tools/port/readings.py. Do not edit by hand.\n   STACKS: [x, y, turn, 1 = 40 ft or 0 = 20 ft, colours from the ground up]. GROUND: [colour, rings]. SLOTS: x, y of each painted corner mark. SHEDS: [x, y, length, depth, turn, height, kind]. */\n"
 +'export const COLOURS='+json.dumps(cols,separators=(',',':'))+';\nexport const STACKS='+json.dumps(rec,separators=(',',':'))+';\nexport const GROUND='+json.dumps(gr,separators=(',',':'))+';\nexport const SLOTS='+json.dumps(sl,separators=(',',':'))+';\nexport const SHEDS='+json.dumps(bs,separators=(',',':'))+';\n')
print({k:len(v) for k,v in by.items()},'boxes in all',sum(len(r[4]) for r in rec),'colours',len(cols),'marks',len(sl)//2)
if '-v' in sys.argv:print(sorted(mv,reverse=True)[:25])
