"""Removes baked landmark models that 3d/landmarks.js now draws from scratch. Usage: strip.py <original landmarks.bin> <original harbour.json> <foot.json> type[:name] ...
The originals are the files at commit e646b64; tools/3d/foot.json is <foot.json>. Current list: townhall portauth statue markets station church civic gage cicerellos@14 creatures "pub:Sail" "pub:National" "pub:Orient" "pub:Hotel Fremantle".
foot.json holds the landmark rectangles (LMK3D.L3) dumped from the map page."""
import sys,json,struct,math
B,J,F,*kill=sys.argv[1:];b=open(B,'rb').read();v=len(b)//20;R=json.load(open(J));L3=json.load(open(F))['L3']
# a type may carry its own clearance, e.g. cicerellos@14
MG={k.split('@')[0].split(':')[0]:float(k.split('@')[1]) for k in kill if '@' in k};kill=[k.split('@')[0] for k in kill]
hit=lambda L:any(k.split(':')[0]==L['t'] and (':' not in k or (k.split(':')[1] in (L['n'] or ''))) for k in kill)
def inside(L,x,y,m):
    o=L['o'];c,s=math.cos(o['a']),math.sin(o['a']);dx,dy=x-o['ox'],y-o['oy'];return abs(dx*c+dy*s)<o['w']/2+m and abs(-dx*s+dy*c)<o['h']/2+m
K=[L for L in L3 if hit(L)];O=[L for L in L3 if not hit(L)]
drop=lambda x,y:(-558<x<-522 and 944<y<971) or any(inside(L,x,y,MG.get(L['t'],4.5)) for L in K) and not any(inside(L,x,y,.3) for L in O)
keep=[] # the box in drop() is the first Little Creatures deck and tanks, replaced by 3d/dining.js
for t in range(0,v,3):
    p=[struct.unpack_from('<3f',b,(t+i)*12) for i in range(3)]
    if not drop(sum(q[0] for q in p)/3,sum(q[1] for q in p)/3):keep+=[t,t+1,t+2]
out=b''.join(b[i*12:i*12+12] for i in keep)+b''.join(b[v*12+i*4:v*12+i*4+4] for i in keep)+b''.join(b[v*16+i*4:v*16+i*4+4] for i in keep)
open('3d/data/landmarks.bin','wb').write(out)
for r in R:
    if r['k']=='text':r['v']=[t for t in r['v'] if not drop(sum(q[0] for q in t['q'])/4,sum(q[1] for q in t['q'])/4)]
    if r['k']=='lamps':r['v']=[l for l in r['v'] if not drop(l[0],l[1])]
# the court under the prison gatehouse is paved and closed to traffic: the drive stops short either side, so the gate stands clear of any road
from shapely.geometry import Polygon,LineString
from shapely.ops import unary_union
gate=LineString([(345.6-.7*6,1281.8-.714*6),(345.6+.7*6,1281.8+.714*6)]).buffer(11,cap_style=2)
# kerbs and service lanes give way by up to a metre where they touch the surveyed walls of the markets and the prison
FB=[Polygon(x['p']).buffer(1) for x in json.load(open(F))['bld'] if x['n'] in('Fremantle Markets','East Workshops') or (x['a']>3800 and 400<x['cx']<410 and 1350<x['cy']<1362)]
gate=unary_union([gate]+FB)
def clip(k):
    out=[]
    for r in R:
        if r['k']!=k:out.append(r);continue
        p=lambda f:[(f[i],f[i+1]) for i in range(0,len(f),2)];g=Polygon(p(r['r'][0]),[p(h) for h in r['r'][1:]]).buffer(0)
        if not g.intersects(gate):out.append(r);continue
        for q in getattr(g.difference(gate),'geoms',[g.difference(gate)]):
            if q.area>2:out.append({**r,'r':[[round(c,1) for z in list(h.coords)[:-1] for c in z] for h in [q.exterior,*q.interiors]]})
    return out
R=clip('road');R=clip('kerb')
open('3d/data/harbour.json','w').write('[\n'+',\n'.join(json.dumps(o,separators=(',',':')) for o in R)+'\n]')
for r in R:
    if r['k']=='labels':r['v']+=[['FREMANTLE PRISON',401,1336,24],['CUSTOMS HOUSE',-112,575,16],['SHIPWRECKS MUSEUM',-452,697,18],['WHALERS TUNNEL',-415,544,8],['POST OFFICE',60,660,20],['ARTS CENTRE',1045,834,20],['ESPLANADE HOTEL',-215,975,20],
     ['COAST PORT BEACH',1634,-678,12],['ALCHEMY SAUNAS',1598,-666,8],['PORT BEACH TOILETS',1553,-655,9],['SURF CLUB ANNEXE',1525,-653,8],['FREMANTLE SURF LIFE SAVING CLUB',2296,-830,14],['ORANGE BOX',2343,-842,10],
     ['ROUS HEAD TRUCK STOP',656,-723,10],['CAFÉ ROUS',680,-692,8],['TRUCK MARSHALLING AREA',556,-790,8]]
open('3d/data/harbour.json','w').write('[\n'+',\n'.join(json.dumps(o,separators=(',',':')) for o in R)+'\n]')
print('triangles',v//3,'->',len(keep)//3,[L['t']+':'+str(L['n']) for L in K])
