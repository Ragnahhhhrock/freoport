"""Builds 3d/data/* from the live model's geometry (dump.json) and the captured landmark models (cap.json). Run bake.py first."""
import json,math,struct,sys,random
from shapely.geometry import Polygon,LineString,box,Point
from shapely.ops import unary_union
W=sys.argv[1] if len(sys.argv)>1 else '/home/claude/b3'
OUT='/home/claude/freoport/3d/data'
d=json.load(open(W+'/dump.json'));cap=json.load(open(W+'/cap.json'));L=d['L'];random.seed(5)
pt=lambda f:[(f[i],f[i+1]) for i in range(0,len(f),2)]
def P(f):
    p=pt(f);return Polygon(p).buffer(0) if len(p)>2 else Polygon()
U=lambda k:unary_union([P(o['f']) for o in L[k]])
clip=box(-2600,-2000,3400,2300);water=U('water');land0=P(d['land'])
moles=unary_union([P(o['f']) if o['cl'] or o['n']=='North Mole' else LineString(pt(o['f'])).buffer(9) for o in L['mole']])
land=land0.difference(water).buffer(-2.5,join_style=2).buffer(2.5,join_style=2).union(moles).intersection(clip).buffer(0)
piers=unary_union([P(o['f']) if o['cl'] else LineString(pt(o['f'])).buffer(1.6) for o in L['pier']]).difference(land).intersection(clip)
RW=[0,5,7,11,15,18]
roads=unary_union([LineString(pt(o['f'])).buffer((o.get('nw') or RW[o['c']])/2,cap_style=1,resolution=3) for o in L['road']]).buffer(1.6).buffer(-1.6).intersection(land) # the last step closes the gap between two lanes side by side
kerb=roads.buffer(2.2,resolution=2).difference(roads).intersection(land)
rail=unary_union([LineString(pt(o['f'])) for o in L['rail']]).intersection(land)
def off(g,o):
    r=[]
    for l in (g.geoms if hasattr(g,'geoms') else [g]):
        if l.length>1:
            for s in(o,-o):r.append(l.parallel_offset(s,'left',join_style=2).buffer(.14,cap_style=2))
    return unary_union(r)
rails=off(rail,.72);sleep=rail.buffer(1.35,cap_style=2);ballast=rail.buffer(2.6,resolution=2).intersection(land)
ind=U('ind').intersection(land);sand=U('sand').intersection(land)
park=unary_union([U('park'),U('wood'),U('pitch')]).intersection(land).difference(kerb.union(roads))
lot=U('lot').intersection(land).difference(roads)
out=[]
def emit(k,g,tol=.4,mn=8,**ex):
    g=g.simplify(tol)
    for p in (g.geoms if hasattr(g,'geoms') else [g]):
        if p.geom_type!='Polygon' or p.area<mn:continue
        out.append(dict(k=k,r=[[round(c,1 if tol>.1 else 2) for q in list(r.coords)[:-1] for c in q] for r in [p.exterior]+[r for r in p.interiors if Polygon(r).area>mn]],**ex))
emit('land',land);emit('pier',piers,.2,4);emit('ind',ind);emit('park',park,.6,30);emit('sand',sand);emit('lot',lot);emit('kerb',kerb,.3,4);emit('road',roads,.3);emit('ballast',ballast,.3);emit('sleep',sleep,.2,2);emit('rails',rails,.05,.2)
# centre lines on the bigger roads
for o in L['road']:
    if o['c']>=3:
        l=LineString(pt(o['f'])).intersection(land)
        for g in (l.geoms if hasattr(l,'geoms') else [l]):
            if g.geom_type=='LineString' and g.length>18:
                s=6
                while s+3<g.length-6:
                    a=g.interpolate(s);b=g.interpolate(s+3);out.append([round(a.x,1),round(a.y,1),round(b.x,1),round(b.y,1)]);s+=9
dash=[o for o in out if isinstance(o,list)];out=[o for o in out if not isinstance(o,list)];out.append(dict(k='dash',v=dash))
SPEC={'Western Australian Maritime Museum','Fremantle Passenger Terminal','B Shed','C Shed','D Shed','E Shed Markets','J Shed','Round House','Fremantle Bell Tower'}
blds=[]
for b in cap['bld']:
    p=Polygon(b['p']).buffer(0)
    if p.is_empty or p.geom_type!='Polygon' or not p.intersects(clip):continue
    blds.append((p,b))
