---
title: The view player now stays put when the view changes
date: 2026-12-29
time: 19:34
type: fix
category: Interface
image: /blog/img/view-player-stays-put/player.jpg
summary: The camera player is now one fixed size in one fixed place, so previous, play and next no longer move under your cursor.
---
The player at the bottom of the port used to stretch and shrink to fit the name of each view. Because it is centred, its buttons moved every time, so pressing next twice in a row could miss.

![Eight views in a row, with the player and its buttons holding still](/blog/img/view-player-stays-put/player.mp4)

## What changed
- The player keeps the same width whatever the view is called, and its buttons never move.
- The Harbour, Ships, Cranes and Town of Fremantle buttons no longer shift when one of them lights up.
- When a whale or shark is spotted, its button appears above the player instead of pushing the player up.
- On phones, long view names wrap onto a second line inside the player instead of being cut off.
