/* Records every square metre that road vehicles, yard machines, trains and people use, so the port fence can be kept off their paths.
   node tools/fences/occupancy.js occ.json     needs playwright; set CHROME to a Chrome binary if it has none. Takes about 5 minutes. */
const {chromium}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path');const root=path.join(__dirname,'../..');
(async()=>{const srv=http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]);if(u.endsWith('/'))u+='index.html';const f=path.join(root,u);if(!fs.existsSync(f)){r.writeHead(404);return r.end();}r.writeHead(200,{'content-type':{'.html':'text/html','.js':'text/javascript','.json':'application/json'}[path.extname(f)]||'application/octet-stream'});r.end(fs.readFileSync(f));}).listen(0);
const b=await chromium.launch({executablePath:process.env.CHROME||undefined,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage();await p.route(u=>!u.href.startsWith('http://localhost'),r=>r.abort());await p.addInitScript(()=>{window.requestAnimationFrame=()=>0;});p.on('pageerror',e=>console.error(e.message));
await p.goto('http://localhost:'+srv.address().port+'/?detail=high');await p.waitForTimeout(2500);const t0=Date.now();const S=new Set();
await p.evaluate(()=>{const S=window.OCC=new Set();for(let x=16;x<=72;x++)for(let y=TL-18;y<=TL+18;y++)S.add(x+","+Math.round(y));}); // the yard trucks' turning area
for(const h of [8,16.5]){const n=await p.evaluate(h=>{const S=window.OCC=window.OCC||new Set();timeMode='manual';manualHour=h;simSpeed=4;
 const add=(x,y,a,l,w)=>{if(x<-800||x>1950||y<-1000||y>620)return;for(let u=-l/2;u<=l/2;u+=1)for(let v=-w/2;v<=w/2+.01;v+=.6)S.add(Math.round(x+Math.cos(a)*u-Math.sin(a)*v)+','+Math.round(y+Math.sin(a)*u+Math.cos(a)*v));};
 const st=performance.now();let i=0;for(;performance.now()-st<130000&&i<60000;i++){update(.05);if(i%6)continue;
  RTV.forEach(v=>{if(v.px===undefined)return;if(v.pc)v.pc.forEach(([k,x,y,a,x0,x1])=>{const m=(x0+x1)/2;add(x+Math.cos(a)*m,y+Math.sin(a)*m,a,x1-x0,2.6);});else add(v.px,v.py,v.ang,6,2.2);});
  trucks.forEach(v=>v.pc&&v.pc.forEach(([k,x,y,a,x0,x1])=>{const m=(x0+x1)/2;add(x+Math.cos(a)*m,y+Math.sin(a)*m,a,x1-x0,2.6);}));movers.forEach(m=>add(m.x,m.y,m.a,9,5.4));utes.forEach(m=>add(m.x,m.y,m.a||0,5,2));cars.forEach(m=>add(m.x,m.y,m.a||0,5,2));BUSV.forEach(v=>add(v.px,v.py,v.ang,13,2.8));
  if(frNow)frNow.stackers.forEach(m=>add(m.x,m.y,m.a,8.2,3.9));if(frNow)frNow.cars.forEach(c=>add(c.x,c.y,c.a,20,3));
  if(i%12==0&&typeof BUSPAX!=='undefined')BUSPAX.L.forEach(q=>add(q.x,q.y,0,1,1));
  if(i%60==0)PEOPLE.L.forEach(g=>g.mem.forEach(m=>{if(m.q&&m.q.on)add(m.q.x,m.q.y,0,1,1);}));}
 return[i*.05,S.size];},h);console.log(h,n);}
fs.writeFileSync(process.argv[2]||'occ.json',JSON.stringify(await p.evaluate(()=>({occ:[...OCC],blocks:blocks.map(b=>[b.x,b.y,b.w,b.h]),way:[...Array(1361*340).keys()].map(i=>[i%1361,(i/1361|0)-420]).filter(q=>truckWay(q[0],q[1])),rail:FREIGHT.R.p?FREIGHT.R.p.map(q=>[q[0],q[1]]):[],parked:xSlots.concat(lotSlots).filter(q=>q.x>-800&&q.x<1950&&q.y<620).map(q=>[q.x+4,q.y+2]),poles:poles.map(p=>[p.x,p.y]),road:LAYERS.road.map(o=>[o.c,o.nw||RWID[o.c],o.f])}))));await b.close();srv.close();})();
