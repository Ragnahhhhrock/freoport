---
title: Launch day changelog
date: 2026-12-04
type: update
summary: Everything added to Freoport since the first commit, from the scale map of Fremantle Port to live sea data and the three Swan River bridges.
---
Freoport went from a landing page to a live model of Fremantle Port in one day. Here is everything that was added or fixed.

## Features

- **Harbour model.** Replaced the coming-soon page with the harbour model, then rebuilt it with landmarks: moles, lighthouses, Port Beach, the museum and HMAS Ovens, A and E Sheds, car parks and rail.
- **True-scale map.** Rebuilt the port from OpenStreetMap at 1 unit = 1 m: real coastline, quays, roads, rail and about 3,500 buildings. Ships follow the real entrance channel with rotated headings.
- **Live sea and wind.** Wind, swell, tide and water temperature come from Open-Meteo, with a 24 hour tide curve, wet quay walls and a more realistic water layer.
- **Realistic sea.** Ported an ocean shader (WebGL) to the sea layer.
- **Three Swan River bridges.** The Fremantle Railway Bridge, Walyalup Bridge and Stirling Bridge are drawn in 3D from published dimensions.
- **Ship accuracy.** Schedule vessel dimensions corrected from public particulars, and heavy-lift cranes added to AAL Bangkok.
- **About page.** A brief history of Fremantle Port, linked from a fixed pill on the model.
- **Menu.** A Menu toggle pill, with pill-styled buttons over the map.
- **Anglers.** Figures fishing off the North Mole rocks.

## Fixes and polish

- Roads and traffic no longer run through building footprints.
- Added gaps and clear edges between buildings, roads, rail and land areas.
- Wave and surf detail now scales with zoom.
- Removed the edge blur and vignette so the full model is visible.
- Moved the Menu pill to the bottom-left on mobile for thumb reach.
- Replaced the in-menu About link with a fixed pill link.
