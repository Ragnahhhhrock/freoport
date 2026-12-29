import json
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']);g=b.new_page(viewport={'width':1200,'height':800});g.on('pageerror',lambda e:print('ERR',e))
    def lm(r):
        t=open('/home/claude/freoport/landmarks.js').read()
        def s(a,b_):
            nonlocal t
            assert t.count(a)==1,(a,t.count(a));t=t.replace(a,b_)
        s("function cylZ(x,y,r,z0,z1,topC,sideC){","function cylZ(x,y,r,z0,z1,topC,sideC){if(window.CAP)return CAP.cyl(x,y,r,z0,z1,topC,sideC);")
        s("function domeAt(x,y,r,z0,hh,col){","function domeAt(x,y,r,z0,hh,col){if(window.CAP)return CAP.dome(x,y,r,z0,hh,col);")
        s("function pine(t){","function pine(t){if(window.CAP)return;")
        s("const drawLeaf=t=>","const drawLeaf=t=>window.CAP?0:")
        s("return{items,dyn,labels,L3};","return{items,dyn,labels,L3,TREES,WH,jumps,drawOne:draw};")
        r.fulfill(body=t,content_type='text/javascript')
    g.route('**/landmarks.js*',lm)
    g.goto('http://localhost:8123/map/index.html',wait_until='domcontentloaded');g.wait_for_timeout(2500)
    out=g.evaluate(r"""()=>{
      const w=(x,y,z)=>{if(XF){const dx=x-XF.ox,dy=y-XF.oy;x=XF.ox+dx*XF.c-dy*XF.s;y=XF.oy+dx*XF.s+dy*XF.c;}return[+x.toFixed(3),+y.toFixed(3),+(z||0).toFixed(3)];};
      let cur=null;const hx=c=>{try{const a=hex(c);const m=/rgba\(.*,([\d.]+)\)/.exec(c);if(m&&+m[1]<.6)return null;return'#'+a.map(v=>Math.max(0,Math.min(255,Math.round(v))).toString(16).padStart(2,'0')).join('');}catch(e){return null;}};
      polyP=(pts,f)=>{const c=hx(f);if(c&&cur)cur.push(['p',pts.map(p=>w(p[0],p[1],p[2])),c]);else if(cur)cur.push(['x']);};
      line3=(a,b_,c,d,e,f,wd,col)=>{const h=hx(col);cur&&cur.push(['l',w(a,b_,c),w(d,e,f),wd,h||'#888888']);};
      const CY=(x,y,r,z0,z1,t,s)=>cur&&cur.push(['c',w(x,y,z0),r,z1,hx(t),hx(s)]);
      window.CAP={cyl:CY,dome:(x,y,r,z0,hh,c)=>cur&&cur.push(['d',w(x,y,z0),r,hh,hx(c)])};
      cylZ=CY;cyl=(x,y,r,zh,t,s)=>CY(x,y,r,0,zh,t,s);
      shadowRect=()=>{};deckShadow=()=>{};
      lamp=(x,y,z,r,type,a=1)=>cur&&cur.push(['g',w(x,y,z),r,type,a]);
      boxMark=(q,l)=>cur&&cur.push(['t',q.map(p=>w(p[0],p[1],p[2])),l.n,l.t]);
      kN=()=>1;wallK_=null;
      const go=(name,fn)=>{const res={name,yaw:[]};for(let k=0;k<4;k++){cam.yaw=k*Math.PI/2;cam.z=3.2;cam.pitch=PITCH0;updView();const pass=[];
          for(const li of[0,1]){env.lights=li;env.kT=env.kG=env.kS=1;env.amb=1;env.dirS=0;env.shA=0;cur=[];try{fn();}catch(e){res.err=String(e)}pass.push(cur);}
          const[A,B]=pass;res.yaw.push(A.map((q,i)=>{const o=B[i];if(q[0]==='p'&&o&&o[2]&&o[2]!==q[2])q.push(1);return q;}));}
        cur=null;return res;};
      simSpeed=0;const out=[];
      LMK3D.L3.forEach((L,i)=>{if(L.type==='museum')return;cam.x=L.o.ox;cam.y=L.o.oy;out.push(go(L.type+i,()=>LMK3D.drawOne(L)));});
      cam.x=SUBX;cam.y=254;out.push(go('sub',drawSub));
      cam.x=-420;cam.y=-530;out.push(go('ferry',()=>drawFerry(-420,-530)));
      drawSub;const sq=[];if(!SUBG)buildSub();SUBG.Q.forEach(q=>{const c=hx(q.col);if(c)sq.push([q.p.map(p=>p.map(v=>+v.toFixed(3))),q.n?q.n.map(v=>+v.toFixed(3)):null,c]);});return{sub:sq,items:out,trees:LMK3D.TREES,WH:LMK3D.WH,labels:LMK3D.labels,L3:LMK3D.L3.map(L=>({t:L.type,ox:L.o.ox,oy:L.o.oy,a:L.o.a,w:L.o.w,h:L.o.h})),
        bld:BLD.map(b=>({p:b.p,h:b.h,w:b.wall,r:b.roof,n:b.n,skip:!!b.skip}))};}""")
    json.dump(out,open('/home/claude/b3/cap.json','w'))
    for i in out['items']:print(i['name'],i.get('err'),[len(y) for y in i['yaw']])
