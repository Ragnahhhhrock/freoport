"""Builds /buses.js (routes, stops and timetable around the port) from the public transport GTFS feed.
   python3 tools/buses/build-buses.py <folder with the unzipped GTFS feed>
Feed and licence: https://www.transperth.wa.gov.au/About/Spatial-Data-Access (the data is available free of charge from www.transperth.wa.gov.au).
Needs numpy, pandas, shapely. Each route line is moved onto the model's road centre lines, offset to the left-hand lane and cut where the model's roads end."""
import sys,os,json,math,collections
import numpy as np,pandas as pd
from shapely.geometry import LineString,Point,Polygon,box
from shapely.strtree import STRtree
from shapely.ops import unary_union
D=sys.argv[1];ROOT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../..')
src=open(ROOT+'/geo.js').read();G=json.loads(src[src.index('{'):src.rindex('}')+1])
pt=lambda f:[(f[i],f[i+1]) for i in range(0,len(f),2)]
# must match WALY / WALY_ROADS / RWID / BRG in map/index.html
RW=[0,5,7,11,15,18];WS,WN=np.array([1539.5,520.7]),np.array([1715.9,328.4])
ROADS=[(c,pt(f)) for c,f,*_ in G['road']]+[(4,[(1715.9,328.4),(1799,248)]),(4,[(1539.5,520.7),(1520,564)]),(3,[(1539.5,520.7),(1527,534),(1508,545),(1478,550)]),(4,[tuple(WS),tuple(WN)])]
# lat/lon to model metres: fitted by least squares of the feed's route lines to the model's OSM roads (median error about 2 m)
TH=math.radians(50.0436);K=.996788
def tr(la,lo):
    E=(lo-115.74)*math.cos(math.radians(-32.05))*111320*K;S=-(la+32.05)*110900*K
    return np.c_[math.cos(TH)*E-math.sin(TH)*S+4.465,math.sin(TH)*E+math.cos(TH)*S+1.677]
segs,sc=[],[]
for c,p in ROADS:
    for a,b in zip(p,p[1:]):
        if a!=b and c>1:segs.append(LineString([a,b]));sc.append(c)
tree=STRtree(segs);SA=np.array([s.coords[0] for s in segs]);SB=np.array([s.coords[1] for s in segs]);SD=(SB-SA)/np.hypot(*(SB-SA).T)[:,None]
SURF=unary_union([LineString(p).buffer(RW[c]/2+.6) for c,p in ROADS])
STN=box(85,538,268,585) # the bus station at Fremantle Station: off-street stands, not in the road classes
def snap(p,h):
    """nearest road centre line running the same way (either direction)"""
    best=None
    for i in tree.query(Point(p).buffer(16)):
        cs=abs(SD[i]@h)
        if cs<.8:continue
        t=min(max((p-SA[i])@SD[i],0),segs[i].length);q=SA[i]+SD[i]*t;d=math.hypot(*(p-q))
        if best is None or d<best[0]:best=(d,q,sc[i])
    return best
BP=[Polygon(pt(b[2])).buffer(0) for b in G['bld'] if len(b[2])>5];BTREE=STRtree(BP)
def resample(p,step):
    l=LineString(p);n=max(2,int(l.length/step)+1);return np.array([l.interpolate(i*l.length/(n-1)).coords[0] for i in range(n)])
def smooth(p,k):
    q=p.copy()
    for i in range(1,len(p)-1):
        w=min(k,i,len(p)-1-i);q[i]=p[i-w:i+w+1].mean(0)
    return q
