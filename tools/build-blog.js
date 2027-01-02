#!/usr/bin/env node
// Builds the blog from blog/posts/*.md into:
//   /blog/ and /blog/page/N/                       (paginated index, PER_PAGE posts each)
//   /blog/category/<cat>/ and .../page/N/          (category filter pages)
//   /blog/<title-slug>/                            (posts; slug comes from the post title)
//   redirect stubs for old slugs (tools/legacy-slugs.json), /blog/feed.xml, sitemap.xml
//   the "Latest update" block on the model (map/index.html, then the home page via tools/3d/build.js)
// Run: node tools/build-blog.js
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const postsDir = path.join(root, 'blog', 'posts');
const SITE = 'https://freoport.com';
const PER_PAGE = 10;
const AUTHOR = 'Malcolm Gordon';

// Category -> colour, one each (bright, as dark text sits on it; >= 4.5:1 contrast). Add new categories here.
const CATS = {
  'Fremantle Guides': { color: '#38E0D0', blurb: 'Visitor guides to Fremantle: the port, ferries, beaches, landmarks and where to eat.', title: 'Fremantle guides: port, ferries, beaches and landmarks' },
  'Scenery':         { color: '#7ED957', blurb: 'Buildings, landmarks and people that make the Fremantle scene.' },
  'Sea':             { color: '#4DA3FF', blurb: 'Water, swell, tide and weather in the model.' },
  'Port Operations': { color: '#FF8A4C', blurb: 'Ships, cranes, containers and how the port works.' },
  'Roads & Traffic': { color: '#B794FF', blurb: 'Roads, bridges and vehicles around the port.' },
  'Interface':       { color: '#FF7EB6', blurb: 'Menus, controls and how the model works on your device.' },
  'Changelog':       { color: '#F2DC4E', blurb: 'Roundups of everything that has changed.' },
};
if (new Set(Object.values(CATS).map(c => c.color.toLowerCase())).size < Object.keys(CATS).length) throw new Error('Two categories share a colour in CATS');
const TYPES = { feature: 'Feature', fix: 'Fix', update: 'Update', guide: 'Guide' };
// The guide linked from the foot of a post that does not name one with `guide:` in its front matter (a filename slug).
const CAT_GUIDE = { 'Scenery': 'guide-things-to-do', 'Sea': 'guide-beaches', 'Port Operations': 'guide-fremantle-port', 'Roads & Traffic': 'guide-things-to-do', 'Interface': 'guide-fremantle-port', 'Changelog': 'guide-fremantle-port' };

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const slugify = s => {
  let t = s.toLowerCase().replace(/['’]/g, '').replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  if (t.length > 70) { t = t.slice(0, 70); t = t.slice(0, t.lastIndexOf('-')); }
  return t;
};
const jsonld = o => '<script type="application/ld+json">' + JSON.stringify(o).replace(/</g, '\\u003c') + '</script>\n';
const inline = s => esc(s).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/`(.+?)`/g, '<code>$1</code>').replace(/^\*([^*]+)\*$/, '<em>$1</em>')
  .replace(/\[(.+?)\]\((.+?)\)/g, '<a href="$2">$1</a>');
function md(src) {
  const out = []; let list = false;
  for (const line of src.split('\n')) {
    if (/^- /.test(line)) { if (!list) { out.push('<ul>'); list = true; } out.push('<li>' + inline(line.slice(2)) + '</li>'); continue; }
    if (list) { out.push('</ul>'); list = false; }
    const im = line.match(/^!\[(.*)\]\((.+)\)$/);
    if (im && /\.mp4$/.test(im[2])) { // animation: silent loop; needs a still beside it with the same name (.jpg), used as the poster
      const poster = im[2].replace(/\.mp4$/, '.jpg');
      for (const f of [im[2], poster]) if (!fs.existsSync(path.join(root, f))) throw new Error('Animation file not found: ' + f);
      out.push('<figure><video src="' + esc(im[2]) + '" poster="' + esc(poster) + '" aria-label="' + esc(im[1]) + '" autoplay muted loop playsinline controls preload="metadata"></video><script>if(matchMedia("(prefers-reduced-motion: reduce)").matches){const v=document.currentScript.previousElementSibling;v.autoplay=false;v.pause()}</script><figcaption>' + inline(im[1]) + '</figcaption></figure>'); continue;
    }
    if (im) { out.push('<figure><img src="' + esc(im[2]) + '" alt="' + esc(im[1]) + '" loading="lazy"><figcaption>' + inline(im[1]) + '</figcaption></figure>'); continue; }
    if (/^## /.test(line)) out.push('<h2>' + inline(line.slice(3)) + '</h2>');
    else if (line.trim()) out.push('<p>' + inline(line) + '</p>');
  }
  if (list) out.push('</ul>');
  return out.join('\n');
}
function parse(file) {
  const raw = fs.readFileSync(path.join(postsDir, file), 'utf8');
  const m = raw.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!m) throw new Error(file + ': missing front matter');
  const meta = {}; m[1].split('\n').forEach(l => { const i = l.indexOf(':'); meta[l.slice(0, i).trim()] = l.slice(i + 1).trim(); });
  for (const k of ['title', 'date', 'type', 'category', 'summary']) if (!meta[k]) throw new Error(file + ': missing ' + k);
  // posts on the same day are ordered by time, so the newest one is the one shown on the model
  if (meta.time ? !/^([01]\d|2[0-3]):[0-5]\d$/.test(meta.time) : meta.date > '2026-12-29') throw new Error(file + ': needs time: HH:MM (24-hour, Perth)');
  if (!CATS[meta.category]) throw new Error(file + ': unknown category "' + meta.category + '" (add it with a colour to CATS in tools/build-blog.js)');
  if (!TYPES[meta.type]) throw new Error(file + ': unknown type "' + meta.type + '"');
  meta.id = file.replace(/\.md$/, '').replace(/^\d{4}-\d{2}-\d{2}-/, ''); // filename slug; also the image folder name
  meta.slug = slugify(meta.title);                                     // permalink comes from the title
  meta.catSlug = slugify(meta.category);
  meta.body = md(m[2].trim());
  const firstImg = m[2].match(/!\[[^\]]*\]\((\/blog\/img\/[^)]+)\)/);
  if (firstImg) firstImg[1] = firstImg[1].replace(/\.mp4$/, '.jpg'); // an animation is represented by its still
  meta.ogImage = meta.image || (firstImg && firstImg[1]) || null;
  meta.words = m[2].split(/\s+/).filter(Boolean).length;
  return meta;
}
const posts = fs.readdirSync(postsDir).filter(f => f.endsWith('.md')).map(parse)
  .sort((a, b) => b.date.localeCompare(a.date) || (b.time || '').localeCompare(a.time || '') || b.id.localeCompare(a.id));
