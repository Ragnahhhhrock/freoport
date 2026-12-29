---
title: Traffic no longer sits still at a green light
date: 2026-12-29
time: 19:57
type: fix
category: Roads & Traffic
summary: Vehicles sometimes waited through a whole green because a vehicle stopped at another red was still holding the junction. That is fixed.
image: /blog/img/junction-green/crossing.jpg
---

A van stopped at a green light with nothing in its way. It was a bug, and other vehicles were caught by it too, some for a full 24-second green.

![A van and a car cross Stirling Highway at Canning Highway on green, while the other approaches wait](/blog/img/junction-green/crossing.jpg)

## What went wrong

Vehicles in the model book the junction before they drive into it, so they never collide. When a light turned amber or red, a vehicle that had booked the junction but then stopped could keep its booking. Traffic with a green light saw the junction as taken and waited.

## What changed

- A vehicle that stops for a light now always gives the junction back.
- A vehicle standing at a red cannot book the junction until its light turns green.

In 13 simulated minutes of evening traffic, vehicles used to lose about 485 seconds of green to this. Now they lose none. At the afternoon peak it fell from 654 seconds to 12. Checks still show no vehicle crossing on red and no collisions.

## You will still see some waiting

Vehicles do stop at a green when the queue ahead leaves no room to clear the junction, when people are crossing, or while turning traffic finishes.
