from playwright.sync_api import sync_playwright
import json
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']);g=b.new_page()
    g.goto('http://localhost:8123/map/index.html',wait_until='domcontentloaded');g.wait_for_timeout(2500)
    d=g.evaluate("""()=>({blocks:blocks.map(b=>[b.x,b.y,b.w,b.h,b.tiers]),trees:trees.map(t=>[t.x,t.y,t.r,t.h]),poles:poles.map(p=>[p.x,p.y,p.z]),tanks:tanks.map(t=>[t.x,t.y,t.r,t.z]),
    cars:lotSlots.concat(xSlots).filter(s=>s.car).map(s=>[s.x+4,s.y+2]),fish:fishBoats.map(f=>[f.x,f.y,f.a,f.len]),
    bld:BLD.map(b=>({p:b.p,h:b.h,w:b.wall,r:b.roof,n:b.n})),L:Object.fromEntries(Object.entries(LAYERS).map(([k,v])=>[k,v.map(o=>({f:o.f,c:o.c,n:o.n,t:o.t,cl:o.closed}))])),
    land:LAND.f,br:{rail:RAILB,waly:WALY,stir:STIR},lm:Object.keys(LMK)})""")
    json.dump(d,open('dump.json','w'));print({k:(len(v) if hasattr(v,'__len__') else v) for k,v in d.items()},d['br'],{k:len(v) for k,v in d['L'].items()})
    print(d['L']['mole'][:2],d['L']['pier'][:2],len(d['land']))
    print([ (x['n'],x['h']) for x in d['bld'] if x['n']][:60])