// Titles for search results: `seoTitle` when a post has one (the heading and permalink still come from `title`), otherwise the title plus the site and place.
for (const p of posts) p.docTitle = p.seoTitle ? (p.seoTitle.length > 49 ? p.seoTitle : p.seoTitle + ' — Freoport') : p.title + (/fremantle/i.test(p.title) ? ' — Freoport' : ' — Freoport, Fremantle');
const guides = posts.filter(p => p.type === 'guide');
for (const p of posts) if (p.guide && !guides.some(g => g.id === p.guide)) throw new Error(p.id + ': unknown guide "' + p.guide + '"');
const seen = {};
for (const p of posts) { if (seen[p.slug]) throw new Error('Duplicate permalink "' + p.slug + '" (' + p.id + ' and ' + seen[p.slug] + ')'); seen[p.slug] = p.id; }

// ---- Card thumbnails: blog/img/thumbs/<id>.jpg, made from each post's image when missing or changed ----
const thumbDir = path.join(root, 'blog', 'img', 'thumbs');
fs.mkdirSync(thumbDir, { recursive: true });
const manifestFile = path.join(thumbDir, 'sources.json');           // which image each thumbnail was made from
const made = fs.existsSync(manifestFile) ? JSON.parse(fs.readFileSync(manifestFile, 'utf8')) : {};
const sources = {}, jobs = [];
for (const p of posts) {
  if (!p.ogImage) { console.warn('No image for the blog card: ' + p.id); continue; }
  const src = path.join(root, p.ogImage), dest = path.join(thumbDir, p.id + '.jpg');
  if (!fs.existsSync(src)) throw new Error(p.id + ': image not found: ' + p.ogImage);
  sources[p.id] = p.ogImage + '#' + require('crypto').createHash('sha1').update(fs.readFileSync(src)).digest('hex').slice(0, 10);
  if (sources[p.id] !== made[p.id] || !fs.existsSync(dest)) jobs.push(src, dest);
  p.thumb = `/blog/img/thumbs/${p.id}.jpg?v=${sources[p.id].slice(-10)}`;
}
if (jobs.length) require('child_process').execFileSync('python3', [path.join(__dirname, 'blog-thumbs.py'), ...jobs], { stdio: 'inherit' });
fs.writeFileSync(manifestFile, JSON.stringify(sources, null, 1) + '\n');

