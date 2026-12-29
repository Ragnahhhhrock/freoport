# Freoport design system: Control Room

A port operations console: near-black ground, phosphor and cyan signals, monospaced data, square corners. Source of truth is `freoport.css` (tokens on `:root`, prefixed `--fp-`). Live reference: https://freoport.com/design/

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

Blog category colours live in `CATS` in `tools/build-blog.js`; they are used for borders and labels, with white text.

## Type
- Space Grotesk (400, 500, 700): headings and text. Page body 16px/1.6; model panels 12px.
- JetBrains Mono (400, 500): data, nav, pills, tags, labels.
- Loaded from Google Fonts with `display=swap`; system fallbacks are in the tokens.

## Shape and space
Radius 2px everywhere. Border `1px solid var(--fp-line)`. Spacing scale 4, 8, 12, 16, 24, 32, 48px (`--fp-s1`…`--fp-s7`). Shadow only on floating map controls.

## Components
Header + nav, post card, category label, filter pill, pager, figure, primary and ghost button (`.btn`, `.cta`), status chips, model panel (`.card`), map controls. See `/design/` for live examples.

## Rules
- Phosphor is the only primary action colour. Amber is for alerts.
- Colour is never the only signal.
- Focus outline is 2px phosphor; never remove it.
- Wordmark is lowercase `freoport_` with a phosphor underscore (CSS `::after` on `header .brand`).
- The sea on the map stays one flat colour: no waves, animation or distortion.

## Metadata and brand assets
- `favicon.svg` (rounded), `tools/icon-full.svg` (full bleed source), `apple-touch-icon.png` 180, `icon-192.png`, `icon-512.png`.
- `og-image.png` 1200x630 and `twitter-card.png` 1200x600, rendered with headless Chrome from `tools/brand/og.html` (the Twitter version sets `--h:600px`; map crop is `tools/brand/map.jpg`).
- Every page has `theme-color` and `color-scheme` (#0B1218, dark), canonical URL, Open Graph (`og:image` with type, width, height, alt) and Twitter `summary_large_image` tags including `twitter:image:alt`. Blog posts use their own screenshot as the social image when `image:` is set, else the defaults above.
- `site.webmanifest` uses the same colours and PNG icons.

## Theme preview: Code Flags
Add `?theme=flags` to the home page. Files: `themes/flags.css`, `themes/flags.js`, hooked in by `tools/3d/build.js`. Not linked from the site and marked noindex.
- Real signal flags are the icons, used close to their meaning at sea, always with words beside them.
- `data-tod` on `<html>` (dawn, noon, dusk, night) follows the model's sun and sets the panel colours.
- The sea stays one flat colour. Its night, day, dusk and overcast values come from `FP_SEA`; day is a deep signal blue, `#0A369A`.