def path(raw):
    keep=[raw[0]]
    for q in raw[1:]:
        if math.hypot(*(q-keep[-1]))>.05:keep.append(q)
    p=resample(keep,3);h=np.gradient(p,axis=0);h=np.array([h[max(0,i-2):i+3].sum(0) for i in range(len(p))]);h/=np.hypot(*h.T)[:,None]+1e-9
    ok=[];out=[]
    for q,d in zip(p,h):
        if STN.contains(Point(q)):ok.append(True);out.append(q);continue
        s=snap(q,d);w=(WN-WS)/math.hypot(*(WN-WS));u=(q-WS)@w
        if 0<=u<=math.hypot(*(WN-WS)) and abs((q-WS)@np.array([-w[1],w[0]]))<22:ok.append(True);side=np.array([d[1],-d[0]]);out.append(WS+w*u+side*3.9);continue
        if s is None:ok.append(bool(tree.query_nearest(Point(q),return_distance=True)[1][0]<9));out.append(q);continue
        ok.append(True);left=np.array([d[1],-d[0]]);out.append(s[1]+left*min(max(RW[s[2]]*.25,1.6),4.2))
    for i,q in enumerate(out):
        if len(BTREE.query(Point(q).buffer(1.7),predicate='intersects')):ok[i]=None # a building in the way: the road is missing here, so the route ends
    # longest stretch on the model's roads; short breaks (junction corners) are bridged
    i=0;runs=[]
    while i<len(ok):
        if not ok[i]:i+=1;continue
        j=i;gap=0;last=i
        while j<len(ok) and gap*3<27 and ok[j] is not None:
            if ok[j]:last=j;gap=0
            else:gap+=1
            j+=1
        runs.append((i,last));i=last+1
    a,b=max(runs,key=lambda r:r[1]-r[0])
    f=smooth(smooth(np.array(out)[a:b+1],3),2);r=p[a:b+1]
    # last check on the finished line: end the route where it would leave the drawn roads
    off=[not(SURF.contains(Point(q)) or STN.contains(Point(q))) for q in f];cut=[0];i=0
    while i<len(off):
        j=i
        while j<len(off) and off[j]:j+=1
        if (j-i)*3>15:cut+=[i,j]
        i=max(j,i+1)
    cut.append(len(f));a,b=max(zip(cut[::2],cut[1::2]),key=lambda c:c[1]-c[0])
    return f[a:b],r[a:b]
rd=lambda f,**k:pd.read_csv(D+'/'+f,dtype=str,skipinitialspace=True,**k)
S=rd('stops.txt');S['la']=S.stop_lat.astype(float);S['lo']=S.stop_lon.astype(float)
S=S[S.la.between(-32.075,-32.015)&S.lo.between(115.725,115.79)].set_index('stop_id')
R=rd('routes.txt');R=R[R.route_type=='3'];T=rd('trips.txt').merge(R[['route_id','agency_id','route_short_name']],on='route_id')
st=pd.concat([c[c.stop_id.isin(S.index)&c.trip_id.isin(T.trip_id)] for c in rd('stop_times.txt',chunksize=500000)])
sec=lambda t:(lambda h:int(h[0])*3600+int(h[1])*60+int(h[2]))(t.split(':'))
st['t']=st.departure_time.map(sec);st['q']=st.stop_sequence.astype(int);T=T[T.trip_id.isin(st.trip_id)].set_index('trip_id')
sh=pd.concat([c[c.shape_id.isin(T.shape_id)] for c in rd('shapes.txt',chunksize=500000)]);sh['q']=sh.shape_pt_sequence.astype(int)
paths={}
for s,g in sh.groupby('shape_id'):
    g=g.sort_values('q');q=tr(g.shape_pt_lat.astype(float).values,g.shape_pt_lon.astype(float).values)
    d=np.array([Point(x).distance(box(-1300,-960,3125,2290)) for x in q]);i=np.where(d==0)[0]
    if len(i)<2:continue
    q=q[max(0,i[0]-1):i[-1]+2];f,r=path(q)
    if LineString(f).length>700:paths[s]=(f,r)
P=[];pk={};stops=[];sk={};pats=[];pat={};prof=[];pf={};heads=[];hk={};trips=[]
def idx(l,k,key,v):
    if key not in k:k[key]=len(l);l.append(v)
    return k[key]
