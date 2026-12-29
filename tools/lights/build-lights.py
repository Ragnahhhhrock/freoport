#!/usr/bin/env python3
"""Builds /lights.js: the street lights on Stirling Highway (Victoria Street end to High Street) and Canning Highway (Queen Victoria Street to Bedford Street).
   python3 tools/lights/build-lights.py      needs shapely
   Each reading below is one pole seen from above: metres along the highway from the start of the line, metres to the right of the line (negative = left) and the kind of pole.
   Read by eye off aerial views on 29 Dec 2026, lined up to about 3 m; kinds checked in street-level photos. 'osm' readings are street lamps mapped in OpenStreetMap (ODbL); 'est' ones fill gaps where trees or shade hide the pole.
   Poles are then moved, if need be, off the roads, buildings, railway and water as the model draws them."""
import json,math,os
from shapely.geometry import Polygon,Point
from shapely.ops import unary_union
from shapely.prepared import prep
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../..')
STIRLING=[(2741,-755),(2375,-442),(2218,-252),(2183,-190),(2157,-60),(2145,60),(2135,180),(2110,380),(2107,437),(2072,850),(2070,900),(2067,945),(2050,1075),(2042,1122),(1788,1477),(1703,1550),(1605,1640),(1543,1685),(1465,1792)]
CURVE=[(2065,960),(2060,1058),(2045,1129),(2033,1164),(2014,1207),(1974,1280),(1947,1318),(1886,1388),(1840,1434),(1793,1476)]  # the bend between Canning Highway and Marmion Street
CANNING=[(1560,592),(1604,636),(1701,722),(1750,743),(2022,913),(2070,940),(2130,985),(2178,1039),(2235,1104),(2420,1320)]
# kinds: timber = lamp on a timber power pole, twin = two raised arms in the median, one = one raised arm, bridge = two heads on one side, blue / grey = swan neck, mast = tall mast with four floodlights
READ=[
 # window start, metres into the window, metres down the window (its middle is 22), kind
 ('S',0,79.5,21.5,'timber'),('S',0,109,24.5,'timber'),('S',110,27,27,'timber'),('S',110,63.5,30.5,'timber'),('S',110,97,34.5,'timber'),
 ('S',220,28.5,41.5,'timber'),('S',220,68,40,'timber'),('S',220,105.5,37,'timber'),('S',330,29.5,32.5,'timber'),('S',330,64.5,27,'timber'),('S',330,94,23,'timber'),
 ('S',440,11.5,20,'timber'),('S',440,56.5,18.5,'timber'),('S',440,71,18,'timber'),('S',550,0,16.5,'timber'),('S',550,31,17,'timber'),('S',550,64.5,17,'timber'),('S',550,94,16,'timber'),
 ('S',440,78,32,'one'),('S',550,60.5,31.5,'one'),('S',550,95,31.5,'one'),('S',660,23.5,32,'one'),('S',660,63.5,37,'one'),('S',660,102,39.5,'one'),
 ('S',770,9,28.5,'twin'),('S',770,55,32.5,'twin'),('S',880,2,28,'twin'),('S',880,43,26.5,'twin'),('S',880,88,24,'twin'),('S',990,36.5,22.5,'twin'),('S',990,83,24,'twin'),
 ('S',1100,22,23.5,'mast'),('S',1100,33,23,'twin'),('S',1100,82,19.5,'mast'),('S',1100,88,20,'twin'),('S',1210,22,19,'twin'),('S',1210,65.5,19,'twin'),('S',1210,109,19,'twin'),
 ('S',1320,45,8,'one'),('S',1320,98,10,'one'),
 ('S',1430,26,29,'bridge'),('S',1430,77,28.5,'bridge'),('S',1540,15,28.5,'bridge'),('S',1540,70,28.5,'bridge'),('S',1650,5,28,'bridge'),('S',1650,59,28,'bridge'),('S',1760,5.5,28,'bridge'),('S',1760,60.5,28,'bridge'),
 ('S',1870,7,4,'one'),
 ('B',0,40,10.5,'one'),('B',0,88,12,'one'),('B',110,33,32.5,'one','est'),('B',110,88,13,'one'),('B',220,38,33,'one','est'),('B',220,97,14,'one'),('B',330,45,35,'one','est'),('B',330,103,16,'one'),('B',440,50,37,'one','est'),('B',440,106,15.5,'one'),('B',550,3,37.5,'one'),
 ('S',2530,68,10,'one'),('S',2530,98,33,'one','est'),
 ('S',2640,57.5,14.5,'one'),('S',2640,61,38,'one','est'),('S',2640,102.5,17,'one'),('S',2640,102.5,39,'one','est'),('S',2750,39.5,16.5,'one'),('S',2750,39.5,36,'one','est'),('S',2750,104,14.5,'one'),('S',2750,104,36,'one','est'),
 ('S',2860,53,18,'one'),('S',2860,53,43,'one','est'),('S',2860,102.5,9.5,'one'),('S',2860,102.5,43,'one','est'),('S',2970,15,14,'twin'),
 ('C',220,143,9,'blue'),('C',330,68,20.5,'blue'),('C',440,25.5,5,'blue'),('C',440,85.5,24,'blue'),('C',550,24,5,'blue'),('C',550,24,27.5,'blue'),('C',660,29.5,10,'blue'),('C',660,49,27.5,'blue'),('C',660,76.5,13,'blue'),
 ('C',770,8,32,'blue'),('C',770,55,32,'blue','est'),('C',770,106,14,'blue'),('C',770,141,32,'blue','est'),('C',880,70,14.5,'blue'),('C',990,10,31,'blue','est'),('C',990,35,31,'blue'),('C',990,66,12.5,'blue')]
