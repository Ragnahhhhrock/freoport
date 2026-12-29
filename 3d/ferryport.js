/* The two Fremantle terminals for the Rottnest ferries, as they stand during the B Shed redevelopment (Oct 2025 to about Aug 2028).
   Laid out from the Victoria Quay access map, aerial imagery and the operators' photos: the wharf deck between B Shed and the ferry landing is stripped to its piles and beams,
   O'Connor Landing still stands along the wharf face, passengers board from the C Shed side, and the Rottnest Express office is in red containers on the lawn beside E Shed.
   Levels and small fittings are estimated. */
const X0=-152,X1=-75,DEEP=19.5; // stripped part of the wharf, and how far it runs back from the face
/* cut the stripped part out of the land, so there is water under the old deck */
export function notchLand(r){return[r[0].length>200||r.length?cut(r[0]):r[0],...r.slice(1)];}
function cut(f){const n=f.length/2,e=x=>wharfAt(x);for(let i=0;i<n;i++){const j=(i+1)%n,a=[f[2*i],f[2*i+1]],b=[f[2*j],f[2*j+1]],lo=Math.min(a[0],b[0]),hi=Math.max(a[0],b[0]);
    if(lo>X0-.5||hi<X1+.5||Math.max(a[1],b[1])>352||Math.min(a[1],b[1])<320)continue;
    const at=x=>[x,a[1]+(x-a[0])*(b[1]-a[1])/(b[0]-a[0])],B=e((X0+X1)/2).b,p=at(X0),q=at(X1),d=p=>[p[0]-Math.sin(B)*DEEP,p[1]+Math.cos(B)*DEEP],s=[p,d(p),d(q),q],o=(b[0]>a[0]?s:s.reverse()).flat();
    return[...f.slice(0,2*i+2),...o,...f.slice(2*i+2)];}
  return f;}