const page = ({ title, desc, url, og, body, current, extraHead = '', image, imageAlt = 'freoport_ on a dark console background beside a map of Fremantle Inner Harbour', robots = 'index, follow' }) => `<!DOCTYPE html>
<html lang="en-AU">
<head>
<meta name="color-scheme" content="dark">
<meta charset="utf-8">
<!-- Google tag (GA4) -->
<script async src="https://www.googletagmanager.com/gtag/js?id=G-MR8RLYRCLQ"></script>
<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','G-MR8RLYRCLQ');</script>
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<meta name="author" content="${AUTHOR}">
<meta name="robots" content="${robots}">
<meta name="theme-color" content="#0B1218">
<link rel="canonical" href="${url}">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="manifest" href="/site.webmanifest">
<link rel="alternate" type="application/rss+xml" title="Freoport blog" href="/blog/feed.xml">
<meta property="og:type" content="${og}">
<meta property="og:site_name" content="Freoport">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${image || SITE + '/og-image.png'}">
${image ? '' : '<meta property="og:image:type" content="image/png">\n<meta property="og:image:width" content="1200">\n<meta property="og:image:height" content="630">\n'}
<meta property="og:image:alt" content="${esc(imageAlt)}">
<meta property="og:locale" content="en_AU">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(desc)}">
<meta name="twitter:image" content="${image || SITE + '/twitter-card.png'}">
<meta name="twitter:image:alt" content="${esc(imageAlt)}">
${extraHead}<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500&family=Space+Grotesk:wght@400;500;700&display=swap">
<link rel="stylesheet" href="/freoport.css?v=6">
<script defer src="https://sea.marcusholmes.me/s.js" data-t="w9s9ebas"></script>
</head>
<body>
<header>
  <div class="in">
    <a class="brand" href="/">Freoport</a>
    <nav aria-label="Main"><a href="/">Model</a><a href="https://hunt.freoport.com/">Freo Hunt</a><a href="/blog/"${current ? ' aria-current="page"' : ''}>Blog</a></nav>
  </div>
</header>
${body}
<footer>
  <p>Freoport is an illustrative simulation, not for navigation, and is not affiliated with Fremantle Ports. Made by <a href="https://malgordon.com" target="_blank" rel="noopener">Mal Gordon</a>.</p>
  <p style="margin:14px 0 0"><a href="https://30products30days.com/?ref=badge" target="_blank" rel="noopener" style="display:inline-flex;align-items:center;gap:10px;min-height:44px;padding:6px 20px 6px 8px;background:#16234F;color:#F2F5FA;border:3px solid #F2F5FA;border-radius:999px;box-shadow:4px 4px 0 0 #050A1F;font:700 15px/1.2 'DM Sans',Arial,sans-serif;text-decoration:none"><img src="https://30products30days.com/brand/logos/launch-badge.svg" alt="" width="32" height="32" style="display:block"><span>Part of 30 Products 30 Days</span></a></p>
</footer>
</body>
</html>
`;
const fmt = d => new Date(d + 'T00:00:00Z').toLocaleDateString('en-AU', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
const write = (rel, content) => { const f = path.join(root, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, content); };
const abs = u => SITE + u;
const catUrl = slug => `/blog/category/${slug}/`;
const catPill = p => `<a class="cat" style="--c:${CATS[p.category].color}" href="${catUrl(p.catSlug)}">${esc(p.category)}</a>`;

// Remove generated listing dirs and old post dirs so stale pages never linger.
fs.rmSync(path.join(root, 'blog', 'page'), { recursive: true, force: true });
fs.rmSync(path.join(root, 'blog', 'category'), { recursive: true, force: true });
const legacy = JSON.parse(fs.readFileSync(path.join(__dirname, 'legacy-slugs.json'), 'utf8'));
const byId = Object.fromEntries(posts.map(p => [p.id, p]));
for (const id of legacy) if (byId[id] && byId[id].slug !== id) fs.rmSync(path.join(root, 'blog', id), { recursive: true, force: true });

// ---- Category filter pills ----
const catList = Object.keys(CATS).filter(c => posts.some(p => p.category === c));
const pills = active => `<nav aria-label="Filter posts by category"><ul class="pills">
    <li><a class="pill" style="--c:#D6E2EA" href="/blog/"${active ? '' : ' aria-current="page"'}>All<small>${posts.length}</small></a></li>
${catList.map(c => `    <li><a class="pill" style="--c:${CATS[c].color}" href="${catUrl(slugify(c))}"${active === c ? ' aria-current="page"' : ''}>${esc(c)}<small>${posts.filter(p => p.category === c).length}</small></a></li>`).join('\n')}
  </ul></nav>`;

// ---- Paginated listings (All + each category) ----
function listing(list, cat) {
  const base = cat ? catUrl(slugify(cat)) : '/blog/';
  const pages = Math.max(1, Math.ceil(list.length / PER_PAGE));
  const url = n => n === 1 ? base : `${base}page/${n}/`;
  for (let n = 1; n <= pages; n++) {
    const slice = list.slice((n - 1) * PER_PAGE, n * PER_PAGE);
    const name = cat ? (CATS[cat].title ? cat : `${cat} posts`) : 'Blog';
    const title = `${cat ? CATS[cat].title || `${cat}: Fremantle Port model` : 'Fremantle Port blog and guides'}${n > 1 ? ` — page ${n}` : ''} — Freoport`;
    const desc = cat ? `${CATS[cat].blurb} ${list.length} Freoport blog post${list.length === 1 ? '' : 's'} in ${cat}${n > 1 ? `, page ${n} of ${pages}` : ''}.`
      : `Guides to Fremantle and its port, and what is new in Freoport, the 3D model of Fremantle Port${n > 1 ? ` (page ${n} of ${pages})` : ''}.`;
    const links = (n > 1 ? `<link rel="prev" href="${abs(url(n - 1))}">\n` : '') + (n < pages ? `<link rel="next" href="${abs(url(n + 1))}">\n` : '');
    const ld = jsonld({
      '@context': 'https://schema.org', '@type': 'CollectionPage', name: title, description: desc, url: abs(url(n)),
      isPartOf: { '@type': 'Blog', name: 'Freoport blog', url: SITE + '/blog/' },
      mainEntity: { '@type': 'ItemList', itemListElement: slice.map((p, i) => ({ '@type': 'ListItem', position: (n - 1) * PER_PAGE + i + 1, url: `${SITE}/blog/${p.slug}/`, name: p.title })) },
    });
    const pager = pages > 1 ? `  <nav class="pager" aria-label="Pagination">
    ${n > 1 ? `<a href="${url(n - 1)}" rel="prev">&larr; Newer</a>` : '<span class="off">&larr; Newer</span>'}
${Array.from({ length: pages }, (_, i) => i + 1).map(i => i === n ? `    <span aria-current="page">${i}</span>` : `    <a href="${url(i)}">${i}</a>`).join('\n')}
    ${n < pages ? `<a href="${url(n + 1)}" rel="next">Older &rarr;</a>` : '<span class="off">Older &rarr;</span>'}
  </nav>
` : '';
    write(path.join(url(n), 'index.html').slice(1), page({
      title, desc, url: abs(url(n)), og: 'website', current: true, extraHead: links + ld,
      body: `<main>
  <h1>${cat ? esc(cat) : 'Blog'}</h1>
  <p class="lede">${cat ? esc(CATS[cat].blurb) : 'Guides to Fremantle and its port, and every change to the Freoport model, newest first.'}</p>
  ${pills(cat)}
${slice.map((p, i) => `  <article class="post${p.thumb ? ' has-thumb' : ''}" style="--c:${CATS[p.category].color}">
${p.thumb ? `    <a class="thumb" href="/blog/${p.slug}/" tabindex="-1" aria-hidden="true"><img src="${p.thumb}" alt="" width="720" height="405"${i > 2 ? ' loading="lazy"' : ''}></a>\n` : ''}    <div class="txt">
    <div class="meta">${catPill(p)}<span class="tag">${TYPES[p.type]}</span>${fmt(p.date)}</div>
    <h2><a href="/blog/${p.slug}/">${esc(p.title)}</a></h2>
    <p>${esc(p.summary)}</p>
    </div>
  </article>`).join('\n')}
${pager}  <a class="cta" href="/">See the port in the model</a>
</main>`,
    }));
  }
  return Array.from({ length: pages }, (_, i) => abs(url(i + 1)));
}
const listingUrls = [...listing(posts, null)];
for (const c of catList) listingUrls.push(...listing(posts.filter(p => p.category === c), c));

// ---- Posts ----
// Previous (older) and next (newer) post links; posts are sorted newest first. The first and last posts have one link only.
const postLink = (p, rel) => p ? `    <a class="${rel}" rel="${rel}" href="/blog/${p.slug}/"><small>${rel === 'prev' ? '&larr; Previous post' : 'Next post &rarr;'}</small><span>${esc(p.title)}</span></a>\n` : '';
for (const [i, p] of posts.entries()) {
  const older = posts[i + 1], newer = posts[i - 1];
  const url = `${SITE}/blog/${p.slug}/`;
  const image = p.ogImage ? SITE + p.ogImage : undefined;
  const iso = d => d;
  const keywords = [...new Set([...(p.keywords ? p.keywords.split(',').map(k => k.trim()) : [p.category]), 'Fremantle', 'Fremantle Port', 'Freoport'])].join(', ');
  // Guides list the other guides; every other post links to the one closest to its subject.
  const guide = guides.find(g => g.id === (p.guide || CAT_GUIDE[p.category]));
  const more = p.type === 'guide'
    ? `  <h2>More Fremantle guides</h2>\n  <ul>\n${guides.filter(g => g !== p).map(g => `    <li><a href="/blog/${g.slug}/">${esc(g.title)}</a></li>`).join('\n')}\n  </ul>\n`
    : guide ? `  <p><strong>Fremantle guide:</strong> <a href="/blog/${guide.slug}/">${esc(guide.title)}</a></p>\n` : '';
  const extraHead = `<meta name="keywords" content="${esc(keywords)}">
<meta property="article:published_time" content="${iso(p.date)}">
<meta property="article:modified_time" content="${iso(p.updated || p.date)}">
<meta property="article:author" content="${AUTHOR}">
<meta property="article:section" content="${esc(p.category)}">
<meta property="article:tag" content="${esc(TYPES[p.type])}">
` + jsonld({
    '@context': 'https://schema.org', '@type': 'BlogPosting', headline: p.title, description: p.summary, url,
    mainEntityOfPage: url, datePublished: p.date, dateModified: p.updated || p.date, inLanguage: 'en-AU',
    articleSection: p.category, keywords, wordCount: p.words,
    ...(image ? { image } : {}),
    author: { '@type': 'Person', name: AUTHOR },
    publisher: { '@type': 'Organization', name: 'Freoport', url: SITE + '/' },
  }) + jsonld({
    '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Blog', item: SITE + '/blog/' },
      { '@type': 'ListItem', position: 2, name: p.category, item: SITE + catUrl(p.catSlug) },
      { '@type': 'ListItem', position: 3, name: p.title, item: url },
    ],
  });
  write(`blog/${p.slug}/index.html`, page({
    title: p.docTitle, desc: p.summary, url, og: 'article', image, imageAlt: p.title, extraHead,
    body: `<main>
  <p class="meta"><a href="/blog/">&larr; Blog</a></p>
  <h1>${esc(p.title)}</h1>
  <p class="meta">${catPill(p)}<span class="tag">${TYPES[p.type]}</span>${fmt(p.date)}</p>
${p.body}
${more}  <a class="cta" href="/">See it in the model</a>
  <nav class="postnav" aria-label="More posts">
${postLink(older, 'prev')}${postLink(newer, 'next')}  </nav>
</main>`,
  }));
}

