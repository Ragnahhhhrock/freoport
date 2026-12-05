/* Snapshot of what the Fremantle Ports harbourcams showed (Victoria Quay, Cantonment Hill and the Rous Head truckcam).
   The model starts from this state, then simulates forward. Update it by re-reading the cams at fremantleports.com.au/the-port/harbourcams */
const OBS={
  at:'2026-12-05T14:35:00+08:00',
  // what was alongside each model berth: 'cont' container ship, 'veh' vehicle carrier, null = empty
  berths:{CT1:'veh',CT2:null,CT3:'cont',CT4:null,E:'cruise'},
  // truck marshalling areas TMA1-5 held a modest number of trucks (roughly 2-5 per area): quiet
  trucks:6,
  // empty berths take a while to receive their next ship (seconds)
  emptyDelay:[60,150]
};
