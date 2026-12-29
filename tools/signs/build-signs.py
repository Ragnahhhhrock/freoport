#!/usr/bin/env python3
"""Builds /signs.js: traffic lights, stop signs, give way signs, roundabout entries, speed limits, pedestrian crossings and one-way slip lanes around the port, from OpenStreetMap (ODbL).
   python3 tools/signs/build-signs.py            downloads the map in tiles (about 3 minutes) and writes signs.js
   Each entry is [x, y, dx, dy]: a point on the road in model metres and the way the traffic it faces is heading. For traffic lights that point is the stop line. Speed limits add the limit. The page works out where the post can stand."""
import json,math,os,sys,time,urllib.request
import xml.etree.ElementTree as ET
LON,LAT,A=115.74,-32.05,math.radians(50)
def xy(lon,lat):
    ex=(lon-LON)*111320*math.cos(math.radians(LAT));ey=(LAT-lat)*110900
    return ex*math.cos(A)-ey*math.sin(A),ex*math.sin(A)+ey*math.cos(A)
N,W={},{}
cache=os.environ.get('OSM_CACHE')
if cache:
    d=json.load(open(cache));N={i:tuple(v) for i,v in d['N'].items()};W={i:tuple(v) for i,v in d['W'].items()};P=d['P']
else:
    P={}
    for i in range(6):
        for j in range(6):
            x,y=115.728+i*.0075,-32.066+j*.0074
            q=urllib.request.Request('https://api.openstreetmap.org/api/0.6/map?bbox=%.5f,%.5f,%.5f,%.5f'%(x,y,x+.0076,y+.0075),headers={'User-Agent':'Freoport/1.0 (https://freoport.com)'})
            r=ET.fromstring(urllib.request.urlopen(q,timeout=90).read())
            for n in r.iter('node'):
                P[n.get('id')]=(float(n.get('lon')),float(n.get('lat')));t={k.get('k'):k.get('v') for k in n.iter('tag')}
                if t:N[n.get('id')]=(*P[n.get('id')],t)
            for w in r.iter('way'):
                t={k.get('k'):k.get('v') for k in w.iter('tag')}
                if 'highway' in t:W[w.get('id')]=(t,[k.get('ref') for k in w.iter('nd')])
            time.sleep(1)
if os.environ.get('OSM_SAVE'):json.dump(dict(N=N,W=W,P=P),open(os.environ['OSM_SAVE'],'w'))
DRIVE={'motorway','trunk','primary','secondary','tertiary','unclassified','residential','service','living_street','trunk_link','primary_link','secondary_link','tertiary_link'}
MAIN={'trunk','primary','secondary','tertiary'}
ways={i:w for i,w in W.items() if w[0]['highway'] in DRIVE}
on={}
for i,(t,nd) in ways.items():
    for k,n in enumerate(nd):on.setdefault(n,[]).append((i,k))
pt=lambda n:xy(*P[n][:2])
def head(i,k,rev):
    nd=ways[i][1];a,b=(k-1,k) if k>0 else (k,k+1)
    if nd[a] not in P or nd[b] not in P:return None
    p,q=pt(nd[a]),pt(nd[b]);d=math.hypot(q[0]-p[0],q[1]-p[1]) or 1;s=-1 if rev else 1
    return s*(q[0]-p[0])/d,s*(q[1]-p[1])/d
R=lambda *v:[round(v[0],1),round(v[1],1),round(v[2],2),round(v[3],2),*v[4:]]
out=dict(sig=[],stop=[],give=[],rbt=[],speed=[])
# slip lanes and other short one-way links beside traffic lights: up to three points and headings on each, so the page can close the wrong direction
out['one']=[];LT=[xy(a,b) for a,b,t in N.values() if t.get('highway')=='traffic_signals']
for i,(t,nd) in ways.items():
    if t.get('oneway') not in('yes','1','-1') or t['highway']=='service' or t.get('junction')=='roundabout':continue
    q=[pt(n) for n in nd if n in P]
    if t['oneway']=='-1':q.reverse()
    sg=[(a,b,math.hypot(b[0]-a[0],b[1]-a[1])) for a,b in zip(q,q[1:])];L=sum(k[2] for k in sg);sg=sorted([k for k in sg if k[2]>1],key=lambda k:-k[2])[:3]
    for a,b,d in sg:
        f=R((a[0]+b[0])/2,(a[1]+b[1])/2,(b[0]-a[0])/d,(b[1]-a[1])/d)
        if L<160 and any(math.hypot(f[0]-g[0],f[1]-g[1])<70 for g in LT):out['one'].append(f)