// ---- Redirect stubs for URLs that existed before permalinks followed titles ----
for (const id of legacy) {
  const p = byId[id]; if (!p || p.slug === id) continue;
  const to = `${SITE}/blog/${p.slug}/`;
  write(`blog/${id}/index.html`, `<!DOCTYPE html>
<html lang="en-AU"><head><meta charset="utf-8"><title>${esc(p.title)} — Freoport</title>
<meta name="robots" content="noindex"><link rel="canonical" href="${to}">
<meta http-equiv="refresh" content="0; url=/blog/${p.slug}/"></head>
<body><p>This post has moved to <a href="/blog/${p.slug}/">${esc(p.title)}</a>.</p></body></html>
`);
}

// ---- Feed ----
const rfc = d => new Date(d + 'T00:00:00+08:00').toUTCString();
write('blog/feed.xml', `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0"><channel><title>Freoport blog</title><link>${SITE}/blog/</link><description>Guides to Fremantle, and features added and bugs fixed in the Freoport model of Fremantle Port.</description><language>en-AU</language>
${posts.map(p => `<item><title>${esc(p.title)}</title><link>${SITE}/blog/${p.slug}/</link><guid>${SITE}/blog/${p.slug}/</guid><pubDate>${rfc(p.date)}</pubDate><category>${esc(p.category)}</category><description>${esc(p.summary)}</description></item>`).join('\n')}
</channel></rss>
`);

