# Freoport design system: Control Room

A port operations console: near-black ground, phosphor and cyan signals, monospaced data, square corners. Source of truth is `freoport.css` (tokens on `:root`, prefixed `--fp-`).

## Colour
| Token | Hex | Use |
|---|---|---|
| `--fp-bg` | #0B1218 | Page ground |
| `--fp-panel` | #121C25 | Header, cards, buttons |
| `--fp-panel-hi` | #1B2A36 | Hover, code background |
| `--fp-line` | #24323E | Borders, dividers |
| `--fp-sea` | #15303F | Sea reference colour (flat, never animated) |
| `--fp-ink` / `--fp-ink-strong` | #D6E2EA / #FFFFFF | Text / headings |
| `--fp-muted` | #9DB0BF | Secondary text |
| `--fp-phosphor` | #5CF2B0 | Primary action, links, live signal |
| `--fp-cyan` | #4CC9F0 | Secondary signal (berthed, footer links) |
| `--fp-amber` | #FFB547 | Alerts and tags only |

Blog category colours live in `CATS` in `tools/build-blog.js`, one unique colour each: Scenery #7ED957, Sea #4DA3FF, Port Operations #FF8A4C, Roads & Traffic #B794FF, Interface #FF7EB6, Changelog #F2DC4E, Fremantle Guides #38E0D0 ("All" is #D6E2EA). They are bright so that dark text (`--fp-bg`) sits on them. The build stops if two categories share a colour.

## Type
- Space Grotesk (400, 500, 700): headings and text. Page body 16px/1.6; model panels 12px.
- JetBrains Mono (400, 500): data, nav, pills, tags, labels.
- Loaded from Google Fonts with `display=swap`; system fallbacks are in the tokens.

## Shape and space
Radius 2px everywhere, except the blog category menu, category labels and type labels, which are pills (`--fp-pill`). Border `1px solid var(--fp-line)`. Spacing scale 4, 8, 12, 16, 24, 32, 48px (`--fp-s1`…`--fp-s7`). Shadow only on floating map controls.

## Components
Header + nav, post card (16:9 screenshot at left, stacked above the text on phones), category label, category menu pill (tinted in its colour, solid when selected), pager, previous/next post links (`.postnav`: older left, newer right, stacked on phones), figure, primary and ghost button (`.btn`, `.cta`), status chips, model panel (`.card`), map controls.

### Instrument units
`#dock` on the model, top right on larger screens (never on phones), holds the Wind unit (`#wind`) and the Swell / tide unit (`#sea`). Malcolm, 30 Dec 2026: they follow Control Room like everything else; the earlier white "Doctor" readout is gone.
- Standard panel, JetBrains Mono: phosphor label at left, source at right, white figures, muted detail. A square dial shows direction: phosphor arrow for wind, cyan for swell.
- Buttons in `#dockT` (Wind, Swell / tide and, on the home page, Visits) switch the units on and off: filled phosphor with a solid square when on, outlined with an empty square when off. They never move or change size. The choice is kept in the browser (`freoportUnits`); both start on.
- The arrows point the way the air or swell is moving across the model as seen, so they and the N ticks turn with the camera.
- Always say when a figure is a sample or a preset (amber). Tide is a sea level model, not the Fremantle gauge, and reads "estimated tide" when the feed is missing. The time slider moves the tide, not the wind or swell.
- "The Doctor is in" shows only for a live, dry, 20 to 39 km/h wind from the south to west between 11:00 and 20:00.
- The units sit side by side on screens under 900px tall, and stacked otherwise. The panels never take clicks.
- `--dk` on `body` is the height of `#dock`; the visit counter and Latest update are placed from it. A new unit goes in `#dockU` with a button in `#dockT`.

### Latest update
`#news` on the model: a small panel under the instrument units with the newest post's card thumbnail, a phosphor mono label and the post's title, linked to the post. The picture runs across the top of the panel on screens at least 821px tall and 601px wide and sits beside the title on smaller ones. Not shown on phones. `tools/build-blog.js` writes the block. Hidden on screens under 480px tall, where there is no room.

