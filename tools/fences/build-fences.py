#!/usr/bin/env python3
"""Builds /3d/fences-data.js: the port's security fence as lines in model metres.
   node tools/fences/occupancy.js occ.json && python3 tools/fences/build-fences.py occ.json [osm.xml]      needs shapely
   Terminal, wharf and container yard boundaries, and the Victoria Quay fence lines, are OpenStreetMap ways (ODbL). A boundary that runs beside a road is moved back behind the kerb;
   where a road, a rail line or anything that moves crosses it, the fence is left open and gets a gate. The wharf edge stays open, as on the quay itself."""
import json,math,os,sys,urllib.request,xml.etree.ElementTree as ET
from shapely.geometry import Polygon,LineString,MultiLineString,Point,box
from shapely import affinity
from shapely.ops import unary_union,linemerge,substring
root=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../..')
LON,LAT,C,S=115.74,-32.05,math.cos(math.radians(50)),math.sin(math.radians(50))
def xy(lo,la):
    ex=(lo-LON)*111320*math.cos(math.radians(LAT));ey=(LAT-la)*110900;return ex*C-ey*S,ex*S+ey*C
if len(sys.argv)>2:raw=open(sys.argv[2],'rb').read()
else:raw=urllib.request.urlopen(urllib.request.Request('https://api.openstreetmap.org/api/0.6/map?bbox=115.725,-32.056,115.757,-32.033',headers={'User-Agent':'Freoport/1.0 (https://freoport.com)'})).read()
r=ET.fromstring(raw);N={n.get('id'):xy(float(n.get('lon')),float(n.get('lat'))) for n in r.iter('node')};W={w.get('id'):[N[a.get('ref')] for a in w.iter('nd') if a.get('ref') in N] for w in r.iter('way')}
occ=json.load(open(sys.argv[1]))
H=json.load(open(root+'/3d/data/harbour.json'))
P=lambda k:unary_union([Polygon(list(zip(q['r'][0][::2],q['r'][0][1::2])),[list(zip(h[::2],h[1::2])) for h in q['r'][1:]]).buffer(0) for q in H if q['k']==k])
V=lambda k:next(q['v'] for q in H if q['k']==k)
land,kerb,bld,ballast=P('land'),unary_union([P('road'),P('kerb')]),P('bld'),unary_union([P('ballast'),P('sleep'),P('rails')])
lines=[(LineString(list(zip(f[::2],f[1::2]))),w) for c,w,f in occ['road'] if len(f)>3]
rows={}
for s in occ['occ']:
    x,y=map(int,s.split(','));rows.setdefault(y,[]).append(x)
strips=[]
for y,X in rows.items():
    X.sort();a=b=X[0]
    for x in X[1:]+[10**6]:
        if x>b+1:strips.append(box(a-.55,y-.55,b+.55,y+.55));a=x
        b=x
used=unary_union(strips).buffer(.3)
_y=open(root+'/3d/yards-data.js').read();_y=json.loads(_y[_y.index('STACKS=')+7:_y.index(';\n',_y.index('STACKS='))])  # container yards: tools/port/build-port.py
_l=open(root+'/port-lights.js').read();_l=json.loads(_l[_l.index('PORTLIGHTS=')+11:_l.rindex(';')])
stacks=unary_union([affinity.translate(affinity.rotate(box(-6.1 if l else -3.03,-1.22,6.1 if l else 3.03,1.22),math.degrees(a),origin=(0,0)),x,y) for x,y,a,l,_ in _y]+[box(*b[:2],b[0]+b[2],b[1]+b[3]) for b in occ['blocks']])
hard=unary_union([kerb.buffer(.6),ballast.buffer(1.4),used.buffer(.9),bld.buffer(.35),stacks.buffer(1.2)]+[Point(p[:2]).buffer(2.3 if p[3] in('crate','crown') else 1.8 if p[3]=='tee' else 1) for p in _l]+[box(x-3.4,y-1.6,x+3.4,y+1.6) for x,y in occ['parked']]+[box(x-1.4,y-2.9,x+1.4,y+2.9) for x,y in V('newcars')]).simplify(.08)
# the wharf edge stays open: drop whatever runs along the water, but let a side fence come out to it
shore=unary_union([g.boundary for g in (land.geoms if land.geom_type=='MultiPolygon' else [land])])
def inland(line):
    n=max(1,round(line.length/3));out=[];a=None
    for i in range(n+1):
        ok=i<n
        if ok:
            m,u,v=(line.interpolate((i+t)/n,normalized=True) for t in(.5,0,1))
            if shore.distance(m)<14:
                k=shore.project(m);q=shore.interpolate(k+2);o=shore.interpolate(k-2)
                ok=land.contains(m) and abs(math.sin(math.atan2(q.y-o.y,q.x-o.x)-math.atan2(v.y-u.y,v.x-u.x)))>=.6
        if ok and a is None:a=i
        if not ok and a is not None:out.append(substring(line,a/n,i/n,normalized=True).intersection(land.buffer(-1.6)));a=None
    return out
def heading(l,p):
    s=l.project(p);a,b=l.interpolate(max(0,s-4)),l.interpolate(min(l.length,s+4));return math.atan2(b.y-a.y,b.x-a.x)
