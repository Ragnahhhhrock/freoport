import {TREES} from './trees-data.js?v=5';
import {lift} from './terrain.js?v=5';
/* Trees and shrubs. Where each one stands, how wide and tall it is and what kind it is come from trees-data.js (tools/trees/build-trees.py).
   Every kind is drawn as leaf cards on a trunk, from one painted sheet (atlas). Close trees get the full shape, distant ones a lighter one; set() sorts them as the camera moves.
   Trees stand on the hills by themselves (lift). Other files add their own planting with K.plant(kind, x, z, radius, height, y). Kinds: norfolk, fig, plane, peppermint, gum, teatree, palm, shrub; streetplane and streetfig are the same two trees with the crown pruned up over the traffic.
   No leaves below 4.4 m over a road: build-trees.py sees to the generated trees, and `node tools/audit/trees.js` checks them all. */
export const KINDS=['norfolk','fig','plane','peppermint','gum','teatree','palm','shrub','streetplane','streetfig'];
export function makeTrees({small,thin,THREE,K,GY,gy,scene}){
  {const v=TREES.v,P=[];for(let i=0;i<v.length;i+=5)P.push([v[i]/10,v[i+1]/10,v[i+4]===7?v[i+2]/10*.7:.6]);SPACE.posts(P);} // people step round the trunks
  let sd=7;const R=()=>{sd=(sd*16807)%2147483647;return sd/2147483647;},TAU=Math.PI*2,V3=THREE.Vector3;
  /* ---------- the sheet: 4 x 3 cells ---------- */
  const S=small?128:256,CW=4,CH=3;
  const tex=(()=>{const c=document.createElement('canvas');c.width=S*CW;c.height=S*CH;const g=c.getContext('2d');
    const cell=(i,fn)=>{g.save();g.beginPath();g.rect((i%CW)*S,Math.floor(i/CW)*S,S,S);g.clip();g.translate((i%CW)*S,Math.floor(i/CW)*S);g.scale(S/256,S/256);fn();g.restore();};
    const mix=(p,l=0)=>{const q=p[Math.floor(R()*p.length)];return`rgb(${q.map(v=>Math.max(0,Math.min(255,Math.round(v*(1+l+(R()-.5)*.24))))).join()})`;};
    const leaf=(x,y,a,l,w,col,rib)=>{g.save();g.translate(x,y);g.rotate(a);g.fillStyle=col;g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(l*.45,-w,l,0);g.quadraticCurveTo(l*.45,w,0,0);g.fill();if(rib){g.strokeStyle=rib;g.lineWidth=1;g.beginPath();g.moveTo(0,0);g.lineTo(l*.9,0);g.stroke();}g.restore();};
    const spray=(n,rad,fn)=>{for(let i=0;i<n;i++){const u=i/n,q=Math.sqrt(1-u*.96)*rad*(.82+.18*R()),a=R()*TAU;fn(128+Math.cos(a)*q,128+Math.sin(a)*q,a,u);}}; // the outside first, so that the middle lies on top
    // 0 Norfolk Island pine: one branch, a rope of short needles on side shoots that turn up
    cell(0,()=>{const P=[[66,90,42],[80,106,50],[94,120,58],[54,76,36]];const rope=(x0,y0,x1,y1,b,w)=>{const n=Math.hypot(x1-x0,y1-y0)/2.2;for(let i=0;i<n;i++){const t=i/n,x=x0+(x1-x0)*t,y=y0+(y1-y0)*t-b*Math.sin(t*Math.PI/2)*t;for(const s of[-1,1]){g.strokeStyle=mix(P,t*.25);g.lineWidth=2.4;g.beginPath();g.moveTo(x,y);g.lineTo(x+5+R()*5,y+s*w*(1-t*.55)*(.7+R()*.5));g.stroke();}}};
      for(let i=0;i<17;i++){const t=.05+i/18,x=4+t*236,l=(1-Math.abs(t-.42)*1.1)*88;for(const s of[-1,1])rope(x,128,Math.min(250,x+l*.62),128+s*l,s*-7,7.5);}rope(2,128,250,128,0,10);});
    // 1 Moreton Bay fig: big glossy oval leaves
    cell(1,()=>spray(330,112,(x,y,a,u)=>leaf(x,y,a+(R()-.5)*1.8,27+R()*10,8.5,mix([[44,68,34],[56,82,40],[70,96,48],[92,112,60]],u*.35-.12),'rgba(150,165,95,.45)')));
    // 2 London plane: lobed leaves, lighter green
    cell(2,()=>spray(250,110,(x,y,a,u)=>{const col=mix([[88,122,52],[104,138,58],[74,106,46],[122,150,70]],u*.25-.12);for(let k=-2;k<=2;k++)leaf(x,y,a+k*.58,19-Math.abs(k)*3.4,5.4,col);}));
    // 3 weeping peppermint: hanging strings of narrow leaves
    cell(3,()=>{for(let i=0;i<46;i++){let x=22+R()*212,y=8+R()*62,d=(R()-.5)*.35,l=70+R()*(168-y*.6);g.strokeStyle='#6b5a44';for(let s=0;s<l;s+=4.2){x+=d*2;y+=4.2;if(y>250)break;for(const e of[-1,1])leaf(x,y,1.57+e*(.35+R()*.5),17+R()*7,2.3,mix([[84,108,62],[104,126,74],[68,92,52],[122,142,88]],s/l*.2));}}});
    // 4 eucalypt: loose bunches of sickle leaves, grey-green
    cell(4,()=>{for(let i=0;i<10;i++){const a=i/10*TAU+R()*.4,x=128+Math.cos(a)*98,y=128+Math.sin(a)*98;g.strokeStyle='#8a7660';g.lineWidth=2;g.beginPath();g.moveTo(128,128);g.lineTo(x,y);g.stroke();}spray(270,114,(x,y,a,u)=>leaf(x,y,1.2+(R()-.5)*1.7,25+R()*12,3.5,mix([[90,112,62],[106,128,72],[76,98,54],[126,142,88]],u*.2-.08)));});
    // 5 Rottnest tea tree and coastal wattle: fine, dense and dark
    cell(5,()=>spray(1100,116,(x,y,a,u)=>leaf(x,y,a+(R()-.5)*1.6,11+R()*6,2.1,mix([[62,80,42],[76,96,50],[52,68,36],[94,112,62]],u*.4-.16))));
    // 6 date palm: one feather frond, stalk along the middle
    cell(6,()=>{for(let i=0;i<78;i++){const t=i/78,x=4+t*240,l=(t<.1?t*8:1-Math.pow(t,3)*.75)*92+8;for(const s of[-1,1])leaf(x,128,s*(1.02-t*.5),l,3.1,mix([[78,104,50],[94,120,58],[64,90,44],[112,134,70]],t*.12));}g.strokeStyle='#a29a5c';g.lineWidth=4;g.beginPath();g.moveTo(0,128);g.lineTo(246,128);g.stroke();});
    // 7 garden and coastal shrubs: small mixed leaves
    cell(7,()=>spray(700,114,(x,y,a,u)=>leaf(x,y,a+(R()-.5)*1.4,13+R()*7,3.6,mix([[102,118,76],[84,104,60],[126,136,96],[70,92,52]],u*.3-.12))));
    // 8 to 11 bark: grey-brown, pale and mottled (plane), smooth cream (gum), ringed (palm)
    const bark=(i,base,fn)=>cell(i,()=>{g.fillStyle=base;g.fillRect(0,0,256,256);fn();}),dabs=(n,cs,w,h)=>{for(let k=0;k<n;k++){g.globalAlpha=.25+R()*.4;g.fillStyle=cs[Math.floor(R()*cs.length)];g.fillRect(R()*256,R()*256,w*(.4+R()),h*(.4+R()));}g.globalAlpha=1;};
    bark(8,'#75655a',()=>dabs(420,['#5a4b41','#8d7d6f','#4d4038'],7,46));
    bark(9,'#a9a38a',()=>{for(let k=0;k<150;k++){g.fillStyle=['#8b8a70','#c9c5ac','#7b765f','#d8d4be'][k%4];g.globalAlpha=.7;g.beginPath();g.ellipse(R()*256,R()*256,8+R()*18,10+R()*26,R()*3,0,7);g.fill();}g.globalAlpha=1;});
    bark(10,'#c9bda8',()=>dabs(130,['#a8977e','#e0d7c6','#94836c'],16,80));
    bark(11,'#86715a',()=>{for(let y=0;y<256;y+=11){g.fillStyle=y%22?'#6b5845':'#9b866c';g.fillRect(0,y,256,5);}});
    // clear pixels take the average leaf colour of their cell, so that leaves do not darken at the edges when the sheet is shrunk for distant trees
    const w=c.width,h=c.height,d=g.getImageData(0,0,w,h).data,o=new Uint8Array(w*h*4);for(let i=0;i<CW*CH;i++){const x0=(i%CW)*S,y0=Math.floor(i/CW)*S,m=[0,0,0,0];for(let y=y0;y<y0+S;y++)for(let x=x0;x<x0+S;x++){const k=(y*w+x)*4;if(d[k+3]>128){m[0]+=d[k];m[1]+=d[k+1];m[2]+=d[k+2];m[3]++;}}
      for(let y=y0;y<y0+S;y++)for(let x=x0;x<x0+S;x++){const k=(y*w+x)*4,q=((h-1-y)*w+x)*4,s=d[k+3]>40;for(let e=0;e<3;e++)o[q+e]=s?d[k+e]:m[e]/Math.max(1,m[3]);o[q+3]=d[k+3];}}
    const t=new THREE.DataTexture(o,w,h,THREE.RGBAFormat);t.colorSpace=THREE.SRGBColorSpace;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=small?2:4;t.needsUpdate=true;return t;})();
  const uvOf=(i,u,v)=>{const e=.012;return[((i%CW)+e+u*(1-2*e))/CW,1-(Math.floor(i/CW)+e+(1-v)*(1-2*e))/CH];};

  /* ---------- shapes. Built with a crown radius of 1 and a height of A, then stored one unit high ---------- */
  class Shape{
    constructor(A){this.A=A;this.p=[];this.n=[];this.u=[];this.s=[];}
    quad(P,N,cell,uv,sway){for(const i of[0,1,2,0,2,3]){this.p.push(P[i].x,P[i].y,P[i].z);const q=N[i]||N[0];this.n.push(q.x,q.y,q.z);this.u.push(...uvOf(cell,...uv[i]));this.s.push(sway);}}
    // leaf card centred on c, facing f, turned by t; lit as part of a rounded crown about o
    card(c,f,w,h,t,cell,o,sway=1){f=f.clone().normalize();const up=Math.abs(f.y)>.95?new V3(1,0,0):new V3(0,1,0),a=new V3().crossVectors(up,f).normalize(),b=new V3().crossVectors(f,a),x=a.clone().multiplyScalar(Math.cos(t)).addScaledVector(b,Math.sin(t)),y=b.clone().multiplyScalar(Math.cos(t)).addScaledVector(a,-Math.sin(t));
      const P=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>c.clone().addScaledVector(x,i*w/2).addScaledVector(y,j*h/2)),N=P.map(p=>{const n=p.clone().sub(o);n.y+=.25;return n.normalize();});this.quad(P,N,cell,[[0,0],[1,0],[1,1],[0,1]],sway);}
    // tapered limb from a to b
    limb(a,b,r0,r1,cell,n=6,rep=1){const d=b.clone().sub(a).normalize(),s=new V3().crossVectors(d,Math.abs(d.y)>.9?new V3(1,0,0):new V3(0,1,0)).normalize(),t=new V3().crossVectors(d,s);
      for(let i=0;i<n;i++){const g=k=>s.clone().multiplyScalar(Math.cos(k/n*TAU)).addScaledVector(t,Math.sin(k/n*TAU)),u=g(i),v=g(i+1);this.quad([a.clone().addScaledVector(u,r0),a.clone().addScaledVector(v,r0),b.clone().addScaledVector(v,r1),b.clone().addScaledVector(u,r1)],[u,v,v,u],cell,[[i/n,0],[(i+1)/n,0],[(i+1)/n,rep],[i/n,rep]],0);}return this;}
    geo(){const g=new THREE.BufferGeometry(),p=new Float32Array(this.p);for(let i=1;i<p.length;i+=3)p[i]/=this.A;g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(this.n,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(this.u,2));g.setAttribute('aSway',new THREE.Float32BufferAttribute(this.s,1));return g;}
  }
  const v=(x,y,z)=>new V3(x,y,z),dir=(a,e)=>v(Math.cos(a)*Math.cos(e),Math.sin(e),Math.sin(a)*Math.cos(e));
  // rounded crown: cards spread evenly over a dome from y0 to A, with others further in so that it is not hollow
  const dome=(s,n,size,cell,{y0,flat=1,low=-.55,hang=0,jag=.16,bias=0})=>{const A=s.A,cy=y0+(A-y0)*.46,ry=(A-y0)*.54,o=v(0,cy-ry*.3,0);for(let i=0;i<n;i++){const e=low+(1-low)*(i+.5)/n,a=i*2.39996,q=Math.sqrt(Math.max(0,1-e*e)),k=(i%4===3?.55:.84)*(1+(R()-.5)*2*jag),c=v(Math.cos(a)*q*k,cy+e*ry*k*flat,Math.sin(a)*q*k),f=v(Math.cos(a)*q+(R()-.5)*.9,(hang?.12:e+bias)+(R()-.5)*.7*(hang?.3:1),Math.sin(a)*q+(R()-.5)*.9);s.card(c,f,size*(.85+R()*.35),size*(.85+R()*.35)*(hang?1.25:1),hang?0:R()*6,cell,o);}};
  const MAKE={
    // straight trunk, level whorls of branches with upturned ends, a narrow cone down almost to the ground
    norfolk(f){const s=new Shape(5.4),A=s.A,n=f?13:19,m=f?5:7;s.limb(v(0,0,0),v(0,A*.97,0),.13,.02,8,f?3:7,1);for(let i=0;i<n;i++){const t=i/(n-1),y=A*(.12+.85*t),l=(1.02-Math.pow(t,1.35)*.9)*(.93+R()*.12),g0=i*.83;for(let j=0;j<m;j++){const a=g0+j/m*TAU+(R()-.5)*.2,L=l*(.88+R()*.2),e=.02+.34*t,w=(f?1.25:.8)*L*.92+.12,d=v(Math.cos(a),0,Math.sin(a)),k=v(-d.z,0,d.x),o=v(0,y-.55,0);
        const at=(q,b)=>v(d.x*L*q,y+L*(e*q-.24*Math.sin(q*Math.PI*.9)+.2*q*q)+b,d.z*L*q);const seg=f?1:2;for(let z=0;z<seg;z++){const q0=z/seg,q1=(z+1)/seg,p0=at(q0,0),p1=at(q1,0),N=p=>{const h=p.clone().sub(o);h.y=Math.max(.2,h.y);return h.normalize();};
          for(const roll of f?[.5]:[.38,-.38]){const u=k.clone().multiplyScalar(w/2*Math.cos(roll)).add(v(0,w/2*Math.sin(roll),0)),P=[p0.clone().sub(u),p1.clone().sub(u),p1.clone().add(u),p0.clone().add(u)];s.quad(P,P.map(N),0,[[q0,0],[q1,0],[q1,1],[q0,1]],q1);}}}}
      s.card(v(0,A*.965,0),v(1,0,.3),.42,.42,Math.PI/2,0,v(0,A*.8,0));return s;},
    fig(f){const s=new Shape(1.35),A=s.A;if(!f){for(let i=0;i<7;i++){const a=i/7*TAU+.2;s.limb(v(Math.cos(a)*.27,0,Math.sin(a)*.27),v(Math.cos(a)*.06,.24,Math.sin(a)*.06),.045,.07,8,4);}for(let i=0;i<6;i++){const a=i/6*TAU;s.limb(v(0,.22,0),v(Math.cos(a)*.6,.72,Math.sin(a)*.6),.075,.03,8,5);}}s.limb(v(0,0,0),v(0,.45,0),.15,.11,8,f?4:9);dome(s,f?22:104,f?.92:.5,1,{y0:.3,low:-.38,bias:.15});return s;},
    plane(f){const s=new Shape(2.1);s.limb(v(0,0,0),v(.02,.85,0),.075,.055,9,f?3:8);if(!f)for(let i=0;i<5;i++){const a=i/5*TAU+.3;s.limb(v(0,.75,0),v(Math.cos(a)*.5,1.45,Math.sin(a)*.5),.045,.016,9,5);}dome(s,f?18:78,f?.98:.56,2,{y0:.62,low:-.75});return s;},
    peppermint(f){const s=new Shape(1.75);s.limb(v(0,0,0),v(.08,.62,.03),.1,.075,8,f?3:7);if(!f)for(let i=0;i<5;i++){const a=i/5*TAU;s.limb(v(.07,.56,.02),v(Math.cos(a)*.52,1.2,Math.sin(a)*.52),.055,.018,8,5);}dome(s,f?18:80,f?.95:.55,3,{y0:.32,low:-.6,hang:1});dome(s,f?5:16,f?.95:.6,3,{y0:.7,low:.35});return s;},
    // tall and open: foliage in separate clumps at the ends of pale boughs
    gum(f){const s=new Shape(2.5),A=s.A;s.limb(v(0,0,0),v(.06,A*.42,.03),.075,.055,10,f?3:7);const C=[[.52,.62,.1],[-.42,.68,.42],[-.1,.74,-.56],[.32,.86,.4],[-.36,.88,-.14],[.1,.9,-.12],[.42,.76,-.38]];for(const[x,y,z]of C){const c=v(x,A*y,z);if(!f)s.limb(v(.06,A*.4,.03),c,.042,.014,10,5);const n=f?3:11,r=.36;for(let i=0;i<n;i++){const e=-.5+1.4*(i+.5)/n,a=i*2.4+x*9,q=Math.sqrt(Math.max(0,1-e*e)),d=v(Math.cos(a)*q,e,Math.sin(a)*q),z0=f?.82:.52;s.card(c.clone().addScaledVector(d,r*.62),d.clone().add(v((R()-.5)*.8,(R()-.5)*.6,(R()-.5)*.8)),z0,z0,(R()-.5)*.7,4,v(x*.5,A*.55,z*.5));}}return s;},
    // low, dark and wider than tall, on several leaning stems
    teatree(f){const s=new Shape(1.15);for(let i=0;i<(f?1:4);i++){const a=i/4*TAU+.5;s.limb(v(Math.cos(a)*.06,0,Math.sin(a)*.06),v(Math.cos(a)*.42,.72,Math.sin(a)*.42),.06,.022,8,f?3:5);}dome(s,f?18:72,f?.92:.52,5,{y0:.2,low:-.4,bias:.2});return s;},
    // Canary Island date palm: stout ringed trunk and a full ball of arching fronds
    palm(f){const s=new Shape(2.9),H=s.A*.74;s.limb(v(0,0,0),v(0,H,0),.12,.1,11,f?4:10,3);if(!f)s.limb(v(0,H-.2,0),v(0,H+.12,0),.13,.17,11,8);const n=f?14:46;for(let i=0;i<n;i++){const t=(i+.5)/n,a=i*2.39996,e=1.25-t*1.95,d=v(Math.cos(a),0,Math.sin(a)),k=v(-d.z,0,d.x),w=f?.4:.27,seg=f?2:4;const at=q=>v(d.x*q*Math.cos(e*.8)*1.04,H+.08+q*Math.sin(e)*.78-q*q*(.3+.2*Math.cos(e)),d.z*q*Math.cos(e*.8)*1.04);
      for(let z=0;z<seg;z++){const q0=z/seg,q1=(z+1)/seg,p0=at(q0),p1=at(q1),u=k.clone().multiplyScalar(w);const P=[p0.clone().sub(u),p1.clone().sub(u),p1.clone().add(u),p0.clone().add(u)];s.quad(P,P.map(p=>p.clone().sub(v(0,H-.5,0)).normalize()),6,[[q0,0],[q1,0],[q1,1],[q0,1]],q1);}}return s;},
    shrub(f){const s=new Shape(1);dome(s,f?9:26,f?1.05:.78,7,{y0:-.2,low:-.2,bias:.3});return s;}};

  // pruned for the street: the trunk is stretched until the lowest leaf is at `to`, a share of the height, and the crown takes what is left above it
  const raise=(s,to)=>{let from=1;s.s.forEach((w,i)=>{if(w>=1)from=Math.min(from,s.p[i*3+1]/s.A);});for(let i=1;i<s.p.length;i+=3){const y=s.p[i]/s.A;s.p[i]=s.A*(y<from?y*to/from:to+(y-from)*(1-to)/(1-from));}return s;};
  MAKE.streetplane=f=>raise(MAKE.plane(f),.4);MAKE.streetfig=f=>raise(MAKE.fig(f),.36);

  /* ---------- drawing ---------- */
  const sway={value:0},time={value:0};
  const mat=new THREE.MeshStandardMaterial({map:tex,alphaTest:.34,side:THREE.DoubleSide,roughness:.92});
  mat.onBeforeCompile=s=>{s.uniforms.uSway=sway;s.uniforms.uT=time;
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute float aSway;uniform float uSway,uT;').replace('#include <begin_vertex>','#include <begin_vertex>\n{float ph=instanceMatrix[3][0]*.13+instanceMatrix[3][2]*.17;transformed.x+=aSway*uSway*position.y*(sin(uT*1.3+ph)+.5*sin(uT*3.1+ph*2.+position.z*5.));transformed.z+=aSway*uSway*position.y*.6*sin(uT*1.7+ph*1.3+position.x*4.);}');
    // both faces of a card take the light of the crown it belongs to
    s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\n{vec2 q=fwidth(vMapUv)*vec2('+(S*CW).toFixed(1)+','+(S*CH).toFixed(1)+');diffuseColor.a*=1.+.38*max(0.,log2(max(1.,max(q.x,q.y))));}') // keep distant crowns full
     .replace('#include <normal_fragment_begin>','vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;');};
  if(K.portLit)K.portLit(mat); // lit by the port's floodlights after dark
  // leaves let light through to their own shadows
  const depth=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,map:tex,alphaTest:.34,side:THREE.DoubleSide});
  const TINT={norfolk:['#ffffff','#eef2e4','#dfe8da'],fig:['#ffffff','#f1f3dc'],plane:['#ffffff','#eef6d2','#f7efcf'],peppermint:['#ffffff','#eef3e0','#e0e8d2'],gum:['#ffffff','#eaf0e6','#f3eedd'],teatree:['#ffffff','#e6eadb','#f2eed8'],palm:['#ffffff','#f3f0da'],shrub:['#ffffff','#e3ecd2','#f1ead0','#dfe6dd']};TINT.streetplane=TINT.plane;TINT.streetfig=TINT.fig;
  const list=KINDS.map(()=>[]),D=new THREE.Object3D(),col=new THREE.Color();
  const put=(k,x,z,r,h,y=gy(x,z))=>{const a=((x*12.9898+z*78.233)%1+1)%1;const up=y-gy(x,z);y+=lift(x,z);D.position.set(x,y,z);D.rotation.set(0,a*TAU,0);D.scale.set(r,h,r);D.updateMatrix();col.set(TINT[KINDS[k]][Math.floor(a*997)%TINT[KINDS[k]].length]).multiplyScalar(.9+.2*((a*31)%1));list[k].push({x,z,r,h,y,up,m:D.matrix.clone(),c:[col.r,col.g,col.b]});};
  // thin (medium detail): the avenues of pines, figs, planes and palms stay whole; every second one of the rest is left out
  // K.replant: functions (kind, x, z) from other files that correct the kind of a tree on their own ground, or leave it out by returning null
  // held: the ones found by their position there. build-trees.py must not move them, or they come back
  const held=[],V=TREES.v;for(let i=0;i<V.length;i+=5)if(thin?V[i+4]<3||V[i+4]===6||V[i+4]>7||i%2:!small||V[i+4]!==7||i%2){let k=KINDS[V[i+4]];for(const f of K.replant||[])k=k&&f(k,V[i]/10,V[i+1]/10);if(!k||/^street/.test(k)&&V[i+4]<8)held.push([V[i],V[i+1]]);if(k)put(KINDS.indexOf(k),V[i]/10,V[i+1]/10,V[i+2]/10,V[i+3]/10);}
  (K.planted||[]).forEach(([k,x,z,r,h,y])=>put(KINDS.indexOf(k),x,z,r,h,y));
  const meshes=[],sets=KINDS.map((k,i)=>{const L=list[i],mk=(far,n)=>{const m=new THREE.InstancedMesh(MAKE[k](far).geo(),mat,Math.max(1,n));m.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(Math.max(1,n)*3),3);m.customDepthMaterial=depth;m.castShadow=m.receiveShadow=true;m.frustumCulled=false;m.count=0;m.userData.fixed=true;m.name='trees-'+k+(far?'-far':'');scene.add(m);meshes.push(m);return m;};return{L,near:mk(false,Math.min(L.length,small?260:900)),far:mk(true,L.length)};});
  // nearer than `reach` a tree gets its full shape. Sorted again whenever the camera has moved a few metres
  const at=new V3(1e9,0,0),reach=small?110:230;
  function set(cam){if(at.distanceToSquared(cam)<36)return false;at.copy(cam);for(const s of sets){let a=0,b=0;const cap=s.near.instanceMatrix.count,lim=s.L.length&&s.L[0].h<3?reach*.6:reach;for(const t of s.L){const d=Math.hypot(t.x-cam.x,t.z-cam.z,t.y+t.h*.5-cam.y);let m=s.far,i;if(d<lim*(.6+t.h/25)&&a<cap){m=s.near;i=a++;}else i=b++;m.instanceMatrix.array.set(t.m.elements,i*16);m.instanceColor.array.set(t.c,i*3);}
      s.near.count=a;s.far.count=b;for(const m of[s.near,s.far]){m.instanceMatrix.needsUpdate=m.instanceColor.needsUpdate=true;m.boundingSphere=null;}}return true;}
  set(new V3(0,500,0));
  const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
  return{meshes,list,held,count:list.reduce((n,l)=>n+l.length,0),
    // t: seconds, wind: km/h. A light stir in a breeze, never more than a few centimetres in a hundred
    update(t,wind,cam){time.value=t%6283;sway.value=still?0:Math.min(.028,.004+wind*.0005);return set(cam);}};
}
