# paperhound — landing page

Static, framework-free landing page for [paperhound](https://github.com/alexfdez1010/paperhound).
HTML, CSS, and a small JavaScript file, served from this folder via GitHub Pages.

## Local preview

```bash
# any static server works
python -m http.server -d web 8000
# → http://localhost:8000
```

## Deploy

Auto-deployed by `.github/workflows/pages.yml` on every push to `main`.
Enable Pages once in repo settings:

> **Settings → Pages → Build and deployment → Source: GitHub Actions**

Then push. The workflow uploads `web/` as a Pages artifact and publishes
it. `.nojekyll` disables Jekyll so files starting with `_` are served as-is.

## Stack

- HTML + CSS + JavaScript for clipboard controls and analytics
- Fonts: Fraunces (display) + JetBrains Mono (mono), via Google Fonts
- No build step. No framework. No package manager.

## Analytics

Counterscale records page views on `alexfdez1010.github.io` under that site ID.
The tracker respects Do Not Track and Global Privacy Control and stays off in
local previews.

## Mascot

`assets/paperhound.png` is the shared transparent mascot used here and in the
repository README. `assets/favicon.svg` is its small-size head mark. See
[`assets/README.md`](assets/README.md) for the art direction and generation prompt.

Run `make check` from the repository root for offline asset/navigation checks and
CLI tests. When Node.js is available, this also runs the clipboard and analytics tests
(`node --test tests/unit/test_web_script.cjs`). For visual checks, preview
desktop and narrow mobile widths and check clipboard controls and keyboard focus.

## Content

Keep the landing page to a product description, installation, a concise command
table, and an expandable BibTeX citation. Link to the full command reference for
flags and detailed workflows. Each installation command has one copy target.
Avoid slogans, repeated feature explanations, and decorative frames or section
borders. Table row separators and keyboard focus outlines serve navigation.