def behind(A):
    """move a boundary back where a road, rail line or stack runs along it"""
    for _ in range(2):
        cut=[]
        for R in ([A.exterior] if A.geom_type=='Polygon' else [g.exterior for g in A.geoms]):
            s=0
            while s<R.length:
                p=R.interpolate(s);t=heading(R,p)
                for l,w in lines:
                    d=l.distance(p)
                    if d<w/2+4 and abs(math.sin(heading(l,p)-t))<.5:cut.append(l.intersection(p.buffer(16)).buffer(w/2+3.4,cap_style=2))
                s+=4
        A=A.difference(unary_union(cut)).buffer(-2.5,join_style=2).buffer(2.5,join_style=2)
        if A.geom_type!='Polygon':A=max(A.geoms,key=lambda g:g.area)
        A=Polygon(A.exterior).simplify(.8)
    return A
w=lambda i:Polygon(W[i]).buffer(0)
ZONES=[(0,['1309504624','1309504626','1309203091','1309505034'],'DP World and Patrick terminals'),(0,['1309203089'],'container yards and rail terminal'),(0,['1309203083'],'container yard'),(0,['1309203078','1309198458'],'container yards'),
  (0,['1309506535','1309506537'],'container yards'),(0,['1309504634'],'berths 11 and 12'),(0,['1309506573'],'berths 1 and 2'),(1,['1309204780','1309204779','1309205271'],'Victoria Quay')]
# slivers between neighbouring leases to fill, and thin corridors to leave out
ADD={'1309504624':[box(598,-394,655,-335)]};CUT={'1309504624':[box(1150,-460,1530,-345)],'1309203089':[box(1186,-428,1245,-365),box(283,-446,362,-390)]}
def parts(g):return [] if g.is_empty else [g] if g.geom_type=='LineString' else [q for q in g.geoms if q.geom_type=='LineString']
LMIN=22;out=[];gates=[];done=[]
def lay(line,kind,name):
    no=unary_union([hard.intersection(line.buffer(3))]+[d.buffer(5) for d in done]);L=[]
    for g in inland(line):L+=[q.simplify(.25) for q in parts(g.difference(no))]
    # a ring starts and ends at the same point: join the two pieces there
    m=linemerge(MultiLineString(L)) if len(L)>1 else L[0];L=[q for q in parts(m) if q.length>LMIN]
    for q in L:out.append((kind,q,name));done.append(q)
    ends=[(q,e) for q in L for e in (0,-1)];un=set()
    c=sorted((Point(a.coords[i]).distance(Point(b.coords[j])),m,n) for m,(a,i) in enumerate(ends) for n,(b,j) in enumerate(ends) if m<n)
    for d,m,n in c:
        if m in un or n in un or d<2.5 or d>34:continue
        a,b=ends[m][0].coords[ends[m][1]],ends[n][0].coords[ends[n][1]];gl=LineString([a,b])
        if not gl.intersects(kerb) and not gl.intersects(used):continue
        un|={m,n}
        # the leaf slides back behind whichever side has clear ground
        for (q,e),o in ((ends[m],b),(ends[n],a)):
            k=list(q.coords);k=k if e==0 else k[::-1];ux,uy=k[1][0]-k[0][0],k[1][1]-k[0][1];l=math.hypot(ux,uy);ln=min(d,9)
            if l<ln+.6:continue
            ux,uy=ux/l,uy/l;hit=0
            for s in (1,-1):
                f=lambda t:(k[0][0]+ux*t-uy*.45*s,k[0][1]+uy*t+ux*.45*s);leaf=LineString([f(.3),f(.3+ln)])
                if not leaf.intersects(hard):gates.append((kind,leaf));hit=1;break
            if hit:break
for kind,ids,name in ZONES:
    A=unary_union(ADD.get(ids[0],[])+[w(i).buffer(9,join_style=2) for i in ids]).buffer(-9,join_style=2)
    A=A.difference(unary_union(CUT.get(ids[0],[])))
    if A.geom_type!='Polygon':A=max(A.geoms,key=lambda g:g.area)
    lay(LineString(behind(Polygon(A.exterior)).exterior.coords),kind,name)
for i in ('279937414','279937419'):lay(LineString(W[i]),1,'Victoria Quay')
f=lambda q:[round(v,1) for p in q.coords for v in p]
bad=[q for _,q,_ in out+[(0,g,0) for _,g in gates] if q.intersection(hard).length>.6];assert not bad,"%d lines foul something: %s"%(len(bad),[(q.coords[0],round(q.intersection(hard).length,1)) for q in bad])
js='/* Port security fence lines in model metres, from OpenStreetMap (c) OpenStreetMap contributors, ODbL. Built by tools/fences/build-fences.py. [kind, points]: 0 = chainmesh and barbed wire, 1 = steel palisade. */\n'
open(root+'/3d/fences-data.js','w').write(js+'export const FENCES='+json.dumps([[k,f(q)] for k,q,_ in out],separators=(',',':'))+';\nexport const GATES='+json.dumps([[k,f(q)] for k,q in gates],separators=(',',':'))+';\n')
print(len(out),'runs',round(sum(q.length for _,q,_ in out)),'m',len(gates),'gates')
