"""Shapes Arthur Head to the surveyed cliffs, and clears the ground in front of the Whalers Tunnel. Run once more only if prep.py is run again.
python3 tools/3d/arthur-head.py      needs shapely
Cliff lines, tunnel and footpaths: (c) OpenStreetMap contributors, ODbL (ways 50062795, 50062814, 350717723, 350717724, 50063847, 50063850, 232494770, 232494771), read 30 Dec 2026.
Changes 3d/data/harbour.json (kinds bluff, apron, fpath) and takes the footprint of the steel canopy, once drawn as a house, out of it and out of geo.js. The tunnel and the rock faces are drawn by 3d/whalers.js."""
import json,math,os
from shapely.geometry import Polygon,LineString,Point,box
from shapely.ops import unary_union
ROOT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../..');F=ROOT+'/3d/data/harbour.json';rec=json.load(open(F))
pts=lambda r:list(zip(r[::2],r[1::2]));poly=lambda o:Polygon(pts(o['r'][0]),[pts(h) for h in o['r'][1:]]).buffer(0)
near=box(-560,460,-380,640);get=lambda k:unary_union([p for p in(poly(o) for o in rec if o['k']==k and 'r' in o) if p.intersects(near)]).intersection(near)
# the seaward cliffs, north to south, then round the landward side well clear of everything
C=Polygon([(-448.7,476.3),(-454,479.1),(-459.6,485.6),(-473,504.4),(-475,510.9),(-474,513.9),(-475,516.6),(-475.4,518.7),(-471.2,522),(-464.4,524.8),(-461.6,525.6),(-461,529.3),(-461.4,532.4),(-460.3,539.7),(-459.9,547.4),(-476.9,590.1),(-460,640),(-380,640),(-380,476)])
O=(-416.5,543.3);P=lambda x,z:(O[0]+.5*x+.866*z,O[1]-.866*x+.5*z)   # the frame of the High Street entrance: x along the wall, z out towards the town
stair=Polygon([P(1.6,2),P(1.6,-3),P(13,-3),P(13,2)])
old=max((poly(o) for o in rec if o['k']=='bluff'),key=lambda p:p.area);old=Polygon(old.exterior)
B=old.intersection(C).difference(stair).buffer(-.6).buffer(.6);B=max(getattr(B,'geoms',[B]),key=lambda g:g.area).simplify(.15)
T=B.buffer(-1.1);T=max(getattr(T,'geoms',[T]),key=lambda g:g.area)
solid=unary_union([get('road').buffer(.4),get('ballast').buffer(.4),get('park'),get('sand')]);canopy=lambda r:len(r)==8 and abs(sum(r[::2])/4+467)<1.5 and abs(sum(r[1::2])/4-528.5)<1.5
blds=unary_union([poly(o) for o in rec if o['k']in('bld','spec') and 'r' in o and poly(o).intersects(near) and not canopy(o['r'][0])])
apron=Polygon([(-506,511),(-494,503),(-486,505),(-478,508),(-462,512),(-452,530),(-455,560),(-466,586),(-478,601),(-496,606),(-519,594)]).difference(B.buffer(-1.5)).difference(solid).difference(blds.buffer(.3))
W=unary_union([LineString([(-476.5,506.5),(-480,512.3),(-482.1,522.7),(-479.7,527.7),(-481.7,543.9),(-480.9,556),(-489.2,573),(-489.7,575.7),(-494.4,601.3)]).buffer(1.25),
  LineString([(-472.5,528.4),(-479.7,527.7)]).buffer(2.0,cap_style=2),LineString([(-481,524.5),(-505,527.4)]).buffer(1.1,cap_style=2)]).buffer(.8).buffer(-.8).difference(get('road')).difference(blds.buffer(.3))
ring=lambda c:[round(v,2) for q in list(c)[:-1] for v in q]
def out(k,g,**x):return[dict(k=k,**x,r=[ring(p.exterior.coords),*[ring(h.coords) for h in p.interiors]]) for p in getattr(g,'geoms',[g]) if p.area>1]
gone=[o for o in rec if o['k']=='bld' and 'r' in o and canopy(o['r'][0])];print('canopy records',len(gone),'bluff',round(old.area),'->',round(B.area))
i=next((i for i,o in enumerate(rec) if o['k']=='bluff'),len(rec));new=out('bluff',B,z=0)+out('bluff',T,z=6.6)+out('apron',apron)+out('fpath',W)
rec=[o for o in rec[:i] if o not in gone and o['k'] not in('apron','fpath')]+new+[o for o in rec[i:] if o['k'] not in('bluff','apron','fpath') and o not in gone]
open(F,'w').write('[\n'+',\n'.join(json.dumps(o,separators=(',',':')) for o in rec)+'\n]')
g=open(ROOT+'/geo.js').read();s='["",6,[-473,530,-462,531,-461,527,-473,526]],';print('geo.js',g.count(s));open(ROOT+'/geo.js','w').write(g.replace(s,''))
