/* Snapshot of what the Fremantle Ports harbourcams showed (Victoria Quay, Cantonment Hill and the Rous Head truckcam).
   The model starts from this state, then simulates forward. Update it by re-reading the cams at fremantleports.com.au/the-port/harbourcams */
const OBS={
  at:'2026-12-04T11:55:00+08:00',
  // what was alongside each model berth: 'cont' container ship, 'veh' vehicle carrier, null = empty
  berths:{CT1:null,CT2:'veh',CT3:'cont',CT4:null,E:null},
  // truck marshalling areas TMA1-5 were nearly empty (about 3-6 trucks in view): low congestion
  trucks:6,
  // empty berths take a while to receive their next ship (seconds)
  emptyDelay:[60,150]
};
