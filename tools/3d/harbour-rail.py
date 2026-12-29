"""Prepares the ground for 3d/harbourrail.js, which draws the freight line past Fishing Boat Harbour. Run after prep.py and rail-ramps.py. Safe to run again. Needs shapely.
1. geo.js: gives the coast line (rail entry 3) every surveyed point from OpenStreetMap way 177967478, so the track, the map view and trains share one centre line.
2. 3d/data/harbour.json: removes the flat baked rails, sleepers and ballast along that stretch."""
import json,os,re
from shapely.geometry import Polygon,LineString
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../..');F=R+'/3d/data/harbour.json'
OSM='''-52,493 -71,493 -78.5,492.3 -85.5,491.5 -94,490.2 -102,488.6 -112.7,486 -122,483.6 -131.1,481.2 -146.5,477.4 -165.7,472.7 -175.9,470.1 -185.8,467.5 -192.6,465.9 -201.1,464 -209.9,462.3 -220,460.9 -227.9,460.2 -236,459.7 -244.4,459.6 -254.6,459.6 -259,460 -264.3,460.4 -271.6,461.2 -276.6,462.2 -281.5,463 -285.3,463.8 -288.9,464.5 -296.5,466.5 -301.7,467.9 -309.8,470.5 -317.9,473.5 -324.6,476.4
-330.7,479.2 -334.9,481.1 -338.7,482.9 -346.4,487.1 -351.8,490.5 -358.9,495.2 -367.4,501.5 -374,506.9 -383.1,514.8 -390,521.6 -397,529 -402.4,535.7 -406.2,540.5 -412.8,549.8 -428,573.2 -441.3,593.4 -462.4,626.4 -475.5,645.6 -482,657.2 -486,664.4 -491.9,677.4 -498.8,695.1 -504.2,715.7 -506.9,733.4 -507.8,744.9 -508.1,757.9 -507.9,766.5 -507,778.8 -505.2,791.6 -502.5,804.6 -500.8,811.6 -499.4,816.5 -496.1,826.6 -492.3,837.2
-483.1,862.5 -478.6,874.9 -470.5,897.1 -461.9,920.6 -448.5,956.8 -428.2,1013.1 -422.6,1028.6 -396.9,1100.2 -393.4,1110.2 -383.3,1141.5 -379.2,1156.8 -375.8,1171.6 -372.7,1186.7 -370.1,1201.4 -367.1,1224.8 -365.2,1253.1 -364.8,1273.3 -364.8,1281.3 -365.2,1286.9 -365.5,1288.8 -365.7,1292.7 -366.1,1298.3 -367.2,1314.3 -369.2,1331.3 -370.7,1340.4 -373.8,1357.2 -376.5,1370.2 -381,1387.8 -385.7,1404.3
-398.7,1441.8 -407.7,1462.2 -441.7,1527.9 -506.9,1647.5 -522.8,1676.2 -537,1700.1 -543.8,1710.1 -551.2,1721.4 -642.9,1836 -660.8,1854.9 -736.7,1923 -746,1931'''
P=[tuple(map(float,q.split(','))) for q in OSM.split()]
g=open(R+'/geo.js').read();n0=len(g);m=re.search(r'\[0,\[-52,493,-71,493,[^\]]*\]\]',g)
g=g[:m.start()]+'[0,['+','.join('%g'%c for p in P for c in p)+']]'+g[m.end():];open(R+'/geo.js','w').write(g)
i=P.index((-338.7,482.9));cor=LineString(P[i:]+[(-752,1936.2)]).buffer(4.2,cap_style=2);out=[];n=0
for o in json.load(open(F)):
    if o.get('k') not in('rails','sleep','ballast'):out.append(o);continue
    pt=lambda f:[(f[i],f[i+1]) for i in range(0,len(f),2)]
    p=Polygon(pt(o['r'][0]),[pt(h) for h in o['r'][1:]]).buffer(0)
    if not p.intersects(cor):out.append(o);continue
    n+=1;q=p.difference(cor)
    for a in getattr(q,'geoms',[q]):
        if a.geom_type=='Polygon' and a.area>(.2 if o['k']=='rails' else 2):out.append({**o,'r':[[round(c,2) for v in list(r.coords)[:-1] for c in v] for r in [a.exterior,*a.interiors]]})
open(F,'w').write('[\n'+',\n'.join(json.dumps(o,separators=(',',':'),ensure_ascii=False) for o in out)+'\n]');print('trimmed',n,'geo',n0,len(g))
