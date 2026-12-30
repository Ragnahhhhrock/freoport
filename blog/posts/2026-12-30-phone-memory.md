---
title: Freo Port now needs about half the memory on phones
date: 2026-12-30
time: 12:01
type: fix
category: Interface
summary: Some phones were closing the port with "Can't open this page". It now needs about half the memory, and drops to a lighter level of detail if it is ever closed again.
image: /blog/img/phone-memory/lower-detail.jpg
---

Opening the port on an iPhone could end with "Can't open this page". The most likely cause is memory: phones close a page that uses too much, and the port had grown a lot with this week's new buildings.

## What changed

- The page kept a second copy of every building, tree and sign after handing them to the graphics chip. On phones, and at low and medium detail, those copies are now let go.
- Surface colours and directions are stored more compactly.
- Signs and other large surface pictures are drawn at half size on phones and at low and medium detail.

In a test at phone size, medium detail went from about 1,150 MB to about 590 MB. The views we compared looked the same. That test ran on a computer, so an actual phone will differ.

## If it still runs out

If your browser closes the port, open it again in the same tab and it loads one level of detail lower. If low is still too much, you get the map view instead.

![The loading screen after the browser has closed the port, now loading in medium detail](/blog/img/phone-memory/lower-detail.jpg)

You can put the detail back up in the menu, under Detail.
