"""Adds the High Street roundabout, the truck slip lane and the first 500 m of High Street / Leach Highway (State Route 7) from OpenStreetMap, to geo.js (map and traffic) and 3d/data/harbour.json (3D ground).
Safe to run again. Run after prep.py. Needs shapely and node.
   curl -o osm.json 'https://api.openstreetmap.org/api/0.6/map.json?bbox=115.7620,-32.0550,115.7760,-32.0465' && python3 tools/roads/build-leach.py osm.json
Entries are [class, points, 1]: the 1 marks a one-way road, driven in the order of its points. A 2 is the same, and trucks prefer it."""
import json,math,os,re,subprocess,sys
from shapely.geometry import LineString,Polygon,box
from shapely.ops import unary_union
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../..');EDGE=2285 # the 3D ground stops at y = 2300
WAYS=[1080259754,1268975525,940729408,1079786209,1079786210, # roundabout
 303181028,298579714, # Stirling Highway in and out
 1079898185, # slip lane, Stirling Highway southbound to Leach Highway eastbound (Main Roads H940)
 303181026,1079898183,671206774, # eastbound
 172247477,1346992348,1079898178,1079898184,1079898179,1043639037,1079786206, # westbound
 1079898188,790426655,790426654,671206773,298579689, # slip lane, westbound past the roundabout
 172247475,303181024,1079786207,298579685,1079898180, # High Street west of the roundabout
 292153148,1079786211] # slip lane, High Street to Stirling Highway northbound
CLS={'trunk':5,'trunk_link':4,'primary':4}
E=json.load(open(sys.argv[1]))['elements'];nd={e['id']:e for e in E if e['type']=='node'};wy={e['id']:e for e in E if e['type']=='way'}
C,S=math.cos(math.radians(50)),math.sin(math.radians(50));K=111320*math.cos(math.radians(32.05))
def xy(n):
    n=nd[n];e=(n['lon']-115.74)*K;s=(-32.05-n['lat'])*110900;return(e*C-s*S,e*S+s*C)
new=[]
for i in WAYS:
    w=wy[i];t=w['tags'];assert t.get('oneway')=='yes' or t.get('junction')=='roundabout',i
    p=[xy(n) for n in w['nodes']];q=[]
    for a,b in zip(p,p[1:]+[None]):
        if a[1]<=EDGE:q.append(a)
        if b and (a[1]<=EDGE)!=(b[1]<=EDGE):
            k=(EDGE-a[1])/(b[1]-a[1]);q.append((a[0]+(b[0]-a[0])*k,EDGE))
    if len(q)>1:new.append([CLS[t['highway']],[round(c) for a in q for c in a],2 if i==1079898185 else 1])
F=R+'/geo.js';s=open(F).read();a=s.index('"road":[')+7;_,n=json.JSONDecoder().raw_decode(s[a:]);old=[r for r in json.loads(s[a:a+n]) if len(r)<3]
open(F,'w').write(s[:a]+json.dumps(old+new,separators=(',',':'),ensure_ascii=False)+s[a+n:])
# 3D ground
RW=[0,5,7,11,15,18];pt=lambda f:list(zip(f[::2],f[1::2]));poly=lambda o:Polygon(pt(o['r'][0]),[pt(h) for h in o['r'][1:]]).buffer(0)
H=json.load(open(R+'/3d/data/harbour.json'));L=[(r[0],LineString(pt(r[1]))) for r in new]
add=unary_union([l.buffer(RW[c]/2,resolution=6) for c,l in L]).buffer(1.6).buffer(-1.6).intersection(box(-2600,-2000,3400,2300))
rest=[o for o in H if o['k'] not in('road','kerb')];near=lambda o,g:poly(o).intersects(g)
road=[o for o in H if o['k']=='road'];hit=[o for o in road if near(o,add)];keep=[o for o in road if o not in hit]
U=unary_union([poly(o) for o in hit]+[add]).buffer(.4).buffer(-.4);allr=unary_union([U]+[poly(o) for o in keep])
kerb=[o for o in H if o['k']=='kerb'];kn=unary_union([add.buffer(2.2,resolution=3)]+[poly(o) for o in kerb if near(o,add.buffer(2.2))]).difference(allr)
kerb=[o for o in kerb if not near(o,add.buffer(2.2))]
def out(k,g,tol,mn):
    r=[]
    for p in getattr(g.simplify(tol),'geoms',[g.simplify(tol)]):
        if p.geom_type=='Polygon' and p.area>=mn:r.append(dict(k=k,r=[[round(c,1) for q in list(h.coords)[:-1] for c in q] for h in [p.exterior]+[h for h in p.interiors if Polygon(h).area>mn]]))
    return r
nr=keep+out('road',U,.15,8);nk=kerb+out('kerb',kn,.15,4)
for o in rest:
    if o['k']=='dash':
        o['v']=[d for d in o['v'] if not any(l.distance(LineString([d[:2],d[2:]]))<1 for _,l in L)]
        for c,l in L:
            t=6
            while l.length>18 and t+3<l.length-6:
                a,b=l.interpolate(t),l.interpolate(t+3);o['v'].append([round(a.x,1),round(a.y,1),round(b.x,1),round(b.y,1)]);t+=9
i=next(i for i,o in enumerate(rest) if o['k'] in('ballast','sleep'))
bad=[o.get('n') or o['r'][0][:2] for o in rest if o['k'] in('bld','spec') and near(o,add)];tr=[t[:2] for o in rest if o['k']=='trees' for t in o['v'] if add.buffer(1).intersects(LineString([t[:2],(t[0]+.1,t[1])]))]
rest[i:i]=nk+nr
open(R+'/3d/data/harbour.json','w').write('[\n'+',\n'.join(json.dumps(o,separators=(',',':')) for o in rest)+'\n]')
print('roads',len(new),'added; road pieces',len(road),'->',len(nr),'; area added',round(allr.area-unary_union([poly(o) for o in road]).area),'; buildings touching',bad,'; trees',tr)