for p,b in blds:
    if b['skip']:continue
    p=p.simplify(.3);o=p.minimum_rotated_rectangle;r=dict(k='bld',h=b['h'],w=b['w'],t=b['r'],n=b['n'] or '')
    if b['n'] in SPEC:r['k']='spec'
    q=list(o.exterior.coords)[:4]
    if b['n'] in SPEC or(p.area/o.area>.86 and b['h']<=14 and p.area<6500 and min(math.dist(q[0],q[1]),math.dist(q[1],q[2]))<34):r['o']=[round(c,2) for a in q for c in a]
    r['r']=[[round(c,1) for q in list(p.exterior.coords)[:-1] for c in q]];out.append(r)
# Arthur Head: the Round House stands on a limestone bluff. Only the ground that is clear of roads, rail, water and other buildings is raised.
RH=Point(-443,528);rh=[p for p,b in blds if b['n']=='Round House'][0]
others=unary_union([p for p,b in blds if b['n']!='Round House' and p.distance(RH)<140]).buffer(2.5)
bl=RH.buffer(52).difference(others).difference(roads.buffer(2.5)).difference(ballast.buffer(3)).intersection(land.buffer(-4)).buffer(-3).buffer(3)
bl=[g for g in (bl.geoms if hasattr(bl,'geoms') else [bl]) if g.contains(RH)]
ok=bool(bl) and bl[0].buffer(.5).contains(rh);print('bluff',ok,bl and bl[0].area)
if ok:
    g=bl[0];levels=[g]+[g.buffer(-s) for s in(1.2,2.2,3.4)]
    levels=[max(getattr(x,'geoms',[x]),key=lambda a:a.area).union(rh.buffer(2.5)).intersection(g) for x in levels]
    for i,x in enumerate(levels):emit('bluff',x,.4,20,z=[0,2.4,4.8,6.6][i])
# rock armour along the moles and the ocean shore
rk=[];sea_edge=land.exterior if land.geom_type=='Polygon' else None
solid=roads.union(ballast).buffer(1)
for g in (land.geoms if hasattr(land,'geoms') else [land]):
    ln=g.exterior;s=0
    while s<ln.length:
        q=ln.interpolate(s);s+=2.1
        if not(-1500<q.x<1500 and -1400<q.y<1500):continue
        if q.distance(moles)>6 and not(q.x<-60 and q.y<-60):continue
        if q.distance(sand)<3:continue
        a=ln.interpolate(s);dx,dy=a.x-q.x,a.y-q.y;n=math.hypot(dx,dy) or 1;nx,ny=-dy/n,dx/n
        if land.contains(Point(q.x+nx*2,q.y+ny*2)):nx,ny=-nx,-ny
        for k,(o,z) in enumerate(((-.8,1.9),(1.4,.9),(3.4,-.1))):
            j=random.uniform(-.7,.7);x,y=q.x+nx*(o+j)+random.uniform(-.8,.8),q.y+ny*(o+j)
            if not solid.contains(Point(x,y)):rk.append([round(x,1),round(y,1),round(z+random.uniform(-.3,.3),1),round(random.uniform(1.1,2.1),1)])
