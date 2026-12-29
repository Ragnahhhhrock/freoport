#!/usr/bin/env python3
"""Finds tree crowns around the port. Writes osm.json (mapped trees, parks) and det.json (crowns seen from above) into the working folder.
   python3 tools/trees/detect.py work/       needs numpy scipy scikit-image pillow rasterio, about 500 MB of downloads and 4 GB of memory
   Crowns are green shapes in Esri World Imagery (level 18, 0.5 m), checked against the canopy height map by Meta and the World Resources Institute (1 m).
   Neither picture is kept in the repo: only positions and sizes measured from them."""
import json,math,os,sys,io,urllib.request,concurrent.futures as cf
import numpy as np
from PIL import Image
from scipy import ndimage as nd
from skimage.feature import peak_local_max
import rasterio
from rasterio.windows import from_bounds
from rasterio.warp import transform_bounds
Image.MAX_IMAGE_PIXELS=None
os.makedirs(sys.argv[1],exist_ok=True);os.chdir(sys.argv[1])
BOX=(115.722,-32.068,115.776,-32.020);UA={'User-Agent':'Freoport/1.0 (https://freoport.com)'}
get=lambda u,t=90:urllib.request.urlopen(urllib.request.Request(u,headers=UA),timeout=t).read()
if not os.path.exists('osm.json'):
    N={};T={};W={}
    for a in range(6):
        for b in range(6):
            x,y=115.722+a*.0085,-32.068+b*.0077
            for e in json.loads(get(f'https://api.openstreetmap.org/api/0.6/map.json?bbox={x:.4f},{y:.4f},{x+.0085:.4f},{y+.0077:.4f}'))['elements']:
                if e['type']=='node':
                    N[e['id']]=(e['lat'],e['lon'])
                    if e.get('tags',{}).get('natural')=='tree':T[e['id']]=(e['lat'],e['lon'],e['tags'])
                if e['type']=='way':W[e['id']]=(e.get('tags',{}),e['nodes'])
    json.dump({'T':list(T.values()),'W':[(t,[N[n] for n in ns if n in N]) for t,ns in W.values() if t]},open('osm.json','w'))
n=2**18
if not os.path.exists('esri.png'):
    X=lambda lo:int((lo+180)/360*n);Y=lambda la:int((1-math.asinh(math.tan(math.radians(la)))/math.pi)/2*n)
    x0,x1,y0,y1=X(BOX[0]),X(BOX[2]),Y(BOX[3]),Y(BOX[1])
    g=lambda p:(p,Image.open(io.BytesIO(get(f'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/18/{p[1]}/{p[0]}'))).convert('RGB'))
    I=Image.new('RGB',((x1-x0+1)*256,(y1-y0+1)*256))
    with cf.ThreadPoolExecutor(6) as ex:
        for (x,y),t in ex.map(g,[(x,y) for x in range(x0,x1+1) for y in range(y0,y1+1)]):I.paste(t,((x-x0)*256,(y-y0)*256))
    I.save('esri.png')
for f,u in(('c1.tif','v1/alsgedi_global_v6_float/chm/310320100'),('c2.tif','v2/global/dinov3_global_chm_v2_ml3/chm/3103201001')):
    if not os.path.exists(f):open(f,'wb').write(get('https://dataforgood-fb-data.s3.amazonaws.com/forests/'+u+'.tif',900))
def chm(f):
    with rasterio.open(f) as s:
        w=from_bounds(*transform_bounds('EPSG:4326',s.crs,*BOX),s.transform).round_offsets().round_lengths();return s.read(1,window=w).astype(np.float32),np.array(s.window_transform(w))[:6]
R=6378137;px=2*math.pi*R/n/256;G=px*math.cos(math.radians(32.045))
Im=Image.open('esri.png');W,H=Im.size;A2,t2=chm('c2.tif');A1,t1=chm('c1.tif')
out=[];Q=2048;P=80
for Y0 in range(0,H,Q):
 for X0 in range(0,W,Q):
  a,b=max(0,X0-P),max(0,Y0-P);c,d=min(W,X0+Q+P),min(H,Y0+Q+P)
  I=np.asarray(Im.crop((a,b,c,d))).astype(np.float32);r,g,bl=[nd.gaussian_filter(I[...,i],.8) for i in range(3)]
  L=.3*r+.59*g+.11*bl;ex=2*g-r-bl
  mx=((215338+(np.arange(a,c)+.5)/256)/n*2-1)*math.pi*R;my=(1-(155706+(np.arange(b,d)+.5)/256)/n*2)*math.pi*R
  f=lambda A,t:nd.map_coordinates(A,np.meshgrid((my-t[5])/t[4]-.5,(mx-t[2])/t[0]-.5,indexing='ij'),order=1)
  C=np.maximum(f(A2,t2),f(A1,t1))
  veg=(ex>9)&(g>r)&(g>bl*1.03)
  can=(veg&((L<74)|((L<108)&(C>2.5))))|((C>5)&(ex>2)&(L<110))
  can=nd.binary_closing(nd.binary_opening(can),iterations=1);lab,k=nd.label(can);sz=np.bincount(lab.ravel());sz[0]=0;can=(sz*G*G>6)[lab]
  D=nd.gaussian_filter(nd.distance_transform_edt(can)*G,1.2).astype(np.float32);S=D+.12*nd.gaussian_filter(C,1.5)*can
  m=nd.maximum_filter(C,9)
  for y,x in peak_local_max(S,min_distance=int(2.6/G),threshold_abs=.9,labels=can.astype(int)):
    if not(X0<=x+a<X0+Q and Y0<=y+b<Y0+Q):continue
    out.append((round(math.degrees(math.atan(math.sinh(my[y]/R))),6),round(math.degrees(mx[x]/R),6),round(float(D[y,x]),2),round(float(m[y,x]),1),int(L[y,x]),int(r[y,x]),int(g[y,x]),int(bl[y,x])))
json.dump(out,open('det.json','w'));print(len(out),'crowns')
