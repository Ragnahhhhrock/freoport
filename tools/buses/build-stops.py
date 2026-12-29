"""Builds /bus-stops.js: where each real bus stop stands in the model, and where people wait at it.
   node tools/buses/stop-ground.js > ground.json; python3 tools/buses/build-stops.py ground.json      (needs numpy, pillow)
Run again after rebuilding buses.js or after moving a road or building beside a stop, then rebuild the walking routes (tools/people).
Positions come from the public transport feed (see build-buses.py). Each stop goes on the nearest clear stretch of verge on the kerb side, never on a road, the railway, water or a building.
Which stops have a shelter is not in the feed: busy stops with room for one get one."""
import json,sys,os,math,base64
import numpy as np
from PIL import Image,ImageDraw
ROOT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../..')
G=json.load(open(sys.argv[1]));H=json.load(open(ROOT+'/3d/data/harbour.json'));N,C=320,.25
b=open(ROOT+'/buses.js').read();B=json.loads(b[b.index('{'):b.rindex('}')+1]);trips=[0]*len(B['stops'])
for i in range(0,len(B['trips']),4):
    for s in B['runs'][B['trips'][i+1]][3]:trips[s]+=1
rings=lambda o:o['r'] if isinstance(o['r'][0],list) else [o['r']]
L={k:[rings(o) for o in H if o['k']==k] for k in('road','land','ballast','lot','bld')}
f1=lambda z:[round(float(v),1) for v in z]
def site(i,g,lots=False):
    X0,Y0=g['x']-N*C/2,g['y']-N*C/2
    def ras(polys):
        im=Image.new('1',(N,N),0);d=ImageDraw.Draw(im)
        for r in polys:
            if max(r[0][::2])<X0 or min(r[0][::2])>X0+80 or max(r[0][1::2])<Y0 or min(r[0][1::2])>Y0+80:continue
            m=Image.new('1',(N,N),0);e=ImageDraw.Draw(m)
            for k,f in enumerate(r):e.polygon([((f[q]-X0)/C,(f[q+1]-Y0)/C) for q in range(0,len(f),2)],fill=0 if k else 1)
            im.paste(1,(0,0),m)
        return np.array(im)
    def box(x,y,a,l,w):c,s=math.cos(a),math.sin(a);return[[v for u,t in((l,w),(l,-w),(-l,-w),(-l,w)) for v in(x+u*c-t*s,y+u*s+t*c)]]
    solid=np.unpackbits(np.frombuffer(base64.b64decode(g['m']),np.uint8),bitorder='little').reshape(N,N)>0
    road=ras(L['road']);bus=ras([box(x,y,a,7.1,1.6) for x,y,a in g['bus']]);bad=solid|ras(L['bld'])|ras(L['ballast'])|~ras(L['land'])
    if not lots:bad|=ras(L['lot'])
    def grid(a,x,y):
        u,v=int((x-X0)/C),int((y-Y0)/C);return True if not(0<=u<N and 0<=v<N) else bool(a[v,u])
    drive=road|bus
    def clear(x,y,r,rr):  # nothing solid within r, no road or bus within rr
        for a,q in((bad,r),(drive,rr)):
            k=int(math.ceil(q/C))
            for dx in range(-k,k+1):
                for dy in range(-k,k+1):
                    if math.hypot(dx,dy)*C<=q+.01 and grid(a,x+dx*C,y+dy*C):return False
        return True
    # routes at one stop share a lane: take the one closest to the kerb
    T=sorted(g['at'],key=lambda q:-sum(1 for t in q[2] if t));best=None
    for path,m,t in T[:4]:
        def fr(b,o):
            q=t[b];return q[0]+q[3]*o,q[1]-q[2]*o   # o metres to the left of the lane: the kerb side
        def kerb(b):
            o=1.4
            while o<14:
                if not grid(drive,*fr(b,o)) and not grid(drive,*fr(b,o+.4)):return o
                o+=.1
            return None
        K=[kerb(j) if t[j] else None for j in range(61)]
        for sh in sorted(range(-24,25),key=abs):
            j=30+sh
            if best and abs(sh)>=best[0]:break
            rng=range(j-8,j+2)
            if min(rng)<0 or max(rng)>60 or any(K[q] is None for q in rng):continue
            k=max(K[q] for q in rng)
            if k-min(K[q] for q in rng)>1.2 or k>6.6:continue
            if not clear(*fr(j,k+.45),.25,.25):continue
            w=next((o/10 for o in range(int(k*10)+9,int(k*10)+22) if all(clear(*fr(q,o/10),.3,.5) for q in rng)),None)
            if w is None:continue
            best=(abs(sh),j,k,w,t,K,path,m+sh);break
    if not best:return None
    _,j,k,w,t,K,path,m=best
    fr=lambda b,o:(t[b][0]+t[b][3]*o,t[b][1]-t[b][2]*o)
    def pt(a,o): # a metres ahead of the pole along the lane
        f=j+a;i0=max(0,min(59,math.floor(f)));u=f-i0;p,q=fr(i0,o),fr(i0+1,o);return p[0]+(q[0]-p[0])*u,p[1]+(q[1]-p[1])*u
    # footway each side of the pole, for people walking up and away
    def run(d):
        o,r=w,[];q=j
        while 0<=q+d<=60 and t[q+d] and K[q+d] is not None and len(r)<26:
            q+=d;c=[s for s in(0,.2,-.2,.4,-.4,.6,-.6) if clear(*fr(q,o+s),.25,.4)]
            if not c:break
            o+=c[0];r.append(fr(q,o))
        return r
    back,fwd=run(-1)[::-1],run(1);walk=back+[fr(j,w)]+fwd
    # shelter: open to the road, 4.2 m by 1.5 m, behind the queue
    shel=None
    if trips[i]>=120 and not lots:
        for a0 in(-3.6,-9.5,-4.6,-10.5,-11.5,3.4,-2.8):
            if j+a0-2.4<0 or j+a0+2.4>60 or not all(t[int(j+a0+z)] for z in(-2.4,2.4)):continue
            for o in(w+1.35,w+1.6,w+1.9,w+2.3):
                if all(clear(*pt(a0+x,o+y),.3,.75) for x in np.arange(-2.2,2.3,.4) for y in(-.8,-.4,0,.4,.8)):
                    c=pt(a0,o);p,q=pt(a0-2,o),pt(a0+2,o);shel=[*c,math.atan2(q[1]-p[1],q[0]-p[0]),a0,o];break
            if shel:break
    q=[]
    def spot(a,o,seat=0):
        x,y=pt(a,o)
        if seat or clear(x,y,.25,.45):q.append([round(x,2),round(y,2),seat])
    if shel:
        for a in(-1.1,0,1.1):
            x,y=shel[0]+math.cos(shel[2])*a-math.sin(shel[2])*0,shel[1]+math.sin(shel[2])*a;l=(math.sin(shel[2]),-math.cos(shel[2]));q.append([round(x+l[0]*.38,2),round(y+l[1]*.38,2),1])
    lo=-12 if trips[i]>=60 else -9
    for a in np.arange(-2.3,lo,-.8):
        if j+a<0 or not t[int(j+a)]:break
        if -7.6<a<-5.6:continue        # kept clear for people getting off
        for o in(w,w+.75):
            if shel and abs(a-shel[3])<2.5 and o>shel[4]-1.15:continue
            spot(a,o)
    # the way out for people getting off: past the back of the queue, where the footway is wide enough
    c=[pt(a,o) for a,o in [(-6.6,w)]+[(a,w+1.5) for a in(-7,-8.5,-10,-11.5,-13)] if j+a>=0 and t[int(j+a)]]
    c=[v for z in c for v in f1(z)] if len(c)==6 and all(clear(*z,.25,.4) for z in c) and not(shel and shel[3]<-6) else None
    p=fr(j,k+.45);f=lambda P:[round(float(v),2) for v in P];r=[round(v,1) for z in walk for v in z]
    return dict(p=f(p),a=round(math.atan2(t[j][3],t[j][2]),3),w=r,i=len(back),q=[v for z in q for v in z],**({'c':c} if c else {}),**({'s':[*f(shel[:2]),round(shel[2],3)]} if shel else {})),math.hypot(p[0]-g['x'],p[1]-g['y']),k
