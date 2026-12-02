const SITE = {
  name: 'Your Name · Security Research',
  tagline: 'Write-ups, advisories and PoCs from authorised testing and coordinated disclosure.',
  repo: 'https://github.com/YOUR-USER/YOUR-REPO',
  links: [['GitHub', 'https://github.com/YOUR-USER'], ['Contact', 'mailto:you@example.com']],
  notice: 'All testing was authorised. Findings are published after coordinated disclosure.'
};
const $ = s => document.querySelector(s);
const app = $('#app');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const arr = v => Array.isArray(v) ? v : v ? [v] : [];
const SEV = ['critical', 'high', 'medium', 'low', 'info'];
const sevClass = s => SEV.includes(String(s).toLowerCase()) ? String(s).toLowerCase() : 'info';
const safeHref = h => /^(https:|mailto:)/.test(h) ? h : '#';
const slugify = t => t.toLowerCase().replace(/[^\w\s-]/g, '').trim().replace(/\s+/g, '-');

function parseFM(src) {
  const m = src.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!m) return { meta: {}, body: src };
  const meta = {};
  for (const line of m[1].split(/\r?\n/)) {
    const i = line.indexOf(':');
    if (i < 1) continue;
    let v = line.slice(i + 1).trim();
    v = v.startsWith('[') && v.endsWith(']')
      ? v.slice(1, -1).split(',').map(x => x.trim().replace(/^["']|["']$/g, '')).filter(Boolean)
      : v.replace(/^["']|["']$/g, '');
    meta[line.slice(0, i).trim().toLowerCase()] = v;
  }
  return { meta, body: m[2] };
}

const ext = (href, text) => `<a href="${href}" target="_blank" rel="noopener noreferrer">${esc(text)}</a>`;
function chips(m, full) {
  const o = [], chip = h => o.push(`<span class="chip">${h}</span>`);
  if (m.severity) o.push(`<span class="sev ${sevClass(m.severity)}">${esc(m.severity)}</span>`);
  if (m.cve) chip(full && /^CVE-\d{4}-\d{4,}$/.test(m.cve) ? ext('https://nvd.nist.gov/vuln/detail/' + m.cve, m.cve) : esc(m.cve));
  if (full && m.cwe) { const c = /^CWE-(\d+)$/.exec(m.cwe); chip(c ? ext(`https://cwe.mitre.org/data/definitions/${c[1]}.html`, m.cwe) : esc(m.cwe)); }
  if (full && m.cvss) chip('CVSS ' + esc(m.cvss));
  if (full && m.status) chip(esc(m.status));
  if (m.date) chip(esc(m.date));
  return o.join('');
}

async function home() {
  document.title = SITE.name;
  let items;
  try {
    const r = await fetch('writeups/index.json', { cache: 'no-cache' });
    if (!r.ok) throw new Error('HTTP ' + r.status);
    items = await r.json();
  } catch (e) {
    const hint = location.protocol === 'file:'
      ? 'Browsers block fetch() on file:// pages. Serve the folder instead: <code>python3 scripts/build.py &amp;&amp; python3 -m http.server -d _site 8000</code>'
      : 'The manifest <code>writeups/index.json</code> is missing or unreadable (' + esc(e.message) + '). Run <code>python3 scripts/build.py</code> and commit <code>writeups/index.json</code>, or set Settings → Pages → Source to GitHub Actions.';
    app.innerHTML = '<h1>Could not load write-ups</h1><p class="mut">' + hint + '</p>';
    return;
  }
  const tags = [...new Set(items.flatMap(i => arr(i.tags)))].sort();
  app.innerHTML = `<h1>${esc(SITE.name)}</h1><p class="lead">${esc(SITE.tagline)}</p>
    <input id="q" type="search" placeholder="Search title, CVE, tag…" aria-label="Search write-ups">
    <div class="tags">${tags.map(t => `<button class="tag" data-t="${esc(t)}">${esc(t)}</button>`).join('')}</div><ul class="list" id="list"></ul>`;
  let tag = '';
  const draw = () => {
    const q = $('#q').value.toLowerCase();
    const rows = items.filter(i => (!tag || arr(i.tags).includes(tag)) && JSON.stringify(i).toLowerCase().includes(q));
    $('#list').innerHTML = rows.map(i => `<li><a class="t" href="#/w/${encodeURIComponent(i.slug)}">${esc(i.title || i.slug)}</a><div class="meta">${chips(i, false)}</div><p>${esc(i.summary)}</p></li>`).join('') || '<li class="mut">No matches.</li>';
  };
  $('#q').oninput = draw;
  document.querySelectorAll('.tag').forEach(b => b.onclick = () => {
    tag = tag === b.dataset.t ? '' : b.dataset.t;
    document.querySelectorAll('.tag').forEach(x => x.classList.toggle('on', x.dataset.t === tag));
    draw();
  });
  draw();
}

const missing = () => { app.innerHTML = '<h1>Not found</h1><p><a href="#/">Back to all write-ups</a></p>'; };

async function view(slug) {
  if (!/^[A-Za-z0-9][\w.-]*$/.test(slug)) return missing();
  let r; try { r = await fetch(`writeups/${slug}.md`); } catch { return missing(); }
  if (!r.ok) return missing();
  const { meta, body } = parseFM(await r.text());
  document.title = `${meta.title || slug} · ${SITE.name}`;
  const box = document.createElement('article');
  box.className = 'md';
  box.innerHTML = DOMPurify.sanitize(marked.parse(body, { gfm: true }));
  const seen = {}, toc = [];
  box.querySelectorAll('h2,h3').forEach(h => {
    let id = slugify(h.textContent) || 'section';
    seen[id] = (seen[id] || 0) + 1; if (seen[id] > 1) id += '-' + seen[id];
    h.id = id;
    toc.push(`<a class="l${h.tagName[1]}" href="#/w/${slug}/${encodeURIComponent(id)}">${esc(h.textContent)}</a>`);
  });
  box.querySelectorAll('a[href]').forEach(a => {
    const h = a.getAttribute('href');
    if (/^[\w.-]+\.md$/.test(h)) a.setAttribute('href', '#/w/' + h.slice(0, -3));
    else if (h.startsWith('#') && !h.startsWith('#/')) a.onclick = e => { e.preventDefault(); document.getElementById(h.slice(1))?.scrollIntoView(); };
    else if (/^https?:/.test(h)) { a.target = '_blank'; a.rel = 'noopener noreferrer'; }
  });
  box.querySelectorAll('img').forEach(i => {
    const s = i.getAttribute('src') || '';
    if (!/^(https?:|data:|\/)/.test(s)) i.setAttribute('src', 'writeups/' + s.replace(/^\.\//, ''));
    i.loading = 'lazy';
  });
  box.querySelectorAll('pre code').forEach(c => {
    hljs.highlightElement(c);
    const b = document.createElement('button');
    b.className = 'copy'; b.textContent = 'Copy';
    b.onclick = () => navigator.clipboard.writeText(c.textContent).then(() => { b.textContent = 'Copied'; setTimeout(() => b.textContent = 'Copy', 1200); });
    c.parentElement.appendChild(b);
  });
  const src = SITE.repo.includes('YOUR-') ? '' : `<a href="${safeHref(SITE.repo)}/blob/main/writeups/${slug}.md" target="_blank" rel="noopener noreferrer">View source</a>`;
  app.innerHTML = `<a href="#/">← All write-ups</a><h1>${esc(meta.title || slug)}</h1><div class="meta">${chips(meta, true)}${arr(meta.tags).map(t => `<span class="chip">#${esc(t)}</span>`).join('')}</div>
    ${meta.summary ? `<p class="lead">${esc(meta.summary)}</p>` : ''}
    <div class="actions"><button id="print">Print / save as PDF</button>${src}</div>
    ${toc.length ? `<nav class="toc"><b>Contents</b>${toc.join('')}</nav>` : ''}`;
  app.appendChild(box);
  $('#print').onclick = () => window.print();
  window.scrollTo(0, 0);
}

let current = '';
async function route() {
  let p; try { p = location.hash.replace(/^#\/?/, '').split('/').map(decodeURIComponent); } catch { p = ['']; }
  if (p[0] === 'w' && p[1]) {
    if (p[1] !== current) { current = p[1]; await view(p[1]); }
    if (p[2]) document.getElementById(p[2])?.scrollIntoView();
  } else { current = ''; await home(); }
}

$('#brand').textContent = SITE.name;
$('#links').innerHTML = SITE.links.map(([l, h]) => `<a href="${esc(safeHref(h))}">${esc(l)}</a>`).join('');
$('#notice').textContent = SITE.notice;
addEventListener('hashchange', route);
route();
