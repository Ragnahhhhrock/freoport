---
title: The camera now flies over things, not through them
date: 2026-12-29
time: 19:33
type: fix
category: Interface
summary: Changing views in the 3D port no longer takes the camera through ships, cranes and buildings. It climbs over whatever is in between and comes down on the far side.
image: /blog/img/up-and-over/over-the-cranes.jpg
---

Until now the camera moved between views in a straight line, even when a container ship or a row of cranes stood in the way. Now it goes up, over and down again.

![Leaving the dockside view, over the quay cranes and container stacks at North Quay](/blog/img/up-and-over/over-the-cranes.jpg)

## How it works

Before setting off, the camera checks what stands between it and the next view: buildings, cranes, container stacks, bridges, ships, tugs and ferries. It allows for ships and ferries that will have moved by the time it gets there, then takes the shortest path that clears everything.

- **Previous, next and the view buttons** all fly this way, and so do places picked from the menu.
- **Longer trips take longer**, up to about five seconds, so the port does not rush past.
- **The wheelhouses** of the tug and the pilot boat, and the crane operator's cab, are entered and left through a brief fade, because the only other way in is through the window.
- **On the auto camera**, changes to somewhere far away still fade and cut. Press next or previous and it flies.

If your device is set to reduce motion, views fade from one to the next as before.
