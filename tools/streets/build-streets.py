"""Builds streets/data.js, the geometry and names for the flat street map (/streets/), from OpenStreetMap (c) OpenStreetMap contributors, ODbL.
   python3 tools/streets/build-streets.py [osm.json]     without a file it downloads the area first (about a minute) and, if a name is given that does not exist yet, keeps the download there
Needs shapely. Points are metres east and south of 32.05 S, 115.74 E, times 2, each line as its first point then the steps to the next ones. North is up, unlike the port model, which is turned 50 degrees.
Nothing is drawn or named by hand: a street that is wrong here is wrong in OpenStreetMap, so correct it there and run this again."""
import json,math,os,subprocess,sys,time,datetime,collections
from shapely.geometry import LineString,Polygon,MultiPolygon,Point,box
from shapely.ops import unary_union,linemerge,polygonize
from shapely.strtree import STRtree
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../..')
W,S,E,N=115.722,-32.068,115.776,-32.020;K=111320*math.cos(math.radians(32.05));API='https://api.openstreetmap.org/api/0.6/'
def get(u):
    for t in range(5):
        r=subprocess.run(['curl','-sS','--compressed','-m','90','-A','Freoport/1.0 (https://freoport.com)',API+u],capture_output=True)
        try:return json.loads(r.stdout)['elements']
        except ValueError:time.sleep(5)
    sys.exit('OpenStreetMap did not answer: '+u)
src=sys.argv[1] if len(sys.argv)>1 else None
if src and os.path.exists(src):EL=json.load(open(src))['elements'];day=datetime.date.fromtimestamp(os.path.getmtime(src))
else:
    D={};n=6
    for i in range(n):
        for j in range(n):
            for e in get('map.json?bbox=%.5f,%.5f,%.5f,%.5f'%(W+(E-W)*i/n,S+(N-S)*j/n,W+(E-W)*(i+1)/n,S+(N-S)*(j+1)/n)):D[e['type'],e['id']]=e
    for rel in(2329069,):  # the Swan River, whose outline runs far beyond the map
        for e in get('relation/%d/full.json'%rel):D[e['type'],e['id']]=e
    EL=list(D.values());day=datetime.date.today()
    if src:json.dump({'elements':EL},open(src,'w'))
nd={};wy={};rl={}
for e in EL:{'node':nd,'way':wy,'relation':rl}[e['type']][e['id']]=e
def xy(n):n=nd[n];return((n['lon']-115.74)*K,(-32.05-n['lat'])*110900)
line=lambda w:[xy(n) for n in w['nodes'] if n in nd]
x0,y0,x1,y1=(W-115.74)*K,(-32.05-N)*110900,(E-115.74)*K,(-32.05-S)*110900;BOX=box(x0,y0,x1,y1)
def polys(g):return[] if g.is_empty else[g] if g.geom_type=='Polygon' else[p for q in getattr(g,'geoms',[]) for p in polys(q)]
def lines(g):return[] if g.is_empty else[g] if g.geom_type=='LineString' else[p for q in getattr(g,'geoms',[]) for p in lines(q)]
def areas(test):
    """Every closed way and multipolygon whose tags pass the test: [(shape, tags)]"""
    o=[]
    for w in wy.values():
        t=w.get('tags',{})
        if test(t) and w['nodes'][0]==w['nodes'][-1] and len(w['nodes'])>3:o.append((Polygon(line(w)).buffer(0),t))
    for r in rl.values():
        t=r.get('tags',{})
        if t.get('type')=='multipolygon' and test(t):
            ring=lambda role:unary_union(list(polygonize(unary_union([LineString(line(wy[m['ref']])) for m in r['members'] if m['type']=='way' and m['ref'] in wy and (m['role'] or 'outer')==role and len(line(wy[m['ref']]))>1] or [LineString()]))))
            o.append((ring('outer').difference(ring('inner')).buffer(0),t))
    return[(g.intersection(BOX),t) for g,t in o if g.intersects(BOX)]
# land: the coastline cuts the map into pieces; OpenStreetMap draws it with the land on its left
coast=[LineString(line(w)) for w in wy.values() if w.get('tags',{}).get('natural')=='coastline']
seg=[(a,b) for l in coast for a,b in zip(l.coords,l.coords[1:])];tree=STRtree([LineString(s) for s in seg])
land=[]
for p in polygonize(unary_union([l.intersection(BOX.buffer(1)) for l in coast]+[BOX.exterior])):
    v=0
    for i in tree.query(p.exterior):
        a,b=seg[i];L=math.dist(a,b)
        if L<.5:continue
        m=((a[0]+b[0])/2,(a[1]+b[1])/2);q=Point(m[0]+(b[1]-a[1])/L*.2,m[1]-(b[0]-a[0])/L*.2)  # y runs south, so left of the way is (dy, -dx)
        if p.exterior.distance(Point(m))<.05:v+=1 if p.contains(q) else -1
    if v>0:land.append(p)