export function makeFerryPort({THREE,K,GY,scene,add,lamp,anim}){
  const {M,Kit,glass,sign,rnd,pick,vc}=K;
  // local frame: u along the wharf (upriver +), v inland from the wharf face
  const frame=(ox,oz,b,fn)=>{const g=new THREE.Group(),c=Math.cos(b),s=Math.sin(b);g.position.set(ox,GY,oz);g.rotation.y=-b;const L=(u,y,v,r,t,a)=>lamp(ox+u*c-v*s,GY+y,oz+u*s+v*c,r,t,a);fn(g,L);add(g);return(u,v)=>[ox+u*c-v*s,oz+u*s+v*c];};
  const rail=(k,a,b,c='#d9dfe2',h=1.05)=>{const n=Math.max(1,Math.round(Math.hypot(b[0]-a[0],b[2]-a[2])/2));for(let i=0;i<=n;i++){const f=i/n;k.box(a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f,a[2]+(b[2]-a[2])*f,.07,h,.07,c);}for(const y of[h,h*.55])k.beam([a[0],a[1]+y,a[2]],[b[0],b[1]+y,b[2]],.06,c);};
  const umb=(k,x,z,c)=>{k.cyl(x,0,z,.05,2.7,'#e8ebec',.05,6);k.add(new THREE.ConeGeometry(1.9,.75,8).translate(x,2.85,z),c);k.cyl(x,0,z,.35,.12,'#70777b',.35,10);};
  const flag=(k,x,z,c)=>{k.cyl(x,0,z,.03,3.3,'#e6e9ea',.03,5);k.box(x+.34,1,z,.6,2.2,.04,c);};
  const cone=(k,x,z)=>k.cyl(x,0,z,.2,.75,'#e8641f',.03,8);
  const W=wharfAt(-93.5),b=W.b;

  /* ---------- O'Connor Landing, the stripped deck and the boarding area ---------- */
  const at=frame(X0,wharfAt(X0).y,b,(g,L)=>{const k=new Kit(),gl=new Kit(),len=(X1-X0)/Math.cos(b),sea=-GY,l0=39.5,l1=len-.6; // landing from l0 to l1
    // old timber piles and beams, a few concrete planks left
    for(let u=1.2;u<len;u+=4.35)for(let v=1.2;v<DEEP;v+=2.9){k.cyl(u,sea-3,v,.24,GY+2.5,pick(['#4a4037','#3f372f','#564a3e']),.21,8);}
    for(let u=1.2;u<len;u+=4.35)k.box(u,-.78,DEEP/2,.42,.42,DEEP-.4,'#54483c');
    for(let v=(1.1);v<DEEP;v+=1.05){const s=v<6.6?[.4,l0-.6]:[.4,len-.4];k.box((s[0]+s[1])/2,-.38,v,s[1]-s[0],.3,.26,pick(['#5d5145','#4c4238','#695c4e']));}
    for(const[u,v]of[[9,5],[10.6,5],[24,9],[25.6,9],[27.2,9],[33,13],[58,14],[59.6,14],[61.2,14],[62.8,14],[64.4,14]])k.box(u,-.08,v,1.35,.16,6.2,'#b9b6aa');
    // fender piles on the face
    for(let u=.8;u<len;u+=2.9){k.cyl(u,sea-3,-.35,.2,GY+3.3,'#453b32',.18,8);}
    // the landing: low concrete deck, blue-grey ramp down from the C Shed side, rails, steps, bollards
    const y=-.95;k.box((l0+l1)/2,y-.35,3.1,l1-l0,.4,5.4,'#bdb7a8');k.box((l0+l1)/2,y+.02,.65,l1-l0,.05,.25,'#e3b92c');for(let u=l0+1;u<l1;u+=3.6)for(const v of[.9,5.4])k.cyl(u,sea-3,v,.26,GY+1.8,'#8d8a80',.26,8);
    const rx=l1-1,rl=17;k.beam([rx,.02,4.9],[rx-rl,y+.08,4.9],1.7,'#7fa2b4',.12);for(const v of[4.05,5.75])for(const h of[.55,1.05])k.beam([rx,h,v],[rx-rl,y+h,v],.07,'#cfe0e8');for(let i=0;i<=9;i++)for(const v of[4.05,5.75])k.box(rx-rl*i/9,y*i/9,v,.07,1.05,.07,'#cfe0e8');
    k.box((l0+rx-rl)/2,y+.05,5.6,rx-rl-l0,1.15,.1,'#3d86b4');k.box((l0+l1)/2,.0,5.95,l1-l0,1.5,.06,'#8fb7cb');for(let u=l0;u<l1;u+=2.4)k.box(u,-.3,5.98,.08,1.9,.08,'#dfe7ea');rail(k,[l0+.2,y,.8],[l0+.2,y,5.4]);
    for(const u of[l0+5,l0+15,l0+25])k.cyl(u,y,1.1,.17,.5,'#d2a024',.2,10);for(let u=l0+2;u<l1;u+=4.6){k.cyl(u,sea-.4,.12,.34,1.5,'#16191b',.34,10);}
    // two boarding gangways, yellow edges
    for(const u of[l0+9,l0+20]){k.beam([u,y+.1,2.4],[u,y+.75,-.55],1.25,'#c9d0d3',.1);for(const e of[-.6,.6])k.beam([u+e,y+1.05,2.4],[u+e,y+1.7,-.55],.06,'#e3b92c');}
    const s=sign("O'CONNOR LANDING",9,.8,'#ffffff',{bg:'#1f4f7a'});s.position.set(l0+8,.75,5.9);s.rotation.y=Math.PI;g.add(s);
    // builder's compound: dirt strip, shade-cloth fence, huts, container, excavator, old timbers, water-filled barriers
    const fence=(a,c)=>{const l=Math.hypot(c[0]-a[0],c[1]-a[1]),n=Math.round(l/2.4);k.beam([a[0],1.05,a[1]],[c[0],1.05,c[1]],.05,'#3f7f86',1.75);for(let i=0;i<=n;i++)k.box(a[0]+(c[0]-a[0])*i/n,0,a[1]+(c[1]-a[1])*i/n,.06,2.05,.06,'#c7cdd0');};
    fence([1,DEEP+.5],[len+.7,DEEP+.5]);fence([len+.7,6.4],[len+.7,DEEP+.5]);
    for(let i=0;i<26;i++)k.beam([9+rnd()*9,-.2+rnd()*.5,DEEP-3.8+rnd()*2.6],[13+rnd()*9,-.1+rnd()*.6,DEEP-3.8+rnd()*2.6],.3,pick(['#6a4a35','#5a4030','#7b5a43']));k.box(15.5,-.24,DEEP-2.5,15,.2,4.6,'#8a857a');
    k.box(33,-.24,DEEP-2.4,9,.2,4.6,'#8a857a').box(33,-.04,DEEP-2.4,6,2.5,2.4,'#d9611f').box(33,2.46,DEEP-2.4,6.1,.1,2.5,'#e6702c');for(let u=30.4;u<36;u+=.5)k.box(u,.1,DEEP-2.4,.08,2.2,2.5,'#b9501a');
    k.box(68,-.24,DEEP-2.6,13,.2,5,'#8a857a').box(71,-.04,DEEP-2.4,6,2.6,2.6,'#f0f1ee').box(71,2.56,DEEP-2.4,6.3,.14,2.9,'#d9dcda');gl.box(71,1,DEEP-3.73,1.6,.9,.08,'#fff').box(73.2,1,DEEP-3.73,1,.9,.08,'#fff');
    {const x=64.4,z=DEEP-2.6;for(const e of[-.9,.9])k.box(x,-.04,z+e,3.2,.7,.5,'#25292c');k.box(x,.7,z,2.6,1.1,2.1,'#d8462a').box(x+.6,1.8,z-.45,1.2,1.2,1,'#e0523a');gl.box(x+.65,1.95,z-.45,1.24,.8,1.04,'#fff');k.beam([x+1,1.7,z+.35],[x-2.2,4.3,z+.35],.42,'#d8462a').beam([x-2.2,4.3,z+.35],[x-4.1,1.9,z+.35],.32,'#d8462a').box(x-4.3,1,z+.35,.8,.9,.9,'#33383b');}
    // boarding area: brick paving, stripped concrete, queue rails, luggage cages, signs
    const p0=len+1.6,p1=len+29;const flat=(a,c,d,e,col,h=.1)=>k.box((a+c)/2,h-.1,(d+e)/2,c-a,.14,e-d,col);
    flat(p0,p1,7.2,17.4,'#9d5f4a',.08);flat(p0,p1+66,.4,7,'#c3b394',.07);flat(p0,p0+1.2,7.4,17.2,'#d8d2c4',.1);
    for(let i=0;i<5;i++)rail(k,[p0+3,.04,8.2+i*1.7],[p0+19-(i%2)*1.4,.04,8.2+i*1.7],'#aeb7bb',1);
    for(const[u,v]of[[p0+22,9],[p0+22,10.6],[p0+22,12.2],[p0+24.2,9],[p0+24.2,10.6]]){k.box(u,.35,v,1.7,.1,1.2,'#4b545a');for(const e of[-.8,.8])k.box(u+e,.35,v,.06,1.4,1.2,'#5f8fb0');k.box(u,.45,v,1.4,.35+rnd()*.7,1,pick(['#3b6ea5','#444b52','#b5473a','#6f8f5a']));}
    umb(k,p0+5.5,5.4,'#2f78c4');umb(k,p0+24,5.8,'#d3222a');flag(k,p0+1.6,3,'#2f78c4');flag(k,p0+30,3,'#d3222a');flag(k,p0+32,3,'#d3222a');for(let i=0;i<7;i++)cone(k,p0+2+i*3.4,6.8);
    const s2=sign('FERRY BOARDING',5.2,.75,'#ffffff',{bg:'#1c6f7c',side:THREE.DoubleSide});s2.position.set(p0+11,2.6,17.3);s2.rotation.y=Math.PI;g.add(s2);for(const e of[-2.4,2.4])k.box(p0+11+e,0,17.35,.1,2.9,.1,'#dfe4e6');
    // light poles
    for(const[u,v]of[[p0+1,6.6],[p0+16,6.6],[p0+34,5.6],[p0+58,5.2],[p0+82,5]]){k.cyl(u,0,v,.1,6.5,'#8b9498',.07,8).box(u,6.4,v-.6,.35,.14,1.4,'#8b9498');L(u,6.3,v-1.1,7,'warm',.9);}for(const u of[l0+4,l0+18,l0+31])L(u,.6,5.8,4.5,'white',.8);
    g.add(k.mesh(),gl.mesh(glass));});

  /* ---------- C Shed berths: gangway stairs and rails on the wharf ---------- */
  for(const id of['C1','C2']){const x=FBERTH[id].x,w=wharfAt(x);frame(x,w.y,w.b,(g,L)=>{const k=new Kit();for(const u of[-3,7]){k.beam([u,.12,3.2],[u,.5,-1.2],1.3,'#c9d0d3',.1);for(const e of[-.62,.62]){k.beam([u+e,1.1,3.2],[u+e,1.5,-1.2],.06,'#e3b92c');k.box(u+e,.1,3.1,.07,1,.07,'#e3b92c');}rail(k,[u-1.6,.05,3.4],[u-1.6,.05,6.2]);rail(k,[u+1.6,.05,3.4],[u+1.6,.05,6.2]);}k.box(12.5,.08,4,2.2,.9,1.2,'#5f8fb0');for(const u of[-14,14])k.cyl(u,.05,1.2,.32,.55,'#d2a024',.42,10);g.add(k.mesh());});}

  /* ---------- road closure: orange barriers either end of the closed length of Victoria Quay Road ---------- */
  for(const[x,z,a]of[[-196,365.2,.1],[-81,379.2,.1]])frame(x,z,a+Math.PI/2,g=>{const k=new Kit();for(let i=-1;i<=1;i++){k.box(i*2.05,0,0,1.95,.45,.6,'#ef7a22').box(i*2.05,.45,0,1.95,.5,.34,'#ef7a22');}const s=sign('ROAD CLOSED',2.6,.7,'#1b1b1b',{bg:'#f2b72c',side:THREE.DoubleSide});s.position.set(0,1.5,0);k.box(-1.1,.9,0,.07,1,.07,'#8b9498').box(1.1,.9,0,.07,1,.07,'#8b9498');g.add(k.mesh(),s);});

  /* ---------- temporary offices on the lawn beside E Shed ---------- */
  frame(-28,412,.02,(g,L)=>{const k=new Kit(),gl=new Kit(),box=(x,z,w,d)=>{k.box(x,.2,z,w,2.6,d,'#c9252b');for(let u=-w/2+.2;u<w/2;u+=.45)for(const e of[-1,1])k.box(x+u,.3,z+e*(d/2+.02),.12,2.4,.06,'#a91c22');};
    k.box(0,0,0,12.6,.2,7,'#8a5d49');box(-2.7,1.5,6,2.5);box(3.9,-.6,2.5,5.6);gl.box(-2.9,1.2,.2,4,1.1,.1,'#fff');gl.box(2.6,1.2,-.9,.1,1.1,1.8,'#fff');k.box(-2.9,1.02,-.02,4.4,.1,.5,'#eceeee').box(-2.9,.3,.18,4.2,.7,.06,'#2f8fc0');
    k.skin([[-6.6,3,-3.7],[1.6,3,-3.7]],[[-6.6,3.15,3.5],[1.6,3.15,3.5]],'#eceeeb').skin([[1.6,4,-3.7],[6.6,3.2,-3.7]],[[1.6,4,3.5],[6.6,3.2,3.5]],'#f2f3f0');for(const x of[-6.4,-3.8,-1.2,1.6,6.4])for(const z of[-3.5,3.3])k.box(x,.1,z,.12,x>1?3.2:2.95,.12,'#aeb6b9');
    rail(k,[-6.3,.2,-3.4],[1.4,.2,-3.4],'#aeb7bb',1);flag(k,-7,-3,'#d3222a');flag(k,-7.7,-1.8,'#d3222a');const s=sign('FERRY TICKETS',4.4,.6,'#ffffff',{bg:'#b51d23'});s.position.set(-2.6,2.65,.18);s.rotation.y=Math.PI;g.add(s);g.add(k.mesh(),gl.mesh(glass));L(-2.5,2.7,-1.5,5,'warm',1);L(4,2.7,-3,4,'warm',.8);});
  frame(-34,425.5,.03,(g,L)=>{const k=new Kit(),gl=new Kit(),hut=(x,z,w,d)=>{k.box(x,0,z,w,2.9,d,'#dfe3e1');k.skin([[x-w/2-.3,2.9,z-d/2-.3],[x-w/2-.3,2.9,z+d/2+.3]],[[x,3.7,z-d/2-.3],[x,3.7,z+d/2+.3]],'#f1f3f2').skin([[x,3.7,z-d/2-.3],[x,3.7,z+d/2+.3]],[[x+w/2+.3,2.9,z-d/2-.3],[x+w/2+.3,2.9,z+d/2+.3]],'#e4e8e7');for(let i=-d/2+1.5;i<d/2-1;i+=2.8)for(const e of[-1,1])gl.box(x+e*(w/2+.03),1,z+i,.08,1.2,1.4,'#fff');};
    hut(-3,-1,5,12);hut(12.4,3.4,4.6,16);
    for(const[x,z]of[[4,-1.5],[6.4,9]]){const r=3.3,a=[[-r,-r],[r,-r],[r,r],[-r,r]];a.forEach((q,i)=>{const n=a[(i+1)%4],m=[(q[0]+n[0])*.42,(q[1]+n[1])*.42];k.face([[x+q[0],2.6,z+q[1]],[x+m[0],3,z+m[1]],[x,5.2,z]],'#f3ead2').face([[x+m[0],3,z+m[1]],[x+n[0],2.6,z+n[1]],[x,5.2,z]],'#ede3c8');k.box(x+q[0],0,z+q[1],.1,2.65,.1,'#aeb6b9');});k.cyl(x,0,z,.08,5.1,'#d5dadb',.08,8);}
    g.add(k.mesh(),gl.mesh(glass));L(-.2,2.4,-1,4,'warm',.7);L(9.6,2.4,3,4,'warm',.7);});

  /* ---------- Northport: long white double-gabled shed with red steelwork, jetty into Rous Head Harbour ---------- */
  frame(NP.o[0],NP.o[1],50*Math.PI/180,(g,L)=>{const k=new Kit(),gl=new Kit(),z0=9.5,D=25,x0=-45,x1=3,w=x1-x0,cx=(x0+x1)/2,E=3.7,R=6.6,wh='#f4f5f2',rd='#c5262b',o=.8;
    k.box(cx,0,z0+D/2,w,.16,D,'#b9b4a8');k.box(cx,.1,z0+D*.62,w-1.2,E-.1,D*.72,'#e6dfd3');gl.box(cx,1,z0+D*.255,w-1.6,2.3,.12,'#fff');gl.box(x1-.56,1,z0+D*.62,.12,2.2,D*.6,'#fff');
    for(let x=x0+1.2;x<x1-1;x+=2.35)k.box(x,.1,z0+D*.25,.14,E-.2,.2,rd);
    for(let i=0;i<2;i++){const a=z0+i*D/2,m=a+D/4,c=a+D/2;k.skin([[x0-o,E,a-(i?0:o)],[x1+o,E,a-(i?0:o)]],[[x0-o,R,m],[x1+o,R,m]],wh).skin([[x0-o,R,m],[x1+o,R,m]],[[x0-o,E,c+(i?o:0)],[x1+o,E,c+(i?o:0)]],'#ecefec');for(const x of[x0,x1])k.face([[x,E,a],[x,E,c],[x,R-.15,m]],'#e9e4da');
      for(let x=x0+2;x<x1;x+=4)for(const[p,q,s]of[[a-(i?0:o),m,1],[c+(i?o:0),m,-1]])k.beam([x,E+.06,p],[x,R+.06,q],.09,'#d9ddd9');
      for(const x of[cx-4.6,cx+4.6])for(const s of[-1,1]){k.face([[x-2.3,4.5,m+s*4.6],[x+2.3,4.5,m+s*4.6],[x,R+.1,m+s*4.6]],'#c9d3d8');k.skin([[x-2.3,4.5,m+s*4.6],[x,R+.1,m+s*4.6]],[[x-1.4,R-.7,m],[x,R+.1,m]],wh).skin([[x,R+.1,m+s*4.6],[x+2.3,4.5,m+s*4.6]],[[x,R+.1,m],[x+1.4,R-.7,m]],wh);}}
    for(const z of[z0-.5,z0+D+.5])k.box(cx,E-.42,z,w+1.6,.42,.16,rd);for(const x of[x0-.6,x1+.6])k.box(x,E-.42,z0+D/2,.16,.42,D+1.4,rd);
    for(let x=x0;x<=x1+.1;x+=w/12){k.box(x,0,z0-.3,.24,E-.1,.24,rd);k.beam([x,E-1.2,z0-.3],[x+.9,E-.2,z0-.3],.12,rd);}for(let z=z0;z<=z0+D+.1;z+=D/6)k.box(x1+.3,0,z,.24,E-.1,.24,rd);
    const s=sign('NORTHPORT',10,1.15,'#ffffff',{bg:'#c5262b'});s.position.set(-10,E-.1,z0-.64);s.rotation.y=Math.PI;g.add(s);const s2=sign('ROTTNEST ISLAND FERRIES',11,.8,'#c5262b');s2.position.set(x1+.75,E+.95,z0+D/4);s2.rotation.y=Math.PI/2;g.add(s2);
    for(let i=0;i<7;i++){const x=x0+6+i*5.4;k.box(x,.1,z0+2.4,1.5,.75,.8,'#c9b48c').box(x-1,.1,z0+2.4,.4,.45,.6,'#b9343a').box(x+1,.1,z0+2.4,.4,.45,.6,'#b9343a');}
    k.box(x0+1,0,z0+D+6,9,3.6,6,'#e9ecea').box(x0+1,3.6,z0+D+6,9.4,.3,6.4,'#f6f7f5').box(x0+14,0,z0+D+5.6,6,2.6,2.5,'#c9611f').box(x0+21,0,z0+D+5.6,6,2.6,2.5,'#e6e8e6');
    // bike racks
    for(let i=0;i<9;i++){k.box(-26+i*1.7,.45,z0-3.4,1.3,.08,2,'#c5262b');for(const e of[-.95,.95])k.box(-26+i*1.7,0,z0-3.4+e,1.3,.9,.07,'#c9cfd2');}
    // jetty: concrete deck on piles, rails, two shelters, narrow end walk and mooring frame
    const jl=38,sea=-GY;k.box(0,-.35,-jl/2+1,5.5,.42,jl+2,'#b7b1a3');for(let z=-2;z>=-jl;z-=4.5)for(const e of[-2.5,2.5]){k.cyl(e,sea-4,z,.28,GY+4,'#6d675c',.26,9);k.box(e*1.12,sea-.5,z,.34,GY+1,.4,'#3f362d');}
    for(const[a,c]of[[-6,-1],[-20,-10],[-37,-25]])for(const e of[-2.6,2.6])rail(k,[e,.06,a],[e,.06,c],'#d3d9dc');for(const z of[-13.5,-30]){k.box(1.3,.06,z,1.4,.45,4,'#8c5f43');k.skin([[.1,2.7,z-2.4],[.1,2.7,z+2.4]],[[2.6,2.5,z-2.4],[2.6,2.5,z+2.4]],'#eceeec');for(const e of[-2.2,2.2])k.box(2.4,.06,z+e,.1,2.5,.1,rd);}
    for(const z of[-8.3,-22.5]){for(const e of[-1,1]){k.beam([e*1.6,.15,z],[e*4,.35,z],.1,'#c9d0d3',1.2);for(const q of[-.55,.55])k.beam([e*1.6,1.15,z+q],[e*4,1.35,z+q],.06,'#e3b92c');}}
    k.beam([0,-.2,-jl],[1.4,-.2,-jl-9],1.5,'#aab1b3',.15);rail(k,[-.7,-.1,-jl],[.7,-.1,-jl-9],'#c9d0d3');for(const e of[-2.6,2.6])k.cyl(1.6+e,sea-4,-jl-9.6,.38,GY+6.6,'#5a4f43',.34,10);k.box(1.6,1.2,-jl-9.6,6.2,.45,.4,'#6b5e4f').box(1.6,-.4,-jl-9.6,6.2,.45,.4,'#6b5e4f');
    for(const z of[-4,-18,-34]){k.cyl(-1.9,.05,z,.08,5.4,'#8b9498',.06,8).box(-1.5,5.4,z,1.1,.12,.3,'#8b9498');L(-1.1,5.3,z,6,'warm',.95);}
    // small pontoon west of the jetty
    k.box(-46,sea+.35,-5.5,5.5,.7,9.5,'#c9ccc8');for(const z of[-2,-9])k.cyl(-48.9,sea-4,z,.22,GY+5.4,'#6d675c',.22,8);k.beam([-46,-.1,2.6],[-46,sea+1.1,-1.4],1.2,'#aab1b3',.12);
    for(let x=x0+4;x<x1;x+=8)L(x,3,z0+1.6,5.5,'warm',1);L(x1+1,3,z0+8,5,'warm',.9);g.add(k.mesh(),gl.mesh(glass));});

  /* ---------- people waiting: the queue builds in the half hour before a sailing ---------- */
  const spots={B:[],N:[]};{const w=X0;for(let i=0;i<110;i++){const r=i%5,u=78+1.6+3.6+((i/5)|0)*.72+rnd()*.25;spots.B.push(at(u,9+r*1.7+rnd()*.5));}for(let i=0;i<70;i++){const x=-1.7+rnd()*3.2,n=1+i*.42+rnd();spots.N.push(npXY(x,n));}}
  const gm=K.merge([K.tint(new THREE.CylinderGeometry(.2,.24,1.35,7).translate(0,.72,0),'#ffffff'),K.tint(new THREE.SphereGeometry(.15,8,6).translate(0,1.55,0),'#d8b498')].map(q=>K.strip(q))),mk=l=>{const m=K.inst(gm,vc,l.map(p=>({x:p[0],y:GY+.12,z:p[1],a:rnd()*6,sy:.88+rnd()*.2,c:pick(['#2f6fa8','#c7483c','#f0ece0','#3d4a57','#d9a43b','#5e8f6c','#ffffff','#b96f8d','#6fb0c9'])})));m.frustumCulled=false;add(m);return m;};
  const crowd={B:mk(spots.B),N:mk(spots.N)};let next=0;
  anim.push(t=>{if(t<next)return;next=t+1;const now=ferryNow(),ev=ferryDay(serviceDay(now)).events;for(const l of['B','N']){let q=0;ev.forEach(e=>{if(!e.dep||e.l!==l)return;const m=(e.t-now)/6e4;if(m>.5&&m<32)q+=(1-m/32)*(l==='B'?62:60)*(m<4?(m-.5)/3.5:1);});crowd[l].count=Math.min(spots[l].length,Math.round(q));}});
}
