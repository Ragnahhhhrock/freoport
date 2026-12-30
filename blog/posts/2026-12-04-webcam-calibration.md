---
title: The port now starts from what the harbourcams show
date: 2026-12-04
type: feature
category: Port Operations
summary: Ship berths and truck volume are now set from the Fremantle Ports live harbourcams, so the model opens on a quiet port with one container ship working and a vehicle carrier alongside.
image: /blog/img/webcam-calibration/overview.jpg
seoTitle: Fremantle Port webcams and how the model uses them
guide: guide-watch-ships
keywords: Fremantle Ports webcam, harbourcam, Fremantle Harbour
---

The model used to open with every North Quay berth full and a lot of trucks. We checked the Fremantle Ports harbourcams instead and matched the starting scene to what they show.

![The model on load: a vehicle carrier and a container ship at North Quay, Victoria Quay empty](/blog/img/webcam-calibration/overview.jpg)

## What the cameras showed (4 Dec 2026, 11:55 AWST)

- A container ship working at North Quay, with the gantry cranes lifting.
- A vehicle carrier alongside at North Quay.
- Nothing alongside at Victoria Quay.
- The five Rous Head truck marshalling areas almost empty, with only a handful of trucks in view.
- A few small boats crossing the harbour.

## What changed

- A new `observed.js` file holds the snapshot, and the model starts from it.
- Only the observed berths start with a ship. Empty berths receive their next ship after a pause.
- Vehicle carriers can now berth at North Quay. Gantry cranes and container trucks only work container ships.
- Truck numbers are capped to match the quiet marshalling areas.
- The side panel notes the snapshot time.

## Known limits

This is a snapshot, not a live feed. The cameras publish still images, and the model reads them by hand, so the starting scene only matches the port at the time shown. Which North Quay berth holds which ship is our best reading of the camera angles. Ship names are still sample Voyager data.
