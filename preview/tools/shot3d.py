from playwright.sync_api import sync_playwright
import sys,os,time
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    g=b.new_page(viewport={'width':1300,'height':900})
    g.on('pageerror',lambda e:print('ERR',e));g.on('console',lambda m:print(m.type,m.text[:300]) if m.type in('error','warning') and 'ReadPixels' not in m.text else None)
    g.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**',lambda r:r.fulfill(path='lib/node_modules/three/'+r.request.url.split('three@0.170.0/')[1],content_type='text/javascript'))
    g.route('https://fonts.*/**',lambda r:r.abort())
    g.goto('http://localhost:8124/index.html');g.wait_for_function("window.__api&&window.__api()",timeout=120000)
    print(g.evaluate("(()=>{const i=__api().info.render;return [i.calls,i.triangles]})()"))
    g.evaluate("__api().setMoving(false)")
    for v,t,s in[('same','day',45),('harbour','day',45),('quay','day',60),('water','dusk',45),('same','night',45)]:
        if len(sys.argv)>1 and v+t not in sys.argv[1:]:continue
        g.evaluate(f"(()=>{{const a=__api();a.setTime('{t}');a.seek({s});}})()");g.emulate_media(reduced_motion='no-preference')
        g.evaluate(f"__api().view('{v}',true)");g.wait_for_timeout(2500)
        g.locator('#stage').screenshot(path=f'/tmp/3_{v}{t}.jpg',type='jpeg',quality=85,timeout=120000)

    g.evaluate("__api().setTime('day');__api().view('same',true)");g.wait_for_timeout(1500);g.screenshot(path='/tmp/p_desk.jpg',type='jpeg',full_page=True,timeout=120000)
    g.click('#b-redraw');g.wait_for_timeout(500);print(g.evaluate("[document.getElementById('ired').offsetWidth,document.getElementById('gl').offsetWidth,document.getElementById('tools').hidden]"))
    g.click('#b-full');g.set_viewport_size({'width':390,'height':800});g.evaluate("__api().view('same',true)");g.wait_for_timeout(2500);g.screenshot(path='/tmp/p_mob.jpg',type='jpeg',full_page=True,timeout=120000);print(g.evaluate("document.documentElement.scrollWidth"))