OSM=[(1631,644,'grey'),(1662,701,'grey'),(1713,716,'grey'),(1731,746,'grey'),(1762,735,'blue'),(1775,769,'blue')]
def at(P,s):
    for i,(a,b) in enumerate(zip(P,P[1:])):
        d=math.dist(a,b)
        if s<=d or i==len(P)-2:return a[0]+(b[0]-a[0])*s/d,a[1]+(b[1]-a[1])*s/d
        s-=d
def ln(P):return sum(math.dist(a,b) for a,b in zip(P,P[1:]))
def spot(P,s0,X,Y):  # a reading in a 110 m window laid along the chord of the line, back to model metres
    a,b=at(P,s0),at(P,min(ln(P),s0+110));L=math.dist(a,b);ux,uy=(b[0]-a[0])/L,(b[1]-a[1])/L;v=Y-22
    return a[0]+ux*X-uy*v,a[1]+uy*X+ux*v
# the middle of each highway as the model draws it: halfway between the two carriageways, or the line itself where there is only one
_g=open(R+'/geo.js').read();GEO=json.JSONDecoder().raw_decode(_g[_g.index('{'):])[0]['road']
def middle(P,cl):
    L=[[(r[i],r[i+1]) for i in range(0,len(r),2)] for c,r,*_ in GEO if c in cl];o=[];n=int(ln(P)//12)
    for i in range(n+1):
        x,y=at(P,i*ln(P)/n*.9999);a,b=at(P,max(0,i*ln(P)/n-3)),at(P,min(ln(P)*.9999,i*ln(P)/n+3));d=math.dist(a,b);ux,uy=(b[0]-a[0])/d,(b[1]-a[1])/d;h=[]
        for l in L:
            for q,r in zip(l,l[1:]):  # where the road line crosses the cross-section here
                m=math.dist(q,r)
                if m<.5 or abs(((r[0]-q[0])*ux+(r[1]-q[1])*uy)/m)<.8:continue
                s1=(q[0]-x)*ux+(q[1]-y)*uy;s2=(r[0]-x)*ux+(r[1]-y)*uy
                if s1*s2>0 or s1==s2:continue
                t=s1/(s1-s2);v=-(q[0]+(r[0]-q[0])*t-x)*uy+(q[1]+(r[1]-q[1])*t-y)*ux
                if abs(v)<26:h.append(v)
        if h:v=(min(h)+max(h))/2;o.append((x-uy*v,y+ux*v,max(h)-min(h)))
    return [(a,b) for a,b,_ in o]
def near(P,x,y):
    m=(1e9,)
    for a,b in zip(P,P[1:]):
        d=math.dist(a,b);ux,uy=(b[0]-a[0])/d,(b[1]-a[1])/d;t=max(0,min(d,(x-a[0])*ux+(y-a[1])*uy));q=(a[0]+ux*t,a[1]+uy*t);D=math.dist(q,(x,y))
        if D<m[0]:m=(D,q,(ux,uy))
    return m
D=json.load(open(R+'/3d/data/harbour.json'))
def polys(k):
    o=[]
    for e in D:
        if e['k']==k:
            r=[[(q[i],q[i+1]) for i in range(0,len(q),2)] for q in e['r']];p=Polygon(r[0],[h for h in r[1:] if len(h)>2]).buffer(0);o.append(p)
    return unary_union(o)
road,bld,rail,land=polys('road'),polys('bld'),polys('ballast'),polys('land')
near_=Point(2050,500).buffer(2200);bad=unary_union([road.buffer(.7),bld.buffer(.6),rail.buffer(1)]).intersection(near_);B=prep(bad);LD=prep(land.buffer(-1))
MID={'S':middle(STIRLING,(5,)),'B':middle(CURVE,(5,)),'C':middle(CANNING,(4,5))}
SIGNALS=[(1688.3,1582.4)]  # traffic light posts (SIG in map/index.html) that a light would otherwise share a spot with
_b=open(R+'/bus-stops.js').read();KEEP=[(p,3) for p in SIGNALS]  # and clear of bus stops: post, shelter, waiting places and the footway passengers walk along
for b in json.JSONDecoder().raw_decode(_b[_b.index('const BUSSTOPS=')+15:])[0]:
    if not b:continue
    KEEP.append((b['p'][:2],1))
    if b.get('s'):KEEP.append((b['s'][:2],2.9))
    KEEP+=[(b['q'][i:i+2],.6) for i in range(0,len(b.get('q') or []),3)]+[(b['w'][i:i+2],.6) for i in range(0,len(b['w']),2)]
out=[];moved=[];lost=[];lines={'S':STIRLING,'B':CURVE,'C':CANNING}
def put(x,y,kind,l,src):
    P=MID[l];q=near(P,x,y)[1];ux,uy=near(lines[l],x,y)[2];side=-(x-q[0])*uy+(y-q[1])*ux;s=-1 if side>0 else 1;ang=math.atan2(s*ux,-s*uy)  # the arm points across the road
    if kind=='bridge':  # against the seaward parapet of Stirling Bridge (STIR in map/index.html), clear of the traffic lanes
        S,N,W=(2069.4,854.8),(2104.6,441.3),19.5;L=math.dist(S,N);ex,ey=(N[0]-S[0])/L,(N[1]-S[1])/L;u=(x-S[0])*ex+(y-S[1])*ey;v=-(W/2-.6)
        out.append([round(S[0]+ex*u-ey*v,1),round(S[1]+ey*u+ex*v,1),kind,round(math.atan2(ex,-ey),3)]);return
    best=None
    for r in [i*.25 for i in range(0,45)]:
        for k in range(1 if r==0 else 32):
            a=k*math.pi/16;p=(x+r*math.cos(a),y+r*math.sin(a))
            if kind!='twin' and (-(p[0]-q[0])*uy+(p[1]-q[1])*ux)*side<0:continue  # stay on its own side
            if B.contains(Point(p)) or not LD.contains(Point(p)) or any(math.dist(p,o[:2])<8 for o in out) or any(math.dist(p,o)<d for o,d in KEEP):continue
            best=p;break
        if best:break
    if not best and kind=='twin':  # the model draws the two carriageways touching here: stand it in the middle on a short kerbed island (fifth value 1). Traffic stays 6 m or more away.
        out.append([round(q[0],1),round(q[1],1),kind,round(ang,3),1]);return
    if not best:lost.append((kind,round(x),round(y),[round(v,1) for v in q],round(ang,3)));return
    moved.append((math.dist(best,(x,y)),kind,round(x),round(y)));out.append([round(best[0],1),round(best[1],1),kind,round(ang,3)])
for r in READ:put(*spot(lines[r[0]],r[1],r[2],r[3]),r[4],r[0],r[5] if len(r)>5 else 'aerial')
for x,y,k in OSM:put(x,y,k,'C','osm')
import collections
print(len(out),dict(collections.Counter(o[2] for o in out)),'median move %.1f m'%sorted(m[0] for m in moved)[len(moved)//2]);print('no room',lost);print('largest moves',sorted(moved,reverse=True)[:14])
open(R+'/lights.js','w').write('/* Street lights on Stirling Highway and Canning Highway: [x, y, kind, way the arm points]. Built by tools/lights/build-lights.py from aerial views and OpenStreetMap (c) OpenStreetMap contributors, ODbL. */\nconst LIGHTS='+json.dumps(out,separators=(',',':'))+';\n')
