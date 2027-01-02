/* Freoport auto camera: cuts between roaming, chase and orbit shots every 15 seconds.
   It only moves the page's own cam {x,y,z,yaw,pitch}, plus cam.h (height of the point looked at) and cam.hk (how strongly cam.h applies).
   Any touch, scroll or control hands the camera straight back to the visitor. Model x,y are metres; heights are metres above the quay.
   To add a landmark, add a line to LANDMARKS. To add a roaming route, add a line to ROUTES.
   The row of buttons under the port is MENUS: each opens a list of the PRESETS under it (a strip of pictures for those in STRIPS), and choosing one holds that view until the visitor moves the camera or picks another.
   To add a view, add it to PRESETS and put its id in a menu. To add a town landmark, one line in TOWN is enough (NORTH for North Fremantle, CAMPUS for Notre Dame, MEMORIALS for a statue or memorial). */
const LENS=32,TAU=Math.PI*2,S0=1.2247,wrap=a=>((a+Math.PI)%TAU+TAU)%TAU-Math.PI,mix=(a,b,t)=>a+(b-a)*t,sm=t=>t*t*(3-2*t);

// name, x, y, height looked at, size to fit in the view (m), lowest pitch (degrees), and if it matters the yaw its own view starts from (degrees)
const LANDMARKS=[
  ['Fremantle Town Hall',114,878,15,52,13],['Fremantle Markets',78,1111,5,85,20],['The Cappuccino Strip',-22,985,2,62,24],["Gino's corner, Cappuccino Strip",-40,905,2,40,34],['High Street Mall',50,811,2,58,24],['FOMO and Kings Square',165,915,3,90,26],['Henderson Street Mall, Fremantle Markets',60,1067,2,58,30],['Fremantle Oval',156,1259,2,150,18],
  ['Fremantle Prison',401,1336,8,170,18],['Port Beach',1545,-722,1,110,18],['Bathers Beach',-588,642,1,110,20],
  ['J Shed studios, Bathers Beach',-466,471,3,46,13],['South Metropolitan TAFE',-526,402,4,92,22,-62],['TAFE Maritime Centre',-541,419,4,46,14,-80],['TAFE fish mural, Slip Street',-463,374,4,34,24,140],['Round House, Arthur Head',-443,528,7,66,14],['Cannon at the Round House',-451.4,552,8.3,13,13,75],['Whalers Tunnel, Bathers Beach',-467,529,2,22,15],['WA Maritime Museum',-465,253,10,125,10],['HMAS Ovens',-530,254,6,92,12],
  ['WA Shipwrecks Museum',-452,697,6,75,16],['Fremantle Ports building',-275,408,20,95,10],['Fremantle station',290,508,5,140,14],
  ["St Patrick's Basilica",525,789,11,70,15],["St John's Church",187,860,8,55,18],['Scots Church',35,1145,9,46,18],
  ['Norfolk pines and Ferris wheel',-430,935,14,85,10],['Rainbow containers',1691.7,676.9,4,40,12],
  ['North Mole Lighthouse',-1280,-845,9,50,7],['Fishing off the North Mole',-1069,-630,2,28,13],['South Mole Lighthouse',-972,-145,9,50,7],
  ['Fremantle Railway Bridge',1575,374,6,210,9],['Walyalup Bridge',1630,422,12,240,10],['Stirling Bridge',2087,648,10,400,9],
  ['Fishing Boat Harbour',-565,880,4,210,14],["Kailis', Fishing Boat Harbour",-608,803,4,62,10],["Cicerello's, Fishing Boat Harbour",-549,834,4,66,12],['Lunch on the deck at Little Creatures',-543,940,2,42,24],["Cicerello's Landing",-558,846,2,44,22],['Little Creatures',-545,960,5,110,14],['Bathers Beach House',-560,733,4,70,12],['Harbour railway, Esplanade crossing',-448,957,2,46,16],['B to E Sheds, Victoria Quay',-40,380,5,230,14],
  ["C.Y. O'Connor statue",-243.3,409.6,5,22,12],["Explorers' Monument, Esplanade Reserve",-381.7,841,3,13,10],['North Fremantle War Memorial',2071.9,-67.3,3.2,13,10],['North Quay cranes',640,-60,26,260,9],['North Quay Rail Terminal',800,-430,4,150,14],['Northport ferry terminal',-850,-572,4,120,13],
  ['Fremantle War Memorial, Monument Hill',811,1403,8,40,12,80],['Submariners torpedo, Monument Hill',837.6,1374.2,1.4,8,10,60],
  ['Civic Centre and Kings Square',150,900,8,110,20],['Passenger terminal, Victoria Quay',670,376,7,190,12],
  ['Queen Victoria Street, North Fremantle',2040,-72,3,72,20,5],['Swan Hotel, North Fremantle',1868,143,5,38,13,40],['Railway Hotel, North Fremantle',1780,-99,3,46,14,-60],['Mojos, North Fremantle',2047,-79,3,24,12,-15],['Flipside and Mrs Brown, North Fremantle',2060,-94,4,32,13,-32],['North Fremantle Town Hall',2101,-104,5,36,13,-165],
  ['Rivershores Place, North Fremantle',1790,345,9,70,12,-80],['The Brighton and York Apartments, North Fremantle',1874,400,7,74,12,-70],['Belgravia Terraces, North Fremantle',1942,440,6,50,12,-65],['Jetty Bar & Eats, East Street Jetty',1758,600,3,46,14,80],['Beach Street cafe',1714,622,6,28,14,110],
  ['Riverside Road, East Fremantle',1868,758,7,92,14,60],['Dôme, East Fremantle',2374,679,1,32,13,-150],
  ['The Left Bank, East Fremantle',2206,790,4,34,14,130],['Tradewinds Hotel, East Fremantle',1946,888,4,66,20,-160],
  ['University of Notre Dame, West End',-285,690,5,290,30,20],['P&O Hotel, Notre Dame',-263,645,5,46,16,150],['Malloy Courtyard, Mouat Street',-317,705,3,42,24,48],['Tannock Hall of Education',-394,703,6,46,14,-120],['Old Court House',-384,784,3,30,11,-112],['School of Medicine, Henry Street',-240,762,6,46,20,-165],['Old banks of High Street, Notre Dame',-240,630,5,58,20,-75],['P&O Building, Phillimore Street',-246,556,5,52,12,105],
  ['Elders Wool Stores',466,612,8,120,20,-150],['Heirloom, Dalgety Wool Stores',862,590,10,120,18,180],['The Mantle, James Street',966,545,4,74,18,-175],
  ['Rous Head truck stop and Café Rous',668,-712,4,80,16],['Truck Marshalling Area, Rous Head',560,-785,2,180,22]];

// the first view on every page load, a slow steady orbit of the Inner Harbour: x, y, height looked at, size to fit in the view (m), the same for tall phone screens, pitch, starting yaw and degrees turned in one view
const OPENING=[330,60,6,760,900,19,-30,40];

// roaming routes: name, start, middle, end, camera distance, pitch, swing away from straight behind (degrees, start and end)
const ROUTES=[
  ['Into the Inner Harbour',[-1250,-300],[-450,170],[520,-30],380,11,10,52],['Over the container terminal',[1350,-190],[750,-190],[150,-170],330,20,-20,-75],
  ['Victoria Quay into town',[-480,330],[120,470],[130,860],330,21,-15,30],['Up the coast',[-760,1080],[-520,760],[-300,430],340,17,-10,-55],
  ['Up the Swan to the bridges',[900,330],[1560,400],[2060,620],400,12,10,50],['Across the old town',[60,1330],[110,960],[260,540],320,23,20,-25],
  ['Around the moles',[-1280,-830],[-1010,-330],[-540,210],380,11,-35,20],['Port Beach to Rous Head',[1500,-740],[600,-620],[-540,-480],400,15,15,55],
  ['Down the harbour to the sea',[1250,340],[500,340],[-400,265],360,12,-10,-50]];

// town landmarks in the menu: id, button, and either the name of a line in LANDMARKS or a line of its own. Each is a slow lap round the place; one with only a button has a view of its own (tunnel, woolies, and those in FRONTS)
const TOWN=[['roundhouse','Round House','Round House, Arthur Head'],['cannon','Round House cannon','Cannon at the Round House'],['tunnel','Whalers Tunnel walk'],['townhall','Town Hall','Fremantle Town Hall'],['markets','Fremantle Markets','Fremantle Markets'],['prison','Fremantle Prison','Fremantle Prison'],['gatehouse','Prison gatehouse',['Fremantle Prison gatehouse',341,1281,5,30,12,175]],['hospital','Fremantle Hospital',['Fremantle Hospital',-15,1424,14,96,18,225]],['hospitalpark','Hospital car park',['Fremantle Hospital car park, Fothergill Street',306,1500,6,110,24,-10]],
  ['museum','Maritime Museum','WA Maritime Museum'],['ovens','HMAS Ovens','HMAS Ovens'],['wrecks','Shipwrecks Museum','WA Shipwrecks Museum'],['station','Railway Station','Fremantle station'],
  ['strip','Cappuccino Strip','The Cappuccino Strip'],['metropolis','Metropolis'],['bellaroma','Pizza Bella Roma'],['grilld',"Grill'd"],['courthouse','Old Courthouse'],['freosocial','Freo.Social'],['highstreet',"High Street"],['unionstores',"Union Stores Building"],['chambers',"Central Chambers"],['pearses',"Pearse's Buildings and Commercial Hotel"],['highams',"Higham's Buildings"],
  ['mall','High Street Mall'],['kings','Kings Square and FOMO','FOMO and Kings Square'],['fomopark','FOMO car park'],['colliepark','Collie Street car park'],['oval','Fremantle Oval','Fremantle Oval'],['pavilion','Victoria Pavilion',['Victoria Pavilion, Fremantle Oval',105,1161,5,62,16,-20]],
  ['wheel','Ferris wheel','Norfolk pines and Ferris wheel'],['esplanade','Esplanade Hotel',['Esplanade Hotel',-250,976,6,66,20,-105]],['norfolk','Norfolk Hotel',['Norfolk Hotel',-27,1190,4,44,20,105]],['synagogue','Old Synagogue',['Old Synagogue',13,1191,5,36,18,-165]],['fishing','Fishing Boat Harbour','Fishing Boat Harbour'],['kailis',"Kailis'","Kailis', Fishing Boat Harbour"],['creatures','Little Creatures','Little Creatures'],['cicerellos',"Cicerello's","Cicerello's Landing"],['bathers','Bathers Beach House','Bathers Beach House'],['jshed','J Shed studios','J Shed studios, Bathers Beach'],['tafe','South Metropolitan TAFE','South Metropolitan TAFE'],['arts','Arts Centre',['Fremantle Arts Centre',1045,834,7,95,20]],
  ['basilica',"St Patrick's Basilica","St Patrick's Basilica"],['stjohns',"St John's Church","St John's Church"],['scots','Scots Church','Scots Church'],['portsbuilding','Fremantle Ports building','Fremantle Ports building'],['elders','Elders Wool Stores','Elders Wool Stores'],['woolies','Woolstores skate ledge'],['parking','People and parked cars'],['heirloom','Heirloom (Dalgety Wool Stores)','Heirloom, Dalgety Wool Stores'],['mantle','The Mantle','The Mantle, James Street'],
  // shopping precincts (3d/shops.js) and car parks (3d/townparks.js)
  ['woolcentre','Woolstores Shopping Centre',['Woolstores Shopping Centre, Cantonment Street',242,655,7,68,20,-38]],['queenstreet','Queen Street shops'],['westgate','Westgate Mall'],['fremantlemalls','Fremantle Malls'],['arcade','High Street Arcade'],['hoyts','Collie Street cinema',['Collie Street cinema corner',-85,983,6,56,24,165]],
  ['woolpark','Woolstores car park',['Woolstores car park, Goldsbrough Street',360,630,3,84,26,35]],['parrypark','Parry Street car park',['Parry Street car park',335,1188,1,92,30,20]],['esplanadepark','Esplanade car park',['Esplanade car park',-345,1085,1,84,32,60]],['pointstreet','Point Street site',['Point Street, the old car park site',408,710,2,60,28,-25]]];

// the same for North Fremantle, and the two hotels of East Fremantle (3d/eastfreo.js)
const NORTH=[['northstrip','Queen Victoria Street','Queen Victoria Street, North Fremantle'],['swanhotel','Swan Hotel','Swan Hotel, North Fremantle'],['railwayhotel','Railway Hotel','Railway Hotel, North Fremantle'],['mojos','Mojos','Mojos, North Fremantle'],['flipside','Flipside and Mrs Brown','Flipside and Mrs Brown, North Fremantle'],['northhall','North Fremantle Town Hall','North Fremantle Town Hall'],['rivershores','Rivershores Place','Rivershores Place, North Fremantle'],['brighton','The Brighton and York Apartments','The Brighton and York Apartments, North Fremantle'],['belgravia','Belgravia Terraces','Belgravia Terraces, North Fremantle'],['jettybar','Jetty Bar & Eats','Jetty Bar & Eats, East Street Jetty'],['beachcafe','Beach Street cafe','Beach Street cafe'],['riversideroad','Riverside Road','Riverside Road, East Fremantle'],['leftbank','The Left Bank','The Left Bank, East Fremantle'],['dome','Dôme','Dôme, East Fremantle'],['tradewinds','Tradewinds Hotel','Tradewinds Hotel, East Fremantle']];

