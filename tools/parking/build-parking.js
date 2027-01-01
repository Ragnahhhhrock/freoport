/* Works out where cars can park, and how: the way in from the road, the way back out, and the footpath its people take. Writes /parking-data.js, which parking.js reads.
   node tools/parking/build-parking.js            needs playwright; set CHROME to a Chrome binary if it has none. Takes a few minutes.
   Run it again after moving a road, building, fence, tree or painted bay in the town, or after rebuilding people-data.js or markings.js.
   Every way in, way out and walk is driven or walked here first with the whole width of the car or person: one that touches a building, wall, post, tree trunk, railway, water or any other painted bay is thrown away. */
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path'),root=path.join(__dirname,'../..');
(async()=>{const srv=http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]);if(u.endsWith('/'))u+='index.html';const f=path.join(root,u);if(!fs.existsSync(f)){r.writeHead(404);return r.end();}let d=fs.readFileSync(f);
  if(u==='/index.html')d=Buffer.from(d.toString().replace('car:full?PAL[Math.floor(R()*PAL.length)]:null','car:null')); // nobody parked while the ground is measured
  if(u==='/parking-data.js')d=Buffer.from('const PARKDATA={spots:[],trucks:[]};');
  r.writeHead(200,{'content-type':{'.html':'text/html','.js':'text/javascript','.json':'application/json'}[path.extname(f)]||'application/octet-stream'});r.end(d);}).listen(0);
