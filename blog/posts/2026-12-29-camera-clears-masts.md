---
title: The camera now clears masts and spires too
date: 2026-12-29
time: 20:10
type: fix
category: Interface
image: /blog/img/camera-clears-masts/mast.jpg
summary: Flights between views now go over thin masts, such as the one on the Fremantle Ports building, instead of clipping the top.
---
The camera is meant to fly over things, never through them. On some flights it still brushed the lattice mast on top of the Fremantle Ports building.

![The Fremantle Ports building, with the thin lattice mast on its roof](/blog/img/camera-clears-masts/mast.jpg)

The camera plans each flight from a height map with one reading every 4 metres. That is fine for a building, but a mast can slip between two readings, so the camera cleared the roof and not the mast.

## What changed
- The flight map now includes the highest point of every tall model, however thin.
- Flights over the Ports building cross about 10 metres above the tip of the mast. Before, they passed about 4 metres below it.
- The views themselves are framed as before.
