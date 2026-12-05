---
title: A simple visitor counter joins the footer
date: 2026-12-05
type: feature
category: Interface
summary: The model now shows a running count of visits in the bottom-left footer, counting once per browser session.
image: /blog/img/visitor-counter/footer.jpg
---

The footer of the port model now shows how many visits the site has had.

![The visit count beside the footer disclaimer](/blog/img/visitor-counter/footer.jpg)

## How it works

- Each browser session counts once, so reloading the page doesn't inflate the total.
- The count comes from a free hosted counter service; if it can't be reached, the counter simply stays hidden.
- No cookies are set and no personal data is stored.
