"""One-off edit of 3d/data/harbour.json: takes out the old Walyalup north approach road and lays the approaches on the bridge's true line.
Same rules as tools/3d/prep.py (road buffer, 2.2 m kerb), so a full re-bake gives the same result."""
import json,os
from shapely.geometry import Polygon,LineString,box
from shapely.ops import unary_union
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../..');P=R+'/3d/data/harbour.json'
d=json.load(open(P));src=open(R+'/geo.js').read();G=json.loads(src[src.index('{'):src.rindex('}')+1])
pt=lambda f:[(f[i],f[i+1]) for i in range(0,len(f),2)];RW=[0,5,7,11,15,18]
OLD=(4,[1729.6,340,1734,318,1745,303,1762,282,1780,262,1799,248])
NEW=[(4,[1715.9,328.4,1799,248]),(4,[1539.5,520.7,1520,564]),(3,[1539.5,520.7,1527,534,1508,545,1478,550])]
buf=lambda c,f:LineString(pt(f)).buffer(RW[c]/2,cap_style=1,resolution=3)
zone=box(1440,200,1850,620)
def poly(r):return Polygon(pt(r['r'][0]),[pt(h) for h in r['r'][1:]]).buffer(0)
lay=lambda k:unary_union([poly(r) for r in d if r['k']==k])
land=lay('land');base=unary_union([buf(c,f) for c,f,*_ in G['road']]);new=unary_union([buf(c,f) for c,f in NEW])
roads=base.union(new).intersection(land)
def put(k,g,tol,mn):
    """replace layer k inside the zone only"""
    global d
    hit=[r for r in d if r['k']==k and poly(r).intersects(zone)];old=unary_union([poly(r) for r in hit]);g=old.difference(zone).union(g.intersection(zone)).buffer(.01).buffer(-.01);i=next(n for n,r in enumerate(d) if r['k']==k);ids={id(r) for r in hit};d=[r for r in d if id(r) not in ids];out=[]
    g=g.simplify(tol)
    for p in getattr(g,'geoms',[g]):
        if p.geom_type=='Polygon' and p.area>=mn:out.append(dict(k=k,r=[[round(c,1) for q in list(r.coords)[:-1] for c in q] for r in [p.exterior]+[r for r in p.interiors if Polygon(r).area>mn]]))
    d[i:i]=out
kerb=roads.buffer(2.2,resolution=2).difference(roads).intersection(land)
ov=roads.union(kerb)
for k in('park','lot'):
    g=lay(k);put(k,g.difference(ov if k=='park' else roads),.3,8)
put('road',roads,.3,8);put('kerb',kerb,.3,4)
ds=next(r for r in d if r['k']=='dash');oldb=buf(*OLD).difference(base)
from shapely.geometry import Point
ds['v']=[v for v in ds['v'] if not oldb.contains(Point((v[0]+v[2])/2,(v[1]+v[3])/2))]
for c,f in NEW:
    l=LineString(pt(f));s=6
    while s+3<l.length-6:
        a=l.interpolate(s);b=l.interpolate(s+3);ds['v'].append([round(a.x,1),round(a.y,1),round(b.x,1),round(b.y,1)]);s+=9
for r in d:
    if r['k']=='bld' and poly(r).intersection(new).area>.1:print('BUILDING OVERLAP',r['n'],poly(r).intersection(new).area)
print('new road on land %.0f%%'%(100*new.intersection(land).area/new.area),'rail gap %.1f'%lay('ballast').distance(new))
deck=LineString([(1539.5,520.7),(1715.9,328.4)]).buffer(15,cap_style=2).union(new.buffer(2.5))
for r in d:
    if r['k'] in('trees','pines'):n=len(r['v']);r['v']=[t for t in r['v'] if not deck.contains(Point(t[0],t[1]))];print(r['k'],'removed',n-len(r['v']))
open(P,'w').write('[\n'+',\n'.join(json.dumps(r,separators=(',',':'),ensure_ascii=False) for r in d)+'\n]')