const b=await chromium.launch({executablePath:process.env.CHROME||undefined,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']}),p=await b.newPage({viewport:{width:600,height:400}});p.setDefaultTimeout(900000);p.on('pageerror',e=>console.error(e.message,e.stack));p.on('console',m=>{if(m.text().startsWith('#'))console.log(m.text());});
await p.route(u=>!u.href.startsWith('http://localhost'),r=>r.abort());await p.addInitScript(()=>{window.requestAnimationFrame=()=>0;});
await p.goto('http://localhost:'+srv.address().port+'/?detail=high');await p.waitForFunction(()=>window.R3D&&window.DIRECTOR,null,{timeout:300000,polling:500});
const g=await p.evaluate(async()=>{timeMode='manual';manualHour=11;const T=await import('three'),{TREES}=await import('/3d/trees-data.js');const KM=.45;
 /* ---------- height of everything fixed above the ground, on a half-metre grid, trees and cars left out ---------- */
 const S=R3D.scene,R=R3D.renderer,X0=-700,Y0=-1024,N=1024,M=512,grid=new Map();if(R3D.trees)R3D.trees.meshes.forEach(m=>m.visible=false);if(R3D.ocean)R3D.ocean.mesh.visible=false;(window.R3D_CROWDS||[]).forEach(m=>m.visible=false);R3D_TMA.meshes.forEach(m=>m.visible=false);
 const mt=new T.ShaderMaterial({side:T.DoubleSide,vertexShader:'varying float h;void main(){vec4 p=vec4(position,1.);\n#ifdef USE_INSTANCING\np=instanceMatrix*p;\n#endif\np=modelMatrix*p;h=p.y;gl_Position=projectionMatrix*viewMatrix*p;}',fragmentShader:'varying float h;void main(){float d=floor(clamp(h,0.,300.)*50.+.5);gl_FragColor=vec4(mod(d,256.)/255.,floor(d/256.)/255.,0.,1.);}'});
 S.fog=null;S.overrideMaterial=mt;R.setClearColor(0,1);const rt=new T.WebGLRenderTarget(N,N);
 for(let j=0;j<5;j++)for(let i=0;i<3;i++){const px=new Uint8Array(N*N*4),o=new T.OrthographicCamera(-M/2,M/2,M/2,-M/2,1,900),cx=X0+i*M+M/2,cy=Y0+j*M+M/2;o.position.set(cx,500,cy);o.up.set(0,0,-1);o.lookAt(cx,0,cy);o.updateMatrixWorld();R.setRenderTarget(rt);R.clear();R.render(S,o);R.readRenderTargetPixels(rt,0,0,N,N,px);grid.set(i+','+j,px);}
 R.setRenderTarget(null);S.overrideMaterial=null;
 const high=(x,y)=>{const i=Math.floor((x-X0)/M),j=Math.floor((y-Y0)/M),px=grid.get(i+','+j);if(!px)return 99;const c=Math.floor((x-X0-i*M)*2),r=N-1-Math.floor((y-Y0-j*M)*2),q=(r*N+c)*4;return(px[q]+px[q+1]*256)/50-2.2-LIFT(x,y);};
 const trunk=new Map();for(let i=0;i<TREES.v.length;i+=5){const x=TREES.v[i]/10,y=TREES.v[i+1]/10,r=TREES.v[i+4]===7?TREES.v[i+2]/10*.7:.45,k=Math.floor(x/6)+','+Math.floor(y/6);(trunk.get(k)||trunk.set(k,[]).get(k)).push([x,y,r]);}
 const tree=(x,y,m)=>{const a=Math.floor(x/6),b=Math.floor(y/6);for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)for(const t of trunk.get((a+i)+','+(b+j))||[])if(Math.hypot(t[0]-x,t[1]-y)<t[2]+m)return true;return false;};
 const seg=(x,y,f)=>{let m=1e9;for(let k=0;k<f.length-2;k+=2){const dx=f[k+2]-f[k],dy=f[k+3]-f[k+1],t=clamp(((x-f[k])*dx+(y-f[k+1])*dy)/(dx*dx+dy*dy||1),0,1);m=Math.min(m,Math.hypot(x-f[k]-dx*t,y-f[k+1]-dy*t));}return m;};
 const inR=(o,x,y,w)=>x>o.x0-w&&x<o.x1+w&&y>o.y0-w&&y<o.y1+w,BIG=LAYERS.road.filter(o=>o.c>1),bigRoad=(x,y,m)=>BIG.some(o=>{const w=(o.nw||RWID[o.c])/2+m;return inR(o,x,y,w)&&seg(x,y,o.f)<w;}),rail=(x,y)=>LAYERS.rail.some(o=>inR(o,x,y,4.5)&&seg(x,y,o.f)<4.5);
 const POST=[...SIG.posts.map(q=>[q.x,q.y]),...poles.map(q=>[q.x,q.y]),...LIGHTS.map(q=>[q[0],q[1]]),...BUSSTOPS.filter(Boolean).map(s=>s.p)];
 const memo=new Map(),solid=(x,y)=>{const k=Math.floor(x*4)*1e5+Math.floor(y*4);let v=memo.get(k);if(v===undefined)memo.set(k,v=high(x,y)>KM||inBld(x,y)||onWater(x,y)||rail(x,y)||tree(x,y,.1)||POST.some(p=>Math.abs(p[0]-x)<.4&&Math.abs(p[1]-y)<.4)||inWorks(x,y));return v;};
 // buses have the station and their own lanes to themselves
 const BP=new Set();BUSDATA.paths.forEach((_,i)=>{const o=BUS.path(i);for(let s=0;s<o.L;s+=1.5){const q=BUS.at(o,s);for(let a=-3;a<=3;a++)for(let b=-3;b<=3;b++)if(a*a+b*b<=9)BP.add((Math.floor(q[0])+a)*1e5+Math.floor(q[1])+b);}});const buses=(x,y)=>BP.has(Math.floor(x)*1e5+Math.floor(y))||inStn(x,y);
 /* ---------- the bays ---------- */
 const BAY=[];{let r=0;for(const[k,x,y,a,n]of PAVEMARKS.rows){r++;if(k!=='car'&&k!=='par')continue;const[w,D]=PAVEMARKS.KIND[k],c=Math.cos(a),s=Math.sin(a);for(let i=0;i<n;i++){const u=(i+.5)*w,v=D/2,X=x+u*c-v*s,Y=y+u*s+v*c;BAY.push({k,r,i,n,x:X,y:Y,h:k==='car'?a+Math.PI/2:a});}}}
 const BG_=new Map(),near=(x,y)=>{const o=[],a=Math.floor(x/12),b=Math.floor(y/12);for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)for(const q of BG_.get((a+i)+','+(b+j))||[])o.push(q);return o;};BAY.forEach(q=>{const k=Math.floor(q.x/12)+','+Math.floor(q.y/12);(BG_.get(k)||BG_.set(k,[]).get(k)).push(q);});
 const kin=(a,b)=>a.r===b.r&&Math.abs(a.i-b.i)<2; // the bay itself and the one on either side, which stay empty
 const inBay=(x,y,q,m,ml=m)=>{const c=Math.cos(q.h),s=Math.sin(q.h),dx=x-q.x,dy=y-q.y;return Math.abs(dx*c+dy*s)<2.35+ml&&Math.abs(-dx*s+dy*c)<.95+m;};
 /* ---------- narrow lanes and aisles as a graph of points two metres apart ---------- */
 const P=[],A=[],PG=new Map(),pk=(x,y)=>Math.floor(x/4)+','+Math.floor(y/4),close=(x,y,r,f)=>{const a=Math.floor(x/4),b=Math.floor(y/4),n=Math.ceil(r/4);for(let i=-n;i<=n;i++)for(let j=-n;j<=n;j++)for(const q of PG.get((a+i)+','+(b+j))||[]){const d=Math.hypot(P[q][0]-x,P[q][1]-y);if(d<=r)f(q,d);}};
 const add=(x,y)=>{let b=-1,bd=.6;close(x,y,.6,(q,d)=>{if(d<bd){bd=d;b=q;}});if(b>=0)return b;const i=P.length;P.push([x,y]);A.push([]);const k=pk(x,y);(PG.get(k)||PG.set(k,[]).get(k)).push(i);return i;},link=(a,b,one)=>{if(a===b)return;const d=Math.hypot(P[a][0]-P[b][0],P[a][1]-P[b][1]);A[a].push([b,d]);if(!one)A[b].push([a,d]);};
 const ends=[];LAYERS.road.forEach(o=>{if(o.c!==1||o.x1<X0||o.x0>X0+3*M||o.y0>1530||o.y1<Y0)return;const f=o.f;let pr=-1;for(let k=0;k<f.length;k+=2){if(k){const L=Math.hypot(f[k]-f[k-2],f[k+1]-f[k-1]),n=Math.max(1,Math.round(L/2));for(let i=1;i<=n;i++){const q=add(f[k-2]+(f[k]-f[k-2])*i/n,f[k-1]+(f[k+1]-f[k-1])*i/n);link(pr,q,o.one);pr=q;}}else pr=add(f[0],f[1]);if(!k||k===f.length-2)ends.push(pr);}});
 ends.forEach(q=>{let b=-1,bd=1.7;close(P[q][0],P[q][1],1.7,(i,d)=>{if(i!==q&&d<bd&&!A[q].some(e=>e[0]===i)){bd=d;b=i;}});if(b>=0)link(q,b);});
 /* ---------- where a lane meets a street ---------- */
 const J=[];for(const q of new Set(ends)){const[x,y]=P[q],I=[],O=[];for(const e of RT.E){const a=RT.nodes[e.a],w=(x-a[0])*e.dx+(y-a[1])*e.dy;if(w<-1.2||w>e.len+1.2||Math.abs((x-a[0])*e.dy-(y-a[1])*e.dx)>1.2||e.lanes.length>1||e.rb||e.br||e.ez||e.c>4||RT.ring.has(e.a)||RT.ring.has(e.to))continue;
   const bad=(a,b)=>e.hot.some(h=>h[0]<b&&h[1]>a)||(e.gate||[]).some(g=>g[0]>a-3&&g[0]<b+3)||(e.zeb||[]).some(z=>z[0]>a-5&&z[0]<b+5);
   for(const back of[8,6.5]){const u=w-back;if(u>=.8&&!bad(u-9,w)){I.push([e,u]);break;}}for(const on of[9,7]){const u=w+on;if(u<=e.len-.8&&!bad(w,u+5)){O.push([e,u]);break;}}}
  if(I.length||O.length)J.push({q,I,O});}
 const dij=(s,rev)=>{const D=new Map([[s,0]]),F=new Map(),Q=[[0,s]];while(Q.length){Q.sort((a,b)=>b[0]-a[0]);const[d,i]=Q.pop();if(d>D.get(i))continue;if(d>230)break;for(const[k,l]of rev?RA[i]:A[i]){const n=d+l;if(n<(D.get(k)??1e9)){D.set(k,n);F.set(k,i);Q.push([n,k]);}}}return{D,F};};
 const RA=P.map(()=>[]);A.forEach((l,i)=>l.forEach(([k,d])=>RA[k].push([i,d])));
 J.forEach(j=>{if(j.I.length)j.in=dij(j.q,false);if(j.O.length)j.out=dij(j.q,true);});
 console.log('# lanes '+P.length+' street ends '+J.length+' in '+J.filter(j=>j.I.length).length+' out '+J.filter(j=>j.O.length).length);
 // can passing traffic get to a way in? The turn must not come straight after a corner (as in parking.js), and one of the streets leading to it must be a busy one
 const memoR=new Map(),reach=(e,u)=>{const k=e.i+'|'+u;if(memoR.has(k))return memoR.get(k);const D=new Map([[e,0]]),Q=[[0,e]];let flow=0;while(Q.length){Q.sort((a,b)=>b[0]-a[0]);const[d,x]=Q.pop();if(d>D.get(x)||d>900)continue;flow=Math.max(flow,x.q[0]);for(const o of RT.inn[x.a]){if(!o.on||o.a===x.to)continue;if(x===e){const h=Math.abs(rtAng(o,e)),tf=h<.2?3:Math.min(e.len*.45,o.lane+e.lane+7);if(u<Math.min(tf,e.len*.45)+.8)continue;}const n=d+o.len;if(n<(D.get(o)??1e9)){D.set(o,n);Q.push([n,o]);}}}const r=D.size>12&&flow>1500;memoR.set(k,r);return r;};
 /* ---------- shapes of paths ---------- */
 const simp=(L,t)=>{if(L.length<3)return L;let m=0,k=0;const a=L[0],b=L[L.length-1];for(let i=1;i<L.length-1;i++){const d=seg(L[i][0],L[i][1],[...a,...b]);if(d>m){m=d;k=i;}}return m<t?[a,b]:[...simp(L.slice(0,k+1),t).slice(0,-1),...simp(L.slice(k),t)];};
 const off=(L,o)=>L.map((p,i)=>{const a=L[Math.max(0,i-1)],b=L[Math.min(L.length-1,i+1)],u=(i?[p[0]-a[0],p[1]-a[1]]:[b[0]-p[0],b[1]-p[1]]),v=(i<L.length-1?[b[0]-p[0],b[1]-p[1]]:u),n=q=>{const l=Math.hypot(...q)||1;return[q[0]/l,q[1]/l];},A=n(u),B=n(v),c=1+A[0]*B[0]+A[1]*B[1],k=c<.35?1:1/c*1;return[p[0]+(A[1]+B[1])*o*k,p[1]-(A[0]+B[0])*o*k];}); // o metres to the left
 const cross=(p,d,q,e)=>{const c=d[0]*e[1]-d[1]*e[0];if(Math.abs(c)<.15)return null;const t=((q[0]-p[0])*e[1]-(q[1]-p[1])*e[0])/c;return[p[0]+d[0]*t,p[1]+d[1]*t];};
 const dir=(a,b)=>{const l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return[(b[0]-a[0])/l,(b[1]-a[1])/l];};
 // the car's whole outline along a path: fr is the size it shrinks to at the bay end (cars in bays are drawn true to size). Returns false at the first thing it would touch
 const sweep=(pts,trim,own,bayAt,free)=>{const v=lvPath({L:6.4},pts,trim);if(v.len<3)return null;for(let s=0;s<=v.len+.01;s+=.6){const o=LV.pose(v,Math.min(s,v.len)),nearEnd=bayAt===0?s:v.len-s,z=bayAt===null?1:clamp(nearEnd/24,0,1),hl=2.42+.36*z,hw=.92+.13*z;
   for(const u of[-1,-.6,-.2,.2,.6,1])for(const w of[-1,0,1]){if(!w&&Math.abs(u)<1)continue;const x=o.x+o.c*hl*u-o.s*hw*w,y=o.y+o.s*hl*u+o.c*hw*w;if(free&&bigRoad(x,y,.2))continue;if(solid(x,y)||buses(x,y))return null;for(const q of near(x,y))if(!kin(q,own)&&inBay(x,y,q,.12))return null;}}
  const r=[];for(let i=0;i<v.X.length;i++)r.push([v.X[i],v.Y[i]]);return r;};
 const route=(F,q,s)=>{const L=[];for(let i=q;i!==undefined;i=F.get(i)){L.push(i);if(i===s)break;}return L;};
 /* ---------- every bay near the footpaths ---------- */
 const WP=[];PEOPLE.W.forEach((w,i)=>{for(let k=0;k<w.n;k++){const m=PEOPLE.mid(i,k);if(!w.rail)WP.push([m[0],m[1],i,k]);}});
 // does a footpath, or a way across a road, run over this bay?
 const afoot=q=>{const c=Math.cos(q.h),s=Math.sin(q.h),on=(x,y)=>{const a=x-q.x,b=y-q.y;return Math.abs(a*c+b*s)<3.1&&Math.abs(-a*s+b*c)<1.75;},ln=(x0,y0,x1,y1)=>{const n=Math.ceil(Math.hypot(x1-x0,y1-y0)/.4)||1;for(let i=0;i<=n;i++)if(on(x0+(x1-x0)*i/n,y0+(y1-y0)*i/n))return true;return false;};
  for(const w of PEOPLE.W)for(let k=0;k<w.n;k++){const p=w.p[k],r=w.p[Math.min(w.n-1,k+1)];if(Math.hypot(p[0]-q.x,p[1]-q.y)>14)continue;if(ln(p[0],p[1],p[2],p[3])||ln(p[0],p[1],r[0],r[1])||ln(p[2],p[3],r[2],r[3])||ln((p[0]+p[2])/2,(p[1]+p[3])/2,(r[0]+r[2])/2,(r[1]+r[3])/2))return true;}
  return PEOPLE.LK.some(l=>{const a=PEOPLE.mid(l.a,l.k),b=PEOPLE.mid(l.b,l.m);return ln(...a,...b);});};
 let sd=5;const rnd_=()=>{sd=sd+0x6D2B79F5|0;let t=Math.imul(sd^sd>>>15,1|sd);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
 const out=[],why={far:0,edge:0,lane:0,in:0,rev:0,out:0,walk:0,ok:0},cand=BAY.filter(q=>q.k==='car'&&q.x>-690&&q.x<820&&q.y>330&&q.y<1520).map(q=>[rnd_(),q]).sort((a,b)=>a[0]-b[0]).map(q=>q[1]),count=new Map();
 for(const q of cand){if(out.length>=150)break;
  if(afoot(q)){why.walk++;continue;}
  let wd=1e9;for(const p of WP)wd=Math.min(wd,Math.hypot(p[0]-q.x,p[1]-q.y));if(wd>75){why.far++;continue;}
  if(out.some(o=>Math.hypot(o.q.x-q.x,o.q.y-q.y)<(o.q.r===q.r?7.6:6))){why.edge++;continue;}
  // the aisle in front of the bay
  let best=null;for(const s of[-1,1]){const d=[Math.cos(q.h)*s,Math.sin(q.h)*s];for(let t=3.6;t<8.4;t+=.4){let k=-1,bd=.9;close(q.x+d[0]*t,q.y+d[1]*t,1.1,(i,e)=>{if(e<bd){bd=e;k=i;}});if(k>=0){if(!best||t<best.t)best={t,k,d};break;}}}
  if(!best){why.lane++;continue;}const nb=[...A[best.k],...RA[best.k]].map(e=>e[0]);if(!nb.length){why.lane++;continue;}const la=dir(P[best.k],P[nb[0]]);if(Math.abs(la[0]*best.d[0]+la[1]*best.d[1])>.45){why.lane++;continue;}
  const C=[q.x,q.y],ax=best.d,done=(()=>{
   // in
   let In=null;for(const j of J.filter(j=>j.in&&j.in.D.has(best.k)).sort((a,b)=>a.in.D.get(best.k)-b.in.D.get(best.k)).slice(0,5)){
     const R_=route(j.in.F,best.k,j.q).reverse().map(i=>P[i]);if(R_.length<3)continue;
     for(const[e,u]of j.I){if(!reach(e,u))continue;const d1=dir(R_[0],R_[Math.min(3,R_.length-1)]),ang=Math.atan2(e.dx*d1[1]-e.dy*d1[0],e.dx*d1[0]+e.dy*d1[1]);if(Math.abs(ang)>2.1)continue;const left=ang<0||e.one;if(In&&(In.left||!left))continue;
      for(const lo of[1,.5,0,-.8]){const L=off(simp(R_,.35),lo),p0=lanePt(e,u,0),x0=cross(p0,[e.dx,e.dy],L[0],dir(L[0],L[1])),n=L.length,ld=dir(L[n-2],L[n-1]),x1=cross(L[n-1],ld,C,ax);if(!x0||!x1||Math.hypot(x0[0]-p0[0],x0[1]-p0[1])>14)continue;
       const pts=[p0,x0,...L.slice(1,-1).filter(p=>Math.hypot(p[0]-x1[0],p[1]-x1[1])>4&&Math.hypot(p[0]-x0[0],p[1]-x0[1])>3),x1,C];
       let r=null;for(const t of[5.5,4.6,3.8]){r=sweep(pts,t,q,1,true);if(r)break;}if(r){In={r,e,u,left};break;}}}
     if(In&&In.left)break;}
   if(!In){why.in++;return null;}
   // out: back into the aisle, then forwards
   let Out=null,revBad=true;for(const j of J.filter(j=>j.out&&j.out.D.has(best.k)).sort((a,b)=>a.out.D.get(best.k)-b.out.D.get(best.k)).slice(0,5)){const R_=route(j.out.F,best.k,j.q).map(i=>P[i]);if(R_.length<3)continue;const d0=dir(R_[0],R_[2]);
     let rev=null;for(const lo of[.6,0,1.2,-.6]){const l0=[R_[0][0]+d0[1]*lo,R_[0][1]-d0[0]*lo],x=cross(l0,d0,C,ax);if(!x)continue;for(const t of[4.8,4,3.4]){const e=[x[0]-d0[0]*(t+1.6),x[1]-d0[1]*(t+1.6)],r=sweep([C,x,e],t,q,0,false);if(r){rev={r,e};break;}}if(rev)break;}
     if(!rev)continue;revBad=false;
     for(const[e,u]of j.O){const m=R_.length,d1=dir(R_[Math.max(0,m-4)],R_[m-1]),ang=Math.atan2(d1[0]*e.dy-d1[1]*e.dx,d1[0]*e.dx+d1[1]*e.dy);if(Math.abs(ang)>2.1)continue;const left=ang<0;if(Out&&(Out.left||!left))continue;
      for(const lo of[1,.5,0,-.8]){const L=off(simp(R_,.35),lo),n=L.length,p1=lanePt(e,u,0),x1=cross(p1,[e.dx,e.dy],L[n-1],dir(L[n-2],L[n-1]));if(!x1||Math.hypot(x1[0]-p1[0],x1[1]-p1[1])>16)continue;
       const s1=[rev.e[0]+d0[0]*2.5,rev.e[1]+d0[1]*2.5],s2=[rev.e[0]+d0[0]*9,rev.e[1]+d0[1]*9];const pts=[rev.e,s1,...L.slice(1,-1).filter(p=>(p[0]-s2[0])*d0[0]+(p[1]-s2[1])*d0[1]>0||Math.hypot(p[0]-s2[0],p[1]-s2[1])>12).filter(p=>Math.hypot(p[0]-x1[0],p[1]-x1[1])>3),x1,p1];
       let r=null;for(const t of[5.5,4.6,3.8]){r=sweep(pts,t,q,null,true);if(r)break;}if(r){Out={rev:rev.r,r,e,u,left};break;}}}
     if(Out&&Out.left)break;}
   if(!Out){why[revBad?'rev':'out']++;return null;}
   // on foot: from behind the parked car to the nearest footpath
   const h=[-ax[0],-ax[1]],rt=[-h[1],h[0]],at=(u,v)=>[q.x+h[0]*u+rt[0]*v,q.y+h[1]*u+rt[1]*v],S0=at(-3.3,1.28);
   const blocked=(x,y,me)=>{for(const[a,b]of[[0,0],[.33,0],[-.33,0],[0,.33],[0,-.33]]){if(solid(x+a,y+b))return true;}if(bigRoad(x,y,.5)||SWEEP(x,y))return true;for(const o of near(x,y))if(inBay(x,y,o,o===q?.62:.34,o===q?.75:.62)&&!(o!==q&&kin(o,q))&&!(me&&o===q))return true;return false;};
   const side=e=>{for(let u=-3.3;u<=.35;u+=.35)if(blocked(...at(u,e*1.28),true))return false;return true;},left=side(-1)&&!blocked(...at(-3.3,0),true);if(!side(1)){why.walk++;return null;} // room beside the doors: the driver's side always, the other side if anybody is to sit there
   const cell=.5,K=(i,j)=>i*100000+j,g0=[Math.round(S0[0]/cell),Math.round(S0[1]/cell)],D=new Map([[K(...g0),0]]),F=new Map(),Q=[[0,...g0]],bl=new Map();let end=null,it=0;const goal=new Map();WP.forEach(p=>{if(Math.hypot(p[0]-q.x,p[1]-q.y)<115)goal.set(K(Math.round(p[0]/cell),Math.round(p[1]/cell)),p);});
   const heap=[];const push=n=>{heap.push(n);let i=heap.length-1;while(i){const p=(i-1)>>1;if(heap[p][0]<=heap[i][0])break;[heap[p],heap[i]]=[heap[i],heap[p]];i=p;}},pop=()=>{const t=heap[0],l=heap.pop();if(heap.length){heap[0]=l;let i=0;for(;;){let a=2*i+1;if(a>=heap.length)break;if(a+1<heap.length&&heap[a+1][0]<heap[a][0])a++;if(heap[i][0]<=heap[a][0])break;[heap[a],heap[i]]=[heap[i],heap[a]];i=a;}}return t;};
   push(Q[0]);while(heap.length&&it++<90000){const[d,i,j]=pop();if(d>D.get(K(i,j)))continue;if(d>120)break;if(goal.has(K(i,j))){end=[i,j,goal.get(K(i,j))];break;}
     for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){const I=i+a,Z=j+b,k=K(I,Z);let c=bl.get(k);if(c===undefined)bl.set(k,c=blocked(I*cell,Z*cell));if(c)continue;const n=d+Math.hypot(a,b)*cell;if(n<(D.get(k)??1e9)){D.set(k,n);F.set(k,[i,j]);push([n,I,Z]);}}}
   if(!end){why.walk++;return null;}
   const W=[];for(let c=[end[0],end[1]];c;c=F.get(K(c[0],c[1])))W.push([c[0]*cell,c[1]*cell]);W.reverse();W[0]=S0;
   // pull the walk straight wherever nothing is in the way
   const see=(a,b)=>{const n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/.25);for(let i=1;i<n;i++)if(blocked(a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n))return false;return true;};const V=[W[0]];for(let i=0;i<W.length-1;){let k=W.length-1;while(k>i+1&&!see(W[i],W[k]))k--;V.push(W[k]);i=k;}V[V.length-1]=[end[2][0],end[2][1]];
   return{In,Out,V,left:left?1:0,wl:V.reduce((s,p,i)=>i?s+Math.hypot(p[0]-V[i-1][0],p[1]-V[i-1][1]):0,0)};})();
  if(!done)continue;const key=Math.round(done.In.r[0][0]/8)+','+Math.round(done.In.r[0][1]/8);/* more than five through one entrance can jam it; the one from Fremantle Oval on to South Terrace is so busy that a car can wait ten minutes there, so none use it */const end=done.Out.r[done.Out.r.length-1];if((count.get(key)||0)>=5||Math.hypot(end[0]-72.5,end[1]-1155)<9)continue;count.set(key,(count.get(key)||0)+1);why.ok++;out.push({q,ax,...done});}
 console.log('# '+JSON.stringify(why)+' left in '+out.filter(o=>o.In.left).length+' left out '+out.filter(o=>o.Out.left).length);
 const r1=v=>Math.round(v*100)/100,fl=L=>simp(L,.03).flatMap(p=>[r1(p[0]),r1(p[1])]);
 /* ---------- the truck marshalling yard at Rous Head: three pull-through bays in the middle block, in by the west aisle and out by the east one, always forwards ---------- */
 const SL=R3D_TMA.slots,trucks=[];{const near_=(L,x,y)=>L.reduce((m,s)=>Math.min(m,Math.hypot(s.x-x,s.y-y)),1e9),inn=RT.E.filter(e=>Math.hypot(RT.nodes[e.a][0]-460,RT.nodes[e.a][1]+670)<3&&Math.hypot(RT.nodes[e.to][0]-464,RT.nodes[e.to][1]+680)<3)[0];
  const sw=(pts,trim,mine,free)=>{const v=lvPath({L:11},pts,trim);let hit=null;for(let s=0;s<=v.len+.01&&!hit;s+=.8){const o=LV.pose(v,Math.min(s,v.len));for(const u of[-1,-.75,-.5,-.25,0,.25,.5,.75,1])for(const w of[-1,1]){const x=o.x+o.c*4.6*u-o.s*1.4*w,y=o.y+o.s*4.6*u+o.c*1.4*w;if(free&&bigRoad(x,y,.4))continue;if(high(x,y)>KM||tree(x,y,.1)||inBld(x,y)){hit=['solid',Math.round(x),Math.round(y),+high(x,y).toFixed(1)];break;}
      for(const t of SL){if(mine.includes(t))continue;const c=Math.cos(t.a),n=Math.sin(t.a),dx=x-t.x,dy=y-t.y,a=dx*c+dy*n;if(a>-12.2&&a<6&&Math.abs(-dx*n+dy*c)<1.45){hit=['slot',Math.round(t.x),Math.round(t.y)];break;}}if(hit)break;}}
     return{hit,r:v.X.map((x,i)=>[x,v.Y[i]])};};
  const lines=new Map();SL.filter(s=>s.g===1).forEach(s=>{const n=Math.round((-s.x*Math.sin(s.a)+s.y*Math.cos(s.a))/2);(lines.get(n)||lines.set(n,[]).get(n)).push(s);});
  const cands=[...lines.values()].filter(l=>l.length>=1).sort((a,b)=>a[0].y-b[0].y);let last=-1e9;
  for(const l of cands){if(trucks.length>=3)break;const s=l[0],d=[Math.cos(s.a),Math.sin(s.a)];if(s.y-last<18)continue;
   const c=[(l.reduce((q,t)=>q+t.x,0)/l.length)-d[0]*3.1,(l.reduce((q,t)=>q+t.y,0)/l.length)-d[1]*3.1],at=X=>[X,c[1]+d[1]*(X-c[0])/d[0]];const stop=at(566),o=[stop[0],stop[1]];let ok=null;
   for(const xa of[536,535,537.5,534])for(const xb of[586,588,584,590]){const a=at(xa),b_=at(xb),u=inn.len-3.5,p0=lanePt(inn,u,0);
     const I=sw([p0,[466.9,-690],[466.9,-908],[471.5,-917.5],[482,-924],[493,-926.3],[513,-917.6],[521,-911],[530.5,-893],[xa,-874],[xa,a[1]],o],11,l,true);
     const ex=RT.E.filter(e=>{const p=RT.nodes[e.a],w=(-743-p[1])/e.dy;return e.dy>.9&&Math.abs(p[0]-475)<6&&w>0&&w+14<e.len;})[0];if(!ex){console.log('# no way out for trucks');break;}const w=(-743-RT.nodes[ex.a][1])/ex.dy,j=lanePt(ex,w,0);
     const O=sw([o,b_,[xb,-694.5],[571,-692],[556,-702],[493,-753],[485,-752.5],j,lanePt(ex,w+12,0)],11,l,true);
     if(!I.hit&&!O.hit){ok={I,O,a:s.a,o,l};break;}else if(xa===536&&xb===586)console.log('# truck '+JSON.stringify([o.map(Math.round),I.hit,O.hit]));}
   if(!ok)continue;last=s.y;const D=s.a,n=[-Math.sin(D),Math.cos(D)],cab=[o[0]+d[0]*3+n[0]*2.1,o[1]+d[1]*3+n[1]*2.1],f=[o[0]+d[0]*6.4+n[0]*2.1,o[1]+d[1]*6.4+n[1]*2.1];
   trucks.push({s:[...o,D],I:ok.I.r,O:ok.O.r,V:[cab,f,[577.5,Math.min(-712,f[1]+(577.5-f[0])*.4)],[577.5,-711.6],[637.6,-710.6],[658.5,-710.2],[671.6,-705.6],[676.6,-704.9],[678.2,-703.4]],mine:l.map(t=>[t.x,t.y])});}
  console.log('# truck bays '+trucks.length);
 }
 return{trucks:trucks.map(t=>[t.s.map(r1),fl(t.I),fl(t.O),fl(t.V),t.mine.flat().map(r1)]),spots:out.map(o=>[[r1(o.q.x),r1(o.q.y),r1(Math.atan2(-o.ax[1],-o.ax[0]))],fl(o.In.r),fl(o.Out.rev),fl(o.Out.r),fl(o.V),o.left])};});
fs.writeFileSync(path.join(root,'parking-data.js'),`/* Where cars park in Fremantle and how they get there, in model metres. Built by tools/parking/build-parking.js; do not edit by hand.
   Bays, lanes and roads are fitted to OpenStreetMap (c) OpenStreetMap contributors, ODbL. Which bays are used is chosen by rule.
   spots: [[x, y, heading when parked], way in from the street, back out of the bay, way out to the street, walk from behind the car to a footpath, 1 if there is room to open the doors on the left].
   trucks: [[x, y, heading] at Rous Head, way in from the end of the street, way out to it, the driver's walk to the cafe door, waiting places it takes over from 3d/truckstop.js]. */
const PARKDATA={spots:[\n${g.spots.map(s=>JSON.stringify(s)).join(',\n')}],
  trucks:[\n${g.trucks.map(s=>JSON.stringify(s)).join(',\n')}]};\n`);
console.log(g.spots.length+' bays, '+g.trucks.length+' truck bays');await b.close();srv.close();})().catch(e=>{console.error(e);process.exit(1);});
