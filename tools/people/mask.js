/* Reads back everything fixed between ankle and head height in the centre of Fremantle, from one drawing of the 3D scene seen from above.
   node tools/people/mask.js > mask.b64   (needs playwright; set CHROME to a Chrome binary if it has none). Then base.py, then build-walks.py. */
const {chromium}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path');const root=require('path').join(__dirname,'../..');
const open=async(pg='/',vp={width:1300,height:800},opt={})=>{const srv=http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]);if(u.endsWith('/'))u+='index.html';const f=path.join(root,u);if(!fs.existsSync(f)){r.writeHead(404);return r.end();}
r.writeHead(200,{'content-type':{'.html':'text/html','.js':'text/javascript','.css':'text/css','.png':'image/png','.json':'application/json'}[path.extname(f)]||'application/octet-stream'});r.end(f.endsWith('3d/terrain.js')?/* flat ground, or every hill counts as an obstacle */fs.readFileSync(f,'utf8').replace('H[j*NX+i]=v/10','H[j*NX+i]=0'):f.endsWith('people-data.js')?/* the café tables come out of this, so leave them out of it */fs.readFileSync(f,'utf8').replace(/"t":\[\[.*?\]\]/,'"t":[]'):fs.readFileSync(f));}).listen(0);
const port=srv.address().port;const b=await chromium.launch({executablePath:process.env.CHROME||undefined,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:vp,...opt});p.setDefaultTimeout(200000);p.on('pageerror',e=>console.error('PAGEERR',e.message,(e.stack||'').slice(0,300)));p.on('console',m=>{if(m.type()==='error'&&!/ERR_FAILED/.test(m.text()))console.error('ERR',m.text());});
await p.route(u=>!u.href.startsWith('http://localhost'),r=>r.abort());await p.goto('http://localhost:'+port+pg+(pg==='/'?'?detail=high':''));
if(pg==='/')await p.waitForFunction(()=>window.R3D&&!document.getElementById('load3d'),null,{timeout:200000});
return{p,close:async()=>{await b.close();srv.close();}};};
(async()=>{const o=await open('/',{width:400,height:300});const{p}=o;
const r=await p.evaluate(async()=>{DIRECTOR.stop(false);const THREE=await import('three');const {scene,renderer:R}=R3D;await new Promise(r=>setTimeout(r,1500));
const x0=-600,y0=460,c=.5,nx=2200,ny=2080,GY=2.2,rt=new THREE.WebGLRenderTarget(nx,ny),cam3=new THREE.OrthographicCamera(-nx*c/2,nx*c/2,ny*c/2,-ny*c/2,0,2.0),px=new Uint8Array(nx*ny*4);
cam3.position.set(x0+nx*c/2,GY+2.35,y0+ny*c/2);cam3.up.set(0,0,-1);cam3.lookAt(cam3.position.x,0,cam3.position.z);cam3.updateMatrixWorld();
const hide=[];scene.children.forEach(m=>{const dyn=m.isInstancedMesh&&!m.boundingSphere||m.isGroup&&!m.children.length||m.renderOrder===5||m.renderOrder===-10;if((m.isInstancedMesh&&m.frustumCulled===false)||m.isPoints||m.isLineSegments||m.renderOrder===-10||m.name==='kerbs'/* people step over them */){hide.push([m,m.visible]);m.visible=false;}});
const m=new THREE.MeshBasicMaterial({color:'#fff',fog:false,side:THREE.DoubleSide});scene.overrideMaterial=m;const cc=R.getClearColor(new THREE.Color());R.setClearColor(0,1);R.setRenderTarget(rt);R.clear();R.render(scene,cam3);R.readRenderTargetPixels(rt,0,0,nx,ny,px);R.setRenderTarget(null);
const b=new Uint8Array(nx*ny);let n=0;for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const v=px[((ny-1-j)*nx+i)*4]>40?1:0;b[j*nx+i]=v;n+=v;}
// the Cappuccino Strip again, four times finer, so chair legs and verandah posts are not missed between samples
{const X=-66,Y=860,w=90,h=190,q=8,W2=w*q,H2=h*q,r2=new THREE.WebGLRenderTarget(W2,H2),c2=new THREE.OrthographicCamera(-w/2,w/2,h/2,-h/2,0,2),p2=new Uint8Array(W2*H2*4);c2.position.set(X+w/2,GY+2.35,Y+h/2);c2.up.set(0,0,-1);c2.lookAt(c2.position.x,0,c2.position.z);c2.updateMatrixWorld();scene.overrideMaterial=m;R.setClearColor(0,1);R.setRenderTarget(r2);R.clear();R.render(scene,c2);R.readRenderTargetPixels(r2,0,0,W2,H2,p2);R.setRenderTarget(null);
for(let j=0;j<H2;j++)for(let i=0;i<W2;i++)if(p2[((H2-1-j)*W2+i)*4]>40)b[Math.floor((Y+j/q-y0)/c)*nx+Math.floor((X+i/q-x0)/c)]=1;}
let s='';for(let i=0;i<b.length;i+=8){let k=0;for(let q=0;q<8;q++)k|=b[i+q]<<q;s+=String.fromCharCode(k);}// the ground every bus route sweeps, corners included: [x, y, heading in hundredths]
const bus=[],seen=new Set();BUS.B.paths.forEach((_,i)=>{const o=BUS.path(i);for(let d=8;d<o.L-8;d+=2){const f=BUS.at(o,d+3.6),r=BUS.at(o,d-3.6),x=(f[0]+r[0])/2,y=(f[1]+r[1])/2;if(x<-600||x>490||y<480||y>1480)continue;const q=[+x.toFixed(1),+y.toFixed(1),Math.round(Math.atan2(f[1]-r[1],f[0]-r[0])*100)],k=[Math.round(x*2),Math.round(y*2),Math.round(q[2]/8)].join();if(!seen.has(k)){seen.add(k);bus.push(q);}}});
return{n,b:btoa(s),bus};});
process.stdout.write(r.b+'\n'+JSON.stringify(r.bus));await o.close();})();
