const SITE = {
  handle: 'Saishi',
  role: 'offensive security \u00b7 red team',
  location: 'south africa',
  headline: 'Assume breach.',
  headlineEm: 'Then prove it.',
  tagline: 'Offensive security researcher focused on red teaming and bug bounty. I document what I break so defenders can fix it.',
  roles: ['red team operator', 'penetration tester', 'bug bounty hunter', 'ctf player', 'tool builder'],
  email: 'saishithetengu@gmail.com',
  github: 'https://github.com/YOUR-USER',
  youtube: 'https://www.youtube.com/@IamSaishi',
  repo: 'https://github.com/IamSaishi',
  emblem: '',
  about: {
    file: '0001',
    fields: [['designation', 'saishi'], ['function', 'offensive security'], ['focus', 'red teaming \u00b7 bug bounty'], ['origin', 'south africa'], ['status', 'active']],
    bio: ['I am an Offensive Security researcher focused on red teaming. I hunt bugs in the wild, play CTFs, and build tools along the way. This blog is where I share my research, write-ups, and projects. I enjoy breaking down complex technologies to understand how they work, then finding creative ways to break them. I also have a keen interest in AI security, with a particular focus on Model Context Protocol (MCP) servers and their security implications.', 'HackTheBox - Certified Penetration Testing Specialist (ongoing)']
  },
  notice: 'All testing was authorised. Findings are published after coordinated disclosure. Private findings are heavily redacted.'
};
const SECS = ['about', 'research', 'ctf', 'tools', 'bounty', 'youtube'];
const $ = s => document.querySelector(s);
const app = $('#app');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const arr = v => Array.isArray(v) ? v : v ? [v] : [];
const SEV = ['critical', 'high', 'medium', 'low', 'info'];
const sevClass = s => SEV.includes(String(s).toLowerCase()) ? String(s).toLowerCase() : 'info';
const safeHref = h => /^(https:|mailto:)/.test(h) ? h : '#';
const slugify = t => t.toLowerCase().replace(/[^\w\s-]/g, '').trim().replace(/\s+/g, '-');
const ext = (href, text) => `<a href="${esc(safeHref(href))}" target="_blank" rel="noopener noreferrer">${esc(text)}</a>`;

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

function chips(m, full) {
  const o = [], chip = h => o.push(`<span class="chip">${h}</span>`);
  if (m.severity) o.push(`<span class="sev ${sevClass(m.severity)}">${esc(m.severity)}</span>`);
  if (m.type === 'ctf') ['event', 'category', 'difficulty'].forEach(k => m[k] && chip(esc(m[k])));
  if (m.cve) chip(full && /^CVE-\d{4}-\d{4,}$/.test(m.cve) ? ext('https://nvd.nist.gov/vuln/detail/' + m.cve, m.cve) : esc(m.cve));
  if (full) {
    if (m.cwe) { const c = /^CWE-(\d+)$/.exec(m.cwe); chip(c ? ext(`https://cwe.mitre.org/data/definitions/${c[1]}.html`, m.cwe) : esc(m.cwe)); }
    if (m.cvss) chip('CVSS ' + esc(m.cvss));
    if (m.status) chip(esc(m.status));
    if (m.tlp) chip('TLP:' + esc(m.tlp));
    if (m.date) chip(esc(m.date));
  }
  return o.join('');
}

async function getJSON(u) {
  const r = await fetch(u, { cache: 'no-cache' });
  if (!r.ok) throw new Error('HTTP ' + r.status);
  return r.json();
}