water=areas(lambda t:t.get('natural')=='water')
land=unary_union(land).difference(unary_union([g for g,t in water]))
GREEN=lambda t:t.get('leisure') in('park','pitch','golf_course','garden','nature_reserve') or t.get('landuse') in('recreation_ground','cemetery','village_green') or t.get('natural') in('wood','scrub')
green=unary_union([g for g,t in areas(GREEN)]).intersection(land);sand=unary_union([g for g,t in areas(lambda t:t.get('natural')=='beach' or t.get('natural')=='sand')]).intersection(land)
bld=[g for g,t in areas(lambda t:t.get('building') not in(None,'no','roof')) if g.area>25]
pier=unary_union([LineString(line(w)).buffer(1.5 if w['tags']['man_made']=='pier' else 4) if w['nodes'][0]!=w['nodes'][-1] else Polygon(line(w)).buffer(0) for w in wy.values() if w.get('tags',{}).get('man_made') in('pier','breakwater','groyne') and len(line(w))>3 or w.get('tags',{}).get('man_made')=='pier']).intersection(BOX)
# streets: [class, name]. 5 highway, 4 main road, 3 distributor, 2 street, 1 lane, 0 mall or walk, -1 path (named paths only)
CLS={'motorway':5,'trunk':5,'primary':4,'secondary':4,'tertiary':3,'residential':2,'unclassified':2,'living_street':1,'service':1,'pedestrian':0}
G=collections.defaultdict(list)
for w in wy.values():
    t=w.get('tags',{});h=t.get('highway','');c=CLS.get(h.replace('_link',''))
    if c is None and h in('footway','path','cycleway','steps') and t.get('name'):c=-1
    if c is None or t.get('area')=='yes' or len(line(w))<2:continue
    n=t.get('name','')
    if h=='service' and not n and(t.get('service') in('parking_aisle','driveway','drive-through') or t.get('access') in('private','no')):continue
    if h.endswith('_link'):c-=1
    G[n,c].append(LineString(line(w)))
def merge(L):g=linemerge(unary_union(L)) if len(L)>1 else L[0];return lines(g.intersection(BOX))
roads=[]
for(n,c),L in sorted(G.items(),key=lambda k:(k[0][1],k[0][0])):
    for l in merge(L):
        if l.length>3:roads.append((c,n,l.simplify(.6)))
rail=[l.simplify(.6) for l in merge([LineString(line(w)) for w in wy.values() if w.get('tags',{}).get('railway')=='rail' and w['tags'].get('service') not in('yard','siding','spur','crossover')])]
# other names: suburbs, water, beaches, parks, stations. kind, name, x, y, metres across (for when to show it)
P=[];seen=set()
def name(k,n,p,size):
    if n and(k,n) not in seen and BOX.buffer(-60).contains(p):seen.add((k,n));P.append([k,n,round(p.x),round(p.y),round(size)])
for e in nd.values():
    t=e.get('tags',{});p=lambda:Point(xy(e['id']))
    if t.get('place') in('suburb','town'):name('suburb',t.get('name'),p(),1500)
    if t.get('railway')=='station':name('station',t.get('name','').replace(' Station','').replace(' Railway',''),p(),0)
inner=lambda g:max(polys(g),key=lambda p:p.area).representative_point() if polys(g) else None
for g,t in sorted(water,key=lambda a:-a[0].area):
    if t.get('name') and g.area>4000:name('water',t['name'],inner(g),math.sqrt(g.area))
for g,t in areas(lambda t:t.get('natural')=='beach'):
    if t.get('name') and polys(g):name('beach',t['name'],inner(g),math.sqrt(g.area))
for g,t in sorted(areas(lambda t:t.get('leisure')=='park' or t.get('landuse')=='recreation_ground' or t.get('leisure')=='golf_course' or t.get('leisure')=='marina'),key=lambda a:-a[0].area):
    if t.get('name') and g.area>1500 and polys(g):name('water' if t.get('leisure')=='marina' else 'park',t['name'],g.centroid if g.contains(g.centroid) else inner(g),math.sqrt(g.area))
def enc(c):
    q=[];a=b=None
    for x,y in c:
        x,y=round(x*2),round(y*2)
        if a is None:q+=[x,y]
        elif(x,y)!=(a,b):q+=[x-a,y-b]
        a,b=x,y
    return q
def shape(g,tol,least):return[[enc(r.coords) for r in[p.exterior]+[h for h in p.interiors if Polygon(h).area>least]] for p in polys(g.simplify(tol)) if p.area>=least]
names=sorted({n for c,n,l in roads if n});ix={n:i+1 for i,n in enumerate(names)}
D=dict(date=day.isoformat(),box=[round(v) for v in(x0,y0,x1,y1)],land=shape(land,.5,20),green=shape(green,.8,150),sand=shape(sand,.8,60),pier=shape(pier,.4,4),bld=[r for g in bld for r in shape(g,.5,20)],rail=[enc(l.coords) for l in rail],names=names,roads=[[c,ix.get(n,0)]+enc(l.coords) for c,n,l in roads],places=P)
open(R+'/streets/data.js','w').write('/* Generated by tools/streets/build-streets.py: never edit by hand. Map data (c) OpenStreetMap contributors, ODbL: https://www.openstreetmap.org/copyright */\nconst MAP='+json.dumps(D,separators=(',',':'),ensure_ascii=False)+';\n')
print('land',round(land.area/1e6,2),'sq km; streets',len(names),'; road lines',len(roads),'; buildings',len(D['bld']),'; other names',len(P))
off=sorted({n for c,n,l in roads if c>=1 and n and l.intersection(land).length<.2*l.length and l.length>40});print('mostly over water (bridges expected):',off)