for n,(lon,lat,t) in N.items():
    h=t.get('highway');u=on.get(n)
    if h=='traffic_signals' and u: # mapped where traffic stops, with the way that traffic is heading; both ways if the map does not say
        i,k=u[0];d=t.get('traffic_signals:direction') or ('forward' if ways[i][0].get('oneway')=='yes' else 'both')
        for q in(['forward','backward'] if d=='both' else [d]):
            v=head(i,k,q=='backward')
            if v:out['sig'].append(R(*xy(lon,lat),*v))
    if h in('stop','give_way') and u:
        i,k=u[0];nd=ways[i][1];d=t.get('direction')
        if d not in('forward','backward'):  # not tagged: the sign faces traffic heading for the nearer junction
            f=next((abs(m-k) for m in range(k+1,len(nd)) if len(on[nd[m]])>1),99);b=next((abs(m-k) for m in range(k-1,-1,-1) if len(on[nd[m]])>1),99);d='forward' if f<=b else 'backward'
        v=head(i,k,d=='backward')
        if v:out['stop' if h=='stop' else 'give'].append(R(*xy(lon,lat),*v))
ring={n for t,nd in ways.values() if t.get('junction')=='roundabout' for n in nd}
for i,(t,nd) in ways.items():
    if t.get('junction')=='roundabout' or t['highway']=='service':continue
    one=t.get('oneway')
    if nd[-1] in ring and one!='-1' and len(nd)>1:
        v=head(i,len(nd)-1,False);v and out['rbt'].append(R(*pt(nd[-1]),*v))
    if nd[0] in ring and one not in('yes','1') and len(nd)>1:
        v=head(i,0,True);v and out['rbt'].append(R(*pt(nd[0]),*v))
# speed limits: one sign per limit about every 450 m along the main roads
seen=[]
for i,(t,nd) in sorted(ways.items(),key=lambda w:(['trunk','primary','secondary','tertiary'].index(w[1][0]['highway']) if w[1][0]['highway'] in MAIN else 9)):
    if t['highway'] not in MAIN or not t.get('maxspeed','').isdigit() or len(nd)<3 or t.get('junction'):continue
    k=len(nd)//2
    for rev in([False] if t.get('oneway')=='yes' else [False,True]):
        v=head(i,k,rev)
        if not v or nd[k] not in P:continue
        p=pt(nd[k]);L=int(t['maxspeed'])
        if any(s[4]==L and math.hypot(s[0]-p[0],s[1]-p[1])<450 and s[2]*v[0]+s[3]*v[1]>.3 for s in seen):continue
        seen.append((*p,*v,L));out['speed'].append(R(*p,*v,L))
# the limit on every road that has one, as [limit, x1, y1, x2, y2 ...] in whole metres; shared zones are 10 in Western Australia. Roads with none get the page's default
out['lim']=[]
for i,(t,nd) in ways.items():
    L=t.get('maxspeed') or ('10' if t['highway']=='living_street' else '')
    q=[tuple(round(c) for c in pt(n)) for n in nd if n in P]
    if L.isdigit() and t['highway']!='service' and len(q)>1:
        k=[q[0]]
        for a,b in zip(q[1:],q[2:]): # leave out points that lie on a straight line
            d=math.hypot(b[0]-k[-1][0],b[1]-k[-1][1])
            if d<1 or abs((a[0]-k[-1][0])*(b[1]-k[-1][1])-(a[1]-k[-1][1])*(b[0]-k[-1][0]))/d>1:k.append(a)
        out['lim'].append([int(L)]+[c for p in k+[q[-1]] for c in p])
# pedestrian crossings without lights that are marked as such on the map: the middle of the crossing and the way the road runs
out['zeb']=[]
for n,(lon,lat,t) in N.items():
    if t.get('highway')!='crossing' or t.get('crossing') not in('uncontrolled','zebra','marked') or t.get('crossing:markings') in('no','dashes','lines','surface'):continue
    u=[k for k in on.get(n,[]) if ways[k[0]][0]['highway']!='service']
    if u:
        v=head(*u[0],False)
        if v:out['zeb'].append(R(*xy(lon,lat),*v))
root=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../..')
open(os.path.join(root,'signs.js'),'w').write('/* Traffic lights, stop, give way and roundabout signs and speed limits from OpenStreetMap (c) OpenStreetMap contributors, ODbL. Built by tools/signs/build-signs.py. */\nconst SIGNS='+json.dumps(out,separators=(',',':'))+';\n')
print({k:len(v) for k,v in out.items()})
for name in('Noble Close','Tydeman Road','Rous Head Road'):print(name,[tuple(round(c) for c in pt(t[1][0])) for t in ways.values() if t[0].get('name')==name][:6])
