"""Fits the road edges to the traffic, so nothing that drives ever leaves the road, and says where the kerbs go.
   python3 tools/roads/build-edges.py paths.json     needs shapely; run node tools/roads/paths.js paths.json first. Safe to run again.
Every lane, turn, truck route and bus route is driven once with the longest vehicle that uses it. Where a wheel or a corner would pass the edge, the edge moves out to a rounded kerb line (as real corners have), never on to a building,
the railway, water or a bus stop. Writes: the road and footpaths in 3d/data/harbour.json; road-corners.js (the rounded corners, for the map and nearRoad); 3d/kerbs-data.js (gaps in the kerbs); and moves trees that a corner reaches."""
import bisect,json,math,os,re,sys
from shapely.geometry import LineString,Point,Polygon,MultiPoint,box
from shapely.ops import linemerge,nearest_points,unary_union
from shapely.prepared import prep
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../..');HP=R+'/3d/data/harbour.json'
d=json.load(open(sys.argv[1]));H=json.load(open(HP));E=d['E'];M=.35 # M: clear road kept beside the wheels
pt=lambda f:list(zip(f[::2],f[1::2]));P=lambda o:Polygon(pt(o['r'][0]),[pt(h) for h in o['r'][1:]]).buffer(0);lay=lambda *k:unary_union([P(o) for o in H if o['k'] in k])
parts=lambda g:[p for p in getattr(g,'geoms',[g]) if p.geom_type=='Polygon']
clip=box(-2590,-1990,3390,2283);old=lay('road');land=lay('land');decks=[]
for b in d['BRG']:
    q=lambda u,s:(b['S'][0]+b['ex']*u-b['ey']*s,b['S'][1]+b['ey']*u+b['ex']*s);decks.append(Polygon([q(b['u0']-3,-b['hw']),q(b['u1']+3,-b['hw']),q(b['u1']+3,b['hw']),q(b['u0']-3,b['hw'])]))
deck=unary_union(decks);ok=unary_union([old,deck]);OK=prep(ok.buffer(-M+.02));CL=prep(clip)
# ---- how each kind of vehicle sits on its path (the same rules as pose(), pieces() and busPlace() in map/index.html)
def at(p,s):
    X,Y,C=p;n=len(C);lo=0 if s<=0 else n-2 if s>=C[-1] else min(bisect.bisect_right(C,s)-1,n-2);t=(s-C[lo])/((C[lo+1]-C[lo]) or 1);return X[lo]+(X[lo+1]-X[lo])*t,Y[lo]+(Y[lo+1]-Y[lo])*t
def rect(x,y,a,x0,x1,w):
    c,s=math.cos(a),math.sin(a);return Polygon([(x+c*u-s*v,y+s*u+c*v) for u,v in((x0,-w/2),(x1,-w/2),(x1,w/2),(x0,w/2))])
ang=lambda a,b:math.atan2(b[1]-a[1],b[0]-a[0])
def rigid(L,W,h):
    def f(p,s):a=at(p,s+h);b=at(p,s-h);return[rect((a[0]+b[0])/2,(a[1]+b[1])/2,ang(b,a),-L/2,L/2,W)]
    return f
def semi(dog,f=6.6,W=2.6,r=12.45):
    kp=((19.75 if dog else r)-f)/2
    def g(p,s):
        A=lambda u:at(p,s+u);K=A(kp);o=[rect(*K,ang(K,A(kp+4.2)),-1.7,f,W),rect(*K,ang(A(kp-9),K),-r,.95,W)]
        if dog:a=A(kp-17.95);t=ang(a,A(kp-14.1));o.append(rect(a[0]+math.cos(t)*1.85,a[1]+math.sin(t)*1.85,t,-3.7,3.3,W))
        return o
    return g
def artic(p,s):
    f=at(p,s+6.7);j=at(p,s-2.1);r=at(p,s-9);return[rect(*j,ang(j,f),-.2,11.8,2.9),rect(*j,ang(r,j),-8,-.4,2.9)]
def path(X,Y):
    C=[0]
    for i in range(1,len(X)):C.append(C[-1]+math.hypot(X[i]-X[i-1],Y[i]-Y[i-1]))
    return X,Y,C
