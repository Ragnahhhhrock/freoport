/* Freoport design-system demo: switch between the current look and three directions.
   Chosen theme is kept in localStorage and can be forced with ?theme=chart|yard|control|current */
(function () {
  var THEMES = [
    { id: 'current', label: 'Current' },
    { id: 'chart', label: 'Harbour Chart', fonts: 'family=Fraunces:opsz,wght@9..144,500;9..144,700&family=IBM+Plex+Mono:wght@400;500&family=IBM+Plex+Sans:wght@400;600' },
    { id: 'yard', label: 'Container Yard', fonts: 'family=Barlow+Condensed:wght@600;700&family=Barlow:wght@400;600&family=Roboto+Mono:wght@400;500' },
    { id: 'control', label: 'Control Room', fonts: 'family=Space+Grotesk:wght@500;700&family=JetBrains+Mono:wght@400;500' }
  ];
  var root = document.documentElement, KEY = 'freoport-theme';
  function ids() { return THEMES.map(function (t) { return t.id; }); }
  function stored() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function save(v) { try { localStorage.setItem(KEY, v); } catch (e) {} }
  var q = new URLSearchParams(location.search).get('theme');
  var cur = ids().indexOf(q) > -1 ? q : (ids().indexOf(stored()) > -1 ? stored() : 'current');
  if (q && ids().indexOf(q) > -1) save(q);
  var fontLink;
  function apply(id) {
    cur = id;
    if (id === 'current') root.removeAttribute('data-theme'); else root.setAttribute('data-theme', id);
    var t = THEMES.filter(function (x) { return x.id === id; })[0];
    if (!fontLink) { fontLink = document.createElement('link'); fontLink.rel = 'stylesheet'; document.head.appendChild(fontLink); }
    fontLink.href = t.fonts ? 'https://fonts.googleapis.com/css2?' + t.fonts + '&display=swap' : '';
    if (!t.fonts) fontLink.removeAttribute('href');
    var btns = document.querySelectorAll('#themeSwitch button');
    for (var i = 0; i < btns.length; i++) btns[i].setAttribute('aria-pressed', String(btns[i].dataset.theme === id));
  }
  apply(cur);
  function build() {
    if (document.getElementById('themeSwitch')) return;
    var box = document.createElement('div');
    box.id = 'themeSwitch'; box.setAttribute('role', 'group'); box.setAttribute('aria-label', 'Design theme demo');
    THEMES.forEach(function (t) {
      var b = document.createElement('button');
      b.type = 'button'; b.textContent = t.label; b.dataset.theme = t.id;
      b.setAttribute('aria-pressed', String(t.id === cur));
      b.addEventListener('click', function () { save(t.id); apply(t.id); });
      box.appendChild(b);
    });
    document.body.appendChild(box);
  }
  if (document.body) build(); else document.addEventListener('DOMContentLoaded', build);
})();
