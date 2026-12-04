---
title: Launch day changelog
date: 2026-12-04
type: update
category: Changelog
summary: Everything added to Freoport since the first commit, from the scale map of Fremantle Port to live sea data and the three Swan River bridges.
image: /blog/img/launch-day-changelog/map.jpg
---
Freoport went from a landing page to a live model of Fremantle Port in one day. Here is everything that was added or fixed, with a screenshot of each feature.

## Features

- **Harbour model and true-scale map.** Replaced the coming-soon page with the harbour model, then rebuilt it from OpenStreetMap at 1 unit = 1 m: real coastline, quays, roads, rail and about 3,500 buildings. Ships follow the real entrance channel with rotated headings.

![The Inner Harbour drawn to scale from OpenStreetMap, with ships alongside North Quay](/blog/img/launch-day-changelog/map.jpg)

- **Live sea and wind.** Wind, swell, tide and water temperature come from Open-Meteo, with a 24 hour tide curve and wet quay walls. The water layer uses an ocean shader (WebGL) for a more realistic sea.

![The Sea state panel showing swell, wind sea, tide, water temperature and the 24 hour tide curve](/blog/img/launch-day-changelog/sea-state.jpg)

- **Three Swan River bridges.** Drawn in 3D from published dimensions. First, the Fremantle Railway Bridge (1964).

![Fremantle Railway Bridge, with the Walyalup Bridge beyond](/blog/img/launch-day-changelog/bridge-rail.jpg)

The new Walyalup Bridge, with its extradosed pylons:

![Walyalup Bridge, the new Fremantle Traffic Bridge](/blog/img/launch-day-changelog/bridge-walyalup.jpg)

And Stirling Bridge (1974):

![Stirling Bridge, a long segmental box-girder crossing](/blog/img/launch-day-changelog/bridge-stirling.jpg)

- **Ship accuracy.** Schedule vessel dimensions corrected from public particulars, and heavy-lift cranes added to AAL Bangkok.

![Andromeda Spirit alongside the passenger terminal on Victoria Quay](/blog/img/launch-day-changelog/ships.jpg)

- **Anglers.** Figures fishing off the North Mole rocks.

![Anglers along the west side of the North Mole](/blog/img/launch-day-changelog/anglers.jpg)

- **About page.** A brief history of Fremantle Port, linked from a fixed pill on the model.

![The About page](/blog/img/launch-day-changelog/about.jpg)

- **Menu.** A Menu toggle pill, landmark shortcuts and pill-styled buttons over the map.

![The menu open over the model, with Blog and About pills top right](/blog/img/launch-day-changelog/menu.jpg)

On phones the Menu pill sits bottom-left for thumb reach:

![The model on a phone-sized screen](/blog/img/launch-day-changelog/mobile.jpg)

## Fixes and polish

- Roads and traffic no longer run through building footprints.
- Added gaps and clear edges between buildings, roads, rail and land areas.

![Fremantle town centre with clear gaps between buildings and roads](/blog/img/launch-day-changelog/town-detail.jpg)

- Wave and surf detail now scales with zoom.
- Removed the edge blur and vignette so the full model is visible.
- Moved the Menu pill to the bottom-left on mobile for thumb reach.
- Replaced the in-menu About link with a fixed pill link.
