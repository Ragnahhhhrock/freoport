# Freoport rules

- Push every update to this repo (`main`), committing automatically.
- **Blog rule:** every feature added or bug fixed gets a blog post, published in the same commit as the change.
  1. Add `blog/posts/YYYY-MM-DD-slug.md` with front matter `title`, `date`, `type` (`feature` | `fix` | `update`) and `summary`, then a short body (paragraphs, `## headings`, `- ` lists).
  2. Run `node tools/build-blog.js` (regenerates `/blog/`, `/blog/<slug>/`, `blog/feed.xml` and `sitemap.xml`).
  3. Commit the change, the post and the generated files together and push.
- Blog lives at `/blog/` and is linked from the Blog pill on the model and the nav on About and blog pages.
