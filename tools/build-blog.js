#!/usr/bin/env node
// Builds the blog from blog/posts/*.md into /blog/index.html, /blog/<slug>/index.html,
// /blog/feed.xml and updates sitemap.xml. Run: node tools/build-blog.js
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const postsDir = path.join(root, 'blog', 'posts');
const SITE = 'https://freoport.com';
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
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
  meta.slug = file.replace(/\.md$/, '').replace(/^\d{4}-\d{2}-\d{2}-/, '');
  meta.body = md(m[2].trim());
  for (const k of ['title', 'date', 'type', 'summary']) if (!meta[k]) throw new Error(file + ': missing ' + k);
  return meta;
}
const posts = fs.readdirSync(postsDir).filter(f => f.endsWith('.md')).map(parse)
  .sort((a, b) => b.date.localeCompare(a.date) || b.slug.localeCompare(a.slug));
const label = { feature: 'Feature', fix: 'Fix', update: 'Update' };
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
.lede{font-size:18px;color:#3b4a57;margin:0 0 24px}
p{margin:0 0 12px}ul{margin:0 0 12px;padding-left:22px}li{margin-bottom:4px}
code{background:#dde5ec;padding:1px 5px;border-radius:4px;font-size:.92em}
a{color:#2f6fa8}
.meta{font-size:13px;color:#5b6773;margin:0 0 20px}
.tag{display:inline-block;font-size:11.5px;font-weight:700;text-transform:uppercase;letter-spacing:.04em;padding:2px 8px;border-radius:999px;background:#2f7fc1;color:#fff;margin-right:8px}
.tag.fix{background:#b5532b}.tag.update{background:#5b6773}
figure{margin:14px 0 20px}figure img{display:block;width:100%;height:auto;border-radius:10px;box-shadow:0 1px 4px rgba(0,0,0,.18)}figcaption{font-size:13px;color:#5b6773;margin-top:6px}
.post{background:#fff;border-radius:10px;padding:16px 20px;margin:0 0 14px;box-shadow:0 1px 3px rgba(0,0,0,.08)}
.post h2{margin:6px 0 4px}.post h2 a{color:#0b3d5c;text-decoration:none}.post h2 a:hover{text-decoration:underline}
.post p{margin:0}
.cta{display:inline-block;margin-top:12px;padding:10px 20px;border-radius:999px;background:#1d2b38;color:#fff;text-decoration:none;font-weight:600;font-size:14px}
footer{max-width:760px;margin:0 auto;padding:0 20px 32px;font-size:12.5px;color:#5b6773}`;
const page = ({ title, desc, url, og, body, current, extraHead = '', image = SITE + '/og-image.svg' }) => `<!DOCTYPE html>
<html lang="en-AU">
<head>
<meta name="color-scheme" content="light">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<meta name="author" content="Malcolm Gordon">
<meta name="robots" content="index, follow">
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
<meta property="og:image" content="${image}">
<meta property="og:locale" content="en_AU">
${extraHead}<style>
${css}
</style>
</head>
<body>
<header>
  <div class="in">
    <a class="brand" href="/">Freoport</a>
    <nav aria-label="Main"><a href="/">Model</a><a href="/about.html">About</a><a href="/blog/"${current ? ' aria-current="page"' : ''}>Blog</a></nav>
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
fs.mkdirSync(path.join(root, 'blog'), { recursive: true });
fs.writeFileSync(path.join(root, 'blog', 'index.html'), page({
  title: 'Blog — Freoport', desc: 'What is new in the Freoport model of Fremantle Port: every feature added and bug fixed.',
  url: SITE + '/blog/', og: 'website', current: true,
  body: `<main>
  <h1>Blog</h1>
  <p class="lede">Every feature added and bug fixed in the Freoport model, newest first.</p>
${posts.map(p => `  <article class="post">
    <div class="meta"><span class="tag ${p.type}">${label[p.type] || p.type}</span>${fmt(p.date)}</div>
    <h2><a href="/blog/${p.slug}/">${esc(p.title)}</a></h2>
    <p>${esc(p.summary)}</p>
  </article>`).join('\n')}
  <a class="cta" href="/">See the port in the model</a>
</main>`
}));
for (const p of posts) {
  const dir = path.join(root, 'blog', p.slug); fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'index.html'), page({
    title: p.title + ' — Freoport', desc: p.summary, url: `${SITE}/blog/${p.slug}/`, og: 'article', image: p.image ? SITE + p.image : undefined,
    extraHead: `<meta property="article:published_time" content="${p.date}">\n`,
    body: `<main>
  <p class="meta"><a href="/blog/">&larr; Blog</a></p>
  <h1>${esc(p.title)}</h1>
  <p class="meta"><span class="tag ${p.type}">${label[p.type] || p.type}</span>${fmt(p.date)}</p>
${p.body}
  <a class="cta" href="/">See it in the model</a>
</main>`
  }));
}
const rfc = d => new Date(d + 'T00:00:00+08:00').toUTCString();
fs.writeFileSync(path.join(root, 'blog', 'feed.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0"><channel><title>Freoport blog</title><link>${SITE}/blog/</link><description>Features added and bugs fixed in the Freoport model of Fremantle Port.</description><language>en-AU</language>
${posts.map(p => `<item><title>${esc(p.title)}</title><link>${SITE}/blog/${p.slug}/</link><guid>${SITE}/blog/${p.slug}/</guid><pubDate>${rfc(p.date)}</pubDate><description>${esc(p.summary)}</description></item>`).join('\n')}
</channel></rss>
`);
const today = new Date().toISOString().slice(0, 10);
const urls = [[`${SITE}/`, today], [`${SITE}/about.html`, today], [`${SITE}/blog/`, posts[0] ? posts[0].date : today], ...posts.map(p => [`${SITE}/blog/${p.slug}/`, p.date])];
fs.writeFileSync(path.join(root, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(([u, d]) => `  <url><loc>${u}</loc><lastmod>${d}</lastmod></url>`).join('\n')}
</urlset>
`);
console.log(`Built ${posts.length} post(s).`);
