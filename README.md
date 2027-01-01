# Freoport

Fremantle Port, visualised. Site for [freoport.com](https://freoport.com).

## Map data

Coastline, quays, roads, rail and buildings are drawn to scale (1 unit = 1 m) from OpenStreetMap data, (c) OpenStreetMap contributors, licensed under the ODbL. The geometry is stored in `geo.js` and the harbour frame is rotated 50 degrees so the quays run east-west. Building heights are estimates. Building footprints are clipped so that no structure overlaps a road, the rail line, the water or the open sea, and landmark models and their verandahs are fitted inside that clipped footprint.

## Hills (3D home page)

- Heights are adapted from [2 metre contours (DPIRD-072)](https://catalogue.data.wa.gov.au/dataset/dpird-2-metre-contours), Department of Primary Industries and Regional Development, Western Australia, CC BY 4.0. They come from a 10 m grid surveyed 1998 to 2000.
- `tools/terrain/build-terrain.py` smooths them onto a 15 m grid (`3d/terrain-data.js`); `3d/terrain.js` bends the ground, roads and paint over it and raises everything that stands on it. True vertical scale, no exaggeration.
- Kept level: the port, the railway and the land on its coast side, the water's edge, and plots under hand-built landmarks and Fremantle Oval. The contours stop short of the coast, so the West End, Victoria Quay and Rous Head have no survey heights here. Arthur Head keeps its own model.
- Estimated: the approaches to Stirling Bridge are graded to meet the modelled deck (about 7 m above the smoothed survey at the south end), and the steepest banks are eased.
- `/map/` stays flat.

## Live sea and wind data

Wind speed, direction and gusts come from the Open-Meteo forecast API (refreshed every 5 minutes). Swell, wind-sea, water temperature and tide come from the Open-Meteo marine API for Gage Roads (refreshed every 15 minutes). These are model values, not a tide gauge or buoy, and the page falls back to sample values if the feeds can't be reached.

- Swell height, period and direction drive the long wave crests, surf on the open coast, and how much vessels rock (strongest outside the moles, weak inside the harbour). See Moving sea below.
- Wind drives chop, whitecaps and gust patches on the water.
- Tide shows in the Sea state panel (with a 24 hour curve) and in the wet band on the quay walls.
- Water colour comes from a depth map built once from the shoreline: turquoise shallows, deep ocean blue, murky green in the harbour.


## Bridges

The three Swan River crossings are drawn in 3D at their OSM positions: Fremantle Railway Bridge (1964), Walyalup Bridge (the new extradosed Fremantle Traffic Bridge, opened 2026) and Stirling Bridge (1974). Stirling Bridge spans, the Walyalup overall length, pylon height, lane layout and clearances come from Main Roads WA, Engineers Australia Heritage and the Heritage Council of WA. Span splits for the Walyalup and rail bridges, deck widths and the Stirling soffit heights are estimated because they are not published.

## Blog

Design system: see `DESIGN.md`.

Posts live in `blog/posts/*.md` and are built to static pages at `/blog/` with `node tools/build-blog.js`. Every feature or bug fix gets a post in the same commit. See `CLAUDE.md`.


## Fremantle town landmarks

`landmarks.js` replaces the plain OSM extrusions for named landmarks (Town Hall, Markets, Civic Centre and Library, FOMO, Cicerello's, Little Creatures, Mojos, pubs, churches) with hand-built models, adds Norfolk pines to Esplanade Reserve and an animated Ferris wheel. Footprints are from OSM; heights, roofs and colours are estimates. Cicerello's, Little Creatures and Mojos are unnamed in the OSM data and matched by position (Mojos is approximate).


`3d/portbeach.js` draws Port Beach and Leighton Beach: Coast, Alchemy Saunas, the public toilets, the surf club's Port Beach annexe, the Fremantle Surf Life Saving Club, the Orange Box, the Leighton change rooms and oval, dunes, the rock wall and beach paths. Plans are from OSM; heights are estimates. References are listed in `tools/refs/SOURCES.md`.

`3d/truckstop.js` draws the Ampol Rous Head truck stop, Café Rous and the Truck Marshalling Area. `makeTruckStop` builds the paving, canopies, café and yard; `makeTruckPark` places the waiting trucks and parked cars. Canopy and café plans are from OSM; bays (`BLOCKS`), footpaths (`PATHS`) and beds are traced from aerial views fitted to the map (about 3 m). Bay count, occupancy (`WAIT` for trucks, `SHOP` for the pumps and café) and heights are estimates. Parked trucks never drive, and a bay is dropped if a truck in it would touch a road, building, footpath or the tank compound. The canopies stand over the ends of their own fuelling lanes.
`beach.js` and `3d/beach.js` add the people at Port Beach and Bathers Beach (sunbaking, sitting, wading, swimming), their towels and umbrellas, and the slope of sand into the water. Numbers follow the hour, day, month and weather, and are estimates.

`3d/beachcars.js` fills the Port Beach car parks. `beachDemand()` turns the day's forecast top temperature (Open-Meteo), current sky, rain and wind, the hour on the time slider, season, weekends, holidays and school holidays into a share of bays taken. The curve, bay layout and bay count are estimates. Rows of bays are the `ROWS` list; a bay is dropped if it would touch a road, building, sign, the coffee van or another bay. Leighton's parked cars are fixed and stay in `3d/portbeach.js`.

## Road traffic

A road graph is built at load from the OSM roads (class 2 and above) in `geo.js`. Cars, utes, vans, trucks and container semi-trailers drive it on the left, follow the vehicle ahead, slow for corners, and cross the Stirling and Walyalup bridges at deck height. Volume follows Perth time of day. Traffic keeps left: on roads with two lanes one way the right lane is used only to overtake or to get ready for a right turn (`rtLane()`). Check with `tools/audit/lanes.js`. The Walyalup Bridge links to the surrounding streets with hand-added edges because it is not yet in OSM. Vehicles are hidden when a taller building stands between them and the camera.


## Trucks and container routes

- Bodies are in `3d/roadvehicles.js`, modelled from the photos listed in `tools/refs/SOURCES.md`. Paint goes on panels coloured pure white only (`K.paint` in `3d/kit.js`).
- `truckOf`, `boxTruck` and `loadTruck` in `map/index.html` pick the tractor, trailer and load. Tractor and trailer bend at the kingpin (`LV.pieces`). A truck and trailer books the road in short pieces (`claim`), so it can follow a corner without blocking the whole junction.
- Site rule: every moving truck follows the port freight route (`RT.CR`), and no truck drives anywhere else. Port Beach Road, Tydeman Road, Stirling Highway and Stirling Bridge, High Street, Leach Highway. This is the route on the Main Roads WA container network tables, and the only one approved for combinations up to 27.5 m. Short hauls to Rous Head stay on port roads. `rtPick` makes cars, utes and vans only; `rtOther` makes the trucks without containers (about 1,400 a day, what is left of the heavy count on Tydeman Road).
- Left out on purpose: container trucks going north on Curtin Avenue (10 to 14% in published reports), and delivery and bin trucks on local streets.
- `tools/roads/paths.js` records the path of every lane, turn, truck route and bus route; `tools/roads/build-edges.py` rounds the road's corners so the longest vehicle on each path stays inside the kerb. It writes the road and footpaths in `3d/data/harbour.json`, `road-corners.js` and `3d/kerbs-data.js`. `3d/kerbs.js` draws the kerbs.
- Lanes: `rtAhead()` picks a driver's roads about 300 m ahead, `rtLane()` says which lane the next turn needs, and `rtRoute()` lays the path, lane changes included. `node tools/audit/lanes.js` checks that nothing leaves the road or its lane.
- `tools/roads/build-leach.py` adds the High Street roundabout, slip lanes and about 500 m of highway from OpenStreetMap. A third value on a `GEO.road` entry marks a one-way road (2: trucks prefer it). Run it after `prep.py`.
- Published: 2,050 container trucks in a 12-hour working day and how full they are (port truck survey, Nov 2018, reported by FreightWaves). Estimated: gates, short hauls to Rous Head, night and weekend shares, tractor and trailer mix (from the photos), other trucks.

- Yard trucks (`spawnTruck`, `updTruck`) never reverse. `LOOPS` pairs the aisles between the stacks: down one, across behind the wharf on `XL`, up the next. `truckWay()` is the ground they sweep; poles and spare stacks are left out of it. `yardArrows()` places the painted arrows. The pairing is an estimate; the drive-through layout follows aerial views of Patrick's truck area.

## Traffic lights and signs

- `signs.js` holds traffic lights, stop, give way and roundabout signs and speed limits from OpenStreetMap. Rebuild with `python3 tools/signs/build-signs.py`.
- `SIG` in `map/index.html` groups the lights into junctions, times them and finds a spot on the verge for each post (`verge`), clear of roads, rail, buildings and water. `3d/roadsigns.js` draws everything; `drawSigns` does the map view.
- Traffic obeys them. Each stop line is a gate on the road (`e.gate`, then `v.sg` on a vehicle) that `held()` in `LV` checks before booking ground past it. Each way in gets its own green in turn, longer on bigger roads. Vehicles let go by the same green share the junction (`mate`).
- Direction signs are the `DIRS` list. Three are worded as photographed (`real:1`). The rest are composed from published route numbers and destinations, so their exact wording is not confirmed.
- Estimated: light timing, exact post positions, and the wording of the truck sign on Canning Highway (its existence is documented by expressway.net.au).

## Cyclists and motorcyclists

- `cyclists.js` (shared by both views) holds the on-road cycling lanes (`CYCLE_LANES`, OpenStreetMap `cycleway=lane`, read 29 Dec 2026), joins them into rides and moves the cyclists. `3d/twowheel.js` builds the bicycles, motorcycles and riders and paints the lanes.
- A lane is only used on model roads of class 3 or above that are not `nw`; narrower ones have no room beside the traffic. Riders sit 0.55 m from the road edge, which keeps their booked space clear of cars, trucks and standard buses.
- Cyclists book road space through `LV` like other vehicles, stop at lights and stop signs, and book each junction in one piece. Off-road shared paths are not modelled.
- Motorcycles are ordinary road traffic (`t:'moto'` in `rtPick`), with `RT_MOTO` as their share of light vehicles.
- Ricky (`RICKY`, `rtRicky()` in `map/index.html`) is one motorcyclist who is always out, on the fixed lap `RT.coast`. His bike and leathers are `mNinja` in `3d/twowheel.js`.
- Bikes lean into bends (`lean()` in `3d/twowheel.js`): tan(lean) = speed squared / (radius x g), at most 25 degrees for cyclists, 32 for motorcyclists and 38 for Ricky. The limits are estimates. Check with `node tools/audit/lean.js`.
- Estimated: numbers of both, hours, rain effect, speeds and painted lane width.

## Buses

`buses.js` holds every timetabled bus trip that passes through the model: 21 routes, their stops, times and service days (21 Dec 2026 to 21 Mar 2027). After the last date, the same weekday of the final week is used. This data is available free of charge from [www.transperth.wa.gov.au](https://www.transperth.wa.gov.au/About/Spatial-Data-Access); its licence does not allow the operator's trademarks to be used with it, so the buses carry the livery colours but no name or logo.

- To refresh: download and unzip the GTFS feed, then run `python3 tools/buses/build-buses.py <folder>` (needs numpy, pandas, shapely). It moves each route line onto the model's road centre lines, offsets it to the left lane, ends it where the model's roads end, and prints a check for water, buildings and off-road running.
- Stops: `bus-stops.js` holds the 87 stops that fit the model (post, shelter, waiting places, footway), built by `tools/buses/stop-ground.js` and `tools/buses/build-stops.py`. `bus-people.js` moves the passengers: they walk up, wait for one timetabled bus, board by the front door and get off by the middle door. `3d/busstops.js` draws the stops. Passenger numbers and which stops have shelters are estimates.
- The simulation is in `map/index.html` (`BUS`, `BUSV`, `updateBuses`). Buses run to the timetable clock, stop at their stops, wait for time, and queue with other traffic. Positions are not live.
- Doors: `v.dr` runs steadily from 0 (shut) to 1 (open) over `BUSDOOR` seconds in `updateBuses`; `busDoors` in `3d/r3d.js` eases it and swings the leaves (`busLeaf`) in the doorways listed in `busDoors` in `3d/vessels.js`. Train doors take `q` from `RIDERS.doors` and use the same `ease`.
- Bodies are in `3d/vessels.js` (`busOpt`, `busGas`, `busArtF`, `busArtR`), modelled from photos. The mix of types follows enthusiast depot lists (Dec 2026); which bus works which trip is estimated.

## Rainbow (Containbow)

`landmarks.js` also holds Marcus Canning's Rainbow sculpture on Beach Reserve: nine painted containers in an arch, 19 m by 9 m (published size). Its position is from Wikidata coordinates fitted to the map grid; the layout and colour order are estimated.

## 3D home page (`/`) and map view (`/map/`)
- The home page `index.html` is the 3D version. It is generated from `map/index.html` by `node tools/3d/build.js`; edit `map/index.html`, then run it.
- The loading bar is `tools/3d/loader.js`, put inline by `build.js` with the size of every file the page waits for. Downloads are the first 70%; `say(percent, text)` in `3d/r3d.js` moves the rest. Rerun `build.js` after adding, renaming or resizing a file.
- `/map/` is the original canvas map view, kept as a hidden fallback and as the source of the shared code. Browsers without WebGL 2 are sent there from the home page. Nothing else links to it, it is not in the sitemap, and its canonical address is the home page. `/3d/` redirects to `/`.
- `3d/r3d.js` (renderer), `structures.js` (land, buildings, landmarks, bridges), `vessels.js` (ships, tugs, cranes, vehicles) and `kit.js` (materials and helpers) are edited by hand. three.js is vendored in `3d/vendor/`.
- `3d/statues.js` draws the older statues and memorials; their figures come from `tools/statues/sculpt.py` as `3d/data/statues.bin`.
- `3d/landmarks.js` holds the landmarks rebuilt from photographs (Town Hall, markets, station, prison, churches, Round House, Ports building, Customs House, museums, civic centre), built with the masonry, arch and roof helpers in `3d/builder.js`. Reference photos are listed in `tools/refs/SOURCES.md`. Plans follow the OSM footprints; heights and details are scaled off the photos.
- `3d/cannon.js` holds the one o'clock gun at the Round House: the gun deck, the time ball, smoke, crew and visitors, and the firing times (13:00, every tenth minute from 10:30 to 15:30, and on arrival at its camera view). The boom is `cannon` in `sound-synth.js`. Sizes, deck layout, crowd and the extra shots are estimates or invented.
- `3d/jshed.js` holds the J Shed artists' studios at Bathers Beach, built from photos. The shed is set back 2.2 m so its eaves stay off the service lane's kerbs.
- `tools/3d/strip.py` removes the older baked versions of those landmarks from `3d/data/`; run it after `prep.py`.
- `tools/3d/roof-clip.py` pulls pitched-roof buildings in `3d/data/harbour.json` back out of the roads. Run it after `prep.py` and `strip.py`.
- `3d/data/` is baked by `tools/3d/bake.py` and `tools/3d/prep.py` from the live model's geometry.

Road volumes (`RT_SITES` in `map/index.html`) are adapted from the Main Roads WA Traffic Digest, CC BY 4.0. The Commissioner of Main Roads is the creator and owner of that data. It is a static snapshot (29 Dec 2026) of average daily counts, not a live feed; the hourly pattern is an estimate.
## Public transport menu

- `transport.js` (shared by both views) builds the Public transport menu: trains and buses into or out of Fremantle, on the move and next due, and the camera that follows the one picked. It reads `TRAINS` and `BUS`; it holds no times of its own and moves nothing but the camera.
- `PT.track(key)` follows a service and `PT.drop()` lets it go. Keys come from `PT.trains('in')`, `PT.buses('out')` and so on. Choosing another view, a preset or the auto camera also ends it.
- After changing `transport.js`, raise its `?v=` number in `map/index.html`.

## Trains (Transperth Fremantle Line)

- `trains.js` holds the timetable, track paths, rail heights and train positions for both views. Times are from the Transperth Fremantle Line timetable effective 1 November 2026. Positions are worked out from the clock, not from a live feed.
- When Transperth issues a new timetable, update `TT` in `trains.js`. Public holidays are listed in `HOL` to the end of 2027 and need extending after that.
- `riders.js` works out the passengers at Fremantle and North Fremantle from the timetable: who gets off, who waits, who boards, and when doors open. The same train always has the same people. Totals are scaled to 2013-14 station figures; the hourly pattern (`N`) is an estimate. Drawn by `riders` in `3d/people.js`.
- `3d/railway.js` holds the A-series and B-series cars, platforms, ramps, wiring and the level crossing.
- `tools/3d/rail-ramps.py` cuts ground-level track out of `3d/data/harbour.json` under the ramps. Run it after `prep.py`.
- Estimated: train type and length per trip, gradients, and empty trains at the start and end of the day.

## Freight trains (North Quay Rail Terminal)

- `freight.js` (shared by both views) holds the container train: route, heights, timetable, loads, terminal work and level crossings. Positions depend only on the Perth time shown.
- Route, from OpenStreetMap: up the coast past the Round House and Victoria Quay, over the river on the Perth-bound passenger track, over Tydeman Road on a bridge, back across it on the level, into North Quay.
- Published: five return services a day, three to Forrestfield and two to Kenwick ([Intermodal Group](https://intermodal.net.au/operational-structure/)); up to 100 TEU a train ([Fremantle Ports](https://fremantleports.com.au/news/new-rail-wagons-mean-more-trucks-off-road)); one locomotive, first train out 05:10 and last in about 00:50 ([Fremantle Shipping News, 2022](https://fremantleshippingnews.com.au/2022/03/15/trains-trucks-containers-the-future-of-freo/)); 50 wagons ([Watco](https://www.watco.com/a-sweet-surprise-for-western-australia-motorists/)); no freight on the passenger line on weekdays 06:15 to 09:30 and 15:15 to 18:30 (Main Roads WA).
- Estimated: all other times, four services at weekends, speeds, gradients, wagon loads, the locomotive's paint layout, boom gates, and how the terminal works a train. Boxes between the trackside row and the stacks are not animated.
- `slot()` moves each run by up to a few minutes to find a gap between passenger trains. Times are `TT` in `freight.js`.
- Drawing: `V.loco`, `V.wagon` and `V.stacker` in `3d/vessels.js`, `drawFreight()` in `3d/r3d.js`, ramps and crossings in `3d/railway.js`. Run `tools/3d/rail-ramps.py` if the ramps change.

## Railway past Fishing Boat Harbour

- `3d/harbourrail.js` draws the freight line from the Round House to the south edge: ballast, sleepers, dual-gauge rails, fences, ten pedestrian crossings (`FOOT`) and the people using them. Home page only.
- The centre line is `GEO.rail[3]`, smoothed the same way as in `freight.js`, so the train sits on the rails. Change both together.
- `tools/3d/harbour-rail.py` puts the surveyed points into `geo.js` and removes the flat baked track there. Run it after `prep.py` and `rail-ramps.py`.
- People hold at the yellow line while any wagon or locomotive is within 170 m.
- From OpenStreetMap: track, gauges, crossing positions, which have a maze or gate, fences. Estimated: maze layout, signs, lamps, which rail is shared, number of people. The two Mews Road crossings are moved 2 m and 6 m along the track to clear the model's wider road.

## Rottnest ferries
- `ferries.js` (shared by both views) holds the Rottnest Express and SeaLink timetables, the fleet, berths, harbour tracks and the day planner. Boat positions depend only on the Perth time shown, so they follow the time slider.
- Loaded times: Rottnest Express 29 Dec 2026 to 31 Jan 2027, SeaLink to 27 Apr 2027. Later dates use the nearest pattern and the board says so. To extend, add patterns to `FT_REX` / `FT_SL` and dates to `ferryTable()`.
- Published: times and terminals. Assumed: which boat runs which sailing, positioning runs, berths, tracks and speeds.
- `3d/ferryport.js` builds O'Connor Landing, the stripped B Shed wharf deck, the boarding area, temporary offices and the Northport terminal. `ferry()` in `3d/vessels.js` builds the boats. When the B Shed works finish (about Aug 2028), remove `notchLand`, the compound and the `LAYERS.road` detour in `map/index.html`.

## Collisions

No two moving things may overlap, in either view.

- **Water:** one large ship manoeuvres at a time, and only when `ferriesClear()` finds a gap in the ferry timetable. The pilot boards outside, the tugs make fast before the moles, and no ship arrives until the last job's pilot boat is home (`updatePilot()`, `updateTugs()`; ropes and ladder in `3d/linework.js`; check with `tools/audit/docking.js`). Tugs beside a ship are steered in the ship's own frame; everywhere else `hullAt()` stops a craft before its hull meets another. Ferries run beside the channel (`fLane` in `ferries.js`) and hold briefly if a hull is in the way (`f.lag`).
- **Land:** `LV` in `map/index.html`. Every vehicle books the ground ahead of it before it moves, and books a crossing as one piece. Buses are shifted into the traffic lanes (`busLane`) and use the same system; the level crossing is booked while a train passes. Divided roads run one way on each side, with two lanes on the main ones. A vehicle boxed in for too long is taken off the road.
- **Time jumps:** when the clock is changed, `settle()` finishes any ship movement under way.
- **Check:** `node tools/audit/collisions.js / 1800 16.5` lists any overlap. Run it after changing anything that moves.

## Quay cranes and straddle carriers

- A container is always somewhere: on the ship (`s.deck` in `3d/vessels.js`), on the hook (`c.box`), on the wharf (`c.pad`), on a straddle carrier (`m.box`), on a truck (`t.bx`) or in a stack (`put3` / `take3` in `3d/r3d.js`). Each step hands the same box object to the next. Never make or drop one part way.
- `updCrane()` in `map/index.html` runs a crane. It starts to unload only with a carrier waiting beside it, holds a box in the air until the wharf is clear, and waits for a box when loading. A ship sails only when `onHand()` is 0.
- `strThink()` runs the carriers, two to a crane, never made or removed. A trip across the wharf is booked from end to end before it starts, so carriers cannot block each other.
- Assumed: two carriers a crane, about 45 boxes off and on for each call, and all timings. The slide of a box between a vehicle and its place in the stack is simplified.

## Auto camera

- `3d/director.js` runs the home page camera. Every page load opens on a slow orbit of the Inner Harbour (`OPENING`), then the view changes every 15 seconds: roaming routes, ship and vehicle chases, and landmark orbits with zoom. While a ship is arriving, berthing or leaving, every second view follows her.
- Add landmarks to `LANDMARKS` and roaming routes to `ROUTES` at the top of the file.
- `heights()` in `3d/r3d.js` reads a 4 m height grid of everything fixed once at load. The camera uses it to pick a clear angle and rise over buildings.
- The row of buttons under the port holds the preset views: Harbour, Follow ship, Captain's view, Tug orbit, Aboard the tug, Pilot boat orbit, Aboard the pilot boat, Dockside, Crane operator, Harbour entrance, Container terminal, Harbour railway, Victoria Quay and Maritime Museum. Edit them in `PRESETS`. The home page has no zoom, rotate or tilt buttons; `/map/` keeps its buttons.
- Captain's view (`bridge()`) and Dockside (`dock()`) are eye-level views built with `eyes()`: dragging turns the head, scrolling or pinching narrows the view. `BRIDGE` holds the eye position for each kind of ship and must match the bridges in `3d/vessels.js`.
- Crane operator (`cab()`) rides in the cab of the crane Dockside watches. `CAB` must match the cab in `craneParts()` in `3d/vessels.js`. While it is on screen that crane runs at a quarter of the usual speed (`c.slow`), and each box counts four times towards the ship's load, so ship movements keep their timing.
- Tug and pilot boat views: `around()` laps the craft and turns back rather than pass through another hull (`hidden()`); `deck()` is the view from the helm. `HELM` holds the eye positions and must match the wheelhouses in `tug()` and `pilot()` in `3d/vessels.js`. `tugNow()` picks the working tug.
- A tap or left click goes to the next view (next preset, or next in the auto tour). Ship details open from Ships and cargo, Ships in the menu.
- Follow ship picks a ship on the move, or the one alongside closest to sailing.
- Dragging, scrolling or using the keyboard pauses the auto camera for a minute. Choosing a preset, or a place from the menu, turns it off until Auto is pressed. A pause is not remembered between visits. Visitors whose device asks for reduced motion start with it off.
- `/map/` has no auto camera.

## Birds and marine life

- `wildlife.js` (shared by both views) moves the animals and draws them on the map; `3d/wildlife.js` builds the 3D bodies. Flocks are the `FLOCKS` list, dolphin tracks `PODS`, whale and shark tracks `LANES`.
- Whales and sharks always travel up or down the coast: each visit runs one way along a lane for 180 s (whale, 2.4 m/s) or 170 s (shark, 2.1 m/s). Humpbacks go north June to August and south September to November; outside those months, and for sharks, the direction is random. `shoreOf()` finds the nearest shore and distance; `trackWild()` draws the track, heading and distance line in both views whenever the animal and that shore are on screen. They have no camera view of their own: the auto camera does not follow them and there are no buttons for them.
- Known: species; dolphins in the Inner Harbour all year (Fremantle Ports); humpbacks June to November (WA whale watch operators); the Rous Head fairy tern sanctuary (Fremantle Ports). Assumed: numbers, places, timing and tracks. Whales and sharks appear far more often than in life.
- Birds circle over fixed places clear of ship, ferry and boat tracks. Swimmers stay under while a hull is near. Bodies are enlarged, and distant birds more so.
- Resting places are read off the finished 3D scene: run `node tools/wildlife/seats.js` after moving a beach, mole, shed or terminal.
- Check: `node tools/audit/wildlife.js 1800` (and with `21` for night). `bad` must be empty.
- There are no wakes, and the sea stays flat: underwater animals are a dark shape on the surface.

## Sound effects

- `sound.js` (shared by both views) listens to the simulation and plays it; it never changes any movement. `sound-synth.js` makes every sound in a worker, so there are no recordings and no licences to track.
- Loudness, full-volume distance and fade-out distance for each sound are in `KIND` (engines and other loops) and `HIT` (clunks, horns). The ear sits part-way between the camera and what it looks at.
- Terminals work in rushes (`rush`), scaled by how many of the berth's cranes are working.
- Off until the visitor presses the button (N key); the choice is kept in `localStorage` as `fpSfx`.
- After changing either file, raise its `?v=` number (in `map/index.html` for `sound.js`, in `sound.js` for `sound-synth.js`).

## Aircraft

- `aircraft.js` (shared by both views) flies the lifesaver helicopter and the light aircraft; `3d/aircraft.js` builds their bodies and the Rous Head pad. The map view draws its own simple shapes.
- Each route has its own height, at least 25 m from any other, and carries one aircraft at a time, so none can meet. Keep to that when adding a route to `R`.
- Published: heliport position (YFTL, [helis.com](https://www.helis.com/database/gps/YFTL/)), patrol season and area ([SLSWA](https://www.mybeach.com.au/?p=602)), hours 06:30 to 17:00 ([2012 notice](https://www.helihub.com/?p=46501)), Jandakot tracks ([Airservices](https://aircraftnoise.airservicesaustralia.com/2023/03/21/jandakot-airport-flight-path/)), coastal lane and the 1,500 ft limit ([CASA](https://www.casa.gov.au/node/187230), [CASA](https://www.casa.gov.au/node/187116)).
- Estimated: exact tracks, heights below the limit, frequency (far more patrols than in reality), aircraft types and colours. The current lifesaver helicopter type and livery were not confirmed.

## Moving sea (home page)

- `3d/ocean.js` draws the waves on the home page. `/map/` keeps one flat colour. If the ocean cannot start, the home page falls back to the flat sea too.
- Swell height, period and direction, a second swell and wind waves come from the Open-Meteo marine model for Gage Roads (`SEA_URL` in `map/index.html`), checked every 15 minutes (a failed first try is repeated after 15 seconds). It is a forecast model, not the Cottesloe or Rottnest wave buoy. A weather preset in the panel uses that preset's sea instead.
- Waves are drawn at true height, length and speed. They slow and bend over the seabed and are blocked by the moles. Vessels heave, pitch and roll on the same waves, and swimmers follow the surface.
- Estimated: seabed depth, sheltering, surf, foam and the beach slope.

## Beach drone

- `drone.js` (shared by both views) flies a quadcopter from the sand between Port Beach and Leighton and turns its pilot to watch it. `3d/drone.js` builds both. The map view draws its own simple shapes. The sound is `drone` in `sound-synth.js`.
- Check after any change to it, the beachgoers, gulls, small craft or helicopter routes: `node tools/audit/drone.js 7200 11`; `bad` must be empty. To see a flight at once, run `DRONE.launch()` in the console.
- Published: under 120 m, 30 m from people and never over them, in sight, daylight only, not in cloud or fog, and land when a helicopter is near ([CASA](https://www.casa.gov.au/sites/default/files/2021-07/know-your-drone-flying-for-fun.pdf), [CASA](https://www.casa.gov.au/node/566)).
- Estimated: that anyone flies here, places, tracks, heights, speeds, timing and the wind limit. Local council rules were not checked. It is drawn 1.25 times real size beside the pilot, and up to about 9 times when high and far away.

## Private boats

- `pleasure.js` (shared by both views) moves cruisers, motor yachts, trailer boats and sailing yachts between the river and the sea. `3d/pleasure.js` builds their bodies. The map view draws its own simple shapes.
- Published: 8 knots at most, keep to the right of the channel, keep clear of ships ([Fremantle Ports](https://www.fremantleports.com.au/the-port/port-safety/recreational-boat-users)). Yachts lower their masts for the bridges and raise them in the harbour ([MySailing](https://www.mysailing.com.au/?p=22105)).
- Estimated: numbers, times, tracks, waiting places, where masts are worked, sizes, colours, speeds outside the moles.
- Check: `node tools/audit/pleasure.js`.

## Surf rescue craft and jet skis

- `watercraft.js` (shared by both views) moves the surf club's inflatable rescue boat (IRB) and rescue jet ski, and private jet skis. `3d/watercraft.js` builds their bodies. The map view draws its own simple shapes.
- Every craft or group has its own lane off the beach, at least 24 m from the next, so none can meet. Keep to that when adding one. The IRB comes in to the shallows at the surf club but never onto the sand.
- They ride the moving sea in `3d/ocean.js` and draw no wakes.
- Published: craft, patrol area, season and days ([Fremantle SLSC](https://fremantlesurfclub.com.au/patrol/)), 8 knot limit within 50 m of the shore or people ([WA Transport](https://transport.wa.gov.au/imarine/speed-limits.asp)), jet ski sizes ([Sea-Doo](https://sea-doo.brp.com/au/en/discover/technologies/vehicle-technologies/idf.html)), IRB length ([Wikipedia](https://en.wikipedia.org/wiki/Inflatable_rescue_boat)) and beam ([London Fire Brigade tender](https://london-fire.gov.uk/media/7802/pn0706-230623.pdf)).
- Estimated: patrol hours (08:00 to 17:00), weekday training runs (06:00 to 08:00 and 16:30 to 18:45), tracks, speeds, weather limits, number of riders and colours. Bodies are drawn 1.25 times real size.