out=[];far=[]
for i,g in enumerate(G):
    r=site(i,g) or site(i,g,True) # the edge of a car park only where there is no other verge
    if r and r[1]>25:print('road ends %.0f m short of'%r[1],end=' ');r=None
    if not r:print('NOT PLACED',i,g['n']);out.append(0);continue
    s,d,k=r;out.append(s);far.append(d);print(i,g['n'],'| moved %.1f m, kerb %.1f, spots %d, walk %d back %d on%s'%(d,k,len(s['q'])//3,s['i'],len(s['w'])//2-s['i']-1,', shelter' if 's' in s else ''))
print('placed',len(far),'median move %.1f m, 90th percentile %.1f, most %.1f'%(np.median(far),np.percentile(far,90),max(far)),'shelters',sum(1 for s in out if s and 's' in s))
open(ROOT+'/bus-stops.js','w').write('/* Bus stops around the port, in the order of BUSDATA.stops: p = post, a = heading of the buses, w = footway past the stop and i = the post\'s place on it, q = waiting places [x, y, seated], c = way out behind the queue, s = shelter; 0 = not in the model.\n   Built by tools/buses/build-stops.py from the stop positions in buses.js. This data is available free of charge from www.transperth.wa.gov.au. */\nconst BUSSTOPS='+json.dumps(out,separators=(',',':'))+';\n')
