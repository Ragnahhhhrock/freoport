"""Ground height for the 3D port: writes 3d/terrain-data.js.
   python3 tools/terrain/build-terrain.py [picture.png]     (needs numpy, scipy, shapely; matplotlib for the picture; downloads the contours once to tools/terrain/contours.json, which is not committed)
   Source: "2 metre contours (DPIRD-072)", Department of Primary Industries and Regional Development, Western Australia, CC BY 4.0.
   They were drawn from a 10 m grid surveyed 1998 to 2000 and stop short of the coast, so the West End, Victoria Quay, North Quay and Rous Head are left level.
   The result is a lift in metres above the model's old flat ground (GY = 2.2 m above the water), every 15 m."""
import base64,json,math,os,re,subprocess,sys,urllib.request
import numpy as np
from scipy.interpolate import LinearNDInterpolator
from scipy.ndimage import gaussian_filter,grey_opening,distance_transform_edt
from shapely import contains_xy
from shapely.geometry import Polygon,LineString,MultiPoint,Point
from shapely.ops import unary_union
here=os.path.dirname(os.path.abspath(__file__));root=os.path.join(here,'../..')
A=math.radians(50);C,S=math.cos(A),math.sin(A);K=111320*math.cos(math.radians(32.05))
def to(lo,la):e=(lo-115.74)*K;s=(-32.05-la)*110900;return e*C-s*S,e*S+s*C
def inv(x,y):e=x*C+y*S;s=-x*S+y*C;return 115.74+e/K,-32.05-s/110900
X0,Y0,STEP,NX,NY=-1400,-1300,15,355,275   # the model's own ground ends at x 3400 and y 2300; the rest is a slope that runs out into the haze
EX,EY=3400,2300
# ---------- contours ----------
f=os.path.join(here,'contours.json')
if not os.path.exists(f):
    c=[inv(x,y) for x in(-1500,4000) for y in(-1450,2950)];bb=(min(p[0] for p in c),min(p[1] for p in c),max(p[0] for p in c),max(p[1] for p in c));fs=[]
    while 1:
        d=json.load(urllib.request.urlopen('https://public-services.slip.wa.gov.au/public/rest/services/SLIP_Public_Services/Terrain/MapServer/0/query?geometry=%f,%f,%f,%f&geometryType=esriGeometryEnvelope&inSR=4326&outSR=4326&spatialRel=esriSpatialRelIntersects&outFields=elevation_m&geometryPrecision=6&orderByFields=objectid&resultOffset=%d&resultRecordCount=2000&f=json'%(*bb,len(fs)),timeout=120))
        fs+=d['features']
        if not d['features'] or not (d.get('exceededTransferLimit') or len(d['features'])>=1990):break
    json.dump(fs,open(f,'w'))
P=[];Z=[]
for q in json.load(open(f)):
    for l in q['geometry']['paths']:
        for a,b in zip(l,l[1:]):
            x0,y0=to(*a[:2]);x1,y1=to(*b[:2]);n=max(1,int(math.hypot(x1-x0,y1-y0)/8))
            for i in range(n):P.append((x0+(x1-x0)*i/n,y0+(y1-y0)*i/n));Z.append(q['attributes']['elevation_m'])
