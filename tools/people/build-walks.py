#!/usr/bin/env python3
"""Builds people-data.js: where people can walk in the centre of Fremantle.

  python3 tools/people/build-walks.py base.npz       (needs numpy)

base.npz comes from mask.js then base.py in this folder (run in that order after moving any building or road here): half-metre grids of what is open ground at body height
(free), any road (road), roads that carry traffic (drive) and walls, posts and trees (solid).
A "walk" is a ribbon of open ground: a list of cross-sections, each from one edge to the other. Street walks are
found beside every street; squares, malls and laneways are listed in EXTRA and widened until they meet something.
Joins connect walks over open ground; crossings go over a road that carries traffic."""
import json,sys,os,math,re,numpy as np
ROOT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../..')
z=np.load(sys.argv[1]);FREE,ROAD,DRIVE,SOLID=z['free'],z['road'],z['drive'],z['solid']
X0,Y0,C=-600,460,.5
def g(a,x,y,out=False):
    i,j=int((x-X0)/C),int((y-Y0)/C)
    return bool(a[j,i]) if 0<=j<a.shape[0] and 0<=i<a.shape[1] else out
src=open(ROOT+'/geo.js').read();geo=json.loads(src[src.index('{'):src.rindex('}')+1])
RW=[0,5,7,11,15,18];STEP=3;NARROW={433,873,15,788,1248,1249,1654,946,872,1653}
seg=lambda p,a,b:(lambda t:math.hypot(p[0]-a[0]-t*(b[0]-a[0]),p[1]-a[1]-t*(b[1]-a[1])))(max(0,min(1,((p[0]-a[0])*(b[0]-a[0])+(p[1]-a[1])*(b[1]-a[1]))/((b[0]-a[0])**2+(b[1]-a[1])**2))))
# how busy: name, line from, line to, reach (m), by day, by night, market days, match days. Estimates.
HOT=[('strip',(-22,865),(16,1168),24,22,22,5,4),('high',(-60,745),(22,790),17,6,4,1,0),('high',(-400,556),(-60,745),17,3,1.6,.5,0),('mall',(16,791),(90,833),9,12,3,1,0),
 ('square',(120,850),(225,900),45,4,1.5,1,0),('fomo',(116,938),(235,925),14,10,4,1,0),('fomo',(156,940),(167,1003),9,9,5,1,0),('market',(0,1076),(126,1057),9,13,4,14,2),
 ('market',(12,1080),(15,1160),14,5,5,7,4),('town',(-22,865),(75,665),16,4,3.5,.5,0),('town',(-190,1010),(-20,1050),16,2.2,2,1,1),('town',(-150,870),(-30,900),18,2.2,2,.5,0),
 ('fishing',(-600,900),(-480,1100),50,4,4,.5,0),('town',(100,840),(128,1060),12,3,1.5,2,1),('station',(120,540),(300,560),40,3,1.5,.5,1),('station',(75,665),(130,560),18,2.5,1.5,.5,1),
 ('park',(-430,800),(-310,1060),60,1.2,.2,.5,0),('oval',(20,1168),(260,1160),18,1,.4,.5,9),('oval',(150,1260),(151,1261),130,.12,.02,0,9)]
EXTRA=[('mall',[(16,791),(50,811),(86,831)],7),('mall',[(88,833),(104,824),(136,816)],3),('square',[(126,846),(150,840),(180,834),(214,824)],3.5),('square',[(116,850),(150,868),(186,886),(224,908)],4.5),
 ('square',[(213,830),(217,870),(225,905)],5),('square',[(155,842),(162,858),(168,874)],4),('fomo',[(116,940),(150,936),(232,925)],6),('fomo',[(155,939),(160,972),(167,1003)],5),
 ('market',[(1,1076),(60,1068),(125,1058)],5),('park',[(-440,815),(-380,900),(-318,1050)],2),('park',[(-300,900),(-380,930),(-440,890)],2),
 ('fishing',[(-539.6,1035.4),(-543.9,1026),(-552.6,1007)],1.2), # Cicerello's boardwalk
 ('oval',[(66,1172),(78,1186),(96,1199)],4),('oval',[(92,1206),(84,1240),(77,1275)],2)]
