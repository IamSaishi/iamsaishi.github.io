# Research write-ups site

A static site (no Jekyll, no theme). Each write-up is a Markdown file in `writeups/`; the page renders it in the browser (marked + DOMPurify + highlight.js).

## Layout: `index.html` must be at the repo root
```
index.html  assets/  scripts/  writeups/  .github/workflows/pages.yml  .nojekyll
```
Push the *contents* of this folder, not the folder itself. If you upload through the GitHub web UI, hidden folders such as `.github` are often skipped: create `.github/workflows/pages.yml` with "Add file → Create new file" instead.

## Add a write-up
1. Edit the `SITE` block at the top of `assets/app.js`.
2. Copy `writeups/_template.md` to `writeups/my-finding.md` (kebab-case). Images go in `writeups/img/` and are referenced as `img/file.png`.
3. Run `python3 scripts/build.py`. It regenerates `writeups/index.json`, the list shown on the home page.

## Deploy: pick one
**A. GitHub Actions (recommended).** Settings → Pages → Source: **GitHub Actions**. Every push to `main` rebuilds the index and publishes `_site/`. Drafts and `_*.md` files are left out.

**B. Deploy from a branch.** Settings → Pages → Source: *Deploy from a branch* → `main` / `/ (root)`. Run `scripts/build.py` and commit the updated `writeups/index.json` with each new write-up. This publishes the whole repo, so `_template.md` and drafts are public too; keep drafts in a private repo.

## Preview locally
`python3 scripts/build.py && python3 -m http.server -d _site 8000` (opening `index.html` by double-click does not work: browsers block `fetch()` on `file://`).

## Notes
- `status: Draft` write-ups and files starting with `_` are excluded from the index.
- Strict CSP in `index.html`: external images are blocked; loosen `img-src` if needed.
- Libraries load from cdnjs at pinned versions. For stricter supply-chain hygiene add SRI hashes or vendor them into `assets/`, and consider pinning workflow actions to commit SHAs.
- Per-write-up link previews (Open Graph) don't work because rendering is client-side.
