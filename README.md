# Research landing site

Static site: a home page with a timeline of everything you publish, plus separate pages for About, Research & findings, CTF write-ups and Tools (`#/about`, `#/research`, `#/ctf`, `#/tools`). Write-ups are Markdown files rendered in the browser. No Jekyll, no theme.

## Layout: `index.html` must be at the repo root
`index.html  assets/  data/  scripts/  writeups/  .github/workflows/pages.yml  .nojekyll`

## Customise
- **Everything personal** is in the `SITE` block at the top of `assets/app.js`: handle, headline, bio, dossier fields, email, GitHub, optional `emblem` image path (e.g. `assets/emblem.svg`).
- **Accent colour and fonts:** CSS variables at the top of `assets/style.css` (`--ac` is the accent).
- **Tools page:** edit `data/tools.json`. Give a tool a `date` (YYYY-MM-DD) and it also appears in the home-page timeline.
- **Timeline length:** `SHOW` in `assets/app.js` (default 8) sets how many posts show before "show all".

## Add a write-up
1. Copy `writeups/_template.md` (research) or `writeups/_template-ctf.md` (CTF) to `writeups/my-name.md` (kebab-case). `type: research` or `type: ctf` decides which section it appears in.
2. Images go in `writeups/img/` and are referenced as `img/file.png`.
3. Run `python3 scripts/build.py` to regenerate `writeups/index.json`, then commit and push.

## Deploy: pick one
**A. GitHub Actions (recommended).** Settings → Pages → Source: **GitHub Actions**. Each push to `main` rebuilds and publishes. Drafts and `_*.md` are left out.
**B. Deploy from a branch.** Source: *Deploy from a branch* → `main` / `/ (root)`. Commit the updated `writeups/index.json` each time. Everything in the repo is public, including drafts.

## Preview locally
`python3 scripts/build.py && python3 -m http.server -d _site 8000` (double-clicking `index.html` does not work).

## Notes
- Delete the two `example-*` sample write-ups and `data/tools.json` samples before going live.
- Strict CSP in `index.html`: external images are blocked; loosen `img-src` if needed.
- Libraries load from cdnjs at pinned versions; add SRI hashes or vendor them for stricter supply-chain hygiene.
- Per-write-up link previews (Open Graph) do not work because rendering is client-side.

## Bug bounty and YouTube pages
- **`data/bounty.json`**: one entry per program (`company`, `platform`, `year`, `bugs`, `severity`, `types`, `logo`, optional `url` to a public report, optional `"bg": "light"` for dark logos on a light tile). Logos live in `assets/img/bounty/`. The samples are placeholders named "Example Company N": replace them before going live. Only list programs whose policy lets you name them (private or NDA programs usually do not).
- **`data/videos.json`**: `id` is the 11-character YouTube video ID. Until you set a real ID the card just links to your channel. Thumbnails are local images (`thumb`), and the video loads from youtube-nocookie.com only when clicked. Set your channel URL in `SITE.youtube`.
- The CSP in `index.html` allows framing `https://www.youtube-nocookie.com` and nothing else. Remove `frame-src` if you drop the YouTube page.

## Animations
Code rain (home only), typed role line, glitch on the headline, count-up stats and scroll reveal. All of them switch off for visitors with "reduce motion" enabled. To tone down: lower `#rain{opacity}` in `assets/style.css`, or delete `rain.start()` in the router.