for tid,g in st.sort_values(['trip_id','q']).groupby('trip_id'):
    t=T.loc[tid]
    if t.shape_id not in paths:continue
    f,raw=paths[t.shape_id];key=(t.shape_id,tuple(g.stop_id))
    if key not in pat:
        lr=LineString(raw);lf=LineString(f);k=lf.length/lr.length;D_=[];last=-1
        for s in g.stop_id:
            q=Point(tr(np.array([S.la[s]]),np.array([S.lo[s]]))[0]);lo_=max(0,last)
            # search ahead of the previous stop only, so a road used twice is matched in order
            best=min(((lr.interpolate(x).distance(q)+.0*x,x) for x in np.arange(lo_,lr.length+.1,3)),default=(99,0))
            if best[0]<32:last=best[1];D_.append(min(lf.length,max(0,lf.project(lf.interpolate(best[1]*k)))))
            else:D_.append(None)
        pat[key]=(D_,round(lf.length,1))
    D_,L=pat[key]
    on=[i for i,x in enumerate(D_) if x is not None]
    if len(on)<2:continue
    tt=list(g.t);ss=list(g.stop_id)
    # stops timed in the same minute are spread through that minute
    i=0;ft=[float(x) for x in tt]
    while i<len(tt):
        j=i
        while j<len(tt) and tt[j]==tt[i]:j+=1
        for n in range(i,j):ft[n]=tt[i]+60*(n-i)/(j-i)
        i=j
    a,b=on[0],on[-1];d=[D_[i] for i in on];tm=[ft[i] for i in on]
    for i in range(1,len(d)):d[i]=max(d[i],d[i-1]+1)
    # run in from the edge of the model / out to it at 9 m/s
    t0=tm[0]-(d[0]/9 if a>0 or d[0]>40 else 0);t1=tm[-1]+((L-d[-1])/9 if b<len(D_)-1 or L-d[-1]>40 else 0)
    pi=idx(P,pk,np.round(f,1).tobytes(),[round(float(v),1) for q in LineString(f).simplify(.12).coords for v in q])
    si=[idx(stops,sk,ss[i],[S.stop_name[ss[i]]]+[round(float(v),1) for v in tr(np.array([S.la[ss[i]]]),np.array([S.lo[ss[i]]]))[0]]) for i in on]
    base=round(t0);pr=[[round(x) for x in d],[round(x-base) for x in tm],si,round(t1-base)]
    fi=idx(prof,pf,(pi,json.dumps(pr)),[pi]+pr);hi=idx(heads,hk,(t.route_short_name,t.trip_headsign,t.agency_id),[t.route_short_name,t.trip_headsign,t.agency_id])
    trips.append([hi,fi,t.service_id,base])
used={t[2] for t in trips};cal=rd('calendar.txt');cd=rd('calendar_dates.txt');days=['sunday','monday','tuesday','wednesday','thursday','friday','saturday'];C={}
for r in cal.itertuples():
    if r.service_id in used:C[r.service_id]=[sum(1<<i for i,n in enumerate(days) if getattr(r,n)=='1'),r.start_date,r.end_date,[],[]]
for r in cd.itertuples():
    if r.service_id in used:C.setdefault(r.service_id,[0,'0','0',[],[]])[3 if r.exception_type=='1' else 4].append(int(r.date[2:]))
sid={k:i for i,k in enumerate(C)};lo=min(c[1] for c in C.values() if c[1]!='0');hi=max(c[2] for c in C.values())
svc=[[c[0],c[3],c[4]] for c in C.values()];trips=sorted([[t[0],t[1],sid[t[2]],t[3]] for t in trips],key=lambda t:t[3])
out=dict(from_=lo,to=hi,paths=P,stops=stops,runs=prof,heads=heads,svc=svc,trips=[v for t in trips for v in t])
js=json.dumps(out,separators=(',',':')).replace('"from_"','"from"')
open(ROOT+'/buses.js','w').write('/* Bus routes, stops and timetable around the port, '+lo+' to '+hi+'. Built by tools/buses/build-buses.py. This data is available free of charge from www.transperth.wa.gov.au. */\nconst BUSDATA='+js+';\n')
print(len(js),'bytes',{k:len(v) for k,v in out.items()});print(collections.Counter(heads[t[0]][0] for t in trips))
# checks: buses stay clear of buildings and never over water
land=Polygon(pt(G['land'])).buffer(0).difference(unary_union([Polygon(pt(w[1])).buffer(0) for w in G['water']]));deck=LineString([WS,WN]).buffer(13)
rs=unary_union([LineString(p).buffer(RW[c]/2+.6) for c,p in ROADS]);B=[(b[0],Polygon(pt(b[2])).buffer(0)) for b in G['bld'] if len(b[2])>5];BT=STRtree([b[1] for b in B])
for i,f in enumerate(P):
    l=LineString(pt(f));w=l.buffer(1.45);wet=l.difference(land).difference(deck).length;hit={(B[j][0],round(B[j][1].centroid.x),round(B[j][1].centroid.y),round(B[j][1].intersection(w).area,1)) for j in BT.query(w) if B[j][1].intersection(w).area>.3}
    print(i,'len %.0f'%l.length,'wet %.1f'%wet,'off road %.0f'%l.difference(rs).difference(STN).length,hit or '')
