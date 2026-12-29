# Freoport rules

- The home page `index.html` is generated. Edit `map/index.html` or `3d/*.js`, then run `node tools/3d/build.js`.
- Push every update to this repo (`main`), committing automatically.
- **Blog rule:** every feature added or bug fixed gets a blog post, published in the same commit as the change.
  1. Add `blog/posts/YYYY-MM-DD-slug.md` with front matter `title`, `date`, `type` (`feature` | `fix` | `update`), `category` (one of the `CATS` in `tools/build-blog.js`: Scenery, Sea, Port Operations, Roads & Traffic, Interface, Changelog; a new category needs a colour added to `CATS`) and `summary`, then a short body (paragraphs, `## headings`, `- ` lists). Add `image:` (a `/blog/img/...` path) to front matter for the social preview.
  - **Screenshots:** every feature post includes at least one screenshot of the feature (fixes include one when the bug is visible). Capture with headless Chrome against a local `python3 -m http.server`, set the camera via `cam`/`updView()`, save as JPEG (width ≤ 1400) in `blog/img/<slug>/`, and embed on its own line as `![caption](/blog/img/<slug>/name.jpg)`.
  2. Run `node tools/build-blog.js` (regenerates `/blog/`, `/blog/<slug>/`, `blog/feed.xml` and `sitemap.xml`).
  3. Commit the change, the post and the generated files together and push.
- The permalink is generated from the post `title` (`/blog/<title-slug>/`), not the filename; the filename slug is only the image folder name. Blog index is paginated at 10 posts per page (`/blog/page/N/`) with category pill filters (`/blog/category/<cat>/`). Never rename a published post's title without adding its old slug to `tools/legacy-slugs.json`.
- Blog lives at `/blog/` and is linked from the Blog pill on the model and the nav on About and blog pages.
- **Hard rule: boundaries.** No structure (building, landmark model, verandah, tank, stack) may overlap a road, the rail line, the water or the open sea. Footprints are clipped in `geo.js` (see `tools/footprints/`), and landmark models are fitted inside their footprint in `landmarks.js`. Check this for every new or moved structure.
- **Hard rule: collisions.** Nothing that moves may pass through anything else that moves: ships, tugs, ferries, boats, cars, buses, trucks, straddle carriers, trains. After changing any movement run `node tools/audit/collisions.js / 1800 16.5` and the same for `/map/`; `res` and `land` must be empty.