// the University of Notre Dame's buildings in the West End (3d/notredame.js)
const CAMPUS=[['ndcampus','Whole campus','University of Notre Dame, West End'],['ndhotel','P&O Hotel','P&O Hotel, Notre Dame'],['ndcourtyard','Malloy Courtyard','Malloy Courtyard, Mouat Street'],['ndtannock','Tannock Hall','Tannock Hall of Education'],['ndcourt','Old Court House','Old Court House'],['ndmedicine','School of Medicine','School of Medicine, Henry Street'],['ndbanks','High Street banks','Old banks of High Street, Notre Dame'],['ndpando','P&O Building','P&O Building, Phillimore Street']];

// statues and memorials: name, x, y, height looked at, size to fit in the view (m), pitch, the yaw that faces its front. The camera circles close in; where a tree or a building stands in the way it swings to and fro round the open side instead (nearby()). With only a name, that line of LANDMARKS gets the usual wide lap
const MEMORIALS=[['oconnor',"C.Y. O'Connor statue",["C.Y. O'Connor statue",-243.3,409.6,4.6,9.2,8,15]],['explorers',"Explorers' Monument",["Explorers' Monument, Esplanade Reserve",-381.7,841,3.1,7.4,8,-171]],['nfsoldier','North Fremantle War Memorial',['North Fremantle War Memorial',2071.9,-67.3,3.1,6.6,8,-95]],
  ['monument','Monument Hill War Memorial','Fremantle War Memorial, Monument Hill'],['torpedo','Submariners\' torpedo','Submariners torpedo, Monument Hill'],['periscope','HMS Tabard periscope',['Submarine periscope, Monument Hill',872.7,1321.8,3.6,9.5,8,-140]],
  ['corvettes','Corvettes memorial',['Navy corvettes memorial, Monument Hill',820.5,1368.2,.6,5.5,20,150]],['royalnavy','Royal Navy memorial',['Royal Navy memorial, Monument Hill',841.2,1390.6,.9,5,16,-135]],['mariners','Merchant Mariners memorial',['Merchant Mariners memorial, Monument Hill',841.4,1409,.7,4.8,20,-135]],['marines','Royal Marines memorial',['Royal Marines memorial, Monument Hill',837.6,1429.2,.8,4.2,16,-160]],['netherlands','Netherlands memorial',['Netherlands Navy memorial, Monument Hill',805.4,1441.2,.7,4.8,16,135]],
  ['marmion','Marmion Memorial',['Marmion Memorial and the Proclamation Tree',582,735.6,2.5,6.8,8,-131]],['tomedwards','Tom Edwards fountain',['Tom Edwards memorial fountain, Kings Square',142.2,835.9,1.1,3.4,10,-177]],['taylor','Taylor fountain and trough',['Taylor memorial fountain and horse trough',128.2,604.6,1.9,5.2,10,92]],['macdonald','Hector MacDonald fountain',['Hector MacDonald fountain, Esplanade',-330.7,907,1.9,5,8,-11]],['forrest','John Forrest memorial',['John Forrest memorial, North Fremantle',1689.3,615.2,1.2,2.4,9,166]],
  ['welcome','Welcome Walls',['Welcome Walls, WA Maritime Museum',-410,291,.8,19,22,50]],['bonscott','Bon Scott statue',['Bon Scott statue, Fishing Boat Harbour',-520.4,863.5,1.2,4,9,-79]],['fishers','Fishermen\'s memorial',["Fishermen's memorial, Fishing Boat Harbour",-550.7,878.8,1.1,5,14,-140]]];

// preset views: id, button, x, y, height looked at, size to fit in the view (m), camera yaw and pitch (degrees), then size and pitch for tall phone screens if they need their own. The harbour view fits the whole port; views with only an id and a button are worked out live in hold().
export const PRESETS=[['harbour','Whole harbour',430,120,6,0,-12.6,27],['entrance','Harbour entrance',-1044,-351,8,330,13,5,560,9],['quay','Victoria Quay',-120,335,8,250,157,11],['rail','Harbour railway',-449,957,2,34,-168,15],['anglers','Anglers on the North Mole'],['ricky',"Ricky's coast ride"],
  ['ship','Follow ship'],['bridge',"Captain's view"],['tug','Tug orbit'],['tugdeck','Aboard the tug'],['pilot','Pilot boat orbit'],['pilotdeck','Aboard the pilot boat'],['boat','Boats and yachts'],
  ['terminal','Container terminal',600,-95,14,255,-43,17],['dock','Dockside'],['crane','Crane operator'],...[...TOWN,...NORTH,...CAMPUS,...MEMORIALS].map(v=>[v[0],v[1]])];
// the views that keep circling one place
/* buildings in narrow streets, seen from across the road, where a lap would only show the roofs opposite. The camera drifts to and fro between two points above the traffic: name, from [x, y], to [x, y],
   height, and the point looked at from each end [x, y, height] */
const FRONTS={metropolis:['Metropolis, South Terrace',[-20.5,1016],[-19,1037],5,[-3,1029,4.6],[-3,1033,4.6]],bellaroma:['Pizza Bella Roma, South Terrace',[-35.5,914.5],[-34.5,931],4.8,[-20,922,4.2],[-20,925,4.2]],
  grilld:["Grill'd, South Terrace",[-19.5,972.5],[-22.5,952.5],4.8,[-36,969.5,3.9],[-40,966.5,3.9]],courthouse:['The Old Courthouse, Henderson Street',[208.5,1042.6],[182,1046.6],5,[197,1055,2.7],[192,1056,2.7]],
  freosocial:['Freo.Social, Parry Street',[240,1153.5],[259,1160.5],6,[262,1140,3.4],[271,1141,3.4]],
  highstreet:["High Street, West End",[-186.8,673.9],[-114,715.9],5.8,[-149.1,696.6,5.2],[-76.3,738.6,5.2]],
  unionstores:["Union Stores Building, High Street",[-177.1,673.1],[-160.6,682.6],5,[-180.4,686.8,5.2],[-170.8,692.3,5.2]],
  chambers:["Central Chambers, High Street",[-107.7,712.9],[-96.4,719.4],5.4,[-111.1,726.7,7],[-106.7,729.2,7]],
  pearses:["Pearse's Buildings and the Commercial Hotel, High Street",[-93.7,734.7],[-77.3,744.2],6,[-83.1,725.2,7.8],[-74.4,730.2,7.8]],
  fomopark:['FOMO car park, Henderson Street',[116,1078],[206,1088],21,[158,1037,8],[200,1031,8]],
  colliepark:['Collie Street car park',[-173,929.5],[-141,934.5],6.4,[-190,941,6.1],[-150,948,6.3]],
  highams:["Higham's Buildings, Market Street corner",[13,779.9],[11.2,795],6.2,[-7.3,789,5.2],[-8.6,795.2,5.2]],
  mall:['High Street Mall',[22,789.5],[40,800],5.2,[60,812,5],[80,825,5.4]],queenstreet:['Queen Street, the bank corner',[215,764],[212,752],5.4,[199,727,8],[200,722,8]],
  westgate:['Westgate Mall, Cantonment Street',[284,696],[318,690],5,[300,704,3.6],[336,697.5,3.6]],fremantlemalls:['Fremantle Malls, William Street',[113.5,994],[110,972],5,[103.5,968,4],[100.5,948,4]],
  arcade:['High Street Arcade, High Street',[294,949],[317,963],5,[302,939,3.2],[323,952,3.2]]};
const LAPS={anglers:'Fishing off the North Mole'};for(const v of[...TOWN,...NORTH,...CAMPUS])LAPS[v[0]]=v[2];const CLOSE=Object.fromEntries(MEMORIALS.map(v=>[v[0],v[2]]));
// the menus: button, heading, ids in PRESETS order (previous and next step through them in this order too)
const MENUS=[['Harbour','Harbour views',['harbour','entrance','quay','rail','anglers','ricky']],['Ships','Ships and boats',['ship','bridge','tug','tugdeck','pilot','pilotdeck','boat']],['Cranes','Container terminal and cranes',['terminal','dock','crane']],['Town of Fremantle','Town of Fremantle landmarks',TOWN.map(v=>v[0])],['North & East Fremantle','North and East Fremantle: river front, hotels and shops',NORTH.map(v=>v[0])],['Notre Dame','University of Notre Dame buildings',CAMPUS.map(v=>v[0])],['Memorials','Statues and memorials',MEMORIALS.map(v=>v[0])]];
// menus shown as a strip of pictures to swipe through, not a list of names. Pictures are 3d/thumbs/<id>.jpg, taken by tools/thumbs.js; window.THUMBS (tools/3d/build.js) says which exist and their versions
const STRIPS=['Town of Fremantle','Memorials'];

