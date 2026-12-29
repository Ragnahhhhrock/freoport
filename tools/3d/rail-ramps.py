"""Removes ground-level rails, sleepers and ballast from 3d/data/harbour.json where the railway climbs to the river bridge or down again on the freight line (the ramps are built in 3d/railway.js).
Run after prep.py. Safe to run again. Needs shapely and node."""
import json,os,subprocess
from shapely.geometry import Polygon
from shapely.ops import unary_union
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../..');F=R+'/3d/data/harbour.json'
js="const fs=require('fs');const T=new Function(fs.readFileSync('geo.js','utf8')+';'+fs.readFileSync('trains.js','utf8')+';'+fs.readFileSync('freight.js','utf8')+';return[...TRAINS.ramps(),...FREIGHT.ramps()]')();console.log(JSON.stringify(T.map(S=>S.filter(s=>s.h>.05).map(s=>[s.L,s.R]))))"
cor=[]
for S in json.loads(subprocess.check_output(['node','-e',js],cwd=R)):
    for a,b in zip(S,S[1:]):cor.append(Polygon([a[0],b[0],b[1],a[1]]).buffer(.05))
cor=unary_union(cor);out=[];n=0
for o in json.load(open(F)):
    if o.get('k') not in('rails','sleep','ballast'):out.append(o);continue
    pt=lambda f:[(f[i],f[i+1]) for i in range(0,len(f),2)]
    p=Polygon(pt(o['r'][0]),[pt(h) for h in o['r'][1:]]).buffer(0)
    if not p.intersects(cor):out.append(o);continue
    n+=1;q=p.difference(cor)
    for g in getattr(q,'geoms',[q]):
        if g.geom_type=='Polygon' and g.area>(.2 if o['k']=='rails' else 2):out.append({**o,'r':[[round(c,2) for v in list(r.coords)[:-1] for c in v] for r in [g.exterior,*g.interiors]]})
open(F,'w').write('[\n'+',\n'.join(json.dumps(o,separators=(',',':')) for o in out)+'\n]');print('trimmed',n)