P=np.array(P);Z=np.array(Z);_,ix=np.unique(np.round(P),axis=0,return_index=True)
F=5;fx=np.arange(X0,X0+(NX-1)*STEP+1,F);fy=np.arange(Y0,Y0+(NY-1)*STEP+1,F);gx,gy=np.meshgrid(fx,fy)
H=LinearNDInterpolator(P[ix],Z[ix])(gx,gy);nodata=np.isnan(H);H=np.where(nodata,2,H)
# ---------- the model's own map ----------
G=json.loads(subprocess.check_output(['node','-e',"const vm=require('vm'),c={};vm.createContext(c);console.log(vm.runInContext(require('fs').readFileSync(process.argv[1],'utf8')+';JSON.stringify({rail:GEO.rail,road:GEO.road,bld:GEO.bld.map(b=>b[2])})',c))",os.path.join(root,'geo.js')]))
rec=json.load(open(os.path.join(root,'3d/data/harbour.json')))
ring=lambda r:Polygon(list(zip(r[::2],r[1::2]))).buffer(0)
land=unary_union([ring(q['r'][0]) for q in rec if q['k']=='land'])
rails=[LineString(list(zip(q[1][::2],q[1][1::2]))) for q in G['rail'] if len(q[1])>3]
mask=lambda g:contains_xy(g,gx,gy)
inside=(gx<EX-6)&(gy<EY-6)
water=inside&~mask(land)
H=np.where(water,2,H)
# the survey picked up roofs, stacks and tree tops. In the flat town centre, where they stand out most, take the lowest ground round about; everywhere, smooth over the rest
town=gaussian_filter(mask(Polygon([(-450,500),(700,520),(640,760),(560,1010),(300,1130),(60,1180),(-60,1400),(-450,1500)])).astype(float),30/F)
H=H*(1-town)+gaussian_filter(grey_opening(H,size=(27,27)),30/F)*town;H=gaussian_filter(H,14/F)
# height to lift: nothing on ground up to 2 m, the full height above the old ground from 10 m
k=np.clip((H-2)/8,0,1);T=(H-2.2)*k*k*(3-2*k)
# ---------- ground that stays level: the port, the coast side of the railway, the railway itself, the water's edge and the low bridge approaches ----------
LEVEL=[[(-1400,-1300),(3000,-1300),(2790,-850),(2480,-620),(2250,-430),(1960,-120),(1760,110),(1657,319),(1494,430),(1480,500),(740,530),(-240,540),(-300,800),(-330,1100),(-420,1500),(-560,2300),(-1400,2300)]]
level=unary_union([Polygon(p) for p in LEVEL]+[r.buffer(9) for r in rails]+[LineString([(1539,521),(1718,326)]).buffer(24)])
lv=mask(level)|water
d=distance_transform_edt(~lv)*F;T=np.minimum(T,.25*np.maximum(0,d-6))
d=distance_transform_edt(~water)*F;T=np.minimum(T,.35*np.maximum(0,d-22))
# banks steeper than a street can be are eased out (not Cantonment Hill, which has no street over it)
for _ in range(6):
    w=np.hypot(*np.gradient(T,F));w=gaussian_filter(np.clip((w-.1)/.08,0,1),15/F);w=np.clip(w*1.5,0,1)*(1-gaussian_filter(mask(Point(1475,655).buffer(120)).astype(float),20/F));T=T*(1-w)+gaussian_filter(T,30/F)*w
T=np.minimum(T,.35*np.maximum(0,d-22));T=np.where(lv,0,T)
# ---------- Stirling Bridge: the ground comes up to meet both ends of the deck ----------
s=open(os.path.join(root,'map/index.html')).read();m=re.search(r'const STIR=\{S:\[([\d.,-]+)\],N:\[([\d.,-]+)\]',s);BS,BN=[tuple(map(float,q.split(','))) for q in m.groups()]
L=math.dist(BS,BN);ex,ey=(BN[0]-BS[0])/L,(BN[1]-BS[1])/L;U=(gx-BS[0])*ex+(gy-BS[1])*ey;V=np.abs(-(gx-BS[0])*ey+(gy-BS[1])*ex)
deck=lambda u:12.5-5*u/L+3.4-1.6*u/L
def meet(T,u,end,run,side):   # u: metres beyond the end of the deck, away from the river
    top=deck(0 if end=='S' else L);t=np.clip(u/run,0,1);t=t*t*(3-2*t)
    w=np.clip((V-19)/side,0,1);w=w*w*(3-2*w)      # full height across the road, then down the sides
    a=np.where(u<-16,top-.4+(u+16)*.5,np.where(u<0,top-.42,top-.2))  # a little under the deck for the first 16 m, then down to the river road
    out=np.where(u<-16,np.minimum(np.maximum(T,a),np.maximum(0,deck(-u if end=='S' else L+u)-7.5)),a*(1-t)+T*t)   # and never closer to the deck than the traffic below needs
    return np.where((u>-70)&(u<run),out*(1-w)+T*w,T)
