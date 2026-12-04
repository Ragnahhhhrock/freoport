---
title: Tugs now stay on the water
date: 2026-12-04
type: fix
category: Port Operations
summary: Tugs were turning up on the quay and cutting across land. They now follow the shipping channel and push from the seaward side of the hull, and can never leave the water.
image: /blog/img/tugs-stay-on-the-water/tug-at-bow.jpg
---

Two tugs were spotted sitting on land. A boat cannot go ashore, so that was a bug, and it is fixed.

![A tug pushing at the bow of a container ship, on the harbour side](/blog/img/tugs-stay-on-the-water/tug-at-bow.jpg)

## What went wrong

- On arrival, the tugs were placed on the quay side of the ship, which put them on the wharf.
- While heading out to meet an inbound ship, they drove in a straight line from their berth, cutting across land.

## What changed

- Tugs travel along the same shipping channel the ships use, so they follow the water.
- When assisting, they take the harbour side of the hull, never the quay side.
- A final check blocks any move that would put a tug on land.

We ran the real model for 40 simulated minutes and tested every berth with five ship sizes. No tug touched land in any of it.

Boats stay on water, and cars, trucks and trains stay on land. The tugs now follow that rule too.
