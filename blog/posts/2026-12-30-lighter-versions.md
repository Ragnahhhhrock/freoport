---
title: Load a lighter version of the port while you wait
date: 2026-12-30
time: 15:42
type: feature
category: Interface
summary: On a computer, the loading screen now offers low or medium detail while the port loads. Every level also loads faster than before.
image: /blog/img/lighter-versions/offer.jpg
---

The port asks how much detail you want on your first visit, then remembers it. If you chose high, every later visit loaded high, and the only way to change was to wait for it to finish.

Now, on a computer, the lighter versions are offered while the port loads.

![Choosing low detail part way through loading. Sped up](/blog/img/lighter-versions/switch-to-low.mp4)

- **Low detail** is the fastest. It has no trees or shadows, and the sea is still.
- **Medium detail** is a little quicker than high, and lighter for your computer to run.

Press one and the port starts again at that level. If you opened a link to a view, you still arrive at that view. Your browser remembers the new level, and you can change it back in the menu, under Settings.

![The loading screen with the low and medium detail buttons](/blog/img/lighter-versions/offer.jpg)

Phones do not show the buttons, to keep the screen simple.

## Every level loads faster

While adding this we found that loading spent a lot of its time checking whether points on the map were inside a building, and it went through every building in Fremantle each time. It now checks only the buildings nearby, and gets the same answers.

On our test computer, which has no graphics card, one run at each level gave:

- Low: 51 seconds before, 19 seconds now
- Medium: 64 seconds before, 40 seconds now
- High: 72 seconds before, 41 seconds now

Your own times will differ, and most computers have a graphics card, which helps a lot.
