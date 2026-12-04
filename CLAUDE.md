# Freoport rules

- Push every update to this repo (`main`), committing automatically.
- **Blog rule:** every feature added or bug fixed gets a blog post, published in the same commit as the change.
  1. Add `blog/posts/YYYY-MM-DD-slug.md` with front matter `title`, `date`, `type` (`feature` | `fix` | `update`) and `summary`, then a short body (paragraphs, `## headings`, `- ` lists). Add `image:` (a `/blog/img/...` path) to front matter for the social preview.
  - **Screenshots:** every feature post includes at least one screenshot of the feature (fixes include one when the bug is visible). Capture with headless Chrome against a local `python3 -m http.server`, set the camera via `cam`/`updView()`, save as JPEG (width ≤ 1400) in `blog/img/<slug>/`, and embed on its own line as `![caption](/blog/img/<slug>/name.jpg)`.
  2. Run `node tools/build-blog.js` (regenerates `/blog/`, `/blog/<slug>/`, `blog/feed.xml` and `sitemap.xml`).
  3. Commit the change, the post and the generated files together and push.
- Blog lives at `/blog/` and is linked from the Blog pill on the model and the nav on About and blog pages.
