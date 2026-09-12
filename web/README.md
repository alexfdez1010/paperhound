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

- HTML + CSS + JavaScript (clipboard, motion control, and a command walkthrough)
- Fonts: Fraunces (display) + JetBrains Mono (mono), via Google Fonts
- No build step. No framework. No package manager.

## Mascot and motion

`assets/paperhound.png` is the shared transparent mascot used here and in the
repository README. `assets/favicon.svg` is its small-size head mark. See
[`assets/README.md`](assets/README.md) for the art direction and generation prompt.

The hero has a subtle sniff animation and **Preview workflow** walks through three
example CLI commands. This is an offline illustration of the workflow, not a live
search. The **Pause motion** button stops motion throughout the page. System
`prefers-reduced-motion` takes precedence and is followed even if it changes
while the page is open. Without JavaScript the mascot, commands, and navigation
remain visible; interactive controls are hidden.

Run `make check` from the repository root for offline asset/navigation checks and
CLI tests. When Node.js is available, this also runs six dependency-free tests
for the JavaScript controls (`node --test tests/unit/test_web_script.cjs`);
otherwise that optional check is skipped. For visual checks, preview desktop and
narrow mobile widths; check the fetch/replay and clipboard controls, keyboard
focus, and reduced-motion mode.

## Content

Keep the landing page to a product description, installation, a concise command
table, and an expandable BibTeX citation. Link to the full command reference for
flags and detailed workflows. Each installation command has one copy target.
Avoid slogans, repeated feature explanations, and decorative frames or section
borders. Table row separators and keyboard focus outlines serve navigation.
