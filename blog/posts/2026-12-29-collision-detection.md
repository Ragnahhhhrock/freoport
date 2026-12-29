---
title: Ships, tugs and traffic no longer pass through each other
date: 2026-12-29
type: fix
category: Port Operations
summary: Tugs were sailing through ships. Every moving thing in the port now has collision detection, on the water and on the roads.
image: /blog/img/collision-detection/push.jpg
---

Tugs were sailing straight through the ships they were meant to be helping. That can't happen in a real port, so it can't happen here.

![Two tugs pushing a container ship onto her berth, noses against the hull](/blog/img/collision-detection/push.jpg)

## On the water

- Tugs now work a ship properly. One leads and one follows, then both move around to the harbour side and push her onto the berth. When she leaves, they draw her off with lines and escort her out.
- A ship waits outside the moles until her tugs are ready, and won't leave the berth until they are in place.
- One large ship manoeuvres in the harbour at a time.
- Rottnest ferries now run beside the ship channel instead of down the middle of it, and slide in sideways at the wharf so they miss the boat on the next berth. A ship waits for a gap in the ferry timetable before she moves.
- The pilot boat and the launch keep clear of the ship channel. An anchored ship that was sitting in the channel has been moved.

![A container ship coming up the harbour with a tug ahead on a line](/blog/img/collision-detection/escort.jpg)

![A Rottnest ferry passing beside a vehicle carrier in the harbour mouth](/blog/img/collision-detection/ferry.jpg)

## On land

- Every car, timetabled bus, truck and straddle carrier now reserves the ground ahead of it before it moves. Two vehicles can't hold the same spot.
- Vehicles queue and take turns at junctions. Before, a car stuck for five seconds simply drove through whatever was in front.
- Traffic stops at the level crossing while a train goes through.
- Divided roads now run one way on each side, with two lanes on the main ones.
- Yard trucks have separate lanes in and out, and only one vehicle uses each aisle between the stacks at a time.

![Traffic queuing at a junction](/blog/img/collision-detection/junction.jpg)

## How it was checked

A new test compares every moving thing with every other one while the port runs. The old version had thousands of overlaps in 15 simulated minutes. The water was then run for a full simulated day, with nearly 300 arrivals, and no hulls touched. The roads were run at the morning peak, midday and evening peak until nothing overlapped.

One shortcut remains: at busy times a vehicle boxed in for too long is taken off the road, out of close view where possible.
