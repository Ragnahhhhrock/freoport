/* The Cappuccino Strip (South Terrace, Market Street to Essex Street): where each venue's outdoor tables stand, who can sit at them and what is on them. Shared by the 3D page and the map view.
   Venues and their order along the street: OpenStreetMap (c) contributors, ODbL, read 29 Dec 2026. Table styles, awnings and umbrellas: Google Street View, March 2025, looked at for reference only.
   How many tables, who is sitting and what they ordered are made up. Capri has no tables: it closed on 13 Dec 2026 and is due to reopen under new owners in early 2027.
   A venue is set out from its shopfront: L and R are the left and right ends as seen from the street (model metres); x runs left to right, z out from the wall.
   After changing anything here, rebuild the walking routes (People, in CLAUDE.md): people walk round the tables. */
const CAFES=(function(){
  // rows: distance of each row of tables from the wall. gap: metres between tables along the wall. um: umbrella colours, over the row number in umr, ums: their size (1 is 3.2 m across)
  const V=[
    {n:'Flight Club',L:[-27,873.4],R:[-26.65,882],rows:[1.6],gap:2.8,chair:'#5d4a3c',top:'#6b4a35',um:['#8fc3de'],umr:0,ums:.58,menu:['beer','wine','beer','pizza']},
    {n:"Benny's",L:[-22.55,907.7],R:[-21.2,915.8],rows:[.9,2.2],gap:2.45,chair:'#2f3336',top:'#3b3330',menu:['wine','pasta','beer','coffee'],waiter:1},
    {n:'Pizza Bella Roma',L:[-20.9,918],R:[-20.05,927.4],rows:[.9,2.2],gap:2.35,chair:'#7a2c26',top:'#f1ede2',menu:['pizza','pasta','wine','pizza','beer'],waiter:1},
    {n:"Vin's Tapas",L:[-12.75,969.8],R:[-11.45,979.4],rows:[.9,2.2],gap:2.35,chair:['#8cc63f','#2f62b5','#8cc63f','#d1332e','#f2f2ee'],top:'#d9dcd8',menu:['beer','plate','wine','plate']},
    {n:'Ali Baba',L:[-8.35,1002],R:[-7.65,1007],rows:[1.1],gap:2.4,chair:'#3a3d40',top:'#5b4636',menu:['plate','coffee'],um:['#d8433a'],umr:0,ums:.6},
    {n:'Yo-Chi',L:[-7.35,1009.4],R:[-6.35,1016.8],rows:[1.1],gap:2.4,chair:'#f2f1ec',top:'#f7f6f1',menu:['yoghurt'],fence:2.3},
    {n:"Gino's",L:[-42.3,918],R:[-44.85,900.2],rows:[.95,2.4],gap:2.5,chair:'#e4e0d6',top:'#fbfaf6',um:['#b5283a'],umr:1,menu:['coffee','pasta','coffee','pizza','coffee','wine'],waiter:1},
    {n:"Ben & Jerry's",L:[-39.75,934],R:[-40.85,928],rows:[1],gap:2.7,chair:'#2c2f31',top:'#33383c',menu:['icecream']},
    {n:'San Churro',L:[-37.15,948.4],R:[-39.1,937.6],rows:[.9,2.2],gap:2.5,chair:'#5a3d2b',top:'#f6f3ea',menu:['churros','coffee','coffee','churros'],waiter:1},
    {n:"Grill'd",L:[-34.05,973.6],R:[-34.75,966.6],rows:[1.75],gap:2.3,picnic:true,menu:['burger','beer','burger','burger']},
    {n:'Mexican Kitchen',L:[-32.7,980.4],R:[-33.9,974.7],rows:[1],gap:2.5,chair:'#c8372e',top:'#e8b93a',menu:['plate','beer','plate']},
    {n:'Utopia',L:[-31.05,991.6],R:[-31.5,988],rows:[1],gap:1.9,chair:'#e8762f',top:'#ffffff',menu:['tea']},
    {n:'Sailing for Oranges',L:[-30.3,1019.2],R:[-33,1002.2],rows:[-.95,-2.5],y:.8,gap:2.7,chair:'#d8c6a4',top:'#b98a55',um:['#e39a3b','#f4e9cf'],umr:1,ums:.8,menu:['plate','wine','pasta','wine','coffee'],waiter:1}];
  // Gino's pavilion on the corner, open on all sides: a grid of tables under a canvas roof on green iron posts. o: centre, a: heading of its long side, w x d
  const PAV={o:[-50.3,890.2],a:-1.727,w:8.6,d:7.2};
  const h=i=>((Math.imul(i+1,2654435761)>>>0)%100003)/100003;
  const T=[],S=[];
  function table(v,x,z,fx,fz,ux,uz,k,picnic,um){ // fx,fz: position; ux,uz: along the wall
    const i=T.length,a=Math.atan2(uz,ux),y=v.y||0,t={x:fx,y:fz,h:y,a,v:v.n,top:v.top,picnic:!!picnic,um:um||null,ums:v.ums||1,seats:[]};T.push(t);
    const at=(p,q)=>[fx+ux*p-uz*q,fz+uz*p+ux*q],add=(p,q,face,dp,dq)=>{const s=at(p,q),d=at(dp,dq),j=S.length,ch=Array.isArray(v.chair)?v.chair[Math.floor(h(j*3+7)*v.chair.length)]:v.chair;t.seats.push(j);S.push({x:s[0],y:s[1],h:y,a:face,r:h(j*7+i*13+5),t:i,chair:picnic?null:ch,item:v.menu[Math.floor(h(j*11+3)*v.menu.length)],dish:d});};
    if(picnic){for(const q of[-.42,.42]){add(-.72,q,a,-.2,q);add(.72,q,a+Math.PI,.2,q);}return;}
    add(-.72,0,a,-.2,0);add(.72,0,a+Math.PI,.2,0);if(h(i+400)<.3&&!v.tight)add(0,-.62,a+Math.PI/2,0,-.2);}
  for(const v of V){const dx=v.R[0]-v.L[0],dz=v.R[1]-v.L[1],l=Math.hypot(dx,dz),ux=dx/l,uz=dz/l,n=Math.max(1,Math.floor((l-1.9)/v.gap)+1),s0=(l-(n-1)*v.gap)/2;v.len=l;v.u=[ux,uz];v.tight=v.rows.length>1||v.rows[0]<1.2;
    v.rows.forEach((z,r)=>{for(let k=0;k<n;k++){const x=s0+k*v.gap;table(v,x,z,v.L[0]+ux*x-uz*z,v.L[1]+uz*x+ux*z,ux,uz,k,v.picnic,v.um&&v.umr===r&&(k%2===0||v.um.length===1&&v.gap>2.6)?v.um[k/2%v.um.length|0]||v.um[0]:null);}});}
  const G=V.find(v=>v.n==="Gino's");{const c=Math.cos(PAV.a),s=Math.sin(PAV.a);for(const q of[-2.1,0,2.1])for(const p of[-2.6,0,2.6])table({...G,tight:true},0,0,PAV.o[0]+c*p-s*q,PAV.o[1]+s*p+c*q,c,s,0,false,null);}
  // waiters walk the aisle between the two rows
  const W=V.filter(v=>v.waiter).map((v,i)=>{const z=(v.rows[0]+v.rows[1])/2,f=x=>[v.L[0]+v.u[0]*x-v.u[1]*z,v.L[1]+v.u[1]*x+v.u[0]*z];return{v:v.n,h:v.y||0,p:f(.7),q:f(v.len-.7),i};});
  return{V,T,S,W,PAV};
})();
if(typeof module!=='undefined')module.exports=CAFES;
