# Footprint boundary tools

Hard rule: no structure may overlap a road, the rail line, the water or the open sea.

Needs `npm i clipper-lib` (run from this folder).

- `node audit.js [margin]` lists buildings in `geo.js` that overlap a road kerb, rail corridor or water (margin in metres, default 0).
- `MARGIN=0.6 node fix.js` clips every offending footprint, relocates ones that lose over 40% of their area, drops tiny ones that are wholly on a road or in the water, and writes `bld-new.json`.
- `node apply.js` writes `bld-new.json` back into the `"bld"` array of `geo.js`.

Re-run `fix.js` + `apply.js` after adding or editing buildings, roads or rail in `geo.js`. Remaining sub-0.2 m² overlaps are 0.1 m coordinate rounding.
