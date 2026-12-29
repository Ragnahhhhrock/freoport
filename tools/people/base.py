"""Half-metre grids of open ground, roads and obstacles for build-walks.py: python3 tools/people/base.py mask.b64 base.npz (needs numpy, pillow, shapely)"""
import json,sys,os,base64,numpy as np
from PIL import Image,ImageDraw
X0,Y0,C,NX,NY=-600,460,.5,2200,2080
m=np.unpackbits(np.frombuffer(base64.b64decode(open(sys.argv[1]).read().split('\n')[0]),np.uint8),bitorder='little').reshape(NY,NX)
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../..');src=open(R+'/geo.js').read();geo=json.loads(src[src.index('{'):src.rindex('}')+1]);H=json.load(open(R+'/3d/data/harbour.json'))
def ras(polys):
    im=Image.new('1',(NX,NY),0);d=ImageDraw.Draw(im)
    for r in polys:
        for k,f in enumerate(r):
            p=[((f[i]-X0)/C,(f[i+1]-Y0)/C) for i in range(0,len(f),2)]
            if len(p)>2:d.polygon(p,fill=0 if k else 1)
    return np.array(im)
def rings(o):
    r=o['r'];return r if isinstance(r[0],list) else [r]
bld=ras([[b[2]] for b in geo['bld'] if len(b)>2 and isinstance(b[2],list)])|ras([rings(o) for o in H if o['k'] in('spec','bluff')])
road=ras([rings(o) for o in H if o['k']=='road'])
from shapely.geometry import LineString,Polygon
from shapely.ops import unary_union
NARROW={433,873,15,788,1248,1249,1654,946,872,1653};RW=[0,5,7,11,15,18];pt=lambda f:[(f[i],f[i+1]) for i in range(0,len(f),2)]
u=unary_union([LineString(pt(f)).buffer((5.5 if i in NARROW else RW[c])/2+.5,cap_style=1) for i,(c,f,*_) in enumerate(geo['road']) if c>=2]).buffer(1.6).buffer(-1.6)
drive=ras([[[c for q in r.coords for c in q] for r in [p.exterior,*p.interiors]] for p in getattr(u,'geoms',[u])])
land=ras([rings(o) for o in H if o['k']=='land'])
rail=ras([rings(o) for o in H if o['k']=='ballast'])
def dil(a,r):
    k=int(round(r/C));o=a.copy()
    for i in range(-k,k+1):
        for j in range(-k,k+1):
            if i*i+j*j<=k*k+.5 and (i or j):o|=np.roll(np.roll(a,i,0),j,1)
    return o
import math
def bus(x,y,a,L=14.2,W=3.5):
    c,s=math.cos(a/100),math.sin(a/100);return [[v for u,w in((L/2,W/2),(L/2,-W/2),(-L/2,-W/2),(-L/2,W/2)) for v in(x+u*c-w*s,y+u*s+w*c)]]
drive=drive|ras([bus(*q) for q in json.loads(open(sys.argv[1]).read().split('\n')[1])])
solid=bld|(m>0)
lot=ras([rings(o) for o in H if o['k']=='lot'])
free=land&~dil(solid,.5)&~dil(rail,1)&~lot
np.savez(sys.argv[2],free=free,road=road,drive=drive,solid=solid|rail)