### Phone view
On phones (600px wide or less, or a touch screen 480px tall or less) the model starts with `body.tidy`: only Menu, the sound button, the Controls button (`#tidyBtn`, bottom right) and a one-sentence footer show (Malcolm, 30 Dec 2026: bare minimum on page load, as many menus hidden as possible). The radio button stays only while the radio is playing. Controls adds only the time slider, the camera player and the view menus (Malcolm, 30 Dec 2026: essential information only). Everything else stays off the port on a phone and lives in the menu: Play Freo Hunt at the top, the radio in Things to see, a one-line wind, swell and tide reading in Settings under Weather, and Blog, coffee, Mal Gordon and 30 Products 30 Days links in About. The visit counter and Latest update are not shown on phones. Menu items for phones only have the class `ph`. Do not add anything to the opening view or to Controls; anything new placed over the model must be added to the `body.phone` hide list in `map/index.html` and, if it is needed, given a place in the menu.

### Badges
Home page only; both hide during a Freo Hunt. Styles are in `MGM` in `tools/3d/build.js`.
- **Mal Gordon** (`#malBadge`): at the top, beside Menu (centred on screens over 1720px wide). It follows Control Room (Malcolm, 30 Dec 2026): standard panel, 1px phosphor border, 2px corners, square photo, JetBrains Mono in phosphor, 34px high like the controls beside it. Where the top row is short of room (under 781px, and 901 to 974px wide) it is the photo alone. On phones it is a link in About instead. The snippet is `tools/brand/mal-gordon-badge.html`, copied as is from `assets/logos/mal-gordon-badge-themed.html` in the malgordon repo; restyle it only through its `--mgm-*` properties, and do not change its photo, words or link.
- **30 Products 30 Days** (`#p30`): at the right of the footer, in its own colours: 40px high on desktop, 28px at 900px wide or less. On phones it is a link in About instead. `/map/` still has it at the top.

### Menu
`#main`, behind the Menu button, holds five closed sections: Transport, Ships and cargo, Things to see, Settings, About (the map view adds Landmarks). Malcolm, 30 Dec 2026: show only what is absolutely necessary.
- It starts closed on every screen, and opens again on desktop only if the visitor left it open. One section, and one sub-section inside it, is open at a time (`name` on `<details>`).
- Nothing sits above the sections: no intro, no live counts. One exception, on phones only: the filled Play Freo Hunt button (1 Jan 2027).
- Never repeat what is already on screen: time is the slider, wind, swell and tide are the instrument units, places are the view menus. On phones the units are off the port, so Settings has one line for them.
- New items go inside an existing section, with a label of one to three words. Notes are one short line. Longer explanations, estimates and data credits go in About, Sources and credits; the credits there are licence terms, so keep them.

### Street map
`/streets/` is flat and still: land `--fp-bg`/`--fp-panel` tones on `--fp-sea`, streets lighter the more important they are, malls in violet grey, names in near-white Space Grotesk with a dark outline, water, parks and beaches in italics of their own tint. Phosphor is only for controls and the chosen street. On the map: 3D port, Find a street, zoom in and out, the OpenStreetMap credit, and a card when a street is chosen. Nothing else.

### View menus
`#camRow` on the home page holds the parent menus (Harbour, Ships, Cranes, Town of Fremantle, North & East Fremantle, Notre Dame, Memorials), always on show on larger screens; on phones they are behind Controls, in one row to swipe along. Pressing one opens its list (`.camList`) above the row; only one is open at a time. Choosing a view, tapping elsewhere or Escape closes it. The parent of the current view is filled phosphor, as is the view inside the list. Menus and views are set in `MENUS`, `PRESETS`, `TOWN`, `NORTH` and `MEMORIALS` in `3d/director.js`; do not add loose view buttons to the row.

**Picture strips** (Malcolm, 30 Dec 2026). Town of Fremantle and Memorials (`STRIPS` in `3d/director.js`) open as one row of pictures to swipe through (`.camList.pics`), with the name under each. The chosen one is filled phosphor and bordered. Rules: swiping never moves the camera, only choosing does; the strip stays open after a choice and while the camera is dragged; a tap on the port, its parent button or Escape closes it. The mouse wheel and the arrow keys go along it. On phones the parent menus become one sideways-scrolling row while a strip is open, and the time slider, instrument units, latest update, visit counter and Mal Gordon badge step aside so the view can be seen.