// permalinks: every view has an address, /#round-house, made from its button label (or SLUG, where the label says too little on its own). The id works too.
// Links are out in the world for good: when a label changes, put the old slug and the view's id in MOVED
const SLUG={dome:'dome',ndcampus:'notre-dame-campus',ndbanks:'high-street-banks-notre-dame',northstrip:'queen-victoria-street-north-fremantle'},MOVED={};
const slugify=t=>t.toLowerCase().replace(/['.\u2019]/g,'').replace(/&/g,' and ').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
export const slugOf=id=>SLUG[id]||slugify(PRESETS.find(v=>v[0]===id)[1]);
// the parent menus have addresses too, /#memorials, made from their button labels: the link opens the menu, on its first view. In MOVED a menu is given as {menu:its place in MENUS}
export const menuSlug=i=>slugify(MENUS[i][0]);
// what an address asks for: a view id, {menu:i} for a parent menu, five numbers for a camera position (#at=x,y,distance,yaw,pitch, angles in degrees), or null if it is not one of ours
function wanted(hash){const h=hash.replace(/%2c/gi,',').toLowerCase(),a=/^#at=(-?[\d.]+(?:,-?[\d.]+){4})/.exec(h);if(a){const n=a[1].split(',').map(parseFloat);return n.every(isFinite)?n:null;}
  const w=(/^#([a-z0-9-]+)/.exec(h)||[])[1];if(!w)return null;const i=MENUS.findIndex((m,i)=>menuSlug(i)===w);if(i>=0)return{menu:i};const v=PRESETS.find(v=>v[0]===w||slugOf(v[0])===w);return v?v[0]:Object.hasOwn(MOVED,w)?MOVED[w]:null;}

import {stroll} from './whalers.js?v=1';
import {lift} from './terrain.js?v=5';
export function makeDirector({TAN,GY,HB,heights,roadPos,trolleyZ,folk,trees=[]}){
  const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
  let on=!calm,held=on?null:'harbour',key=null,ready=0;const every=15;
  let shot=null,t=0,turn=0,idle=null,from=null,free=null,fade=0,first=true,last=[],H0=null,mine=false,up=null;

  /* ---------- what stands in the way: a height grid of everything fixed, read once from above ---------- */
  const top=(x,y)=>{const g=H0;if(!g)return 0;const i=Math.floor((x-g.x0)/g.c),j=Math.floor((y-g.y0)/g.c);return i<0||j<0||i>=g.nx||j>=g.ny?0:g.h[j*g.nx+i];};
  // the same with masts and spires, for flights
  const peak=(x,y)=>{const g=H0;if(!g)return 0;const i=Math.floor((x-g.x0)/g.c),j=Math.floor((y-g.y0)/g.c);return i<0||j<0||i>=g.nx||j>=g.ny?0:Math.max(g.h[j*g.nx+i],g.peak[j*g.nx+i]);};
  const clear=(q,yaw,p,d,skip)=>{const f=Math.PI/4+yaw,cp=Math.cos(p),dx=Math.sin(f)*cp,dy=Math.cos(f)*cp,dh=Math.sin(p),h0=GY+q.h;const lim=skip<18?0:1;let hits=0;
    for(let s=skip;s<d;s+=4)if(top(q.x+dx*s,q.y+dy*s)>h0+dh*s-Math.min(3,s*.1)&&++hits>lim)return false;
    const X=q.x+dx*d,Y=q.y+dy*d,h=h0+dh*d;for(const[a,b]of[[0,0],[7,0],[-7,0],[0,7],[0,-7]])if(top(X+a,Y+b)>h-2.5)return false;return h>GY+1.5;};
  // lowest pitch, from the one asked for upwards, that sees the subject
  const see=(q,yaw,p,d,skip)=>{for(let a=p;a<=1;a+=.07)if(clear(q,yaw,a,d,skip))return a;return Math.max(p,.85);}; // nothing clear: settle at a high three-quarter view

  /* ---------- flights: from one view to the next the camera climbs over whatever is in between and comes down on the far side, never through it ---------- */
  const TOPS={cont:44,veh:46,cruise:55,gen:39,bulk:39,sail:40}; // height of the masts above the water
  const lifted=c=>{const d=H/(2*TAN*S0*c.z),a=GY+lift(c.x,c.y)+Math.min(16,d*.09)*(1-Math.sin(c.pitch));return c.hk?a+(c.h-a)*c.hk:a;};
  const eyeOf=c=>{const d=H/(2*TAN*S0*c.z),f=Math.PI/4+c.yaw,k=Math.cos(c.pitch)*d;const x=c.x+Math.sin(f)*k,y=c.y+Math.cos(f)*k;return{x,y,h:Math.max(3.2+lift(x,y),lifted(c)+Math.sin(c.pitch)*d),yaw:c.yaw,pitch:c.pitch,d,fov:c.fov||LENS};};
  const camAt=(E)=>{const f=Math.PI/4+E.yaw,k=Math.cos(E.pitch)*E.d;return{x:E.x-Math.sin(f)*k,y:E.y-Math.cos(f)*k,z:H/(2*TAN*S0*E.d),yaw:E.yaw,pitch:E.pitch,h:E.h-Math.sin(E.pitch)*E.d,fov:E.fov};};
  const atCrane=(x,y)=>y>QN-52&&y<QN+56&&cranes.some(c=>Math.abs(x-c.cx)<18);
  // fixed things only: the cranes are in the grid as they stood at the start, so they are left out here and added below as they stand now
  const solid=(x,y,see=peak)=>{const v=see(x,y);return v>32&&atCrane(x,y)?16:v;};
  // everything that moves, where it is now and where it will be after T seconds: {x, y, cos, sin, half length, half width, top}
  function hulls(T){const B=[],add=(x,y,a,l,w,top,v=0)=>{const c=Math.cos(a||0),s=Math.sin(a||0),k=v*T*simSpeed;B.push({x,y,c,s,l:l/2,w:w/2,top});if(Math.abs(k)>2)B.push({x:x+c*k,y:y+s*k,c,s,l:l/2,w:w/2,top});};
    for(const s of[...ships,...anchored])add(s.x,s.y,s.a,s.len,s.wid,TOPS[s.kind||(s.d&&s.d.kind)]||46,s.v||0);
    for(const s of ships)if(s.near||s.call||(under(s)&&Math.abs(Math.sin(s.a||0))>.05))add(s.x,s.y,0,s.len+20,s.len+20,TOPS[s.d.kind]||46); // swinging round or moving sideways: keep clear of the whole circle
    for(const f of ferries)if(f.vis)add(f.x,f.y,f.a,f.len,f.wid||10,13,f.state==='under way'?6:0);
    for(const k of tugs)add(k.x,k.y,k.a,30,12,19,Math.hypot(k.vx||0,k.vy||0));for(const b of boats)add(b.x,b.y,b.a,b.len,b.len*.35,9,b.v||0);for(const b of PLEASURE.L)add(b.x,b.y,b.a,b.len+(b.sail?6:0),b.wid+(b.sail?3:0),b.sail?16:9,b.v);for(const m of movers)add(m.x,m.y,m.a,10,6,17,4);
    for(const c of cranes){add(c.cx,QN-22,0,26,52,GY+66);add(c.cx,QN+7,0,14,24,GY+95);if(c.raise<.98)add(c.cx,QN+27,0,14,60,GY+44+52*Math.sin(c.raise*1.34));} // a boom may go up or down during the flight, so allow for both
    return B;}
  const boxTop=(B,x,y,r)=>{let m=0;for(const b of B){if(b.top<=m)continue;const X=x-b.x,Y=y-b.y;if(Math.abs(X*b.c+Y*b.s)<b.l+r&&Math.abs(Y*b.c-X*b.s)<b.w+r)m=b.top;}return m;};
  const tallest=(B,x,y,r)=>{let m=boxTop(B,x,y,r);for(let a=-r;a<=r;a+=Math.min(4,r))for(let b=-r;b<=r;b+=Math.min(4,r)){const v=solid(x+a,y+b);if(v>m)m=v;}return m;};
  // under a lowered crane boom: the nearest spot to one side with open sky above
  function openSky(E){for(const c of cranes)if(E.y>QN-4&&E.y<QN+58&&Math.abs(E.x-c.cx)<11&&E.h<GY+42)return{x:c.cx+(E.x<c.cx?-11.5:11.5),y:E.y,h:E.h};return null;}
  // the way from eye A to eye B: a line pulled tight over everything in between, then rounded off. Gives points an equal distance apart
  function route(A,B,T){const all=hulls(T),up=(E,o)=>{const q=openSky(E)||E,m=boxTop(all,q.x,q.y,0);return o&&m>q.h?{x:q.x,y:q.y,h:m+2}:q;},a=up(A,A.on),b=up(B,B.on),L=Math.hypot(b.x-a.x,b.y-a.y),n=Math.max(2,Math.min(1200,Math.ceil(L/2.5))),N=[],px=i=>a.x+(b.x-a.x)*i/n,py=i=>a.y+(b.y-a.y)*i/n;
    for(let i=0;i<=n;i++){const e=Math.min(i,n-i)/n*L;N.push(i===0?a.h:i===n?b.h:tallest(all,px(i),py(i),Math.min(9,3+e*.12))+Math.min(12,2+e*.25));}
    let M=260,i0=0,i1=260;const line=()=>{const top=[];for(let i=0;i<=n;i++){while(top.length>1){const p=top[top.length-2],q=top[top.length-1];if((N[q]-N[p])*(i-p)<=(N[i]-N[p])*(q-p))top.pop();else break;}top.push(i);}
      const P=top.map(i=>[px(i),py(i),N[i]]);const leg=(p,q)=>Math.hypot(p.x-q.x,p.y-q.y,p.h-q.h);if(a!==A)P.unshift([A.x,A.y,A.h]);if(b!==B)P.push([B.x,B.y,B.h]);
      const S=[0];for(let i=1;i<P.length;i++)S.push(S[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1],P[i][2]-P[i-1][2]));const len=S[S.length-1],R=[];let j=0;M=Math.max(260,Math.min(1400,Math.ceil(len/1.2)));i0=Math.ceil(leg(a,A)/len*M)||0;i1=M-(Math.ceil(leg(b,B)/len*M)||0); // i0 and i1: the straight legs at either end, whose corners stay square
      for(let i=0;i<=M;i++){const s=len*i/M;while(j<P.length-2&&S[j+1]<s)j++;const u=S[j+1]>S[j]?(s-S[j])/(S[j+1]-S[j]):0;R.push([0,1,2].map(k=>mix(P[j][k],P[j+1][k],Math.min(1,u))));}return{R,len};};
    const round=R=>{for(let pass=0;pass<2;pass++){const C=[[0,0,0]];R.forEach((p,i)=>C.push(p.map((v,k)=>C[i][k]+v)));R=R.map((p,i)=>{const w=Math.min(i<i0?Math.min(i,i0-i):i>i1?Math.min(i-i1,M-i):Math.min(i-i0,i1-i),Math.ceil(M/16));return p.map((v,k)=>(C[i+w+1][k]-C[i-w][k])/(2*w+1));});}return R;};
    let out,len;for(let go=0;go<5;go++){const l=line();len=l.len;out=round(l.R);let bad=0; // rounding cuts corners: where that brings it too low, pull the line up there and try again
      for(let i=1;i<M;i+=M>500?2:1){const p=out[i],k=L>1?((p[0]-a.x)*(b.x-a.x)+(p[1]-a.y)*(b.y-a.y))/L/L*n:0,q=Math.round(k);if(q<1||q>n-1)continue;const e=Math.min(q,n-q)/n*L,z=tallest(all,p[0],p[1],Math.min(5,2+e*.1))+Math.min(6,1+e*.12)-p[2];if(z>0){bad++;for(let j=Math.max(1,q-3);j<=Math.min(n-1,q+3);j++)N[j]=Math.max(N[j],p[2]+z+4+go*4);}}
      for(const f of AIR)for(let i=4;i<M-4;i+=2){let u=i/M;for(let c=0;c<4;c++)u-=(sm(u)-i/M)/Math.max(.2,6*u*(1-u));const k=f.v*simSpeed*u*T,p=out[i];if(Math.hypot(p[0]-f.x-Math.cos(f.a)*k,p[1]-f.y-Math.sin(f.a)*k,p[2]-f.z-GY)<30&&L>1){bad++;const q=Math.round(((p[0]-a.x)*(b.x-a.x)+(p[1]-a.y)*(b.y-a.y))/L/L*n);if(q>0&&q<n)N[q]=Math.max(N[q],f.z+GY+45);}}
      if(!bad)break;if(go===4)out=line().R;}
    return{R:out,len,M};}
  // a view from a wheelhouse or crane cab, or from inside something, is entered and left through a moment of dark: the flight itself starts and ends just outside
  const outside=(E,s)=>{const d=s&&s.door&&s.door();if(d)return{...E,...d};const v=s&&s.eye?0:solid(E.x,E.y,top);return v>E.h?{...E,h:v+8}:E;};
  const spot=s=>{if(!s||s.path||s.wide)return null;if(s.eye){const k=s.look(0);if(!k)return null;const f=Math.PI/4+k.yaw,c=Math.cos(k.p)*k.d;return[k.q.x+Math.sin(f)*c,k.q.y+Math.cos(f)*c];}const q=s.at(0);return q&&isFinite(q.x)?[q.x,q.y]:null;};
  function depart(prev,least){const s=from?null:prev;return{A:eyeOf(cam),prev:s,p0:spot(s),least};}
  function lay(F,to,s,v){const A0=F.A,B0=eyeOf({...to,hk:1}),A=outside(A0,F.prev),B={...outside(B0,s)},far=Math.hypot(B.x-A.x,B.y-A.y,B.h-A.h),T=Math.max(F.least,Math.min(4.6,1.5+far/520));
    A.on=!!(F.prev&&F.prev.eye);B.on=!!s.eye;const off=[B.x-B0.x,B.y-B0.y,B.h-B0.h];if(v){B.x+=v[0]*T;B.y+=v[1]*T;}
    const w=route(A,B,T);Object.assign(F,w,{A,B,off,T:Math.max(F.least,Math.min(4.8,1.4+w.len/560)),t:0,dark:off.some(o=>o!==0)});if(A!==A0)fade=1;}
  // where the camera is on its way: null once it has arrived
  function along(F,to,s,dt){if(!F.R)lay(F,to,s,s.v0);F.t+=dt;const u=F.t/F.T;if(u>=1){if(F.dark)fade=1;return null;}
    const e=sm(u),i=Math.min(F.M-1,Math.floor(e*F.M)),k=e*F.M-i,p=[0,1,2].map(j=>mix(F.R[i][j],F.R[i+1][j],k)),N=eyeOf({...to,hk:1}),q=F.p0&&spot(F.prev),bs=Math.sin(Math.PI*e);
    const g=sm(Math.min(1,e/.8)),g0=1-sm(Math.min(1,e/.8));p[0]+=(N.x+F.off[0]-F.B.x)*g;p[1]+=(N.y+F.off[1]-F.B.y)*g;p[2]+=(N.h+F.off[2]-F.B.h)*g;if(q){p[0]+=(q[0]-F.p0[0])*g0;p[1]+=(q[1]-F.p0[1])*g0;} // the views at both ends may be moving
    const climb=Math.max(0,p[2]-mix(F.A.h,F.B.h,e)),pitch=mix(F.A.pitch,N.pitch,e)+Math.min(.5,.1+climb/200)*bs,geo=F.A.d*Math.pow(N.d/F.A.d,e);
    if(F.dark)fade=Math.max(fade,1-(F.T-F.t)/.35);
    return camAt({x:p[0],y:p[1],h:p[2],yaw:F.A.yaw+wrap(N.yaw-F.A.yaw)*e,pitch,d:mix(geo,Math.min(geo,Math.max(40,(p[2]-GY-lift(p[0],p[1]))/Math.max(.3,Math.sin(pitch)))),Math.min(1,5*e*(1-e))),fov:mix(F.A.fov,N.fov,e)});}
  const put=to=>{cam.x=to.x;cam.y=to.y;cam.z=to.z;cam.yaw=wrap(to.yaw);cam.pitch=to.pitch;cam.h=to.h;cam.hk=1;cam.fov=to.fov;};
  // taken over in mid-flight: stay exactly there, turning about the ground ahead
  function level(){const E=eyeOf(cam),g=GY+lift(E.x,E.y);if(E.pitch>.12&&E.h>g+12){E.d=(E.h-g-6)/Math.sin(E.pitch);put(camAt(E));}}

  /* ---------- shots ---------- */
  const fit=size=>size/2/TAN/Math.min(1,Math.max(.6,W/H))*1.22;
  const behind=a=>Math.atan2(-Math.cos(a),-Math.sin(a))-Math.PI/4; // camera yaw that looks along heading a
  const zoomOf=(s,u)=>s.zoom==='in'?mix(s.k0,s.k1,sm(u)):s.zoom==='out'?mix(s.k1,s.k0,sm(u)):mix(s.k0,s.k1,Math.sin(Math.PI*u)); // third style goes in, then back out
  const pose=(s,q,u,head)=>({yaw:s.follow?behind(head)+mix(s.o0,s.o1,u):mix(s.o0,s.o1,u),d:fit(s.size)*zoomOf(s,u),p:mix(s.p0,s.p1,sm(u))});
  const cost=(s,q)=>{let c=0;for(let i=0;i<=5;i++){const u=i/5,v=q.v||0,r={x:q.x+(s.follow&&!s.path?Math.cos(q.a)*v*u*every*.6:0),y:q.y+(s.follow&&!s.path?Math.sin(q.a)*v*u*every*.6:0),h:q.h};
      const w=s.path?s.at(u):r,k=pose(s,w,u,w.a||0),f=Math.PI/4+k.yaw;c+=(see(w,k.yaw,k.p,k.d,s.skip)-k.p)*2-(Math.sin(f)*env.sv[0]+Math.cos(f)*env.sv[1])*.18*env.day;}return c/6+Math.random()*.12;};
  const best=(list,q)=>list.map(s=>[cost(s,s.path?null:q),s]).sort((a,b)=>a[0]-b[0])[0];
  const D=Math.PI/180,ZOOMS=['in','out','inout'];let zi=Math.floor(Math.random()*3);const zoom=()=>ZOOMS[zi=(zi+1)%3];

  function orbit(name,q,size,pitch,at,note='Orbit',skip=size*.55){if(!at)q={...q,h:q.h+lift(q.x,q.y)};const L=[],z=zoom(),sweep=(75+Math.random()*35)*D;
    for(let i=0;i<12;i++)for(const s of[-1,1])L.push({name,note,at:at||(()=>q),size,skip,p0:(pitch+13)*D,p1:pitch*D,k0:1.4,k1:.76,o0:i*30*D,o1:i*30*D+s*sweep,zoom:z});
    return best(L,q)[1];}
  // offsets are degrees round from straight behind: 0 follows, 90 is abeam, 180 looks back from ahead
  function chase(name,at,size,pitch,offs,note='Chase',skip=size*.25){const q=at();if(!q)return null;const L=[],z=zoom();
    for(const[a,b]of offs)for(const s of[-1,1])L.push({name,note,at,follow:true,size,skip,p0:(pitch+5)*D,p1:pitch*D,k0:1.4,k1:.82,o0:a*D*s,o1:b*D*s,zoom:z});
    return best(L,q);}
  const TRAIL=[[14,52],[60,18],[35,95],[150,105]];

  let lq=[],rq=[];const next=(q,all)=>{if(!q.length){q.push(...all.map((v,i)=>i).sort(()=>Math.random()-.5));if(q.length>1&&q[q.length-1]===q.prev)q.unshift(q.pop());}return all[q.prev=q.pop()];};
  function roam(){
    if(first){first=false;const[x,y,h,size,tall,p,yaw,sweep]=OPENING;return{name:'Fremantle Harbour',note:'Orbit',opening:true,at:()=>({x,y,h}),size:H>W?tall:size,skip:60,p0:p*D,p1:p*D,k0:1,k1:1,o0:yaw*D,o1:(yaw+sweep)*D};}
    const[name,a,m,b,d,p,o0,o1]=next(rq,ROUTES),c=[2*m[0]-(a[0]+b[0])/2,2*m[1]-(a[1]+b[1])/2];
    const at=u=>{const v=1-u,x=v*v*a[0]+2*v*u*c[0]+u*u*b[0],y=v*v*a[1]+2*v*u*c[1]+u*u*b[1],dx=v*(c[0]-a[0])+u*(b[0]-c[0]),dy=v*(c[1]-a[1])+u*(b[1]-c[1]);return{x,y,h:8+lift(x,y),a:Math.atan2(dy,dx)};};
    return{name,note:'Roaming',path:true,follow:true,at,size:d*2*TAN/1.22*Math.min(1,Math.max(.6,W/H)),skip:60,p0:(p+4)*D,p1:p*D,k0:1.2,k1:.9,o0:o0*D,o1:o1*D,zoom:zoom()};}
  // people walking on or off a ferry: every third landmark while it is happening
  let bt=0;function ferryStop(){const L=folk.busy();if(!L.length||bt++%3)return null;const b=L[Math.floor(Math.random()*L.length)];return orbit('Passengers '+(b.k==='leaving'?'coming off ':'boarding ')+nice(b.name),{x:b.x,y:b.y,h:1.5},40,30);}
  let mt=0;function land(){const fs=ferryStop();if(fs)return fs;const g=PEOPLE.matchAt(PEOPLE.now()).live;if(g&&mt++%2===0)return orbit((PEOPLE.preview?'Match day preview: ':'Match day: ')+'South Fremantle v '+g.f.away,{x:156,y:1259,h:2},g.u>0&&g.u<g.end?105:140,17); // every second landmark while a match is on
    const l=next(lq,LANDMARKS);return orbit(l[0],{x:l[1],y:l[2],h:l[3]},l[4],l[5]);}

  /* ---------- ships: a different angle for each stage of a call ---------- */
  const under=s=>s.state==='arrive'||s.state==='depart'||s.call,inPort=s=>s.x>-1700&&s.x<1700,sailing=s=>under(s)&&s.x>(s.state==='depart'?-900:-1600)&&s.x<1700;
  const nice=n=>n.toLowerCase().replace(/(^|[\s(-])([a-z])/g,(m,a,c)=>a+c.toUpperCase()).replace(/\b(Aal|Se|Ii|Sts)\b/g,m=>m.toUpperCase());
  function ship(){
    const out=ships.filter(sailing),pool=out.length?out:ships.filter(s=>s.state==='work');if(!pool.length)return null;
    const s=pool.find(v=>last.indexOf(v)<0)||pool[Math.floor(Math.random()*pool.length)];last=[s,...last.filter(v=>v!==s)].slice(0,3);
    const at=()=>ships.includes(s)&&inPort(s)?{x:s.x,y:s.y,h:Math.min(16,s.len*.07),a:s.a||0,v:(s.v||0)*simSpeed}:null,n=nice(s.d.name),q=at();if(!q)return null;
    if(!under(s))return orbit(n+(s.d.kind==='cont'?', working cargo':', alongside'),q,s.len*.95,10,at,'Orbit',s.wid);
    if(s.near||s.call){const out=s.call||s.state==='depart',o=orbit(n+(out?' casting off':' berthing with tugs'),q,s.len*1.1,15,at,'Chase',s.wid);return o;}
    const r=s.state==='arrive'?chase(n+' arriving',at,s.len*.72,8,[[16,58],[150,112],[70,24]],'Chase',s.wid):chase(n+' departing',at,s.len*.72,8,[[155,108],[20,64],[165,195]],'Chase',s.wid);return r&&r[1];}

  /* ---------- everything else that moves ---------- */
  const inTown=(x,y)=>x>-700&&x<2500&&y>-950&&y<1600,few=(a,n=5)=>[...a].sort(()=>Math.random()-.5).slice(0,n);
  const road=(v,h,list)=>()=>{if(!list().includes(v)||v.px===undefined)return null;const r=roadPos(v);return r&&inTown(r.x,r.y)?{x:r.x,y:r.y,h:r.z+h,a:v.ang,v:(v.v||0)*simSpeed}:null;};
  const pick=L=>{const r=L.filter(Boolean).sort((a,b)=>a[0]-b[0])[0];return r&&r[1];};
  const trainAt=k=>()=>{const q=pTrains().find(v=>v.dir===k.dir&&v.m.dep===k.dep&&v.m.arr===k.arr);if(!q||q.cars.length<2)return null;const c=q.cars[q.dir==='out'?Math.min(1,q.cars.length-1):q.cars.length-2];return c.x>-300&&c.x<2700?{x:c.x,y:c.y,h:c.h+2.5,a:c.a+(q.dir==='out'?0:Math.PI),v:q.stop?0:14}:null;};
  const craftTurn={tug:0,pilot:0};
  const VEH=[
    ()=>pick(few(ferries.filter(f=>f.vis&&f.state==='under way'&&f.x>-1700)).map(f=>chase('Ferry '+f.d.name,()=>f.vis&&f.x>-2300?{x:f.x,y:f.y,h:4,a:f.a,v:6*simSpeed}:null,f.len*1.7,9,TRAIL))),
    ()=>pick(few(pTrains().filter(q=>!q.stop)).map(q=>chase('Fremantle Line train '+(q.dir==='in'?'from':'to')+' Perth',trainAt({dir:q.dir,dep:q.m.dep,arr:q.m.arr}),62,11,TRAIL))),
    ()=>pick(few(BUSV.filter(v=>v.v>2)).map(v=>chase('Bus '+v.trip.h[0]+(v.trip.h[1]?' to '+v.trip.h[1]:''),road(v,2,()=>BUSV),29,14,TRAIL))),
    ()=>{const L=BUSPAX.S.filter(s=>s&&s.n>1&&inTown(s.x,s.y)).sort((p,q)=>(q.bus?9:0)+q.n-(p.bus?9:0)-p.n).slice(0,5);return pick(few(L).map(s=>chase('Bus stop: '+s.name.replace('Fremantle Stn','Fremantle Station'),()=>({x:s.x-Math.cos(s.a)*4,y:s.y-Math.sin(s.a)*4,h:1.5+lift(s.x,s.y),a:s.a,v:0}),20,17,[[60,95],[120,85],[250,285]],'Orbit')));},
    ()=>{const L=few(tugs.filter(k=>k.moving));if(!L.length)return null;const n=craftTurn.tug++%3;return n===1?around(L[0]):n===2?deck(L[0]):pick(L.map(k=>chase('Harbour tug',()=>({x:k.x,y:k.y,h:4,a:k.a,v:Math.hypot(k.vx,k.vy)*simSpeed}),62,10,TRAIL)));},
    ()=>pick(few(RTV.filter(v=>v.t!=='car'&&v.t!=='van'&&v.t!=='moto'&&v.v>4)).map(v=>chase(rtName(v),road(v,2,()=>RTV),v.dog?44:v.t==='semi'?35:30,13,TRAIL))),
    ()=>pick(few(CYC.V.filter(v=>v.v>3&&!v.out&&v.o.L-v.s>90)).map(v=>chase('Cyclist on '+v.o.n,road(v,1.2,()=>CYC.V),11,13,TRAIL))),
    ()=>pick(few(RTV.filter(v=>v.t==='moto'&&!v.ricky&&v.v>4)).map(v=>chase(v.m==='mScoot'?'Scooter in traffic':'Motorcyclist',road(v,1.2,()=>RTV),13,13,TRAIL))),
    ()=>{const v=RICKY.v;return v&&v.v>4?pick([chase('Ricky riding the coast',road(v,1.1,()=>RTV),9,12,TRAIL)]):null;},
    ()=>pick(few(movers).map(m=>chase('Straddle carrier',()=>movers.includes(m)?{x:m.x,y:m.y,h:6,a:m.a,v:4}:null,40,16,TRAIL))),
    ()=>{const o=frNow,ok=()=>frNow&&frNow.moving&&frNow.v===o.v&&frNow.phase===o.phase,car=i=>()=>{if(!ok())return null;const c=frNow.cars[i];return c&&c.x>-740&&(i>0||c.k==='loco')?{x:c.x,y:c.y,h:c.h+3,a:c.a+(frNow.dir>0?0:Math.PI),v:frNow.speed}:null;};return o&&o.moving&&o.cars.length>12&&o.cars[0].k==='loco'?pick([chase('Container train '+(o.dir>0?'to North Quay':'to '+o.v.to),car(0),70,11,TRAIL)]):null;},
    ()=>{const b=pilotBoat();if(b.ph==='home')return null;const n=craftTurn.pilot++%3;return n===1?around(b):n===2?deck(b):pick([chase('Pilot boat',()=>({x:b.x,y:b.y,h:2,a:b.a,v:b.v*simSpeed}),b.len*2.6,10,TRAIL)]);},
    ()=>{const L=PLEASURE.L.filter(b=>b.v>1.5&&b.x>-1700&&b.x<2500);return pick(few(L).map(b=>chase(boatName(b),()=>PLEASURE.L.includes(b)&&b.x>-2300&&b.x<2800?{x:b.x,y:b.y,h:b.sail?(b.mast>.5?4:1.5):1.5,a:b.a,v:b.v*simSpeed}:null,b.sail?b.len*2:Math.max(15,b.len*2),11,TRAIL)));},
    ()=>{const L=CRAFT.filter(c=>c.v>3&&c.x>-150&&c.x<2700),q=L.filter(c=>c.kind!=='pwc');return pick(few(q.length&&Math.random()<.6?q:L).map(c=>chase(c.kind==='pwc'?'Jet ski off Port Beach':c.name+' off Port Beach and Leighton',()=>CRAFT.includes(c)&&c.x>-240&&c.x<2950?{x:c.x,y:c.y,h:1.2,a:c.a,v:c.v*simSpeed}:null,15,9,TRAIL,'Chase',0)));},
    ()=>{const f=a=>()=>AIR.includes(a)&&a.x>-2600&&a.x<3000&&a.y>-1900&&a.y<1900?{x:a.x,y:a.y,h:a.z+2,a:a.a,v:a.v*simSpeed}:null,L=AIR.filter(a=>a.z>20),r=L.includes(rescue)&&Math.random()<.6?[rescue]:few(L,3);return pick(r.map(a=>chase(a.name,f(a),a.len*3.4,9,TRAIL,'Chase',0)));},
    ()=>wild(),
    ()=>SKATE.n>1?ledge():null,
    ()=>PARKING.S.some(s=>s.kind==='car'&&(s.st==='out'||s.st==='back'||s.st==='in'))?parkView():null,
    ()=>{const o=DRONE.o,p=o.pilot;if(!DRONE.up)return null;return Math.random()<.35?orbit('Flying a drone from the beach',{x:p.x,y:p.y,h:1.2},9,9,null,'Orbit',0):pick([chase('Drone over the beach near Leighton',()=>DRONE.up?{x:o.x,y:o.y,h:o.z,a:o.a,v:o.v*simSpeed}:null,4.5,14,[[14,52],[150,105],[60,18]],'Chase',0)]);},
    ()=>pick(few(trucks).map(k=>chase('Port truck',()=>trucks.includes(k)?{x:k.x,y:k.y,h:2.5,a:Math.atan2(k.dy,k.dx),v:4}:null,32,14,TRAIL))),
    ()=>pick(few(RTV.filter(v=>(v.t==='car'||v.t==='van')&&v.v>5)).map(v=>chase('Traffic in Fremantle',road(v,1.5,()=>RTV),21,15,TRAIL)))];
  // a pod of dolphins or a flock of gulls. Whales and sharks have no view of their own (Malcolm, 29 Dec 2026)
  function wild(){
    const p=WILD.PODS[Math.floor(Math.random()*2)],F=WILD.FLOCKS.filter(f=>f.sp==='gull'&&WILD.birds.some(b=>b.f===f&&b.st!=='sit'));if(F.length&&Math.random()<.5){const f=F[Math.floor(Math.random()*F.length)];return orbit('Silver gulls',{x:f.x,y:f.y,h:f.z+2},f.r*1.7,12,null,'Wildlife');}
    return pick([chase(p.name,()=>({...WILD.podAt(p),h:0,v:p.v*simSpeed}),34,11,[[60,95],[110,70]],'Wildlife',0)]);}
  let vq=0;
  function vehicle(){for(let i=0;i<VEH.length;i++){const s=VEH[vq++%VEH.length]();if(s)return s;}return null;}

  /* ---------- preset views ---------- */
  // the ship to follow: one on the move, else the one alongside that was closest to sailing when last asked
  const toGo=s=>s.d.kind==='sail'?9:s.d.kind==='veh'?s.mode==='unload'?s.load-.32:0:s.mode==='load'?.9-s.load:.26+s.load;
  function target(){const m=ships.filter(sailing);return m.find(s=>s===(key&&key.s))||m[0]||(key&&ships.find(s=>s===key.s&&s.state==='work'))||ships.filter(s=>s.state==='work').sort((a,b)=>toGo(a)-toGo(b))[0]||null;}
  const stage=s=>!s?'':!under(s)?'work':s.near||s.call?'near':'way';
  function follow(){const s=target();key={s,g:stage(s)};if(!s)return still('harbour');
    const at=()=>ships.includes(s)?{x:s.x,y:s.y,h:Math.min(16,s.len*.07),a:s.a||0,v:(s.v||0)*simSpeed}:null,q=at(),n=nice(s.d.name),L=[],way=key.g==='way';
    const base={name:n+(way?s.state==='arrive'?' arriving':' departing':key.g==='near'?s.state==='arrive'?' berthing':' casting off':' alongside, next to sail'),note:'Following',at,size:s.len*(way?.85:1.05),skip:s.wid,p0:(way?9:14)*D,p1:(way?9:14)*D,k0:1,k1:1};
    if(way)for(const a of[-34,34,-55,55])L.push({...base,follow:true,o0:a*D,o1:a*D});else for(let i=0;i<24;i++){const a=i*15*D,e=Math.abs(Math.sin(a+Math.PI/4-(Math.PI/2-(s.a||0))));if(e>.5)L.push({...base,o0:a,o1:a});} // alongside: any clear angle that is not end-on
    return best(L,q)[1];}
  // an observer on the wharf beside a crane, eyes 1.7 m up. The head turns a little with the box on the hook; dragging looks around, scrolling or pinching narrows the view
  function worker(){const L=ships.filter(s=>s.state==='work'&&!s.call&&s.d.kind==='cont'),un=L.filter(s=>s.mode==='unload'),k=key&&key.s;return un.includes(k)?k:un.sort((a,b)=>b.load-a.load)[0]||(L.includes(k)&&k.load<.885?k:L.find(s=>s.load<.885)||L[0])||null;} // a ship still being worked before one waiting to sail
  const job=s=>s?nice(s.d.name)+(s.mode==='unload'?' unloading':' loading'):'waiting for the next container ship';
  // a pair of eyes: gaze() gives where they are, which way is ahead, and where to look by default (radians from ahead, and up)
  function eyes(o,low,gaze){let az=null,el=0,oa=0,oe=0,free=false,lens=0;
    const s=Object.assign(o,{eye:true,fixed:true,size:0,skip:0,turn(da,de){oa+=da;oe=Math.max(low-el,Math.min(1.3-el,oe+de));free=true;},zoom(f){lens=Math.max(22,Math.min(80,s.lens()*f));},lens:()=>lens||(H>W?76:64),
      look(dt){const g=gaze(dt);if(!g)return null;if(az===null){az=g.a;el=g.e;}if(!free){const m=1-Math.exp(-dt/.9);az+=wrap(g.a-az)*m;el+=(g.e-el)*m;}
        const A=g.head+az+oa,p=Math.max(low,Math.min(1.35,el+oe)),L=o.reach||40;return{q:{x:g.x+Math.cos(A)*Math.cos(p)*L,y:g.y+Math.sin(A)*Math.cos(p)*L,h:g.h+Math.sin(p)*L},yaw:behind(A),p:-p,d:L};},at(){const k=s.look(0);return k&&k.q;}});return s;}
  const craneFor=s=>{const b=s?s.berth:berths.find(v=>v.id==='CT2');return cranes.filter(v=>v.b===b).sort((p,q)=>Math.abs(p.cx-b.x)-Math.abs(q.cx-b.x))[0];};
  // the operator's cab hangs behind the trolley and travels with it, facing the water. Eyes follow the box down through the glass floor. CAB matches the cab in vessels.js: [metres below the boom, metres behind the trolley]
  const CAB=[3.45,4.55];
  function cab(){const s=worker();key={s,g:s&&s.mode};const c=craneFor(s),E0=-.62;
    return eyes({name:job(s),note:'Crane cab',crane:c,reach:16,door:()=>({x:c.cx+14,y:trolleyZ(c)-CAB[1],h:HB-CAB[0]})},-1.48,()=>{const h=HB-CAB[0],z=trolleyZ(c),drop=h-(c.sy===undefined?h-3:c.sy+2),e=-Math.atan2(drop,CAB[1]);
      return{x:c.cx,y:z-CAB[1],h:h-GY,head:Math.PI/2,a:0,e:s?(calm?-.85:E0+(e-E0)*.8):-.3};});}
  // through the Whalers Tunnel on foot, there and back (whalers.js)
  // across Cantonment Street from the Woolstores ledge, moving along with whoever is skating it (3d/skaters.js)
  // Ricky and his motorbike, up and down the coast (rtRicky in the page). The camera swings slowly from behind one shoulder to beside him. While he turns round off the map it waits where he left
  let rider={x:-520,y:1700,h:1.2,a:-1.2,v:0};
  function ricky(){let ph=-.6;return{name:'Ricky riding the coast',note:'Ride along',follow:true,at:()=>{const v=RICKY.v,r=v&&!v.dead&&roadPos(v);if(r)rider={x:r.x,y:r.y,h:r.z+1.1,a:v.ang,v:(v.v||0)*simSpeed};else rider={...rider,v:0};return rider;},size:H>W?6.4:7.2,skip:4,p0:13*D,p1:13*D,k0:1,k1:1,o0:48*D,o1:48*D,spun:0,lap(dt){if(from||calm)return;ph+=dt*TAU/64;this.spun=.55*(Math.sin(ph)-Math.sin(-.6));}};}
  // a bay in a Fremantle car park: people getting out and walking off, or coming back and driving away (parking.js). It stays with the one bay, where things then happen a little sooner
  function parkView(){const s=PARKING.worth(),v=nearby(['Coming and going in a Fremantle car park',s.x,s.y,1.1,13,20,wrap(-s.a+1.2)/D]),at=v.at;v.at=()=>{PARKING.watch(s);return at();};v.note='Car park';return v;}
  function ledge(){return{name:'Woolstores skate ledge',note:'Follow',at:()=>SKATE.look(),fixed:true,size:H>W?7.4:7.6,skip:12,p0:15*D,p1:15*D,k0:1,k1:1,o0:-57*D,o1:-15*D};}
  function walk(){const go=stroll(calm);return eyes({name:'Whalers Tunnel',note:'Walking through',id:'tunnel',door:()=>{const o=go(0).outside;return{x:o.x,y:o.y,h:GY+10};}},-1.1,go);}
  function dock(){const s=worker();key={s,g:s&&s.mode};const c=craneFor(s);
    const y=QN-5,h=1.7,A0=Math.atan2(4,-31),E0=14*D; // at the water's edge, clear of the straddle carriers' way out
    return eyes({name:job(s),note:'Dockside'},-.3,()=>{const x=c.cx+33,dx=c.cx-x,dz=c.sz-y,on=!calm&&c.sz!==undefined&&c.raise<.2;
      return{x,y,h,head:A0,a:on?wrap(Math.atan2(dz,dx)-A0)*.45:0,e:E0+(on?(Math.atan2(c.sy+1-GY-h,Math.hypot(dx,dz))-E0)*.32:0)};});}
  /* The captain's eyes. Under way she is conned from the wheelhouse windows; berthing, casting off and alongside, from the bridge wing on the wharf side.
     Positions are in the ship's own frame and match the bridges in vessels.js: [metres forward of midships, height above the water, metres out to the wing] */
  const BRIDGE={cont:(L,W)=>[-L/2+33.4,30.3,W/2-.9,-L/2+29.5],gen:(L,W)=>[-L/2+22.8,25.4,W/2-1.1,-L/2+19.2],bulk:(L,W)=>[-L/2+22.8,24.9,W/2-1.1,-L/2+19.2],veh:(L,W)=>[L/2-25.2,33.4,W/2-.6],cruise:(L,W)=>[L/2-68.5,38,W/2-1],sail:L=>[-L/2+1.6,5.6,1.4]};
  function bridge(){const s=target();key={s,g:stage(s)};if(!s)return still('harbour');const near=key.g!=='way',p=(BRIDGE[s.d.kind]||BRIDGE.gen)(s.len,s.wid),b=s.berth;
    const w=Math.sign((b.side==='N'?-1:1)*Math.cos(b.a||0))||1,X=near&&p[3]!==undefined?p[3]:p[0],Z=near?w*p[2]:0; // w: which side the wharf will be on
    return eyes({name:nice(s.d.name)+(key.g==='way'?s.state==='arrive'?' arriving':' departing':key.g==='near'?s.state==='arrive'?' berthing':' casting off':' alongside, next to sail'),note:'On the bridge'},-1.1,()=>{if(!ships.includes(s))return null;const a=s.a||0,c=Math.cos(a),n=Math.sin(a);
      return{x:s.x+X*c-Z*n,y:s.y+X*n+Z*c,h:p[1]+(near?0:1.1)-GY+(s.hv||0),head:a,a:near?w*.42:0,e:near?-.24:-.07};});}
  /* ---------- the tugs and the pilot boat: a slow lap round each, and the view from the helm ---------- */
  const pilotBoat=()=>boats.find(b=>b.pilot),TUGRANK={swing:0,shift:0,push:0,draw:1,tow:1,escort:2,part:2,slip:3,go:4,wait:4,hold:5,back:6,home:9};
  // the tug to watch: stay with the one on screen until she is back on her berth, then take the busiest
  function tugNow(){const k=key&&tugs.includes(key.s)?key.s:null;if(k&&k.ph!=='home')return k;const b=[...tugs].sort((p,q)=>TUGRANK[p.ph]-TUGRANK[q.ph])[0];return k&&b.ph==='home'?k:b;}
  function craftName(v){if(v.dir)return boatName(v);if(v.pilot){const n=v.s?nice(v.s.d.name):'',o=v.s&&v.s.state==='depart';return'Pilot boat'+({home:' at Victoria Quay',out:' heading out to '+n,wait:' waiting for '+n,round:' coming up on '+n,board:o?', pilot leaving '+n:', pilot boarding '+n,clear:' standing off',hold:' waiting for a clear channel',back:' heading home'}[v.ph]||'');}const s=v.s,n=s?nice(s.d.name):'',at={stern:', fast astern',shoulder:', at the shoulder',quarter:', off the quarter'}[v.role]||'';return'Harbour tug'+({home:' at Victoria Quay',go:n?' heading out to '+n:'',wait:n?' waiting for '+n:'',tow:(v.ln&&v.ln.on&&v.ln.st!=='fast'?' making fast to '+n:' bringing in '+n)+at,swing:' swinging '+n+at,shift:' moving round '+n,push:' pushing '+n+' alongside',slip:' letting go of '+n,draw:(v.ln&&v.ln.on&&v.ln.st!=='fast'?' making fast to '+n:' drawing '+n+' off'),part:' letting go of '+n,escort:' following '+n+' out',hold:' waiting for a clear channel',back:' heading home'}[v.ph]||'');}
  // is another hull in the way when looking at craft v from this side? [list, height]
  function hidden(v,yaw,p,R,h){const f=Math.PI/4+yaw,dx=Math.sin(f),dy=Math.cos(f),t=Math.tan(p);
    for(const[L,top]of[[ships,46],[anchored,46],[ferries,12],[tugs,13],[boats,8],[PLEASURE.L,8]])for(const w of L){if(w===v||w.vis===false)continue;const X=w.x-v.x,Y=w.y-v.y,r=w.len/2+R+10;if(X*X+Y*Y>r*r)continue;const c=Math.cos(w.a||0),n=Math.sin(w.a||0);
      for(let d=v.len*.45;d<=R;d+=3){if(h+d*t>top)break;const a=dx*d-X,b=dy*d-Y;if(Math.abs(a*c+b*n)<w.len/2+5&&Math.abs(b*c-a*n)<w.wid/2+5)return true;}}
    return false;}
  // a lap every 70 seconds. The camera swings back the other way rather than pass through a ship alongside
  function around(v,y0=Math.random()*TAU){const P=v.pilot,B=!!v.dir,size=B?Math.max(13,v.len*(v.sail?1.9:1.6)):v.len*(P?1.45:2.1),p=(P?11:B?16:15)*D,h=P?2.5:B?v.sail?4.2:1.4:5,R=()=>fit(size)*Math.cos(p)+4,bad=a=>hidden(v,a,p,R(),h);let dir=1,w=0;
    const way=a=>{for(let i=1;i<=18;i++)for(const s of[dir,-dir])if(!bad(a+s*i*10*D))return s*i*10*D;return 0;}; // nearest clear angle
    if(bad(y0))y0+=way(y0);
    return{name:craftName(v),title:()=>craftName(v),note:'Orbit',at:()=>B&&!PLEASURE.L.includes(v)?null:({x:v.x,y:v.y,h:h-GY+(v.hv||0)*.5,a:v.a}),size,skip:v.len*.6,p0:p,p1:p,k0:1,k1:1,o0:y0,o1:y0,spun:0,
      lap(dt){const a=y0+this.spun;let want=calm?0:dir*TAU/70;if(bad(a)){const g=way(a);if(g){dir=Math.sign(g);want=dir*.8;}}else if(bad(a+dir*.3)){dir=-dir;want=bad(a+dir*.3)?0:dir*(calm?0:TAU/70);}
        w+=(want-w)*(1-Math.exp(-dt/.7));this.spun+=w*dt;}};}
  // eye positions match the wheelhouses in vessels.js: [metres forward of midships, height above the water, metres to starboard]
  const HELM={tug:[2.2,10.3,0],pilot:[-.15,3.75,0]};
  function deck(v){const P=v.pilot,[X,Y,Z]=HELM[P?'pilot':'tug'];
    return eyes({name:craftName(v),title:()=>craftName(v),note:'On board',id:P?'pilotdeck':'tugdeck',aboard:v,reach:16,door:()=>{const c=Math.cos(v.a),n=Math.sin(v.a),f=X+(P?4:5);return{x:v.x+f*c,y:v.y+f*n,h:Y+.5+(v.hv||0)};}},-1.1,()=>{const a=v.a,c=Math.cos(a),n=Math.sin(a),s=!P&&v.s;let b=0,e=P?-.06:-.1;
      if(!P){if(v.line){b=wrap(Math.atan2(v.line[1]-v.y,v.line[0]-v.x)-a);e=-.02;}else if(v.ph==='push'||v.ph==='shift')e=.04;else if(v.ph==='escort'&&s)b=wrap(Math.atan2(s.y-v.y,s.x-v.x)-a)*.45;} // watch the line, or the ship she is minding
      return{x:v.x+X*c-Z*n,y:v.y+X*n+Z*c,h:Y-GY+(v.hv||0),head:a,a:b,e};});}
  /* private boats: the one to watch is a yacht at work on her mast, or the nearest to the middle of the harbour. She is kept until she has gone */
  function boatName(b){const out=b.dir==='out';return b.name+(b.hold>0?out?' raising her mast after the bridges':' lowering her mast for the bridges':b.v<.3?' waiting for the harbour to clear':b.sail&&b.set>.5?out?' sailing out to sea':' sailing home':out?' heading out to the ocean':' heading up the river');}
  function boatNow(){const L=PLEASURE.L,k=key&&L.includes(key.s)?key.s:null;if(k)return k;const mid=b=>Math.abs(b.x+300)+(b.hold>0?-2500:0)-(b.sail?250:0)+(b.v<.3&&!(b.hold>0)?500:0);return L.filter(b=>b.x>-2300&&b.x<2600).sort((p,q)=>mid(p)-mid(q))[0]||null;}
  function boat(){const b=boatNow();if(!b)return null;key={s:b};return around(b,cam.yaw);}
  function craft(id){if(id==='boat'){const s=boat();if(s)return s;key=null;return{...still('entrance'),name:'no private boats out just now',note:'Harbour entrance'};}const v=id[0]==='t'?tugNow():pilotBoat();key={s:v};return id.endsWith('deck')?deck(v):around(v,cam.yaw);}
  // to and fro across the road from a building, in just under a minute
  function front(l){const[name,A,B,h,P,Q]=l;let ph=0;return eyes({name,note:'From across the street'},-1.1,(dt=0)=>{if(dt&&!calm&&!from)ph+=Math.min(.1,dt)*TAU/56;const u=.5-.5*Math.cos(ph+.5),m=(a,b)=>a+(b-a)*u,x=m(A[0],B[0]),y=m(A[1],B[1]),dx=m(P[0],Q[0])-x,dy=m(P[1],Q[1])-y;
      return{x,y,h:h+lift(x,y),head:Math.atan2(dy,dx),a:0,e:Math.atan2(m(P[2],Q[2])-h,Math.hypot(dx,dy))};});}
  // round and round one place, a lap every 80 seconds
  function circle(name){const l=Array.isArray(name)?name:LANDMARKS.find(v=>v[0]===name),q={x:l[1],y:l[2],h:l[3]+lift(l[1],l[2])},p=l[5]*D,d=fit(l[4]*1.1);
    let y0=cam.yaw,c0=9;for(let i=0;i<24;i++){const a=cam.yaw+(i%2?1:-1)*Math.ceil(i/2)*15*D,c=see(q,a,p,d,l[4]*.55)-p+Math.ceil(i/2)*.012;if(c<c0){c0=c;y0=a;}} // start from the nearest side with a clear, low view
    if(l[6]!==undefined)y0=l[6]*D; // or from the side it asks for
    return{name:l[0],note:'Orbit',at:()=>q,size:l[4]*1.1,skip:l[4]*.55,p0:l[5]*D,p1:l[5]*D,k0:1,k1:1,o0:y0,o1:y0,spin:calm?0:TAU/80,spun:0};}
  // close round a statue or memorial: a full lap a minute if nothing is in the way at that height, otherwise to and fro across the widest clear side, never through a tree or a wall
  function nearby(l){const size=l[4]*(H>W&&l[5]<=10?.8:1.2),q={x:l[1],y:l[2],h:l[3]-size*.05+lift(l[1],l[2])}, // a little low in aim, so the player and the menus do not cover the foot of it
      d=fit(size),N=72,own=Math.min(3,l[4]*.42),face=l[6]*D,reach=d+14,R=[];
    // trees one by one: the height grid is too coarse for small ones, and takes the ground under a high crown for solid. CROWN: where the leaves start, as a share of the height, in the order of KINDS in trees.js
    const CROWN=[.1,.28,.36,.18,.34,.15,.5,0,.4,.36];trees.forEach((L,i)=>{for(const t of L)if(Math.hypot(t.x-q.x,t.z-q.y)<reach+t.r)R.push({x:t.x,z:t.z,r:t.r,a:t.y+t.h*CROWN[i],b:t.y+t.h});});
    for(const k in SIGNS)if(Array.isArray(SIGNS[k]))for(const v of SIGNS[k])if(Array.isArray(v)&&Math.hypot(v[0]-q.x,v[1]-q.y)<reach)R.push({x:v[0],z:v[1],r:.55,a:0,b:GY+lift(v[0],v[1])+6}); // signs and traffic lights
    for(const v of BUSSTOPS)if(v&&v.s&&Math.hypot(v.s[0]-q.x,v.s[1]-q.y)<reach)R.push({x:v.s[0],z:v.s[1],r:2.7,a:0,b:GY+lift(v.s[0],v.s[1])+3}); // bus shelters
    for(const v of LIGHTS)if(Math.hypot(v[0]-q.x,v[1]-q.y)<reach)R.push({x:v[0],z:v[1],r:.3,a:0,b:GY+lift(v[0],v[1])+14});
    const leaf=(x,y,h,m)=>R.some(t=>{const e=Math.hypot(x-t.x,y-t.z);return e<.9+m&&h<t.b||e<t.r*1.05+m&&h>t.a-m&&h<t.b+m;}),under=(x,y)=>R.some(t=>Math.hypot(x-t.x,y-t.z)<t.r+5);
    const block=(x,y,h,m)=>leaf(x,y,h,m)||top(x,y)>h&&!(under(x,y)&&!inBld(x,y))||inBld(x,y)&&h<GY+lift(x,y)+9;
    const open=(yaw,p)=>{const f=Math.PI/4+yaw,c=Math.cos(p),dx=Math.sin(f)*c,dy=Math.cos(f)*c,s=Math.sin(p),h0=GY+q.h;for(let r=own;r<d;r+=.7)if(r*c>own&&block(q.x+dx*r,q.y+dy*r,h0+s*r+.2,.15))return false;
      const X=q.x+dx*d,Y=q.y+dy*d,h=h0+s*d;for(let a=0;a<8;a++)if(block(X+Math.cos(a*TAU/8)*1.7,Y+Math.sin(a*TAU/8)*1.7,h-.6,.6))return false;return h>GY+lift(X,Y)+(nearRoad(X,Y,1.2)?4.6:.7);}; // over a road, above the roof of a bus
    let best=null;for(let k=0;k<7&&(!best||best.n<(k<5?12:5));k++){const p=(l[5]+k*6)*D,raw=Array.from({length:N},(_,i)=>open(i*TAU/N,p)),ok=raw.map((_,i)=>[-2,-1,0,1,2].every(j=>raw[(i+j+N)%N]));if(ok.every(Boolean)){if(!best||k<3)best={p,n:N};break;}
      for(let i=0;i<N;i++)if(ok[i]&&!ok[(i+N-1)%N]){let n=1;while(ok[(i+n)%N])n++;if(!best||n>best.n*(best.p===p?1:1.5))best={p,n,a:i*TAU/N,b:(i+n-1)*TAU/N};}}
    const s={name:l[0],note:'Orbit',near:true,at:()=>q,size,skip:own,fixed:true,p0:l[5]*D,p1:l[5]*D,k0:1,k1:1,o0:face,o1:face,spun:0};if(!best)return circle(l);s.p0=s.p1=best.p;s.arc=best.n===N?360:Math.round((best.b-best.a)/D);
    if(best.n===N){s.spin=calm?0:TAU/60;return s;}
    const m=(best.a+best.b)/2,w=Math.max(.02,(best.b-best.a)/2-.03),off=Math.max(-w,Math.min(w,wrap(face-m)));let ph=Math.asin(off/w);s.o0=s.o1=m+off;s.lap=dt=>{if(from||calm)return;ph+=dt*Math.min(.6,TAU/60/w);s.spun=w*Math.sin(ph)-off;};return s;}
  function still(id){const v=PRESETS.find(p=>p[0]===id),tall=v[8]&&H>W,p=(tall?v[9]:v[7])*D,q={x:v[2],y:v[3],h:v[4]+lift(v[2],v[3])};return{at:()=>q,size:tall?v[8]:v[5],wide:!v[5],skip:0,fixed:true,p0:p,p1:p,k0:1,k1:1,o0:v[6]*D,o1:v[6]*D};}
  function hold(id){drop();const was=shot;on=false;idle=null;fly=free=null;held=id;key=/^(ship|dock|crane|bridge|tug|pilot|boat)/.test(id)?key:null;shot=id==='ship'?follow():id==='bridge'?bridge():id==='dock'?dock():id==='crane'?cab():id==='tunnel'?walk():id==='woolies'?ledge():id==='parking'?parkView():id==='ricky'?ricky():FRONTS[id]?front(FRONTS[id]):CLOSE[id]?(Array.isArray(CLOSE[id])?nearby:circle)(CLOSE[id]):LAPS[id]?circle(LAPS[id]):/^(tug|pilot|boat)/.test(id)?craft(id):still(id);t=0;const q=shot.at(0);shot.head=q.a||0;shot.pitch=shot.ride=null;shot.hold=q;
    if(calm){from=null;fade=1;}else{from=depart(was,1.5);fade=0;}show();}

  /* ---------- running order ---------- */
  const ORDER=['roam','ship','land','veh','roam','land','ship','veh'],MAKE={roam,ship,land,veh:vehicle};
  let hers=false;const go=k=>MAKE[k]()||land();
  function plan(){// while a ship is on the move every second view is hers, with the rest of the port in between
    if(!first&&!hers&&ships.some(sailing)){hers=true;return go('ship');}
    hers=false;let k=ORDER[turn++%ORDER.length];if(k==='ship'&&ships.some(sailing))k=ORDER[turn++%ORDER.length];if(k==='ship')hers=true;return go(k);}
  const isCut=s=>{const q=s.at(0);return!(q&&Math.hypot(q.x-cam.x,q.y-cam.y)<450&&fit(s.size)*zoomOf(s,0)<900);};
  // the views shown so far, so the visitor can step back through them and forward again
  const hist=[];let hi=-1;const alive=s=>{const q=s.at(0);return q&&isFinite(q.x);},fresh=s=>{s.gone=false;s.hold=s.pitch=s.ride=null;return s;};
  function ahead(){while(hi<hist.length-1){const s=hist[++hi];if(alive(s))return fresh(s);}const s=plan();hist.push(s);if(hist.length>40)hist.shift();hi=hist.length-1;return s;}
  function drop(){if(up){up=null;hi--;}} // the next view is lined up just before it is needed: put it back
  function back(){drop();let k=hi-1;while(k>=0&&!alive(hist[k]))k--;if(k>=0)hi=k;if(hi<0||!alive(hist[hi]))return ahead();return fresh(hist[hi]);}
  function begin(to,asked){if(to)up=null;const s=to||up||ahead(),q=s.at(0),was=shot;up=null;shot=s;t=0;s.head=q?q.a||0:0;s.pitch=s.ride=null;s.hold=null;
    if(asked&&!calm||!was||!isCut(s)){from=depart(was,2.4);fade=0;}else{from=null;fade=1;} // near by, or asked for with next or previous: fly there; on the tour's own changes further off: dip to dark and cut
    show();}
  /* ---------- keeping a chase shot steady ---------- */
  // one step of a spring that settles without bouncing: o[k] is the value, o[k+'v'] its speed; tv is the speed of the target, so nothing trails behind at a steady pace
  const spring=(o,k,to,tv,w,dt)=>{const v=k+'v';o[v]=((o[v]||0)+dt*(w*w*(to-o[k])+2*w*tv))/(1+2*w*dt+w*w*dt*dt);o[k]+=o[v]*dt;};
  // the camera rides on this point rather than on the vehicle itself, so a hard stop, a kink in a lane or a step on to a bridge moves the vehicle in the picture and not the whole picture
  function ride(s,q,dt){const r=s.ride;if(!r||Math.hypot(q.x-r.x,q.y-r.y)>60){s.ride={x:q.x,y:q.y,h:q.h,lx:q.x,ly:q.y,lh:q.h,head:s.head,n:0};return q;}
    if(dt>0){const top=60*Math.max(1,simSpeed),vx=clamp((q.x-r.lx)/dt,-top,top),vy=clamp((q.y-r.ly)/dt,-top,top),vh=clamp((q.h-r.lh)/dt,-top/12,top/12); // faster than any vehicle is a step, to be eased over
      r.lx=q.x;r.ly=q.y;r.lh=q.h;
      if(!r.n++){r.xv=vx;r.yv=vy;r.hv=vh;r.x=q.x;r.y=q.y;r.h=q.h;}else{spring(r,'x',q.x,vx,4,dt);spring(r,'y',q.y,vy,4,dt);spring(r,'h',q.h,vh,3,dt);}
      spring(r,'head',r.head+wrap((q.a||0)-r.head),0,2,dt);s.head=r.head;}
    return{...q,x:r.x,y:r.y,h:r.h};}
  // rise in good time for something in the way, and stay up until the view has been clear for a second, so the camera does not bob between one building and the next
  function rise(s,p,dt){if(s.pitch===null){s.pitch=s.top=p;s.pitchv=s.low=0;return;}
    if(p>=s.top){s.top=p;s.low=0;}else if((s.low+=dt)>1)s.top+=(p-s.top)*(1-Math.exp(-dt/1.2));
    spring(s,'pitch',s.top,0,3.6+10*Math.max(0,s.top-s.pitch),dt);} // the more there is to clear, the quicker it goes up
  function apply(dt){
    const s=shot,u=held?0:Math.min(1,t/every);let q=s.at(u);if(!q||!isFinite(q.x)){if(s.hold&&t<every-.4&&!s.gone){s.gone=true;t=every-.4;}q=s.hold;if(!q){begin();return;}}s.hold=q;
    if(s.follow)if(s.path)s.head+=wrap((q.a||0)-s.head)*(1-Math.exp(-dt/.2));else q=ride(s,q,dt);
    const k=s.eye?s.look(dt):pose(s,q,u,s.head);if(s.eye)q=k.q;if(s.spin&&!from)s.spun+=s.spin*dt;if(s.lap)s.lap(dt);if(s.title){const n=s.title();if(n!==s.name){s.name=n;show();}}if(s.spun)k.yaw+=s.spun;let d=k.d;if(s.wide){const c={...cam};mine=true;fitRaw();mine=false;d=H/(2*TAN*S0*cam.z)*zoomOf(s,u);Object.assign(cam,c);}
    // look along the way as well, so the camera has risen before a building gets in between
    let p=s.fixed?k.p:see(q,k.yaw,k.p,d,s.skip);if(s.follow&&q.v)p=Math.max(p,see({x:q.x+Math.cos(q.a)*q.v,y:q.y+Math.sin(q.a)*q.v,h:q.h},k.yaw,k.p,d,s.skip));
    if(s.eye)s.pitch=p;else rise(s,p,dt);
    const to={x:q.x,y:q.y,z:H/(2*TAN*S0*d),yaw:k.yaw,pitch:s.pitch,h:GY+q.h,fov:s.eye?s.lens():LENS};
    if(from){if(!from.R)s.v0=!s.eye&&q.v?[Math.cos(q.a)*q.v,Math.sin(q.a)*q.v]:null;const w=along(from,to,s,dt);if(w)return put(w);from=null;}
    put(to);}

  /* ---------- handing over ---------- */
  function start(to,asked){drop();on=true;held=key=null;idle=null;fly=free=null;begin(to,asked);show();}
  function stop(wait){drop();if(from||free)level();free=null;on=false;held=key=shot=from=null;fade=0;idle=wait?60:null;show();} // after a touch the auto camera takes over again once left alone for a minute; after a chosen view it waits to be asked
  const flyRaw=window.flyTo,fitRaw=window.fit;
  window.flyTo=(x,y,z,yaw,p)=>{const was=shot;stop(false);if(calm){flyRaw(x,y,z,yaw,p);return;} // places chosen from the menu
    const c={x,y,z:yaw===undefined?z*1.9:z,yaw:yaw===undefined?cam.yaw:yaw,pitch:p===undefined?Math.max(.2,Math.min(cam.pitch,26*D)):p,fov:LENS},d=H/(2*TAN*S0*c.z);if(p===undefined)c.pitch=see({x,y,h:lifted(c)-GY},c.yaw,c.pitch,d,40);c.h=lifted(c);
    // the page's own record of the flight: following a bus, train or animal moves its x1 and y1 along, and clearing it calls the flight off
    fly={x0:cam.x,y0:cam.y,z0:cam.z,w0:cam.yaw,p0:cam.pitch,x1:x,y1:y,z1:c.z,w1:c.yaw,p1:c.pitch,get t(){return 0;},set t(v){}};free={F:depart(was,1.5),to:c,fly};};window.fit=()=>{if(!mine)stop(false);fitRaw();};
  const eye=()=>held&&shot&&shot.eye; // on the wharf the visitor turns their head instead of moving the camera
  const touch=()=>{if(pin){pin='';address();}if(free){free=fly=null;level();}if(eye())return;if(on&&shot&&shot.id){key={s:shot.aboard};hold(shot.id);return;} // on board during the tour: stay there and look around
    if(on||idle!==null)stop(true);else if(held)stop(false);};
  // a tap or left click moves on to the next view; a drag or a second finger takes over the camera
  let px=0,py=0,tap=0,swallow=false;cv.addEventListener('pointerdown',e=>{px=e.clientX;py=e.clientY;tap=e.button===0&&!ptrs.size&&!e.shiftKey&&!e.ctrlKey?performance.now():0;if(swallow){tap=0;swallow=false;}if(ptrs.size)touch();},true);
  cv.addEventListener('pointerup',e=>{const t=tap;tap=0;if(!t||performance.now()-t>=600)return;const m=Math.hypot(e.clientX-px,e.clientY-py);if(window.HUNT&&HUNT.on){if(m<=10)HUNT.tap(e.clientX,e.clientY);return;}if(m<=5){if(open){shut();return;}selectShip(null);step(1);}});cv.addEventListener('pointercancel',()=>{tap=0;});
cv.addEventListener('pointermove',e=>{if(tap&&Math.hypot(e.clientX-px,e.clientY-py)>(window.HUNT&&HUNT.on?10:5))tap=0;if(eye()&&ptrs.has(e.pointerId)){const o=ptrs.get(e.pointerId),r=shot.lens()*D/H;if(ptrs.size>1){const z=[...ptrs].find(v=>v[0]!==e.pointerId)[1];shot.zoom(Math.hypot(o.x-z.x,o.y-z.y)/Math.max(20,Math.hypot(e.clientX-z.x,e.clientY-z.y)));}else if(Math.hypot(e.clientX-px,e.clientY-py)>5)shot.turn(-(e.clientX-o.x)*r,(e.clientY-o.y)*r);return;}
    if(e.buttons&&(Math.hypot(e.clientX-px,e.clientY-py)>5))touch();},true);cv.addEventListener('wheel',e=>{if(eye())shot.zoom(Math.exp(e.deltaY*.0012));else touch();},{capture:true,passive:true});
  // in a picture strip the arrow keys go along the pictures, and never reach the camera
  addEventListener('keydown',e=>{const l=open&&open.film;if(!l||!l.contains(e.target)||!/^(Arrow(Left|Right)|Home|End)$/.test(e.key))return;e.preventDefault();e.stopImmediatePropagation();const B=[...l.children],i=B.indexOf(e.target);
    const b=B[e.key==='Home'?0:e.key==='End'?B.length-1:clamp(i+(e.key==='ArrowLeft'?-1:1),0,B.length-1)];if(b){b.focus({preventScroll:true});centre(open,b);}},true);
  const KEYS={ArrowLeft:[-.1,0],ArrowRight:[.1,0],ArrowUp:[0,.08],ArrowDown:[0,-.08],q:[-.1,0],e:[.1,0],PageUp:[0,.08],PageDown:[0,-.08],'+':.88,'=':.88,'-':1.13};
  addEventListener('keydown',e=>{const k=KEYS[e.key];if(!eye()||e.target.tagName==='INPUT'||!k)return;e.preventDefault();e.stopImmediatePropagation();if(k.length)shot.turn(...k);else shot.zoom(k);},true);
  addEventListener('keydown',e=>{if(e.target.tagName!=='INPUT'&&/^(Arrow|Page|Home$|[qQeE+=-]$)/.test(e.key))touch();},true);
  document.getElementById('mvlist').addEventListener('click',()=>stop(false),true);

  /* ---------- the row of menus ---------- */
  const row=document.getElementById('camRow'),panel=document.getElementById('camMenu'),cap=document.getElementById('camCap'),btn={};
  const PAUSE='<svg viewBox="0 0 16 16" width="14" height="14" fill="currentColor" aria-hidden="true"><path d="M3 2h4v12H3zM9 2h4v12H9z"/></svg>',PLAY='<svg viewBox="0 0 16 16" width="14" height="14" fill="currentColor" aria-hidden="true"><path d="M3 1.5 14 8 3 14.5z"/></svg>';
  // the player: previous, play or pause, next. On a preset view it steps along the row; otherwise it steps through the auto camera's tour, starting it if need be
  const bar=document.getElementById('camPlay'),pp=bar.querySelector('.go');
  const step=n=>{if(held){const i=PRESETS.findIndex(v=>v[0]===held),v=PRESETS[(i+n+PRESETS.length)%PRESETS.length];hold(v[0]);}else{const s=n<0?back():undefined;if(on)begin(s,true);else start(s,true);}};
  bar.querySelector('.pv').onclick=()=>step(-1);bar.querySelector('.nx').onclick=()=>step(1);
  pp.onclick=()=>{if(on)stop(false);else start();};
  const button=(into,label,go)=>{const b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=go;into.appendChild(b);return b;};
  // each parent opens its list above the row; choosing a view, tapping elsewhere or Escape closes it
  let open=null;const menus=MENUS.map(([label,head,ids],i)=>{
    const m={ids,head,slug:menuSlug(i),b:button(row,label,()=>open===m?shut():unfold(m)),list:document.createElement('div')};
    m.b.className='par';m.b.setAttribute('aria-expanded','false');m.b.setAttribute('aria-controls','camMenu'+i);
    m.list.id='camMenu'+i;m.list.className='camList'+(ids.length>8?' many':'');m.list.hidden=true;m.list.setAttribute('role','group');m.list.setAttribute('aria-label',head);
    const h=document.createElement('div');h.className='camHead';h.appendChild(m.say=document.createElement('span')).textContent=head;m.list.appendChild(h);
    const l=m.link=document.createElement('button');l.type='button';l.className='ln';l.innerHTML=bar.querySelector('.ln').innerHTML;l.title='Copy link to this menu';l.setAttribute('aria-label',l.title);l.onclick=()=>copy(l);h.appendChild(l); // the open list can cover the player and its link button
    if(STRIPS.includes(label)){ // pictures: the strip stays open, so one place after another can be visited. Swiping never moves the camera, only choosing does
      m.list.className='camList pics';const f=m.film=document.createElement('div');f.className='film';m.list.appendChild(f);
      for(const id of ids){const b=btn[id]=button(f,'',()=>{m.picked=true;hold(id);}),s=document.createElement('span');s.textContent=PRESETS.find(v=>v[0]===id)[1];const v=(window.THUMBS||{})[id];
        if(v){const g=new Image(132,82);g.alt='';g.loading='lazy';g.decoding='async';g.draggable=false;g.dataset.src='/3d/thumbs/'+id+'.jpg?v='+v;b.appendChild(g);}b.appendChild(s);}
      f.addEventListener('wheel',e=>{if(Math.abs(e.deltaY)<=Math.abs(e.deltaX)||e.ctrlKey)return;e.preventDefault();f.scrollLeft+=e.deltaY*(e.deltaMode?32:1);},{passive:false});} // a mouse wheel goes along the strip
    else for(const id of ids)btn[id]=button(m.list,PRESETS.find(v=>v[0]===id)[1],()=>{shut();hold(id);m.b.focus({preventScroll:true});});
    panel.appendChild(m.list);return m;});
  const nav=row.parentNode,place=()=>{if(!open)return;const a=nav.getBoundingClientRect(),r=open.b.getBoundingClientRect(),w=open.list.offsetWidth;open.list.style.left=open.film?(document.documentElement.clientWidth-w)/2-a.left+'px':Math.max(0,Math.min(a.width-w,r.left+r.width/2-a.left-w/2))+'px';};
  const centre=(m,b,jump)=>m.film.scrollTo({left:b.offsetLeft-(m.film.clientWidth-b.offsetWidth)/2,behavior:jump||calm?'auto':'smooth'});
  function shut(){if(!open)return;open.picked=false;open.list.hidden=true;open.b.setAttribute('aria-expanded','false');open=null;document.body.classList.remove('cam-open','cam-pics');address();}
  function unfold(m){shut();open=m;m.list.hidden=false;m.b.setAttribute('aria-expanded','true');document.body.classList.add('cam-open');row.scrollLeft=m.b.offsetLeft-(row.clientWidth-m.b.offsetWidth)/2;const c=m.ids.includes(held)&&btn[held];
    if(m.film){document.body.classList.add('cam-pics');for(const g of m.film.querySelectorAll('img[data-src]')){g.src=g.dataset.src;delete g.dataset.src;}place();if(c)centre(m,c,true);address();return;} // nothing is downloaded until the strip is first opened, and then only the pictures near the screen
    place();m.list.scrollTop=c?c.offsetTop-m.list.clientHeight/2:0;address();}
  addEventListener('resize',place);
  addEventListener('pointerdown',e=>{if(!open||nav.contains(e.target)||(open.film&&e.target===cv))return;shut();if(e.target===cv)swallow=true;},true); // a tap on the port that closes a menu does not also change the view. A picture strip stays while the camera is dragged; a tap closes it (pointerup, above)
  addEventListener('keydown',e=>{if(e.key==='Escape'&&open){const b=open.b;shut();b.focus({preventScroll:true});e.stopImmediatePropagation();}},true);
  /* ---------- permalinks ---------- */
  // the address bar always holds the link to the view on screen, or to the parent menu while one is open, so a bookmark or the browser's own share button works. replaceState, so Back still leaves the page. pin: the link to a camera position the visitor copied or arrived by, until the camera moves
  let pin='',said='',hush;const TITLE=document.title,link=bar.querySelector('.ln'),live=document.getElementById('camSay');
  function address(){if(ready<2||window.HUNTSITE)return;const m=open&&!(open.picked&&held)?open:null,h=m?'#'+m.slug:held?'#'+slugOf(held):pin;document.title=m?m.head+' | Freoport':held?PRESETS.find(v=>v[0]===held)[1]+' | Freoport':TITLE;
    if(h!==location.hash&&(h||wanted(location.hash)))try{history.replaceState(history.state,'',location.pathname+location.search+h);}catch(e){}}
  // the camera as it stands, in the form it settles into once let go, so the link opens on the same picture
  function here(){const E=eyeOf(cam);if(E.pitch>.12)for(let i=0;i<6;i++)E.d=Math.max(8,(E.h-lifted({...camAt(E),hk:0}))/Math.sin(E.pitch));const c=camAt(E),n=(v,k)=>+v.toFixed(k);return'#at='+[n(c.x,1),n(c.y,1),n(E.d,1),n(wrap(c.yaw)/D,1),n(c.pitch/D,1)];}
  function visit(w){if(typeof w==='string')return hold(w);
    if(w.menu!==undefined){const m=menus[w.menu],c=document.body.classList;if(!shot||!m.ids.includes(held))hold(m.ids[0]);if(c.contains('phone')&&c.contains('tidy'))document.getElementById('tidyBtn').click();return unfold(m);} // on phones the menus are behind Controls
    const[x,y,d,yaw,p]=w;stop(false);fly=null;
    Object.assign(cam,{x:clamp(x,-6000,6000),y:clamp(y,-6000,6000),z:clamp(H/(2*TAN*S0*Math.max(8,d)),.14,26),yaw:wrap(yaw*D),pitch:clamp(p,2.5,88)*D,hk:0,fov:0});fade=1;pin=here();address();}
  addEventListener('hashchange',()=>{const w=wanted(location.hash);if(w&&ready>1&&!(window.HUNT&&HUNT.on)){shut();visit(w);}});
  const tell=(s,m)=>{const quiet=()=>{said=live.textContent='';link.classList.remove('ok');for(const n of menus){n.link.classList.remove('ok');n.say.textContent=n.head;}};clearTimeout(hush);said=live.textContent=s;if(m)m.say.textContent=s;hush=setTimeout(()=>{quiet();caption();},2400);caption();};
  link.onclick=()=>copy(link);
  async function copy(by){const m=open,id=!m&&(held||(on&&shot&&shot.id)),h=m?'#'+m.slug:id?'#'+slugOf(id):here(),url=location.origin+location.pathname+h,name=m?m.head:id?PRESETS.find(v=>v[0]===id)[1]:'Fremantle Port';if(!m&&!id&&!on){pin=h;address();}
    if(navigator.share&&matchMedia('(pointer:coarse)').matches)try{await navigator.share({title:name+' | Freoport',url});return;}catch(e){if(e.name==='AbortError')return;} // phones: the share sheet, which has Copy in it
    let ok=false;try{await navigator.clipboard.writeText(url);ok=true;}catch(e){const i=document.createElement('input');i.value=url;document.body.appendChild(i);i.select();try{ok=document.execCommand('copy');}catch(x){}i.remove();by.focus({preventScroll:true});}
    by.classList.toggle('ok',ok);tell(ok?m||id?'Link copied: '+name:'Link copied: this camera position':'Could not copy. Use the address bar',m);}

  function show(){pin='';address();for(const id in btn){const o=held===id;btn[id].classList.toggle('on',o);btn[id].setAttribute('aria-pressed',o);}
    if(open&&open.film&&open.ids.includes(held))centre(open,btn[held]);
    for(const m of menus)m.b.classList.toggle('on',m.ids.includes(held));
    pp.innerHTML=on?PAUSE:PLAY;pp.title=on?'Pause auto camera':'Start auto camera';pp.setAttribute('aria-label',pp.title);bar.classList.toggle('on',!!(on||held));caption();}
  function caption(){const s=(on||held)&&shot&&shot.name;cap.textContent=said?said:s?shot.note+': '+shot.name:held?PRESETS.find(v=>v[0]===held)[1]:idle!==null?'Auto camera resumes in a minute':'Auto camera paused';cap.title=cap.textContent;}
  show();
  if(on){begin();from=null;apply(0);} // already on the opening orbit when the loading screen lifts

  let was=performance.now();
  return{get on(){return on;},get shot(){return shot;},get fade(){return fade;},get t(){return t;},get held(){return held;},slugOf,get menu(){return open&&open.slug;},strips:menus.filter(m=>m.film).map(m=>m.ids),get flight(){return from||(free&&free.F);},get aboard(){return held==='bridge'&&key?key.s:(shot&&shot.aboard)||null;},hold,start,stop,top,peak,see,LANDMARKS,ROUTES,
    // for screenshots and checks: hold one view at a point u (0 to 1) of its run
    pose(s,u){on=true;held=null;shot=s;from=null;fade=0;t=u*every;const q=s.at(u);s.head=q.a||0;s.pitch=s.ride=null;s.hold=q;show();},make:{roam,ship,land,vehicle,orbit,VEH},
    // step: the time the simulation has just moved on by. The camera has to use the same, or it slips against what it follows
    get close(){return !!(shot&&(on||held)&&shot.follow&&!shot.path&&shot.size<120);},
    tick(step){const now=performance.now(),dt=step===undefined?Math.min(.25,(now-was)/1000):step;was=now;if(ready<2){if(++ready===2){H0=heights();const w=wanted(location.hash);if(w){visit(w);if(held){from=null;fade=1;apply(0);}}else address();}return;}
      if(held){if(!shot||(held==='ship'||held==='bridge')&&(target()!==key.s||stage(key.s)!==key.g))hold(held);if((held==='tug'||held==='tugdeck')&&tugNow()!==key.s)hold(held);if(held==='boat'&&boatNow()!==(key&&key.s||null))hold(held);if(held==='dock'||held==='crane'){const s=worker();if(s!==key.s)hold(held);else if(s&&s.mode!==key.g){key.g=s.mode;shot.name=job(s);show();}}apply(dt);fade=Math.max(0,fade-dt/.45);return;}
      if(!on&&free&&fly!==free.fly){free=null;level();}
      if(!on&&free){free.to.x=fly.x1;free.to.y=fly.y1;const w=along(free.F,free.to,{},dt);put(w||free.to);if(!w)free=fly=null;fade=Math.max(0,fade-dt/.45);return;}
      if(!on){if(cam.hk){cam.hk*=Math.exp(-dt/.35);if(cam.hk<.004)cam.hk=0;}const m=1-Math.exp(-dt/.35);if(cam.fov)cam.fov=Math.abs(cam.fov-LENS)<.05?0:mix(cam.fov,LENS,m);if(!fly&&cam.pitch<.1)cam.pitch=mix(cam.pitch,.12,m);
        if(idle!==null&&!ptrs.size&&(idle-=dt)<=0)start();return;}
      if(!shot)begin();if(!from)t+=dt; // a view's time starts once the camera has arrived
      if(t>=every)begin();
      const l=every-t;if(l<.35&&!up)up=ahead();apply(dt);
      fade=up&&isCut(up)?Math.max(fade,1-Math.max(0,l)/.35):Math.max(0,fade-dt/.45);
    }};
}