out.append(dict(k='rocks',v=rk));print('rocks',len(rk))
rd=lambda a:[round(v,1) for v in a]
# container depots on Rous Head and behind the terminals, as the harbourcam shows: stacks on the paved port land, clear of buildings, roads, rail and the simulated yard
yard=unary_union([box(b[0],b[1],b[0]+b[2],b[1]+b[3]) for b in d['blocks']]).buffer(9)
free=ind.buffer(-7).difference(unary_union([p for p,b in blds]).buffer(7)).difference(roads.buffer(5)).difference(ballast.buffer(5)).difference(yard).difference(box(-60,-125,1400,-60)).difference(lot.buffer(3)).difference(park.buffer(3)).intersection(box(-1000,-900,1400,-80))
dep=[]
x=-1000
while x<1400:
    y=-900
    while y<-80:
        w,h=(26,18) if (int(x/34)+int(y/27))%3 else (39,18)
        if random.random()<.62 and free.contains(box(x,y,x+w,y+h)):dep.append([x,y,w//13,random.randint(1,4)])
        y+=27
    x+=44
# rows of vehicles in the Victoria Quay import yards
yards=lot.buffer(-2).intersection(unary_union([box(1030,360,1420,560),box(530,396,800,560)])).difference(unary_union([p for p,b in blds]).buffer(3)).difference(roads.buffer(1.5)).difference(ballast.buffer(2))
nc=[];y=360
while y<560:
    for i in range(int((1420-530)/2.7)):
        x=530+i*2.7
        if i%26<23 and random.random()<.86 and yards.contains(box(x-1,y-2.4,x+1,y+2.4)):nc.append([round(x,1),round(y,1)])
    y+=5.6 if int(y*10)%3 else 9
out.append(dict(k='newcars',v=nc));print('newcars',len(nc))
out.append(dict(k='depot',v=dep));print('depots',len(dep))
out.append(dict(k='trees',v=[rd(x) for x in d['trees']]));out.append(dict(k='pines',v=[[round(t['x'],1),round(t['y'],1),t['h'],t['r'],1 if t.get('leaf') else 0] for t in cap['trees']]))
for k in('poles','tanks'):out.append(dict(k=k,v=[rd(x) for x in d[k]]))
out.append(dict(k='fish',v=[[round(z,2) for z in x] for x in d['fish']]));out.append(dict(k='WH',**cap['WH']))
# ---------- landmark meshes ----------
V=[];C=[];N=[];T=[];G=[]
def tri(ps,n,c,lit):
    for q in ps:V.append(q);N.append(n);C.append((c[0],c[1],c[2],255 if lit else 0))
hx=lambda h:tuple(int(h[i:i+2],16) for i in(1,3,5))
sub=lambda a,b:(a[0]-b[0],a[1]-b[1],a[2]-b[2])
def cr(a,b):return(a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0])
def nz(a):
    m=math.sqrt(sum(v*v for v in a))
    return tuple(v/m for v in a) if m>1e-9 else None
def poly3(ps,n,c,lit=0):
    # fan is enough: captured faces are convex
    for i in range(1,len(ps)-1):
        a,b,e=ps[0],ps[i],ps[i+1];m=cr(sub(b,a),sub(e,a))
        if sum(m[k]*n[k] for k in range(3))<0:b,e=e,b
        tri((a,b,e),n,c,lit)
def quad(a,b,c_,d_,c,lit=0,out=None):
    n=nz(cr(sub(b,a),sub(c_,a))) or nz(cr(sub(c_,a),sub(d_,a)))
    if not n:return
    if out and sum((a[k]-out[k])*n[k] for k in range(3))<0:n=tuple(-v for v in n)
    poly3([a,b,c_,d_],n,c,lit)
def cyl(p,r,z1,t,s,r1=None):
    r1=r if r1 is None else r1;x,y,z0=p;K=max(8,min(28,int(6+r*4)));q=[(math.cos(i/K*6.28318),math.sin(i/K*6.28318)) for i in range(K)]
    for i in range(K):
        a,b=q[i],q[(i+1)%K];quad((x+a[0]*r,y+a[1]*r,z0),(x+b[0]*r,y+b[1]*r,z0),(x+b[0]*r1,y+b[1]*r1,z1),(x+a[0]*r1,y+a[1]*r1,z1),s,0,(x,y,(z0+z1)/2))
        if t:tri(((x,y,z1),(x+b[0]*r1,y+b[1]*r1,z1),(x+a[0]*r1,y+a[1]*r1,z1)),(0,0,1),t,0)
def beam(a,b,w,c):
    dv=nz(sub(b,a))
    if not dv:return
    u=nz(cr(dv,(0,0,1) if abs(dv[2])<.95 else (1,0,0)));v=cr(dv,u);h=max(.05,w*.21);mid=tuple((a[k]+b[k])/2 for k in range(3))
    f=lambda p,s,t:tuple(p[k]+u[k]*s*h+v[k]*t*h for k in range(3))
    cs=[(-1,-1),(1,-1),(1,1),(-1,1)]
    for i in range(4):
        s,t=cs[i],cs[(i+1)%4];quad(f(a,*s),f(a,*t),f(b,*t),f(b,*s),c,0,mid)
GRND=None
for it in cap['items']:
    seen=set();planes=[]
    for k,ps in enumerate(it['yaw']):
        f=math.pi/4+k*math.pi/2;view=(math.sin(f)*.8,math.cos(f)*.8,.6)
        for q in ps:
            t=q[0]
            if t=='x':continue
            # the clock tower is its own surveyed footprint (Fremantle Bell Tower) and is modelled separately
            if it['name'].startswith('townhall') and t in 'pl' and max(z[2] for z in (q[1] if t=='p' else q[1:3]))>17:continue
            key=json.dumps([t]+[ [sorted([[round(v,1) for v in z] for z in q[1]]),q[2]] if t=='p' else q[1:]])
            if key in seen:continue
            seen.add(key)
            if t=='p':
                pp=[]
                for z in q[1]:
                    if not pp or math.dist(z,pp[-1])>.01:pp.append(tuple(z))
                if len(pp)<3:continue
                n=None
                for i in range(1,len(pp)-1):
                    n=nz(cr(sub(pp[i],pp[0]),sub(pp[i+1],pp[0])))
                    if n:break
                if not n:continue
                if sum(n[i]*view[i] for i in range(3))<0:n=tuple(-v for v in n)
                # painted details share a wall's plane: stack them outwards in drawing order, measured from the first (largest) face on that plane
                ce=[sum(z[i] for z in pp)/len(pp) for i in range(3)];lay=0;bb=[min(z[i] for z in pp) for i in range(3)]+[max(z[i] for z in pp) for i in range(3)]
                for(n2,c2,b2,l2) in planes:
                    if sum(n[i]*n2[i] for i in range(3))>.99 and abs(sum(n2[i]*(ce[i]-c2[i]) for i in range(3)))<.05 and all(b2[i]<=bb[i+3]+.02 and bb[i]<=b2[i+3]+.02 for i in range(3)):
                        lay=max(lay,l2+1);n=n2
                planes.append((n,ce,bb,lay));e=min(lay,9)*.035
                poly3([tuple(z[i]+n[i]*e for i in range(3)) for z in pp],n,hx(q[2]),len(q)>3)
            elif t=='l':beam(tuple(q[1]),tuple(q[2]),q[3],hx(q[4]))
            elif t=='c':
                if q[3]>q[1][2]:cyl(q[1],q[2],q[3],hx(q[4]),hx(q[5]))
            elif t=='d':
                x,y,z=q[1];r,h=q[2],q[3];c=hx(q[4])
                for i in range(5):
                    a,b=i/5*math.pi/2,(i+1)/5*math.pi/2;cyl((x,y,z+h*math.sin(a)),r*math.cos(a),z+h*math.sin(b),None,c,r*math.cos(b))
            elif t=='g':G.append(q[1]+[q[2],q[3],q[4]])
            elif t=='t':
                pp=q[1];n=nz(cr(sub(pp[1],pp[0]),sub(pp[3],pp[0])))
                if n and sum(n[i]*view[i] for i in range(3))<0:n=tuple(-v for v in n)
                T.append(dict(o=[round(v,3) for v in n],q=[[round(z[i]+n[i]*.32,2) for i in range(3)] for z in pp],s=q[2],c=q[3]))
for ps,n,c in cap['sub']:
    ps=[tuple(p) for p in ps];n0=nz(cr(sub(ps[1],ps[0]),sub(ps[-1],ps[0])))
    if n0:
        n=tuple(n) if n else n0
        poly3(ps,n,hx(c),0)
print('verts',len(V),'text',len(T),'lamps',len(G))
bin=b''.join(struct.pack('<3f',*v) for v in V)+b''.join(struct.pack('<4b',*[int(round(x*127)) for x in n],0) for n in N)+b''.join(struct.pack('<4B',*c) for c in C)
open(OUT+'/landmarks.bin','wb').write(bin)
out.append(dict(k='text',v=T));out.append(dict(k='lamps',v=G));out.append(dict(k='labels',v=[[l[0],round(l[1],1),round(l[2],1),l[3]] for l in cap['labels']]))
s='[\n'+',\n'.join(json.dumps(o,separators=(',',':')) for o in out)+'\n]';open(OUT+'/harbour.json','w').write(s);print('json',len(s),'bin',len(bin))