`#camPlay`, the camera player, is a fixed width (full width on phones) and must never resize or move when the view changes. Captions take the space left over: one line on desktop, up to two on phones. Nothing in `#camRow` may change width when selected, so mark the active button without changing its font weight, and the sighting button sits above the player, out of the flow.

The link button (`.ln`) is the last thing in the player, at its right end. Pressed, the chain turns to a tick and the caption reads "Link copied" for about two seconds; nothing moves or changes size.

Each parent menu has its own link button at the right of its heading, because the open list can cover the player. It behaves the same way, with the message in the heading. The heading stays put while a long list scrolls.

### Freo Hunt
The game is a product of its own at hunt.freoport.com (Malcolm, 1 Jan 2027). On the port, `#huntBtn` is a card under Menu with a picture, one line and a filled Play now; where there is no room (900px wide or less, or 700px tall or less) it is one filled button beside the coffee button. On phones it is the filled button at the top of the menu and a line on the loading screen. Its site keeps to Control Room: wordmark `freo hunt_`, the live port behind a dark scrim, the loading bar where Start game will be, and the high scores beside it. Share image, icon and key picture are the Ferris wheel and a phosphor magnifying glass, never one of the real people. While a hunt is on, `body.hunting` hides every other control and all labels. The game uses the standard panel and ghost button, with one filled phosphor button per state. The clock turns amber for the last 10 seconds, and always shows the number too. Clues are read out by screen readers; Enter taps the ring in the middle of the view for keyboard players. Styles are in `3d/hunt.js`. The start screen is a short silent film, three steps, and Start game beside High scores. The high score table marks the player's own new row in phosphor and bold.

### Loading screen
`#ldName` above the loading bar types out "freo port" one letter at a time, led by the phosphor underscore, which then blinks until the port is ready. Letters and timings are in `typed` in `tools/3d/build.js`. Only opacity is animated, so it stays smooth while the page is busy. With reduced motion the name is simply there.

On a first visit `#ldAsk` shows under the name before the bar: the detail slider (three stops, level name in phosphor, one line saying what it includes) and a "Load the port" button. The choice is kept in the browser, so later visits go straight to the bar. The same slider (`.dtR`, `.dt`) is under Settings in the menu, without the description, and its button shows only when another level is picked.

While the bar runs on a computer, `#ldLess` below it offers the levels lighter than the one loading (Malcolm, 30 Dec 2026): panel buttons, level name in phosphor, one muted line each, lightest first. Never on phones, and not at low.

### Visit counter
`#visits` on the home page (`3d/visits.js`): standard panel, phosphor JetBrains Mono digits on `--fp-bg` tiles, below the instrument units. It slides in and the digits roll up from zero once the port has loaded and is drawing smoothly; no roll with reduced motion. A Visits button in `#dockT` (home page only, added when the count arrives) hides and shows it like the instrument units, and the digits roll again each time it is shown (Malcolm, 30 Dec 2026). Label it "visits", not "visitors": the count is per browser session. It never takes clicks. On the home page the Latest update panel moves below it (beside it on phones). It is not shown in the tidy phone view; Controls brings it back.

## Rules
- Phosphor is the only primary action colour. Amber is for alerts.
- Colour is never the only signal.
- Focus outline is 2px phosphor; never remove it.
- Wordmark is lowercase `freoport_` with a phosphor underscore (CSS `::after` on `header .brand`).
- The sea on the 3D home page moves with the live swell. The sea on `/map/` stays one flat colour: no waves, animation or distortion.

## Metadata and brand assets
- `favicon.svg` (rounded), `tools/icon-full.svg` (full bleed source), `apple-touch-icon.png` 180, `icon-192.png`, `icon-512.png`.
- `og-image.png` 1200x630 and `twitter-card.png` 1200x600, rendered with headless Chrome from `tools/brand/og.html` (the Twitter version sets `--h:600px`; map crop is `tools/brand/map.jpg`).
- Every page has `theme-color` and `color-scheme` (#0B1218, dark), canonical URL, Open Graph (`og:image` with type, width, height, alt) and Twitter `summary_large_image` tags including `twitter:image:alt`. Blog posts use their own screenshot as the social image when `image:` is set, else the defaults above.
- `site.webmanifest` uses the same colours and PNG icons.
