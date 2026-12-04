---
title: A calmer, more realistic sea
date: 2026-12-04
type: update
category: Sea
summary: The sea is now drawn by a shader, then toned down to a smooth deep blue with a soft, slow swell.
image: /blog/img/calmer-sea/calm.jpg
---

The sea is now drawn by a small graphics shader instead of tiled wave pictures. Waves follow the live swell and wind from the marine forecast, and the water reflects the sky more at glancing angles.

![The calmer sea: smooth deep blue with a soft, slow swell off the moles](/blog/img/calmer-sea/calm.jpg)

The first version was too busy, with sharp facets and sparkle. This update removes the fine ripples and sun glitter, softens the swell, and keeps whitecaps for strong wind only. Shallow water near the beaches still shows its turquoise.

Browsers without WebGL fall back to the older wave textures.
