#!/usr/bin/env node
// Builds the blog from blog/posts/*.md into:
//   /blog/ and /blog/page/N/                       (paginated index, PER_PAGE posts each)
//   /blog/category/<cat>/ and .../page/N/          (category filter pages)
//   /blog/<title-slug>/                            (posts; slug comes from the post title)
//   redirect stubs for old slugs (tools/legacy-slugs.json), /blog/feed.xml, sitemap.xml
// Run: node tools/build-blog.js
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const postsDir = path.join(root, 'blog', 'posts');
const SITE = 'https://freoport.com';
const PER_PAGE = 10;
const AUTHOR = 'Malcolm Gordon';

// Category -> colour (white text on each; all >= 4.5:1 contrast). Add new categories here.
const CATS = {
  'Scenery':         { color: '#2e7d32', blurb: 'Buildings, landmarks and people that make the Fremantle scene.' },
  'Sea':             { color: '#0b6aa8', blurb: 'Water, swell, tide and weather in the model.' },
  'Port Operations': { color: '#a84a05', blurb: 'Ships, cranes, containers and how the port works.' },
  'Roads & Traffic': { color: '#6a3d9a', blurb: 'Roads, bridges and vehicles around the port.' },
  'Interface':       { color: '#00796b', blurb: 'Menus, controls and how the model works on your device.' },
  'Changelog':       { color: '#4e5a66', blurb: 'Roundups of everything that has changed.' },
};
const TYPES = { feature: 'Feature', fix: 'Fix', update: 'Update' };

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const slugify = s => {
  let t = s.toLowerCase().replace(/['’]/g, '').replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  if (t.length > 70) { t = t.slice(0, 70); t = t.slice(0, t.lastIndexOf('-')); }
  return t;
};
const jsonld = o => '<script type="application/ld+json">' + JSON.stringify(o).replace(/</g, '\\u003c') + '</script>\n';
const inline = s => esc(s).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/`(.+?)`/g, '<code>$1</code>')
  .replace(/\[(.+?)\]\((.+?)\)/g, '<a href="$2">$1</a>');
function md(src) {
  const out = []; let list = false;
  for (const line of src.split('\n')) {
    if (/^- /.test(line)) { if (!list) { out.push('<ul>'); list = true; } out.push('<li>' + inline(line.slice(2)) + '</li>'); continue; }
    if (list) { out.push('</ul>'); list = false; }
    const im = line.match(/^!\[(.*)\]\((.+)\)$/);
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
  if (!CATS[meta.category]) throw new Error(file + ': unknown category "' + meta.category + '" (add it with a colour to CATS in tools/build-blog.js)');
  if (!TYPES[meta.type]) throw new Error(file + ': unknown type "' + meta.type + '"');
  meta.id = file.replace(/\.md$/, '').replace(/^\d{4}-\d{2}-\d{2}-/, ''); // filename slug; also the image folder name
  meta.slug = slugify(meta.title);                                     // permalink comes from the title
  meta.catSlug = slugify(meta.category);
  meta.body = md(m[2].trim());
  const firstImg = m[2].match(/!\[[^\]]*\]\((\/blog\/img\/[^)]+)\)/);
  meta.ogImage = meta.image || (firstImg && firstImg[1]) || null;
  meta.words = m[2].split(/\s+/).filter(Boolean).length;
  return meta;
}
const posts = fs.readdirSync(postsDir).filter(f => f.endsWith('.md')).map(parse)
  .sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id));
const seen = {};
for (const p of posts) { if (seen[p.slug]) throw new Error('Duplicate permalink "' + p.slug + '" (' + p.id + ' and ' + seen[p.slug] + ')'); seen[p.slug] = p.id; }