need=[];core=[]
STN=box(85,538,268,585) # the bus station is all paved
def drive(X,Y,fns,s0,s1,st,C=None):
    p=(X,Y,C) if C else path(X,Y) # buses measure their way along the published route, not along the lane
    if p[2][-1]<1:return
    core.append(LineString(list(zip(X,Y))).buffer(.9,cap_style=2,resolution=2))
    for fn in fns:
        s=s0
        while s<=min(s1,p[2][-1]-s0): # a trip ends with the front bumper at the end of the road
            for b in fn(p,s):
                if not CL.contains(b):continue
                if not OK.contains(b) and not STN.contains(b.centroid):need.append(b)
            s+=st
used=[{n for m in(e if e else []) if m for n,w in m if w>1e-6} for e in d['turnk']]
for i,j,ln,X,Y in d['T']:
    if E[j]['n1'] in used[i]:L=E[i]['len'];drive(X,Y,[rigid(7.2,2.3,2.0)],3.6,L+min(20,max(0,E[j]['len']-3.6)),.6)
for X,Y in d['S']:drive(X,Y,[rigid(7.2,2.3,2.0)],3.6,1e9,.6)
for X,Y in d['TR']:drive(X,Y,[semi(0),semi(1),rigid(11,2.7,3.1)],14,1e9,1)
for b in d['bus']:
    if b:drive(b['X'],b['Y'],[rigid(14,2.9,3.6),artic],7,1e9,1,b['C'])
sweep=unary_union(need)
hard=unary_union([lay('bld','spec').buffer(.08),lay('ballast').buffer(.1)]+[Point(q).buffer(.12) for s in d['stops'] for q in s]).union(box(-3e3,-3e3,4e3,3e3).difference(land.buffer(-.4)))
want=sweep.buffer(M+1.5,resolution=4).buffer(-1.5,resolution=4).difference(ok)
near=want.buffer(5);new=old.union(want).buffer(.05).buffer(-.05);new=new.union(new.buffer(2.6,resolution=5).buffer(-2.6,resolution=5).intersection(near)) # no notches left between a corner and the old edge
add=new.difference(old).difference(hard).difference(deck);add=unary_union([p for p in parts(add.buffer(-.04).buffer(.06)) if p.area>.15]);road=old.union(add);slits=road.buffer(.4,join_style=2).buffer(-.4,join_style=2).difference(road).difference(hard);road=road.union(slits).buffer(.03).buffer(-.03) # and no slivers of footpath too thin for a kerb
left=sweep.buffer(-.05).difference(unary_union([road,deck]))
def put(k,g,tol,mn):
    global H
    i=next(n for n,o in enumerate(H) if o['k']==k);H=[o for o in H if o['k']!=k];out=[]
    for p in parts(g.simplify(tol)):
        if p.area>=mn:out.append(dict(k=k,r=[[round(c,1 if k!='road' else 2) for q in list(r.coords)[:-1] for c in q] for r in [p.exterior]+[r for r in p.interiors if Polygon(r).area>mn]]))
    H[i:i]=out
foot=lay('kerb').union(add.buffer(2.2,resolution=3)).difference(road).difference(lay('bld','spec','ballast')).intersection(land)
for k,tol in(('park',.05),('lot',.05)):put(k,lay(k).difference(add.buffer(2.2 if k=='park' else 0)),tol,8)
put('kerb',foot,.1,3);put('road',road,.06,8)
# ---- gaps in the kerbs: [x, y, radius] where traffic drives across the edge (bridge ends, gates, yards), over the railway and at the edge of the model; a fourth value of 1 is a ramp down to the road at a pedestrian crossing
edge=unary_union([p.boundary for p in parts(road)]);gaps=[]
def gap(g,r=.0,most=6):
    if hasattr(g,'geoms'):g=linemerge([l for l in g.geoms if l.geom_type=='LineString'])
    for l in getattr(g,'geoms',[g]):
        if l.is_empty or l.length<.05:continue
        n=max(1,math.ceil(l.length/most))
        for k in range(n):q=l.interpolate((k+.5)/n,normalized=True);gaps.append([round(q.x,1),round(q.y,1),round(l.length/n/2+r,1)])
