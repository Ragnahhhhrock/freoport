/* J Shed, Fleet Street: the 1912 wharf shed at Bathers Beach, now artists' studios. Colours, doors, windows and the glazed end follow photos on
   visitfremantle.com.au, freotopia.org and Wikipedia; the plan follows OSM and aerial imagery. Door and window positions are measured off a photo; heights are estimates.
   No tenant names on the signs: the City called for new tenants in July 2026.
   Local frame: x runs along the shed towards the beach (glazed) end, z points out from the coloured doors. The service lane curves round both ends,
   so the shed is set back 2.2 m and is about 2 m shorter than the real one, to keep its eaves off the kerbs. */
export const JSHED={x:-472.83,z:466.3,a:Math.atan2(46.59,-29.8),x0:-26.05,x1:25.9,z0:-14.8,z1:-2.2};
export function makeJShed({THREE,K,GY,root,put,light,text}){
  const {x:X,z:Z,a:A,x0,x1,z0,z1}=JSHED,b=root(X,Z,A),W=z1-z0,zm=(z0+z1)/2,E=5,R=2.7,xm=(x0+x1)/2;
  const GREY='#b3b6b5',BLUE='#1f639f',WH='#eef0ee',ROOF='#b9bfc1',DARK='#1c1e20';
  const m=s=>x1-s*.972; // metres back from the beach end, as measured on the photo
  K.flat([{r:[[[-23.4,-2.2],[23.6,-2.2],[21,-.1],[-23.4,-.1]].flatMap(([x,z])=>[X+x*Math.cos(A)-z*Math.sin(A),Z+x*Math.sin(A)+z*Math.cos(A)])]}],GY+.1,K.M('#8f8a80',{roughness:1}),4);

  /* body: blue boards below, grey iron above, a corrugated roof with three dark skylights at the harbour end */
  b.bx(x0,x1-.1,0,1.8,z0,z1,BLUE,'board').bx(x0,x1-.1,1.8,E,z0,z1,GREY,'corr');
  b.gable(x0,x1,z0,z1,E,R,ROOF,{ov:.34,end:.3,fascia:WH,rc:'#d3d7d8'});
  const rk=R/(W/2);for(const s of[35.5,39.5,43.5]){const x=m(s),y=z=>E+(z1-z)*rk+.05;b.face([[x-.75,y(z1-1.7),z1-1.7],[x+.75,y(z1-1.7),z1-1.7],[x+.75,y(z1-4.1),z1-4.1],[x-.75,y(z1-4.1),z1-4.1]],'#30383d','metal');}
  b.bx(x0-.2,x1+.2,E-.22,E-.04,z1+.24,z1+.38,WH).bx(x0-.2,x1+.2,E-.22,E-.04,z0-.38,z0-.24,WH);
  // lean-to at the back
  b.bx(-.1,4.3,0,2.4,z0-2.3,z0,GREY,'corr').face([[-.3,2.4,z0-2.5],[4.5,2.4,z0-2.5],[4.5,3.1,z0],[-.3,3.1,z0]],ROOF,'corr');

  /* the front, towards Fleet Street */
  const f=b.sub(0,0,z1);
  const DOORS=[[.5,4.1,'#e8902a','#b86a17'],[8.7,12.1,'#f2d21c','#c7a90f',1],[17,20.5,'#2f8fd0','#2273ab'],[30.3,33.9,'#d22b30','#a01d22'],[44.6,48.2,'#58b957','#3f9440']],H=4.02;
  for(const[s0,s1,c,d,open]of DOORS){const r=m(s0),l=m(s1),w=r-l;f.bx(l-.16,l,0,H+.18,0,.16,WH).bx(r,r+.16,0,H+.18,0,.16,WH).bx(l-.16,r+.16,H,H+.18,0,.2,WH);
    if(open)f.bx(l,r,0,H,.01,.03,DARK);
    const a=open?l+w*.44:l;f.bx(a,r,.04,H,.04,.1,c).bx(a,r,H*.62,H*.62+.13,.1,.14,d).bx(a,r,.04,.2,.1,.14,d).bx((a+r)/2-.02,(a+r)/2+.02,.04,H,.1,.125,d);
    for(let x=a+.3;x<r-.1;x+=.3)f.bx(x-.012,x+.012,.2,H*.62,.1,.112,d);
    // boards laid as a chevron across the top of each door
    const y0=H*.62+.13,hh=H-y0,c0=(a+r)/2,hw=(r-a)/2;for(let i=-3;i<9;i++)for(const e of[-1,1]){const u=i*.32,p=[],at=(q)=>[c0+e*q,y0+u-q*.75+hw*.75];for(let k=0;k<=12;k++){const q=hw*k/12,v=at(q);if(v[1]>=y0&&v[1]<=y0+hh)p.push(v);}if(p.length>1)f.beam([p[0][0],p[0][1],.112],[p[p.length-1][0],p[p.length-1][1],.112],.028,d,.02);}}
  // high windows, six panes by three, in the gaps between the doors
  const wins=[[4.5,8.3,2],[12.5,16.6,2],[20.9,29.9,4],[34.3,44.2,4],[48.7,53,2]];
  for(const[s0,s1,n]of wins){const l=m(s1),r=m(s0),st=(r-l)/n;f.bx(l,r,3.6,3.7,0,.14,WH).bx(l,r,4.72,4.8,0,.1,WH);
    for(let i=0;i<n;i++){const c=l+st*(i+.5),w=Math.min(1.75,st-.3);f.bx(c-w/2,c+w/2,3.7,4.72,.02,.05,'#33434d','glass');for(let k=0;k<=6;k++){const x=c-w/2+w*k/6,t=k%6?.018:.05;f.bx(x-t,x+t,3.7,4.72,.05,.09,WH);}for(const y of[4.04,4.38])f.bx(c-w/2,c+w/2,y-.018,y+.018,.05,.085,WH);}
    if(n===2)f.bx((l+r)/2-.06,(l+r)/2+.06,0,E-.2,.02,.16,'#a9adac');else for(const k of[1,3])f.bx(l+st*k-.06,l+st*k+.06,0,E-.2,.02,.16,'#a9adac');}
  // two small studio doors
  for(const s of[25,28.7]){const c=m(s);f.bx(c-.6,c+.6,0,2.2,0,.12,WH).bx(c-.46,c+.46,.05,2.06,.12,.14,DARK).bx(c-.8,c+.8,0,.08,.1,1,'#b5b0a4');}
  // giant pencils and flower pots on the iron between the blue and red doors
  const pencil=(s,y,l,t,c)=>{const g=f.sub(m(s),y,.13),dx=Math.sin(t),dy=Math.cos(t),p=q=>[dx*q,dy*q,0];g.rod(p(-l/2),p(l/2-.14),.05,c,6).put(new THREE.CylinderGeometry(.008,.05,.14,6).translate(0,l/2-.07,0).rotateZ(-t),'#e2bd8a');};
  [[29.1,.55,'#f0c420'],[28.4,-.4,'#1c7a45'],[27.3,-.18,'#2c7fc0'],[26.9,.4,'#cfd3d6'],[26.4,.42,'#23263c'],[25.5,-.12,'#ee7526'],[24.8,-.5,'#7cc62c'],[24.2,.3,'#da2f33'],[23.6,-.2,'#17191b'],[23.1,-.32,'#e4498f'],[22.6,.24,'#1c7a45'],[16.3,-.2,'#ee7526'],[15.8,-.24,'#2c7fc0'],[15.3,-.28,'#e9ecec']].forEach(([s,t,c],i)=>pencil(s,2.72+(i%3)*.07,1.15,t,c));
  [[29.6,'#2c7fc0'],[28.75,'#5cc12e'],[27.8,'#ee6a33'],[26.1,'#1c1e20'],[25.8,'#a98c4c'],[25.15,'#1c7a45'],[23.9,'#da2f33'],[22.1,'#e4498f']].forEach(([s,c],i)=>{const q=f.sub(m(s),2.55+(i%2)*.12,.2);q.cyl(0,0,0,.1,.22,c,.14,9).ball(0,.34,0,.17,['#4f8a3c','#3f7a36'][i%2],1.1,7);if(i%3!==1)for(const[x,y]of[[-.08,.46],[.1,.42]])q.ball(x,y,.1,.05,i%2?'#f1efe8':'#d5343a',1,5);});
  // painted panels between the red and green doors
  [[36.2,'#e8902a'],[37.1,'#2c7fc0'],[38.6,'#f2d21c'],[39.5,'#58b957']].forEach(([s,c])=>{f.bx(m(s)-.28,m(s)+.28,2.3,3.05,0,.06,WH).bx(m(s)-.22,m(s)+.22,2.36,2.99,.06,.08,c);});
  f.bx(m(18.75)-1.15,m(18.75)+1.15,4.32,4.72,0,.06,WH);text(f,'J SHED STUDIOS',m(18.75),4.52,.075,2.1,.3,'#24323e');

  /* along the foot of the wall: tubs, grasses, an old sleeper for a seat, a painted table and the parked forklift */
  for(const[s,k]of[[29.6,0],[27.5,1],[24,0],[22,1],[35,1],[37.4,0],[41,1],[43.4,1],[16,0],[13.2,1],[6.4,0]]){const q=f.sub(m(s),0,.55);if(k)q.ball(0,.12,0,.4,'#8d9a5a',.8,7).ball(.35,.08,.1,.28,'#a5a76b',.9,6);else q.cyl(0,0,0,.24,.42,'#7b5f45',.3,10).ball(0,.58,0,.34,'#4f8a3c',.9,8).ball(.15,.78,.12,.08,'#d5343a',1,5).ball(-.16,.74,.14,.08,'#d5343a',1,5);}
  f.bx(m(27)-.9,m(27)+.9,0,.32,.95,1.25,'#8c8171');
  {const q=f.sub(m(14.6),0,1);q.bx(-.7,.7,.72,.8,-.35,.35,WH);for(const x of[-.62,.62])for(const z of[-.28,.28])q.bx(x-.05,x+.05,0,.72,z-.05,z+.05,WH);['#d22b30','#f2d21c','#2f8fd0','#58b957'].forEach((c,i)=>q.bx(-.52+i*.27,-.3+i*.27,.2,.6,-.2,.2,c));}
  {const q=f.sub(m(22.6),.1,1.3,Math.PI/2),w='#eceeec',k='#26292b';q.bx(-.5,.5,.3,.95,-.95,.55,w).bx(-.5,.5,.95,1.3,-.98,-.45,w).bx(-.25,.25,.95,1.15,-.35,.1,k).bx(-.25,.25,1.1,1.55,-.4,-.3,k).bx(-.52,.52,2.05,2.12,-.75,.55,k);
   for(const x of[-.46,.46]){q.bx(x-.03,x+.03,.95,2.05,-.72,-.66,k).bx(x-.03,x+.03,.95,2.05,.46,.52,k).bx(x*.6-.05,x*.6+.05,.1,2.3,.66,.78,'#4a5054').bx(x*.55-.06,x*.55+.06,.06,.12,.78,1.75,'#4a5054');for(const z of[-.62,.42])q.put(new THREE.CylinderGeometry(.28,.28,.2,14).rotateZ(Math.PI/2).translate(x,.28,z),k);}
   for(const y of[.4,1,2.2])q.bx(-.34,.34,y,y+.08,.66,.76,'#4a5054');}

  /* beach end: glass from the ground to the ridge, dark panes below and clear above, in a white frame */
  {const g=b.sub(x1,0,zm,Math.PI/2),w=W/2,top=x=>E+R*(1-Math.abs(x)/w),rows=[0,2.35,E];
   g.bx(-w+.1,w-.1,.1,2.35,-.08,0,'#17273a','glass').bx(-w+.1,w-.1,2.35,E,-.08,0,'#8fa9b3','glass').ext([[-w+.1,E],[w-.1,E],[0,E+R-.05]],-.08,.08,'#a3b9bf','glass');
   for(const x of[-w/3,w/3])g.bx(x-.06,x+.06,0,top(x),0,.1,'#dfe3e2');g.bx(-.04,.04,E,E+R,0,.08,'#dfe3e2');for(const x of[-w*2/3,0,w*2/3])g.bx(x-.025,x+.025,2.35,E,0,.05,'#c9cfce');
   for(const y of rows)g.bx(-w,w,y,y+.1,0,.11,'#dfe3e2');for(const e of[-1,1]){g.bx(e*w-.15,e*w+.15,0,E,-.12,.14,WH).beam([e*(w+.25),E-.12,.2],[0,E+R-.02,.2],.12,WH,.26);}}

  /* harbour end: grey iron gable over blue boards, with the shed letter */
  {const g=b.sub(x0,0,zm,-Math.PI/2),w=W/2;g.ext([[-w,E],[w,E],[0,E+R-.05]],-.06,.08,GREY,'corr').bx(-w,w,1.76,1.84,0,.05,WH).bx(-w,-w+.12,0,E,0,.06,WH).bx(w-.12,w,0,E,0,.06,WH);
   for(const e of[-1,1])g.beam([e*(w+.25),E-.12,.2],[0,E+R-.02,.2],.12,WH,.26);
   const s=w-2.6;g.bx(s-.85,s+.85,2.05,3.75,.02,.08,WH);text(g,'J',s,2.9,.1,1.4,1.4,'#15181a');
   b.cyl(x0+1,E+R,zm,.035,2.6,'#9aa1a5',.03,6);for(const[y,l]of[[2.45,.9],[2.15,.6]])b.bx(x0+1-l/2,x0+1+l/2,E+R+y,E+R+y+.03,zm-.015,zm+.015,'#9aa1a5');}

  /* two giraffes looking out of a packing crate on the lawn */
  {const c=b.sub(15.5,0,14.6,-.35),P='#d6b368',Q='#b8944b',S=1.05,H=2.5;
   c.bx(-S,S,.12,.22,-S,S,Q);for(const[x,z]of[[-.8,0],[.8,0]])c.bx(x-.1,x+.1,0,.12,-S,S,Q);
   for(let k=0;k<4;k++){const e=c.sub(0,0,0,k*Math.PI/2);for(let y=.14;y<H-.1;y+=.27)e.bx(-S,S,y,y+.25,S-.04,S,P);for(const x of[-S+.08,-.35,.35,S-.08])e.bx(x-.08,x+.08,.1,H+.06,S,S+.05,Q);e.beam([-S+.1,.25,S+.07],[S-.1,H-.1,S+.07],.14,Q,.03).bx(-S,S,H-.08,H+.04,S,S+.06,Q);}
   c.bx(-.75,-.2,1.5,1.85,S+.06,S+.09,'#2f8fd0').bx(.3,.8,1.2,1.5,S+.06,S+.09,WH);
   const O='#c98a4b',B='#7a3f1f';
   for(const[x,z,h,t,ry]of[[-.45,.2,4.5,.5,-.85],[.45,-.15,4.2,.45,.75]]){const g=c.sub(x,0,z,ry),pt=u=>[0,1.1+(h-1.1)*u,t*u*u*1.4],N=7;for(let i=0;i<N;i++){const r=.27-.13*i/N,p=pt(i/N),q=pt((i+1)/N);g.rod(p,q,r,O,10).ball(q[0],q[1],q[2],r*.97,O,1,8);
       // patches lie just proud of the neck
       for(let j=0;j<6;j++){const a=j*1.047+i*.52,rr=r*.93,mx=(p[1]+q[1])/2,mz=(p[2]+q[2])/2;g.put(new THREE.IcosahedronGeometry(1,0).scale(r*.42,.15,r*.42).translate(Math.sin(a)*rr*.72,mx,mz+Math.cos(a)*rr*.72),B);}}
     const p=pt(1);g.rod([0,p[1]+.02,p[2]-.05],[0,p[1]-.12,p[2]+.42],.12,O,9).ball(0,p[1]+.02,p[2],.17,O,1,9).ball(0,p[1]-.13,p[2]+.44,.115,'#e3b98a',.9,8);
     for(const e of[-1,1]){g.rod([e*.07,p[1]+.12,p[2]-.04],[e*.09,p[1]+.36,p[2]-.1],.025,O,6).ball(e*.09,p[1]+.38,p[2]-.1,.045,'#33221a',1,6).ball(e*.14,p[1]+.05,p[2]+.1,.035,'#141212',1,6).beam([e*.13,p[1]+.06,p[2]-.06],[e*.36,p[1]+.14,p[2]-.1],.1,O,.03);}
     g.beam([0,1.6,.02-.2],[0,p[1]-.05,p[2]-.17],.05,'#5b2f18',.12);}}

  for(const s of[2.3,10.4,18.75,32.1,46.4])light(f,m(s),4.5,.5,5);
  put(b,'J Shed');
}
