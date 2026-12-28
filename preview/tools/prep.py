import json,math
from shapely.geometry import Polygon,LineString,box,MultiPolygon,Point
from shapely.ops import unary_union
d=json.load(open('dump.json'));L=d['L']
pt=lambda f:[(f[i],f[i+1]) for i in range(0,len(f),2)]
def P(f):
    p=pt(f)
    return Polygon(p).buffer(0) if len(p)>2 else Polygon()
def U(k):return unary_union([P(o['f']) for o in L[k]])
clip=box(-2600,-2000,3400,2300)
water=U('water');land0=P(d['land'])
print('land',land0.bounds,'water',water.bounds)
moles=unary_union([P(o['f']) if o['cl'] or o['n'] in('North Mole',) else LineString(pt(o['f'])).buffer(9) for o in L['mole']])
land=land0.difference(water).buffer(-2.5,join_style=2).buffer(2.5,join_style=2).union(moles).intersection(clip).buffer(0)
piers=unary_union([P(o['f']) if o['cl'] else LineString(pt(o['f'])).buffer(1.6) for o in L['pier']]).difference(land).intersection(clip)
RW=[0,5,7,11,15,18]
roads=unary_union([LineString(pt(o['f'])).buffer(RW[o['c']]/2,cap_style=1,resolution=3) for o in L['road']]).intersection(land)
rail=unary_union([LineString(pt(o['f'])).buffer(1.7,cap_style=2) for o in L['rail']]).intersection(land)
ballast=rail.buffer(1.4,resolution=2).intersection(land)
ind=U('ind').intersection(land)
# port apron + yard as paved ground
park=unary_union([U('park'),U('wood'),U('pitch')]).intersection(land).difference(roads.buffer(.5));lot=U('lot').intersection(land).difference(roads);sand=U('sand').intersection(land)
out=[]
def emit(k,g,tol=.4,mn=8,**ex):
    g=g.simplify(tol)
    for p in (g.geoms if hasattr(g,'geoms') else [g]):
        if p.geom_type!='Polygon' or p.area<mn:continue
        rs=[p.exterior]+[r for r in p.interiors if Polygon(r).area>mn]
        out.append(dict(k=k,r=[[round(c,1) for q in list(r.coords)[:-1] for c in q] for r in rs],**ex))
emit('land',land);emit('pier',piers,.2,4);emit('ind',ind);emit('park',park,.6,30);emit('sand',sand);emit('lot',lot);emit('road',roads,.35);emit('ballast',ballast,.3);emit('rail',rail,.25)
n=0;gab=0
for b in d['bld']:
    p=Polygon(b['p']).buffer(0)
    if p.is_empty or not p.intersects(clip) or p.geom_type!='Polygon':continue
    p=p.simplify(.3);o=p.minimum_rotated_rectangle;r=dict(k='bld',h=b['h'],w=b['w'],t=b['r'],n=b['n'] or '')
    if o.geom_type=='Polygon' and p.area/o.area>.86 and b['h']<=14 and p.area<6500 and min(LineString(list(o.exterior.coords)[i:i+2]).length for i in(0,1))<34:
        q=list(o.exterior.coords)[:4];r['o']=[round(c,1) for a in q for c in a];gab+=1
    r['r']=[[round(c,1) for q in list(p.exterior.coords)[:-1] for c in q]];out.append(r);n+=1
print(n,gab)
for o in L['road']:
    if o['c']>=3:
        l=LineString(pt(o['f']))
        if l.length>150 and l.intersection(land).length>.98*l.length: out.append(dict(k='way',f=[round(v,1) for v in o['f']],c=o['c']))
rd=lambda a:[round(v,1) for v in a]
for k in('blocks','trees','poles','tanks','cars','fish'):
    v=d[k]
    out.append(dict(k=k,v=[rd(x) if k!='fish' else [round(z,2) for z in x] for x in v]))
out.append(dict(k='br',**d['br']))
s='[\n'+',\n'.join(json.dumps(o,separators=(',',':')) for o in out)+'\n]'
open('site/harbour.json','w').write(s);print(len(s),{k:sum(o['k']==k for o in out) for k in {o['k'] for o in out}})
print(land.bounds, water.contains(Point(500,100)), land.contains(Point(500,-100)))
