from playwright.sync_api import sync_playwright
import sys
SEED="""(()=>{let s=20261229;Math.random=()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};})()"""
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    for n in('now','redraw'):
        g=b.new_page(viewport={'width':1500,'height':900},device_scale_factor=1.35);g.add_init_script(SEED);g.on('pageerror',lambda e:print('ERR',e))
        g.goto('http://localhost:8123/index.html',wait_until='domcontentloaded');g.wait_for_timeout(1500)
        if n=='redraw':g.evaluate(open('redraw.js').read())
        g.add_style_tag(content='body>*:not(canvas){display:none!important}canvas{display:block!important}')
        g.evaluate("()=>{timeMode='manual';manualHour=9.5;const l=labelShip;labelShip=()=>{};simSpeed=1;for(let i=0;i<400;i++)update(.03);simSpeed=0;const k=berths.find(b=>b.id=='CT2');cam.x=535;cam.y=-55;cam.z=3.6;updView()}")
        g.wait_for_timeout(1500);g.screenshot(path=f'site/{n}.jpg',type='jpeg',quality=84)
        if n=='redraw':
            g.evaluate("cam.x=560;cam.y=-30;cam.z=1.6;updView()");g.wait_for_timeout(700);g.screenshot(path='/tmp/r2.jpg',type='jpeg')