def resample(p,st):
    o=[];acc=0
    for a,b in zip(p,p[1:]):
        l=math.dist(a,b);d=-acc%st if o else 0
        if l==0:continue
        while d<=l:o.append((a[0]+(b[0]-a[0])*d/l,a[1]+(b[1]-a[1])*d/l,(b[0]-a[0])/l,(b[1]-a[1])/l));d+=st
        acc+=l
    return o
walks=[]
def finish(sec,road):
    """split into runs, smooth the edges, keep what is long enough. A section is x,y,nx,ny,lo,hi"""
    run=[]
    def flush():
        if len(run)>=5:
            lo=[r[4] for r in run];hi=[r[5] for r in run];n=len(run)
            L=[max(lo[max(0,i-1):i+2]) for i in range(n)];H=[min(hi[max(0,i-1):i+2]) for i in range(n)]
            L=[max(sum(L[max(0,i-1):i+2])/len(L[max(0,i-1):i+2]),lo[i]) for i in range(n)];H=[min(sum(H[max(0,i-1):i+2])/len(H[max(0,i-1):i+2]),hi[i]) for i in range(n)]
            if min(b-a for a,b in zip(L,H))>=.35:
                walks.append(dict(p=[[r[0]+r[2]*a,r[1]+r[3]*a,r[0]+r[2]*b,r[1]+r[3]*b] for r,a,b in zip(run,L,H)],street=road))
        run.clear()
    for s in sec:
        if s is None or (run and (math.dist(s[:2],run[-1][:2])>STEP*1.6 or min(s[5],run[-1][5])-max(s[4],run[-1][4])<.4 or s[2]*run[-1][2]+s[3]*run[-1][3]<.8)):flush()
        if s:run.append(s)
    flush()
inbox=lambda x,y:-585<x<470 and 500<y<1420
stands=lambda x,y:78<x<278 and 532<y<598 # the bus station: buses use all of it
open_=lambda x,y:g(FREE,x,y) and not stands(x,y) and not g(DRIVE,x,y,True)
for wi,w in enumerate(geo['road']):
    if w[0]<2:continue
    pts=[(w[1][i],w[1][i+1]) for i in range(0,len(w[1]),2)]
    if not any(inbox(*p) for p in pts):continue
    S=resample(pts,STEP)
    for side in(1,-1):
        sec=[]
        for x,y,tx,ty in S:
            nx,ny=-ty*side,tx*side;s=None
            if inbox(x,y):
                d=(5.5 if wi in NARROW else RW[w[0]])/2;ok=[]
                while d<(5.5 if wi in NARROW else RW[w[0]])/2+7:
                    q=(x+nx*d,y+ny*d);f=open_(*q) and not g(ROAD,*q)
                    if f and -48<x<0 and 862<y<1049:f=all(open_(q[0]+tx*o,q[1]+ty*o) for o in(-1.5,-1,-.5,.5,1,1.5))  # among the café tables: look between the cross-sections too
                    if f:ok.append(d)
                    elif ok:break
                    elif g(SOLID,*q):break
                    d+=.25
                if ok and ok[-1]-ok[0]>=.5:s=[x,y,nx,ny,ok[0],min(ok[-1],ok[0]+4.2)]
            sec.append(s)
        finish(sec,True)
for tag,line,half in EXTRA:
    sec=[]
    for x,y,tx,ty in resample(line,STEP):
        nx,ny=-ty,tx;s=None
        c=next((o for o in[0,.5,-.5,1,-1,1.5,-1.5,2,-2,2.5,-2.5] if open_(x+nx*o,y+ny*o)),None)
        if c is not None:
            lo=hi=c
            while hi<half and open_(x+nx*(hi+.25),y+ny*(hi+.25)):hi+=.25
            while lo>-half and open_(x+nx*(lo-.25),y+ny*(lo-.25)):lo-=.25
            if hi-lo>=1:s=[x,y,nx,ny,lo,hi]
        sec.append(s)
    n=len(walks);finish(sec,False)
    for k in walks[n:]:k['tag']=tag
