"""Pitched-roof buildings in 3d/data/harbour.json are drawn as a rectangle ("o") round their footprint ("r"). The footprint is clipped clear of the roads, the rectangle was not, so some corners stood in the road.
This moves the offending side in until the rectangle is clear, or drops it (the building then follows its footprint, with a flat roof) if it would lose over 35%. Run after prep.py and strip.py: python3 tools/3d/roof-clip.py"""
import json,math,os
F=os.path.join(os.path.dirname(__file__),'../../3d/data/harbour.json');d=json.load(open(F))
# road edges by 2 m rows, all rings together (even-odd, so holes count as outside; road pieces do not overlap)
rows={}
for o in d:
    if o['k']!='road':continue
    for f in o['r']:
        n=len(f)//2
        for i in range(n):
            j=(i+1)%n;e=(f[2*i],f[2*i+1],f[2*j],f[2*j+1])
            if e[1]!=e[3]:
                for q in range(int(min(e[1],e[3])//2),int(max(e[1],e[3])//2)+1):rows.setdefault(q,[]).append(e)
memo={}
def road(x,y):
    k=(round(x,2),round(y,2))
    if k not in memo:memo[k]=sum((yi>y)!=(yj>y) and x<(xj-xi)*(y-yi)/(yj-yi)+xi for xi,yi,xj,yj in rows.get(int(y//2),()))%2==1
    return memo[k]
def side(p,q):
    n=max(2,int(math.dist(p,q)/.5));return sum(road(p[0]+(q[0]-p[0])*i/n,p[1]+(q[1]-p[1])*i/n) for i in range(n+1))
moved=dropped=0
for b in d:
    if b['k']!='bld' or not b.get('o') or len(b['o'])!=8:continue
    P=[b['o'][i:i+2] for i in range(0,8,2)];A=math.dist(P[0],P[1])*math.dist(P[1],P[2]);bad=lambda P:sum(side(P[i],P[(i+1)%4]) for i in range(4))
    if not bad(P):continue
    def push(P,i,s=.25): # side i to i+1 moves towards the opposite side
        Q=[list(p) for p in P]
        for a,c in((i,(i+3)%4),((i+1)%4,(i+2)%4)):
            l=math.dist(P[a],P[c])
            if l<=s*2:return None
            Q[a]=[P[a][k]+(P[c][k]-P[a][k])*s/l for k in(0,1)]
        return Q
    ok=False
    for _ in range(80):
        C=[q for q in(push(P,i) for i in range(4)) if q]
        if not C:break
        P=min(C,key=lambda q:(bad(q),-math.dist(q[0],q[1])*math.dist(q[1],q[2])))
        if math.dist(P[0],P[1])*math.dist(P[1],P[2])<A*.65:break
        if not bad(P):ok=True;break
    if ok:b['o']=[round(c,2) for p in P for c in p];moved+=1
    else:del b['o'];dropped+=1
open(F,'w').write('[\n'+',\n'.join(json.dumps(o,separators=(',',':')) for o in d)+'\n]');print('moved',moved,'dropped',dropped)
