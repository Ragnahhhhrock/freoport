---
title: Smoother camera when following trains, buses and trucks
date: 2026-12-29
time: 19:24
type: fix
category: Interface
summary: The chase camera juddered when it followed a train, bus or truck. It now glides along with them.
image: /blog/img/steady-chase-camera/chase.jpg
---

Following a train, bus or truck gave a jerky picture. The camera now moves smoothly, both on the automatic tour and when you pick a service from the Public transport menu.

![Following a train, a bus over the Walyalup Bridge and a container truck](/blog/img/steady-chase-camera/chase.mp4)

## What was wrong

- The trains, the traffic and the camera each kept time slightly differently, so they slipped against each other by up to about 20 centimetres from one picture to the next. They now share one clock.
- The camera was fixed rigidly to the vehicle, so every sudden stop or kink in a lane shook the whole view. It now rides on a cushioned point that keeps pace without lagging behind.
- The camera lurched up and down as buildings came between it and the vehicle. It now rises gently, and waits until the view has been clear for a second before coming down.
- Shadows were redrawn less often than the vehicle moved, so they hopped along behind it. They are now redrawn more often while the camera is following.

## Known limits

Vehicles still jump up or down where they join or leave Stirling Bridge, because the model has no ramps there yet. The camera now eases over the jump, but the vehicle does not.
