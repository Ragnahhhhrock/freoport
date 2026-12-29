---
title: Building corners no longer stick out into the road
date: 2026-12-29
time: 18:07
type: fix
category: Scenery
summary: 127 buildings with pitched roofs had a corner standing in the road in the 3D model. They have all been pulled back.
image: /blog/img/roof-corners/after.jpg
---

While adding cycling lanes, one rider passed straight through the corner of a building on Phillimore Street. The corner was standing in the road.

![Before: the corner of the building covers the bike lane](/blog/img/roof-corners/before.jpg)

![After: the building stops short of the road](/blog/img/roof-corners/after.jpg)

## What was wrong

Buildings are trimmed so they never overlap a road. Those with pitched roofs were then drawn as a plain rectangle, which ignored the trimming.

## The fix

Every building in the 3D model was checked. 127 had a corner in the road. 75 were made slightly smaller, and 52 now follow their trimmed outline with a flat roof.