const css = `*{box-sizing:border-box}
body{margin:0;background:#eef2f5;color:#1d232a;font:16px/1.6 system-ui,sans-serif}
header{background:#0b3d5c;color:#fff}
header .in{max-width:760px;margin:0 auto;padding:14px 20px;display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap}
header .brand{font-weight:700;font-size:18px;color:#fff;text-decoration:none}
nav a{color:#dfe9f0;text-decoration:none;font-size:14px;margin-left:16px;padding:4px 0;border-bottom:2px solid transparent}
nav a:hover{color:#fff;border-color:#8fc3ea}
nav a[aria-current=page]{color:#fff;border-color:#2f7fc1}
main{max-width:760px;margin:0 auto;padding:28px 20px 48px}
h1{font-size:28px;line-height:1.2;margin:0 0 6px;color:#0b3d5c}
h2{font-size:19px;margin:24px 0 6px;color:#0b3d5c}
.lede{font-size:18px;color:#3b4a57;margin:0 0 20px}
p{margin:0 0 12px}ul{margin:0 0 12px;padding-left:22px}li{margin-bottom:4px}
code{background:#dde5ec;padding:1px 5px;border-radius:4px;font-size:.92em}
a{color:#2f6fa8}
.meta{font-size:13px;color:#5b6773;margin:0 0 20px}
.tag{display:inline-block;font-size:11.5px;font-weight:700;text-transform:uppercase;letter-spacing:.04em;padding:1px 8px;border-radius:999px;border:1.5px solid #5b6773;color:#4a5560;margin-right:8px}
.cat{display:inline-block;font-size:11.5px;font-weight:700;text-transform:uppercase;letter-spacing:.04em;padding:2px 9px;border-radius:999px;background:var(--c);color:#fff;text-decoration:none;margin-right:8px}
a.cat:hover{filter:brightness(1.15)}
.pills{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 22px;padding:0;list-style:none}
.pills li{margin:0}
.pill{display:inline-block;padding:5px 14px;border-radius:999px;border:2px solid var(--c);color:var(--c);background:#fff;font-size:14px;font-weight:600;text-decoration:none}
.pill:hover{background:color-mix(in srgb,var(--c) 12%,#fff)}
.pill[aria-current=page]{background:var(--c);color:#fff}
.pill small{font-weight:600;opacity:.8;margin-left:4px}
figure{margin:14px 0 20px}figure img{display:block;width:100%;height:auto;border-radius:10px;box-shadow:0 1px 4px rgba(0,0,0,.18)}figcaption{font-size:13px;color:#5b6773;margin-top:6px}
.post{background:#fff;border-radius:10px;border-left:6px solid var(--c);padding:16px 20px;margin:0 0 14px;box-shadow:0 1px 3px rgba(0,0,0,.08)}
.post h2{margin:6px 0 4px}.post h2 a{color:#0b3d5c;text-decoration:none}.post h2 a:hover{text-decoration:underline}
.post p{margin:0}.post .meta{margin:0}
.pager{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:6px;margin:22px 0 8px}
.pager a,.pager span{min-width:38px;text-align:center;padding:6px 12px;border-radius:999px;font-size:14px;font-weight:600;text-decoration:none;background:#fff;color:#0b3d5c;box-shadow:0 1px 3px rgba(0,0,0,.12)}
.pager a:hover{background:#dfe9f0}
.pager [aria-current=page]{background:#0b3d5c;color:#fff}
.pager .off{opacity:.45;box-shadow:none}
.cta{display:inline-block;margin-top:12px;padding:10px 20px;border-radius:999px;background:#1d2b38;color:#fff;text-decoration:none;font-weight:600;font-size:14px}
footer{max-width:760px;margin:0 auto;padding:0 20px 32px;font-size:12.5px;color:#5b6773}`;
const page = ({ title, desc, url, og, body, current, extraHead = '', image, imageAlt = 'Freoport, a live model of Fremantle Port', robots = 'index, follow' }) => `<!DOCTYPE html>
<html lang="en-AU">
<head>
<meta name="color-scheme" content="light">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<meta name="author" content="${AUTHOR}">
<meta name="robots" content="${robots}">
<meta name="theme-color" content="#0b3d5c">
<link rel="canonical" href="${url}">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="manifest" href="/site.webmanifest">
<link rel="alternate" type="application/rss+xml" title="Freoport blog" href="/blog/feed.xml">
<meta property="og:type" content="${og}">
<meta property="og:site_name" content="Freoport">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${image || SITE + '/og-image.svg'}">
<meta property="og:image:alt" content="${esc(imageAlt)}">
<meta property="og:locale" content="en_AU">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(desc)}">
<meta name="twitter:image" content="${image || SITE + '/og-image.svg'}">
${extraHead}<style>
${css}
</style>
<link rel="stylesheet" href="/theme.css">
<script src="/theme.js"></script>
</head>
<body>
<header>
  <div class="in">
    <a class="brand" href="/">Freoport</a>
    <nav aria-label="Main"><a href="/">Model</a><a href="/about.html">About</a><a href="/blog/"${current ? ' aria-current="page"' : ''}>Blog</a><a href="https://30products30days.com" target="_blank" rel="noopener">30 Products 30 Days</a></nav>
  </div>
</header>
${body}
<footer>
  <p>Freoport is an illustrative simulation, not for navigation, and is not affiliated with Fremantle Ports.</p>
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
    <li><a class="pill" style="--c:#0b3d5c" href="/blog/"${active ? '' : ' aria-current="page"'}>All<small>${posts.length}</small></a></li>
${catList.map(c => `    <li><a class="pill" style="--c:${CATS[c].color}" href="${catUrl(slugify(c))}"${active === c ? ' aria-current="page"' : ''}>${esc(c)}<small>${posts.filter(p => p.category === c).length}</small></a></li>`).join('\n')}
  </ul></nav>`;

