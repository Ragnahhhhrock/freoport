"""Removes baked landmark models from single plots of the current 3d/data files, once a hand-built model stands there. Usage: strip-plot.py "Swan Hotel" "Railway Hotel" ...
Names are building names in geo.js; a plot with no name goes by its place in the list there, such as '#1903'. Everything baked within 4 m of the plot goes: walls, lettering and lamps. Needs shapely, numpy, node. (strip.py does the same from the original files.)"""
import json,os,subprocess,sys
import numpy as np
from shapely import contains_xy
from shapely.geometry import Polygon
from shapely.ops import unary_union
root=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../..');B=root+'/3d/data/landmarks.bin';J=root+'/3d/data/harbour.json'
G=json.loads(subprocess.check_output(['node','-e',"const vm=require('vm'),c={};vm.createContext(c);console.log(vm.runInContext(require('fs').readFileSync(process.argv[1],'utf8')+';JSON.stringify(GEO.bld)',c))",root+'/geo.js']))
P=[Polygon(list(zip(r[2][::2],r[2][1::2]))).buffer(4) for i,r in enumerate(G) if r[0] in sys.argv[1:] or '#%d'%i in sys.argv[1:]];assert len(P)==len(sys.argv)-1,'plot not found';P=unary_union(P)
b=open(B,'rb').read();v=len(b)//20;p=np.frombuffer(b,np.float32,v*3).reshape(-1,3,3);c=p.mean(1);cut=contains_xy(P,c[:,0],c[:,1]);keep=np.repeat(~cut,3)
q=np.frombuffer(b,np.uint8);out=q[:v*12].reshape(v,12)[keep].tobytes()+q[v*12:v*16].reshape(v,4)[keep].tobytes()+q[v*16:].reshape(v,4)[keep].tobytes()
s=open(J).read();R=json.loads(s);n=0
for r in R:
    if r['k']=='text':a=len(r['v']);r['v']=[t for t in r['v'] if not contains_xy(P,sum(k[0] for k in t['q'])/4,sum(k[1] for k in t['q'])/4)];n+=a-len(r['v'])
    if r['k']=='lamps':r['v']=[l for l in r['v'] if not contains_xy(P,l[0],l[1])]
open(B,'wb').write(out);open(J,'w').write('[\n'+',\n'.join(json.dumps(o,separators=(',',':')) for o in R)+'\n]');print('removed',int(cut.sum()),'of',v//3,'triangles and',n,'signs')
