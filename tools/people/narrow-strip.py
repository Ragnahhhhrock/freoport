#!/usr/bin/env python3
"""One-off edit of 3d/data/harbour.json: narrows Market Street and the Cappuccino Strip end of South Terrace to two lanes, so there is room for footpaths.
The ways are the NARROW list in map/index.html. Same rules as tools/3d/prep.py, so a full re-bake gives the same result. Needs shapely."""
import json,os
from shapely.geometry import Polygon,LineString,Point
from shapely.ops import unary_union
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../..');P=R+'/3d/data/harbour.json'
d=json.load(open(P));src=open(R+'/geo.js').read();G=json.loads(src[src.index('{'):src.rindex('}')+1])
NARROW={433,873,15,788,1248,1249,1654,946,872,1653};W=5.5
pt=lambda f:[(f[i],f[i+1]) for i in range(0,len(f),2)];RW=[0,5,7,11,15,18]
L=unary_union([LineString(pt(G['road'][i][1])) for i in NARROW]);zone=L.buffer(13)
def poly(r):return Polygon(pt(r['r'][0]),[pt(h) for h in r['r'][1:]]).buffer(0)
lay=lambda k:unary_union([poly(r) for r in d if r['k']==k])
land=lay('land');base=unary_union([LineString(pt(f)).buffer((W if i in NARROW else RW[c])/2,cap_style=1,resolution=3) for i,(c,f) in enumerate(G['road'])])
roads=base.buffer(1.6).buffer(-1.6).intersection(land);walls=unary_union([poly(r) for r in d if r['k'] in('bld','spec')])
def put(k,g,tol,mn):
    global d
    hit=[r for r in d if r['k']==k and poly(r).intersects(zone)];old=unary_union([poly(r) for r in hit]);g=old.difference(zone).union(g.intersection(zone)).buffer(.01).buffer(-.01);i=next(n for n,r in enumerate(d) if r['k']==k);ids={id(r) for r in hit};d=[r for r in d if id(r) not in ids];out=[]
    g=g.simplify(tol)
    for p in getattr(g,'geoms',[g]):
        if p.geom_type=='Polygon' and p.area>=mn:out.append(dict(k=k,r=[[round(c,1) for q in list(r.coords)[:-1] for c in q] for r in [p.exterior]+[r for r in p.interiors if Polygon(r).area>mn]]))
    d[i:i]=out
# pavement reaches the shop fronts here, instead of stopping 2.2 m from the road
kerb=roads.buffer(5.5).difference(roads).difference(walls).intersection(land)
was=lay('road').intersection(zone).area
put('road',roads,.2,8);put('kerb',kerb,.2,4)
ds=next(r for r in d if r['k']=='dash');near=L.buffer(1.2);n=len(ds['v'])
ds['v']=[v for v in ds['v'] if not near.contains(Point((v[0]+v[2])/2,(v[1]+v[3])/2))]
# one centre line, half way between the two lanes
A=LineString(pt(G['road'][433][1]));B=LineString(pt(G['road'][873][1]));s=8
while s+3<A.length-8:
    a,b=(lambda q:((q.x+(w:=B.interpolate(B.project(q))).x)/2,(q.y+w.y)/2))(A.interpolate(s)),(lambda q:((q.x+(w:=B.interpolate(B.project(q))).x)/2,(q.y+w.y)/2))(A.interpolate(s+3))
    ds['v'].append([round(v,1) for v in(*a,*b)]);s+=9
print('road in the zone %.0f -> %.0f m2'%(was,lay('road').intersection(zone).area),'dashes',n,len(ds['v']))
open(P,'w').write('[\n'+',\n'.join(json.dumps(r,separators=(',',':'),ensure_ascii=False) for r in d)+'\n]')