const card = i => `<li data-tags="${esc(arr(i.tags).join('|'))}"><a class="card" href="#/w/${encodeURIComponent(i.slug)}"><div class="ref">${esc([i.ref, i.date].filter(Boolean).join(' \u00b7 '))}</div><h3>${esc(i.title || i.slug)}</h3><p>${esc(i.summary)}</p><div class="meta">${chips(i, false)}</div></a></li>`;
const toolCard = t => `<li><a class="card" href="${esc(safeHref(t.url || ''))}" target="_blank" rel="noopener noreferrer"><div class="ref">${esc([t.lang, t.status].filter(Boolean).join(' \u00b7 '))}</div><h3><span class="pr">$</span> ${esc(t.name)}</h3><p>${esc(t.description)}</p><div class="meta">${arr(t.tags).map(x => `<span class="chip">${esc(x)}</span>`).join('')}</div></a></li>`;
const RM = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
const head = (n, label, title, sub) => `<p class="lab">// ${n} ${label}</p><h1>${title}</h1>${sub ? `<p class="lead">${sub}</p>` : ''}`;
const filterBar = (id, rows) => { const t = [...new Set(rows.flatMap(i => arr(i.tags)))].sort(); return t.length ? `<div class="tags" data-list="${id}">${t.map(x => `<button class="tag" data-t="${esc(x)}">${esc(x)}</button>`).join('')}</div>` : ''; };
const list = (id, rows, fn, empty, cls = '') => `<ul class="cards ${cls}" id="${id}">${rows.map(fn).join('') || `<li class="empty">${empty}</li>`}</ul>`;
const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
const SHOW = 8;
const LOGO = 'assets/img/bounty/placeholder-1.svg', THUMB = 'assets/img/video-placeholder.svg';
const localSrc = (p, fb) => /^(assets|writeups)\/[\w./-]+$/.test(p || '') ? p : fb;
const stat = ([n, l]) => `<div><b data-n="${+n || 0}">${+n || 0}</b><span>${l}</span></div>`;

let DATA = null;
async function load() {
  if (DATA) return DATA;
  try {
    const items = await getJSON('writeups/index.json');
    const opt = async u => { try { return await getJSON(u); } catch { return []; } };
    const [tools, bounty, videos] = await Promise.all([opt('data/tools.json'), opt('data/bounty.json'), opt('data/videos.json')]);
    DATA = { items, tools, bounty, videos, res: items.filter(i => i.type !== 'ctf'), ctf: items.filter(i => i.type === 'ctf') };
    return DATA;
  } catch (e) {
    const hint = location.protocol === 'file:'
      ? 'Browsers block fetch() on file:// pages. Serve the folder instead: <code>python3 scripts/build.py &amp;&amp; python3 -m http.server -d _site 8000</code>'
      : 'The manifest <code>writeups/index.json</code> is missing or unreadable (' + esc(e.message) + '). Run <code>python3 scripts/build.py</code> and commit it, or set Settings \u2192 Pages \u2192 Source to GitHub Actions.';
    app.className = 'wide';
    app.innerHTML = '<h1>Could not load write-ups</h1><p class="mut">' + hint + '</p>';
    return null;
  }
}

function feed(d) {
  const rows = [
    ...d.items.map(i => ({ kind: i.type === 'ctf' ? 'ctf' : 'research', date: i.date || '', title: i.title || i.slug, summary: i.summary, href: '#/w/' + encodeURIComponent(i.slug), meta: chips(i, false) })),
    ...d.tools.filter(t => t.date).map(t => ({ kind: 'tool', date: t.date, title: t.name, summary: t.description, href: esc(safeHref(t.url || '')), ext: true, meta: arr(t.tags).map(x => `<span class="chip">${esc(x)}</span>`).join('') })),
    ...d.videos.filter(v => v.date).map(v => ({ kind: 'video', date: v.date, title: v.title, summary: v.description, href: '#/youtube', meta: '' }))
  ].sort((a, b) => String(b.date).localeCompare(String(a.date)));
  const li = (r, n) => `<li${n >= SHOW ? ' hidden' : ''}><div class="ref"><span class="kind ${r.kind}">${r.kind}</span>${esc(r.date)}</div><a class="tt" href="${r.href}"${r.ext ? ' target="_blank" rel="noopener noreferrer"' : ''}>${esc(r.title)}${r.ext ? ' \u2197' : ''}</a><p>${esc(r.summary)}</p><div class="meta">${r.meta}</div></li>`;
  return `<ol class="tl">${rows.map(li).join('') || '<li class="mut">Nothing published yet.</li>'}</ol>${rows.length > SHOW ? `<button class="btn ghost" id="more">show all ${rows.length} posts</button>` : ''}`;
}

function strip(d) {
  if (!d.bounty.length) return '';
  let seq = d.bounty;
  while (seq.length < 8) seq = seq.concat(d.bounty);
  const a = b => `<a class="mq-i${b.bg === 'light' ? ' light' : ''}" href="#/bounty" aria-label="${esc(b.company)}"><img src="${esc(localSrc(b.logo, LOGO))}" alt="" loading="lazy"></a>`;
  return `<section><p class="lab">// reported to</p><h2>Bug bounty, in the wild.</h2><div class="mq"><div class="mq-track">${[...seq, ...seq].map(a).join('')}</div></div></section>`;
}