// ---- Sitemap ----
const today = new Date().toISOString().slice(0, 10);
const newest = posts[0] ? posts[0].date : today;
const urls = [[`${SITE}/`, today], [`${SITE}/streets/`, (/"date":"([\d-]+)"/.exec(fs.readFileSync(path.join(root, 'streets', 'data.js'), 'utf8').slice(0, 400)) || [])[1] || today], ...listingUrls.map(u => [u, newest]), ...posts.map(p => [`${SITE}/blog/${p.slug}/`, p.updated || p.date])];
write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(([u, d]) => `  <url><loc>${u}</loc><lastmod>${d}</lastmod></url>`).join('\n')}
</urlset>
`);
// ---- "Latest update" block on the model: the newest post's card thumbnail and title ----
if (posts[0]) {
  const f = path.join(root, 'map', 'index.html'), t = fs.readFileSync(f, 'utf8'), re = /<!-- news:start -->[\s\S]*?<!-- news:end -->/;
  if (!re.test(t)) throw new Error('map/index.html: news markers missing');
  fs.writeFileSync(f, t.replace(re, () => `<!-- news:start --><a id="news"${posts[0].thumb ? ' class="th"' : ''} href="/blog/${posts[0].slug}/">${posts[0].thumb ? `<img src="${posts[0].thumb}" alt="" width="720" height="405" loading="lazy">` : ''}<small>Latest update</small><span>${esc(posts[0].title)}</span></a><!-- news:end -->`));
  require('./3d/build.js');
}
console.log(`Built ${posts.length} post(s), ${listingUrls.length} listing page(s).`);