gap(edge.intersection(unary_union(core)),.7);gap(edge.intersection(deck.buffer(1.2)),.3);gap(edge.intersection(lay('ballast').buffer(.6)),.2);gap(edge.intersection(box(-9e3,-9e3,9e3,9e3).difference(clip.buffer(-3))),.5);gap(edge.intersection(lay('pier').buffer(.5)),.3)
for r in d['pave']:gap(edge.intersection(Polygon(pt(r[0])).buffer(0).buffer(.35)),.4,12) # car parks paved from edge to edge
yard=MultiPoint(d['yard']).buffer(.75,resolution=1) if d['yard'] else Polygon();gap(edge.intersection(yard),.6)
nz=0
for x,y,c,s,h in d['zeb']:
    for t in(-1,1):
        q=Point(x+c*t*h,y+s*t*h);e=nearest_points(edge,q)[0]
        if e.distance(q)<4:gaps.append([round(e.x,1),round(e.y,1),2,1]);nz+=1
open(R+'/3d/kerbs-data.js','w').write('/* Where the kerbs stop: x, y, radius, and 1 for a ramp at a pedestrian crossing (0 = no kerb). Built by tools/roads/build-edges.py; do not edit by hand. */\nexport const GAPS='+json.dumps([g if len(g)>3 else g+[0] for g in gaps],separators=(',',':'))+';\n')
# ---- the rounded corners, for the map and for everything that asks where the road is
CP=R+'/road-corners.js';prev=[]
if os.path.exists(CP):prev=[Polygon(pt(f)).buffer(0) for f in json.loads(re.search(r'=(\[.*\]);',open(CP).read(),re.S).group(1))]
cor=unary_union([add.buffer(.12)]+prev);cor=cor.intersection(road);L=[[round(c,1) for q in list(p.exterior.coords)[:-1] for c in q] for p in parts(cor.simplify(.08)) if p.area>.25]
open(CP,'w').write("/* Rounded corners and wider stretches of road: the ground between the plain width of each road and its kerb. Built by tools/roads/build-edges.py; do not edit by hand. */\nconst CORNERS="+json.dumps(L,separators=(',',':'))+';\n')
# ---- trees a corner has reached step back to the nearest clear ground
TP=R+'/3d/trees-data.js';s=open(TP).read();m=re.search(r'v:\[([^\]]*)\]',s);T=[int(v) for v in m.group(1).split(',')];pa=prep(add.buffer(.55));solid=prep(unary_union([road.buffer(.5),lay('bld','spec').buffer(.8),lay('ballast').buffer(2)]+[Point(q).buffer(1) for w in d['stops'] for q in w]));moved=[];gone=[]
for i in range(0,len(T),5):
    x,y=T[i]/10,T[i+1]/10
    if not pa.contains(Point(x,y)):continue
    b=next(((x+r*math.cos(a/12*math.pi),y+r*math.sin(a/12*math.pi)) for r in(.6,.9,1.2,1.6,2,2.5,3,3.6,4.2,5) for a in range(24) if not solid.contains(Point(x+r*math.cos(a/12*math.pi),y+r*math.sin(a/12*math.pi)))),None)
    if b:T[i],T[i+1]=round(b[0]*10),round(b[1]*10);moved.append((round(x),round(y)))
    else:gone.append((round(x),round(y)));T[i:i+5]=[None]*5
T=[v for v in T if v is not None]
open(TP,'w').write(s[:m.start(1)]+','.join(map(str,T))+s[m.end(1):])
open(HP,'w').write('[\n'+',\n'.join(json.dumps(o,separators=(',',':'),ensure_ascii=False) for o in H)+'\n]')
print('road added %.0f m2 in %d places; %d corner pieces; kerb gaps %d and ramps %d; trees moved %s, removed for want of room %s'%(add.area,len(parts(add)),len(L),len(gaps)-nz,nz,moved,gone))
print('still past the edge:',sorted([(round(p.area,2),[round(c) for c in p.representative_point().coords[0]]) for p in parts(left) if p.area>.1],reverse=True)[:30])