const coCard = b => { const t = b.url ? 'a' : 'div'; return `<li><${t} class="card co"${b.url ? ` href="${esc(safeHref(b.url))}" target="_blank" rel="noopener noreferrer"` : ''}>
  <div class="logo${b.bg === 'light' ? ' light' : ''}"><img src="${esc(localSrc(b.logo, LOGO))}" alt="${esc(b.company)} logo" loading="lazy"></div>
  <h3>${esc(b.company)}</h3><div class="ref">${esc([b.platform, b.year].filter(Boolean).join(' \u00b7 '))}</div>
  <div class="meta">${b.severity ? `<span class="sev ${sevClass(b.severity)}">${esc(b.severity)}</span>` : ''}${b.bugs ? `<span class="chip">${plural(+b.bugs, 'report')}</span>` : ''}${arr(b.types).map(x => `<span class="chip">${esc(x)}</span>`).join('')}</div></${t}></li>`; };

const vidCard = v => { const ok = /^[\w-]{11}$/.test(v.id || ''), t = ok ? 'button' : 'a'; return `<li><div class="card vid"><${t} class="thumb"${ok ? ` data-id="${esc(v.id)}" aria-label="Play ${esc(v.title)}"` : ` href="${esc(safeHref(SITE.youtube))}" target="_blank" rel="noopener noreferrer"`}><img src="${esc(localSrc(v.thumb, THUMB))}" alt="" loading="lazy"><span class="play"></span></${t}>
  <h3>${esc(v.title)}</h3><div class="ref">${esc(v.date || '')}</div><p>${esc(v.description)}</p></div></li>`; };

const PAGES = {
  home: d => `<section class="hero"><p class="lab">// ${esc(SITE.role)} \u00b7 ${esc(SITE.location)}</p>
    <p class="term"><span class="pr">${esc(SITE.handle.toLowerCase())}@redteam:~$</span> whoami</p><p class="term out">&gt; <span id="role"></span><i class="caret"></i></p>
    <h1><span class="glitch" data-text="${esc(SITE.headline)}">${esc(SITE.headline)}</span> <em>${esc(SITE.headlineEm)}</em></h1><p class="sub">${esc(SITE.tagline)}</p>
    <div class="cta"><a class="btn" href="#/research">read the research</a><a class="btn ghost" href="#/youtube">watch on youtube</a><a class="btn ghost" href="${esc(safeHref('mailto:' + SITE.email))}">get in touch</a></div>
</section>
    <section class="tilesec"><ul class="tiles">${[['01', 'about', 'dossier no.', SITE.about.file, 'about'], ['02', 'research &amp; findings', d.res.length === 1 ? 'finding' : 'findings', d.res.length, 'research'], ['03', 'ctf write-ups', d.ctf.length === 1 ? 'write-up' : 'write-ups', d.ctf.length, 'ctf'], ['04', 'tools', d.tools.length === 1 ? 'tool' : 'tools', d.tools.length, 'tools'], ['05', 'bug bounty', d.bounty.length === 1 ? 'program' : 'programs', d.bounty.length, 'bounty'], ['06', 'youtube', d.videos.length === 1 ? 'video' : 'videos', d.videos.length, 'youtube']].map(([n, t, u, v, h]) => `<li><a class="tile" href="#/${h}"><div class="tile-top"><span>// ${n}</span><i>\u2192</i></div><h3>${t}</h3><div class="tile-bot"><b${typeof v === 'number' ? ` data-n="${v}"` : ''}>${esc(v)}</b><span>${u}</span></div></a></li>`).join('')}</ul></section>
    ${strip(d)}<section><p class="lab">// what\u2019s new</p><h2>Latest from the lab.</h2>${feed(d)}</section>`,
  about: () => { const a = SITE.about; return head('01', 'about', 'Who is behind this.', '') + `<div class="about"><div>${a.bio.map(p => `<p>${esc(p)}</p>`).join('')}</div>
    <aside class="dossier"><div class="dh"><span>dossier no. ${esc(a.file)}</span><span class="tlp">TLP:CLEAR</span></div>${a.fields.map(([k, v]) => `<div class="row"><span>${esc(k)}</span><span>${esc(v)}</span></div>`).join('')}</aside></div>`; },
  research: d => head('02', 'research &amp; findings', 'Vulnerabilities, disclosed.', 'Coordinated disclosure only. Client details are never published.') + filterBar('l-res', d.res) + list('l-res', d.res, card, 'No findings published yet.'),
  ctf: d => head('03', 'ctf write-ups', 'Challenges, solved.', 'How I got the flag, and what I learned on the way.') + filterBar('l-ctf', d.ctf) + list('l-ctf', d.ctf, card, 'No CTF write-ups yet.'),
  tools: d => head('04', 'tools', 'Things I built.', 'Small tools that came out of the research.') + list('l-tools', d.tools, toolCard, 'No tools listed yet. Edit data/tools.json.'),
  bounty: d => head('05', 'bug bounty', 'Programs I\u2019ve reported to.', 'Companies where I have reported valid vulnerabilities, listed only where the program allows it.')
    + `<div class="stats">${[[d.bounty.length, 'programs'], [d.bounty.reduce((n, b) => n + (+b.bugs || 0), 0), 'valid reports'], [new Set(d.bounty.map(b => b.platform).filter(Boolean)).size, 'platforms']].map(stat).join('')}</div>`
    + list('l-bounty', d.bounty, coCard, 'No programs listed yet. Edit data/bounty.json.', 'cos'),
  youtube: d => head('06', 'youtube', 'Watch the work.', 'Walkthroughs, tool demos and write-up breakdowns.')
    + `<div class="cta"><a class="btn" href="${esc(safeHref(SITE.youtube))}" target="_blank" rel="noopener noreferrer">open the channel \u2197</a></div>`
    + list('l-vids', d.videos, vidCard, 'No videos listed yet. Edit data/videos.json.', 'vids')
};