T=meet(T,-U,'S',190,60);T=meet(T,U-L,'N',260,34)
T=np.minimum(T,.5*np.maximum(0,d-22))   # the river wall and beach stay level: no point of the grid within a cell of the water is lifted
# ---------- level plots under the hand-built landmarks and the oval ----------
lm=open(os.path.join(root,'3d/landmarks.js')).read()+open(os.path.join(root,'landmarks.js')).read()
rp=[tuple(map(float,q)) for q in re.findall(r'\[(-?[\d.]+),(-?[\d.]+)\]',re.search(r'REPLACED=\[(.*?)\];',lm).group(1))]
bl=[Polygon(list(zip(r[::2],r[1::2]))).buffer(0) for r in G['bld'] if len(r)>5]
plots=[b for b in bl if any(b.contains(Point(q)) for q in rp)]
plots+=[Point(156,1259).buffer(82)]
prison=MultiPoint([(385,1230),(445,1225),(505,1290),(540,1330),(430,1475),(385,1495),(325,1290)]).convex_hull;plots+=[prison]
SUMMIT=Point(817,1403).buffer(37);plots+=[SUMMIT]   # Monument Hill: the memorial with its drive and the torpedo
bin=open(os.path.join(root,'3d/data/landmarks.bin'),'rb').read();c=np.frombuffer(bin,np.float32,len(bin)//20*3).reshape(-1,3,3).mean(1)[:,:2];c=np.unique(np.round(c/4)*4,axis=0)   # the older landmark models
u=MultiPoint(c).buffer(5);plots+=[g.convex_hull for g in(u.geoms if hasattr(u,'geoms') else [u]) if g.area<9000]
LEFT=Polygon([(2197,792),(2215,777),(2227,793),(2203,813),(2191,797),(2186,790),(2212,776)]).convex_hull;plots+=[LEFT]   # the Left Bank and its lawn: at the foot of the scarp, level with Riverside Road
near=unary_union([p.buffer(9,join_style=2) for p in plots])
N=T[::STEP//F,::STEP//F][:NY,:NX].copy();nx,ny=np.meshgrid(X0+np.arange(NX)*STEP,Y0+np.arange(NY)*STEP)
groups=[near] if near.geom_type=='Polygon' else list(near.geoms)
want=np.zeros_like(N);wt=np.zeros_like(N)
for g in groups:
    q=contains_xy(g,gx,gy);v=T[q]
    if v.max()-v.min()<.25:continue
    h=float(np.percentile(v,85 if g.contains(Point(817,1403)) else 30));lb=g.contains(Point(2207,790));h=.6 if lb else h;dd=distance_transform_edt(~contains_xy(g.buffer(STEP*1.42),nx,ny))*STEP;w=np.clip(1-dd/(38 if lb or g.contains(Point(1945,905)) else 75),0,1);w=w*w*(3-2*w)
    want+=np.where(dd==0,1e6,w)*h;wt+=np.where(dd==0,1e6,w);print('level plot at %d,%d: %.1f m (ground there runs %.1f to %.1f)'%(g.centroid.x,g.centroid.y,h,v.min(),v.max()))
f1=np.clip(wt,0,1);N=np.where(wt>0,N*(1-f1)+want/np.maximum(wt,1e-9)*f1,N)
N=np.minimum(N,np.where((nx>EX)|(ny>EY),99,.5*np.maximum(0,d[::STEP//F,::STEP//F][:NY,:NX]-22)));wn=contains_xy(land.buffer(.5),nx,ny);N=np.where((nx<=EX)&(ny<=EY)&~wn,0,N)
# ---------- past the edge of the model ----------
o=np.maximum(np.maximum(nx-EX,ny-EY),0);t=np.clip(o/450,0,1);t=t*t*(3-2*t);Hn=H[::STEP//F,::STEP//F][:NY,:NX]
N=np.where(o>0,np.where(Hn<2.4,-4*np.clip(o/60,0,1),N*(1-t)-5*t),N)
q=np.round(N*10).astype(int);dl=np.diff(q,axis=1,prepend=0)
bad=np.argwhere(np.abs(dl[:,1:])>90);print('steep at',[(X0+i*STEP,Y0+j*STEP,int(dl[j,i+1])) for j,i in bad][:12])
assert np.abs(dl).max()<128
open(os.path.join(root,'3d/terrain-data.js'),'w').write('/* Generated by tools/terrain/build-terrain.py; do not edit. Lift above the flat ground in tenths of a metre, stored as the change from the point before along each row.\n   Heights adapted from "2 metre contours (DPIRD-072)", Department of Primary Industries and Regional Development, Western Australia, CC BY 4.0. */\nexport const GRID={x0:%d,y0:%d,c:%d,nx:%d,ny:%d,ex:%d,ey:%d,d:"%s"};\n'%(X0,Y0,STEP,NX,NY,EX,EY,base64.b64encode(dl.astype(np.int8).tobytes()).decode()))
print('lift %.1f to %.1f m'%(q.min()/10,q.max()/10));np.save('/tmp/lift.npy',q/10)
sg=np.hypot(*np.gradient(q/10,STEP));print('steep ground at',[(int(X0+i*STEP),int(Y0+j*STEP),round(sg[j,i]*100)) for j,i in np.argwhere((sg>.4)&(o==0))][:30])
g1=np.hypot(*np.gradient(q/10,STEP));print('steepest %.0f%%, 95th percentile where lifted %.1f%%'%(g1.max()*100,np.percentile(g1[(N>1)&(o==0)],95)*100))
def at(x,y):i=min(max((x-X0)/STEP,0),NX-1.01);j=min(max((y-Y0)/STEP,0),NY-1.01);a,b=int(i),int(j);u,v=i-a,j-b;return (q[b,a]*(1-u)*(1-v)+q[b,a+1]*u*(1-v)+q[b+1,a]*(1-u)*v+q[b+1,a+1]*u*v)/10
gr=[]
for w,r,*_ in G['road']:
    l=LineString(list(zip(r[::2],r[1::2])))
    for k in range(int(l.length//20)):a,b=l.interpolate(k*20),l.interpolate(k*20+20);gr.append((abs(at(a.x,a.y)-at(b.x,b.y))/20*100,round(a.x),round(a.y),w))
gr.sort(reverse=True);print('road grades: median of sloping roads %.1f%%, 95th percentile %.1f%%; steepest'%tuple(np.percentile([g[0] for g in gr if g[0]>.5],[50,95])),[(round(g[0]),*g[1:]) for g in gr[:14]])
for n,x,y in[('Monument Hill',812,1403),('Swanbourne St ridge',693,1640),('Cantonment Hill',1466,648),('Fremantle Prison',401,1336),('Fremantle Oval',156,1259),('Town Hall',114,878),('Markets',78,1111),('South Terrace strip',-22,985),('Arts Centre',800,930),('Stirling Bridge south',2069,860),('Stirling Bridge north',2105,430),('St Patricks',525,789)]:
    i=round((x-X0)/STEP);j=round((y-Y0)/STEP);print('%-22s survey %.1f m, ground in the model %.1f m above the water'%(n,Hn[j,i],2.2+q[j,i]/10))
if len(sys.argv)>1:
    import matplotlib;matplotlib.use('Agg');import matplotlib.pyplot as plt
    fig,ax=plt.subplots(figsize=(18,14));im=ax.contourf(nx,ny,q/10,levels=[-5,-.05,.5,1,2,3,4,6,8,10,12,15,18,21,24,28,32,36,40,45,50,56],cmap='terrain');plt.colorbar(im)
    for r in rec:
        if r['k'] in('road','land'):
            for w in r['r']:ax.plot(w[::2],w[1::2],'k' if r['k']=='road' else 'b',lw=.3 if r['k']=='road' else 1)
    for r in rails:ax.plot(*r.xy,'r',lw=1.2)
    for p in plots:
        for z in(p.geoms if hasattr(p,'geoms') else [p]):ax.plot(*z.exterior.xy,'m',lw=1)
    ax.set_xlim(-1400,3910);ax.set_ylim(2810,-1300);ax.set_aspect('equal');plt.savefig(sys.argv[1],dpi=72,bbox_inches='tight')
