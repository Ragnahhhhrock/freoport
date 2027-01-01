#!/usr/bin/env python3
"""Widens the paving of some public car parks in 3d/data/harbour.json by 1.6 m, so that the rows along their edges, which the aerial pictures show, have room for a 5.2 m bay: the OpenStreetMap outlines are drawn along the cars' noses or the aisle.
   Never over a road, kerb, railway, building, path or the water. Run once after tools/3d/prep.py; running it again changes nothing. Needs shapely."""
import json,os,re
from shapely.geometry import Polygon,Point
from shapely.ops import unary_union
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../..');F=R+'/3d/data/harbour.json';H=json.load(open(F))
ring=lambda r:list(zip(r[::2],r[1::2]))
poly=lambda *K:unary_union([Polygon(ring(o['r'][0]),[ring(h) for h in o['r'][1:] if len(h)>5]).buffer(0) for o in H if o['k'] in K and len(o['r'][0])>5])
L=[Polygon(ring(q)).buffer(0) for q in json.loads(re.search(r'"park_lot":(\[\[.*?\]\])',open(R+'/geo.js').read()).group(1))]
Z=unary_union([q for q in L if any(q.distance(Point(p))<1 for p in[(330,1185),(-345,1085),(262,1310),(363,1040),(980,735)]) or 540<q.centroid.x<800 and 930<q.centroid.y<1095 and q.area/max(q.length/2,1)<6])
no=unary_union([poly('road').buffer(.35),poly('ballast','sleep','rails').buffer(3),poly('bld','spec').buffer(.8),poly('lot')]);land=poly('land').buffer(-3)
new=Z.buffer(1.6,join_style=2).difference(no).intersection(land).buffer(-.25).buffer(.25);n=0;out=[]
for g in(new.geoms if hasattr(new,'geoms') else[new]):
    if g.area<6:continue
    g=g.buffer(.06,join_style=2);out.append({'k':'lot','r':[[round(v,1) for p in list(r.coords)[:-1] for v in p] for r in[g.exterior,*g.interiors]]});n+=g.area
if n>60:
    s=open(F).read();i=s.index('{"k":"lot"');open(F,'w').write(s[:i]+''.join(json.dumps(o,separators=(',',':'))+',\n' for o in out)+s[i:]);json.load(open(F))
print('added',len(out),'strips,',round(n),'m2')