const rain = (() => {
  const cv = $('#rain'), ctx = cv.getContext('2d'), SZ = 16;
  let cols = [], on = false, raf = 0, last = 0;
  const glyph = () => Math.random() < .45 ? String.fromCharCode(0x30A1 + (Math.random() * 86 | 0)) : '01$#<>/{}ABCDEF'[Math.random() * 16 | 0];
  const fit = () => { cv.width = innerWidth; cv.height = innerHeight; cols = Array.from({ length: Math.ceil(cv.width / SZ) }, () => -(Math.random() * 40 | 0)); };
  const step = t => {
    if (!on) return;
    raf = requestAnimationFrame(step);
    if (t - last < 70) return;
    last = t;
    ctx.globalCompositeOperation = 'destination-out'; ctx.fillStyle = 'rgba(0,0,0,.14)'; ctx.fillRect(0, 0, cv.width, cv.height);
    ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = '#ff5a52'; ctx.font = SZ + 'px monospace';
    cols.forEach((y, i) => { ctx.fillText(glyph(), i * SZ, y * SZ); cols[i] = y * SZ > cv.height && Math.random() > .96 ? 0 : y + 1; });
  };
  addEventListener('resize', () => on && fit());
  return {
    start() { if (on || RM) return; on = true; cv.hidden = false; fit(); raf = requestAnimationFrame(step); },
    stop() { on = false; cancelAnimationFrame(raf); cv.hidden = true; }
  };
})();

function typer(el, words) {
  if (!el) return;
  if (RM) { el.textContent = words[0]; return; }
  let w = 0, c = 0, del = false;
  const tick = () => {
    if (!el.isConnected) return;
    const word = words[w];
    c += del ? -1 : 1;
    el.textContent = word.slice(0, c);
    let d = del ? 35 : 70;
    if (!del && c === word.length) { del = true; d = 1500; }
    else if (del && c === 0) { del = false; w = (w + 1) % words.length; d = 300; }
    setTimeout(tick, d);
  };
  tick();
}

function countUp(el) {
  const n = +el.dataset.n;
  if (RM || !n) return;
  const t0 = performance.now();
  const f = t => { const k = Math.min(1, (t - t0) / 900); el.textContent = Math.round(n * (1 - Math.pow(1 - k, 3))); if (k < 1 && el.isConnected) requestAnimationFrame(f); };
  requestAnimationFrame(f);
}

function reveal() {
  if (RM || !('IntersectionObserver' in window)) return;
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('vis'); io.unobserve(e.target); } }), { threshold: .1 });
  document.querySelectorAll('.tl li, .cards li, .tiles li, .mq, section > h2, .about, .stats').forEach(el => { el.classList.add('rv'); io.observe(el); });
}