# the same pavement can be found from two parallel roads: keep the longer copy
walks.sort(key=lambda w:(w['street'],-len(w['p'])));grid={};keep=[]
mid=lambda q:((q[0]+q[2])/2,(q[1]+q[3])/2)
for w in walks:
    run=[]
    def out():
        if len(run)>=5:keep.append(dict(w,p=run[:]))
        run.clear()
    for q in w['p']:
        m=mid(q);k=(int(m[0]//4),int(m[1]//4));wd=math.dist(q[:2],q[2:])
        if any(math.dist(m,o)<1+(a+wd)*.4 for i in(-1,0,1) for j in(-1,0,1) for o,a in grid.get((k[0]+i,k[1]+j),())):out()
        else:run.append(q)
    n=len(keep);out()
    for kk in {id(v):v for v in keep if v.get('new',1)}.values():
        kk['new']=0
        for q in kk['p']:
            m=mid(q);grid.setdefault((int(m[0]//4),int(m[1]//4)),[]).append((m,math.dist(q[:2],q[2:])))
walks=keep
def wt(q):
    m=mid(q);r=[.35,.1,.1,0];t=''
    for n,a,b,R,*v in HOT:
        d=seg(m,a,b)
        if d<R:
            if v[0]>r[0]:t=n
            r=[max(x,y) for x,y in zip(r,v)]
    # wider ground holds more people
    k=min(1.6,max(.5,math.dist(q[:2],q[2:])/2.2));return [round(x*k,2) for x in r],t
for w in walks:
    v=[wt(q) for q in w['p']];w['w']=[a for a,_ in v];w['t']=[b for _,b in v]
# joins and crossings
S=[(mid(q),i,k) for i,w in enumerate(walks) for k,q in enumerate(w['p'])]
G={}
for m,i,k in S:G.setdefault((int(m[0]//10),int(m[1]//10)),[]).append((m,i,k))
near=lambda p,R:[o for a in range(-3,4) for b in range(-3,4) for o in G.get((int(p[0]//10)+a,int(p[1]//10)+b),()) if math.dist(p,o[0])<=R]
def ray(a,b):
    """what lies between: None if blocked, else the stretch that carries traffic"""
    l=math.dist(a,b);n=max(2,int(l/.4));hit=[]
    for i in range(n+1):
        p=(a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n)
        if g(SOLID,*p,True) or stands(*p):return None
        if g(DRIVE,*p):hit.append(i/n)
    return (hit[0],hit[-1]) if hit else ()
links=[];seen=set()
def link(i,k,j,m,r,a,b):
    key=(min(i,j),max(i,j),(k if i<j else m)//4)
    if key in seen:return False
    seen.add(key);c=0
    if r:
        l=math.dist(a,b);u0,u1=r[0]*l-.4,r[1]*l+.4;c=[round(a[0]+(b[0]-a[0])*(u0+u1)/2/l,1),round(a[1]+(b[1]-a[1])*(u0+u1)/2/l,1),round((u1-u0)/2,1)]
    links.append([i,k,j,m,c]);return True
for i,w in enumerate(walks):
    n=len(w['p'])
    for k in(0,n-1):
        a=mid(w['p'][k]);b=mid(w['p'][1 if k==0 else n-2]);dx,dy=a[0]-b[0],a[1]-b[1];l=math.hypot(dx,dy);c=[]
        for m,j,q in near(a,24):
            if j==i:continue
            d=math.dist(a,m);r=ray(a,m)
            if r is None or(not r and d>14):continue
            c.append((d*(1.25-.35*((m[0]-a[0])*dx+(m[1]-a[1])*dy)/(d*l+1e-6))+(4 if r else 0),j,q,r,m))
        c.sort();used=set()
        for _,j,q,r,m in c:
            if j in used:continue
            used.add(j);link(i,k,j,q,r,a,m)
            if len(used)==3:break
last=[]
for i,w in enumerate(walks):
    if not w['street']:continue
    P=w['p'];n=len(P)
    for k in range(3,n-3):
        a=mid(P[k]);hot=max(w['w'][k][:2]);gap=42 if hot>5 else 60 if hot>2 else 110
        if any(math.dist(a,o)<gap for o in last):continue
        tx,ty=P[k+1][0]-P[k-1][0],P[k+1][1]-P[k-1][1];l=math.hypot(tx,ty);best=None
        for s in(1,-1):
            nx,ny=-ty/l*s,tx/l*s
            for m,j,q in near(a,25):
                if j==i or not walks[j]['street']:continue
                dx,dy=m[0]-a[0],m[1]-a[1];d=math.hypot(dx,dy)
                if d<6 or (dx*nx+dy*ny)/d<.985 or not 2<=q<len(walks[j]['p'])-2:continue
                r=ray(a,m)
                if r and (best is None or d<best[0]):best=(d,j,q,r,m)
        if best and link(i,k,best[1],best[2],best[3],a,best[4]):last+=[a,best[4],((a[0]+best[4][0])/2,(a[1]+best[4][1])/2)]
# only walks that connect to something, or that stand alone and are long
deg={}
for l in links:deg[l[0]]=deg.get(l[0],0)+1;deg[l[2]]=deg.get(l[2],0)+1
# café tables: on the building side of the wider pavements of the strip, FOMO, the mall and the harbour; people keep to the rest
TAB={'strip':2.3,'mall':6,'fomo':4,'high':2.8,'market':4};tables=[]
for w in walks:
    P=w['p'];k=2;every=0
    while k<len(P)-2:
        q=P[k];t=w['t'][k];wd=min(math.dist(P[j][:2],P[j][2:]) for j in(k-1,k,k+1))
        if t in TAB and wd>=TAB[t] and not(t=='strip' and 862<q[1]<1049):  # the Cappuccino Strip's own tables are in cafes.js
            ex,ey=(q[2]-q[0])/math.dist(q[:2],q[2:]),(q[3]-q[1])/math.dist(q[:2],q[2:])
            sides=[1] if w['street'] else [0,1]
            for s in sides:
                e=(q[2],q[3],-1) if s else (q[0],q[1],1);c=(e[0]+ex*e[2]*.55,e[1]+ey*e[2]*.55)
                if all(open_(c[0]+a*.5,c[1]+b*.5) and not(g(ROAD,c[0]+a,c[1]+b) and (w['street'] or t=='strip')) for a in(-1,0,1) for b in(-1,0,1)):
                    tables.append([round(c[0],1),round(c[1],1),round(math.atan2(P[k+1][1]-P[k-1][1],P[k+1][0]-P[k-1][0]),2),t])
                    for j in(k-1,k,k+1):
                        r=P[j];ln=math.dist(r[:2],r[2:]);f=1.25/ln
                        if s:r[2]-=(r[2]-r[0])*f;r[3]-=(r[3]-r[1])*f
                        else:r[0]+=(r[2]-r[0])*f;r[1]+=(r[3]-r[1])*f
                        w.setdefault('cut',set()).add(j)
            every+=1;k+=(1 if every%6 else 2) if t=='strip' else 2 if every%5 else 4 # the strip is lined with tables
        else:k+=1
# outside the pubs: people standing along the shop fronts after dark. name, x, y, how many
PUBS=[('Sail and Anchor',6,1052,22),('Norfolk Hotel',-24,1176,20),('National Hotel',6,770,22),('Orient Hotel',-214,680,14),('South Terrace',-28,905,16),('South Terrace',-36,968,18),('Esplanade Hotel',-215,945,10),('FOMO',160,960,18),('Markets corner',6,1086,10)]
import random;random.seed(6160);stand=[]
for n,x,y,cap in PUBS:
    c=[]
    for w in walks:
        for k,q in enumerate(w['p']):
            ln=math.dist(q[:2],q[2:])
            if math.dist(mid(q),(x,y))<26 and ln>1.5 and 1<k<len(w['p'])-2:c.append((math.dist(mid(q),(x,y)),w,k))
    c.sort(key=lambda v:v[0]);m=0
    for _,w,k in c:
        q=w['p'][k];r=w['p'][k+1];ln=math.dist(q[:2],q[2:])
        for a in(.12,.45,.78):
            e=[q[i]+(r[i]-q[i])*a for i in range(4)];u=1-(.25+random.random()*.45)/ln;p=(e[0]+(e[2]-e[0])*u,e[1]+(e[3]-e[1])*u)
            if m<cap and all(math.dist(p,t[:2])>1.35 for t in tables) and all(math.dist(p,o[:2])>.62 for o in stand):
                stand.append([p[0],p[1],round(random.random()*6.28,1)]);m+=1
        if m>=cap:break
    print(n,m)
# the oval: field, fence and places to stand or sit round it, clear of buildings and the service road
pitch=next(p for p in geo['pitch'] if p[:2]==[196,1175]);pp=np.array(pitch,float).reshape(-1,2)
cx,cy=(pp[:,0].min()+pp[:,0].max())/2,(pp[:,1].min()+pp[:,1].max())/2
best=max((max(((p[0]-cx)*math.cos(t)+(p[1]-cy)*math.sin(t)) for p in pp)-min(((p[0]-cx)*math.cos(t)+(p[1]-cy)*math.sin(t)) for p in pp),t) for t in [i*math.pi/180 for i in range(180)]);ang=best[1]
# goal to goal and wing to wing as painted on the ground, off the aerial picture. The 3D page seats its spectators from 3d/oval.js; these places round the fence are for the map view
cx,cy,ang=156,1259,2.071;oval=dict(x=cx,y=cy,a=ang,L=84,W=63,f=4)
crowd=[];ca,sa=math.cos(ang),math.sin(ang)
for ring in range(15):
    A,B=oval['L']+oval['f']+1+ring*1.15,oval['W']+oval['f']+1+ring*1.15;n=int(2*math.pi*math.sqrt((A*A+B*B)/2)/.85)
    for i in range(n):
        t=(i+random.random()*.5)/n*2*math.pi;u,v=A*math.cos(t),B*math.sin(t);p=(cx+u*ca-v*sa,cy+u*sa+v*ca)
        if all(open_(p[0]+a,p[1]+b) and not g(ROAD,p[0]+a,p[1]+b) for a in(-.5,.5) for b in(-.5,.5)):
            wing=abs(math.sin(t));crowd.append((random.random()*(1+ring*.35)*(1.6-wing),p))
crowd.sort();crowd=[p for _,p in crowd[:1500]];print('oval',oval,best[0],'crowd places',len(crowd))
d=lambda v:int(round(v*10))
dat={'s':[v for q in stand for v in(d(q[0]),d(q[1]),d(q[2]))],'o':oval,'c':[d(v) for p in crowd for v in p],'w':[[d(v) for q in w['p'] for v in q] for w in walks],'d':[[x for q in w['w'] for x in q] for w in walks],'l':links,'t':[t[:3]+[['strip','mall','fomo','fishing','high','market'].index(t[3])] for t in tables]}
# weights repeat for long stretches: store runs
def rle(a):
    q=[a[i:i+4] for i in range(0,len(a),4)];o=[]
    for v in q:
        if o and o[-1][1:]==v:o[-1][0]+=1
        else:o.append([1]+v)
    return [x for r in o for x in r]
dat['d']=[rle(a) for a in dat['d']]
open(ROOT+'/people-data.js','w').write('/* Generated by tools/people/build-walks.py: footpaths, malls and squares in Fremantle (decimetres), how busy each stretch is, the joins and crossings between them, and café tables.\n   Positions from OpenStreetMap (c) OpenStreetMap contributors, ODbL. How busy each place is is an estimate. */\nconst WALKS='+json.dumps(dat,separators=(',',':'))+';\n')
L=sum(len(w['p']) for w in walks)*STEP
print(len(walks),'walks',L,'m;',len(links),'links,',sum(1 for l in links if l[4]),'crossings;',len(tables),'tables;',{t:sum(1 for x in tables if x[3]==t) for t in TAB},'unlinked',sum(1 for i in range(len(walks)) if i not in deg))