// ---- Paginated listings (All + each category) ----
function listing(list, cat) {
  const base = cat ? catUrl(slugify(cat)) : '/blog/';
  const pages = Math.max(1, Math.ceil(list.length / PER_PAGE));
  const url = n => n === 1 ? base : `${base}page/${n}/`;
  for (let n = 1; n <= pages; n++) {
    const slice = list.slice((n - 1) * PER_PAGE, n * PER_PAGE);
    const name = cat ? `${cat} posts` : 'Blog';
    const title = `${name}${n > 1 ? ` — page ${n}` : ''} — Freoport`;
    const desc = cat ? `${CATS[cat].blurb} ${list.length} Freoport blog post${list.length === 1 ? '' : 's'} in ${cat}${n > 1 ? `, page ${n} of ${pages}` : ''}.`
      : `What is new in the Freoport model of Fremantle Port: every feature added and bug fixed${n > 1 ? ` (page ${n} of ${pages})` : ''}.`;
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
  <p class="lede">${cat ? esc(CATS[cat].blurb) : 'Every feature added and bug fixed in the Freoport model, newest first.'}</p>
  ${pills(cat)}
${slice.map(p => `  <article class="post" style="--c:${CATS[p.category].color}">
    <div class="meta">${catPill(p)}<span class="tag">${TYPES[p.type]}</span>${fmt(p.date)}</div>
    <h2><a href="/blog/${p.slug}/">${esc(p.title)}</a></h2>
    <p>${esc(p.summary)}</p>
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
for (const p of posts) {
  const url = `${SITE}/blog/${p.slug}/`;
  const image = p.ogImage ? SITE + p.ogImage : undefined;
  const iso = d => d;
  const keywords = [p.category, TYPES[p.type], 'Freoport', 'Fremantle Port'].join(', ');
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
    title: p.title + ' — Freoport', desc: p.summary, url, og: 'article', image, imageAlt: p.title, extraHead,
    body: `<main>
  <p class="meta"><a href="/blog/">&larr; Blog</a></p>
  <h1>${esc(p.title)}</h1>
  <p class="meta">${catPill(p)}<span class="tag">${TYPES[p.type]}</span>${fmt(p.date)}</p>
${p.body}
  <a class="cta" href="/">See it in the model</a>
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
<rss version="2.0"><channel><title>Freoport blog</title><link>${SITE}/blog/</link><description>Features added and bugs fixed in the Freoport model of Fremantle Port.</description><language>en-AU</language>
${posts.map(p => `<item><title>${esc(p.title)}</title><link>${SITE}/blog/${p.slug}/</link><guid>${SITE}/blog/${p.slug}/</guid><pubDate>${rfc(p.date)}</pubDate><category>${esc(p.category)}</category><description>${esc(p.summary)}</description></item>`).join('\n')}
</channel></rss>
`);

// ---- Sitemap ----
const today = new Date().toISOString().slice(0, 10);
const newest = posts[0] ? posts[0].date : today;
const urls = [[`${SITE}/`, today], [`${SITE}/about.html`, today], ...listingUrls.map(u => [u, newest]), ...posts.map(p => [`${SITE}/blog/${p.slug}/`, p.updated || p.date])];
write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(([u, d]) => `  <url><loc>${u}</loc><lastmod>${d}</lastmod></url>`).join('\n')}
</urlset>
`);
console.log(`Built ${posts.length} post(s), ${listingUrls.length} listing page(s).`);