function wire() {
  document.querySelectorAll('.tags[data-list]').forEach(box => {
    let tag = '';
    box.querySelectorAll('.tag').forEach(b => b.onclick = () => {
      tag = tag === b.dataset.t ? '' : b.dataset.t;
      box.querySelectorAll('.tag').forEach(x => x.classList.toggle('on', x.dataset.t === tag));
      $('#' + box.dataset.list).querySelectorAll('li').forEach(li => li.hidden = !!tag && !(li.dataset.tags || '').split('|').includes(tag));
    });
  });
  const more = $('#more');
  if (more) more.onclick = () => { document.querySelectorAll('.tl li[hidden]').forEach(l => l.hidden = false); more.remove(); };
  document.querySelectorAll('button.thumb[data-id]').forEach(b => b.onclick = () => {
    const f = document.createElement('iframe');
    f.src = 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(b.dataset.id) + '?autoplay=1&rel=0';
    f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    f.allowFullscreen = true; f.title = 'YouTube video'; f.referrerPolicy = 'strict-origin-when-cross-origin';
    b.replaceWith(f);
  });
  typer($('#role'), SITE.roles);
  const g = $('.glitch');
  if (g && !RM) { const id = setInterval(() => { if (!g.isConnected) return clearInterval(id); g.classList.add('g'); setTimeout(() => g.classList.remove('g'), 500); }, 7000); }
  document.querySelectorAll('b[data-n]').forEach(countUp);
  reveal();
}

const missing = () => { app.innerHTML = '<h1>Not found</h1><p><a href="#/">Back to the site</a></p>'; };

async function view(slug) {
  if (!/^[A-Za-z0-9][\w.-]*$/.test(slug)) return missing();
  let r; try { r = await fetch(`writeups/${slug}.md`); } catch { return missing(); }
  if (!r.ok) return missing();
  const { meta, body } = parseFM(await r.text());
  app.className = 'narrow';
  document.title = `${meta.title || slug} \u00b7 ${SITE.handle}`;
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
  const ctf = meta.type === 'ctf';
  const src = SITE.repo.includes('YOUR-') ? '' : `<a href="${esc(safeHref(SITE.repo))}/blob/main/writeups/${slug}.md" target="_blank" rel="noopener noreferrer">View source</a>`;
  app.innerHTML = `<a href="${ctf ? '#/ctf' : '#/research'}">\u2190 back to ${ctf ? 'ctf write-ups' : 'research'}</a>
    <p class="lab" style="margin-top:18px">// ${ctf ? 'ctf write-up' : 'research'}${meta.ref ? ' \u00b7 ' + esc(meta.ref) : ''}</p>
    <h1>${esc(meta.title || slug)}</h1><div class="meta">${chips(meta, true)}${arr(meta.tags).map(t => `<span class="chip">#${esc(t)}</span>`).join('')}</div>
    ${meta.summary ? `<p class="lead">${esc(meta.summary)}</p>` : ''}
    <div class="actions"><button id="print">Print / save as PDF</button>${src}</div>
    ${toc.length ? `<nav class="toc"><b>Contents</b>${toc.join('')}</nav>` : ''}`;
  app.appendChild(box);
  $('#print').onclick = () => window.print();
  window.scrollTo(0, 0);
}

let current = null;
async function route() {
  let p; try { p = location.hash.replace(/^#\/?/, '').split('/').map(decodeURIComponent); } catch { p = ['']; }
  document.querySelectorAll('#links a').forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#/' + p[0]));
  if (p[0] === 'w' && p[1]) {
    rain.stop();
    if (p[1] !== current) { current = p[1]; await view(p[1]); }
    if (p[2]) document.getElementById(p[2])?.scrollIntoView();
    return;
  }
  const page = SECS.includes(p[0]) ? p[0] : 'home';
  page === 'home' ? rain.start() : rain.stop();
  if (current !== 'page:' + page) {
    current = 'page:' + page;
    const d = await load();
    if (!d) { current = null; return; }
    document.title = page === 'home' ? `${SITE.handle} \u00b7 ${SITE.role}` : `${page} \u00b7 ${SITE.handle}`;
    app.className = 'wide';
    app.innerHTML = PAGES[page](d);
    wire();
  }
  window.scrollTo(0, 0);
}

$('#brand').innerHTML = (SITE.emblem ? `<img src="${esc(SITE.emblem)}" alt="" height="22">` : '') + esc(SITE.handle);
$('#links').innerHTML = SECS.map(s => `<a href="#/${s}">${s}</a>`).join('') + `<a class="cta-link" href="${esc(safeHref('mailto:' + SITE.email))}">contact</a>`;
$('#foot').innerHTML = `\u00a9 ${new Date().getFullYear()} ${esc(SITE.handle)} \u00b7 ${ext('mailto:' + SITE.email, SITE.email)} \u00b7 ${ext(SITE.github, 'github')}`;
$('#notice').textContent = SITE.notice;
addEventListener('hashchange', route);
route();
