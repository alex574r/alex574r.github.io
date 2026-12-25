# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Personal portfolio website for Alejandro Hernández Maya (Fullstack Developer), in Spanish (`lang="es"`). A static Vue site on GitHub Pages; its content is edited from a FastAPI control panel (hosted on Render) kept in a separate private repository.

## Architecture

- **`content/content.json`** — every editable text, image, link, order and visibility flag. Imported by the Vue pages at build time.
- **`frontend/`** — Vue 3 + Vite, multi-page. The three URLs are unchanged from the original site: `/index.html`, `/pSoftware/Software.html`, `/pArte/Arte.html`.
  - `src/home/`, `src/software/`, `src/arte/` — one folder per page (component, CSS, page-specific JS).
  - `src/shared/` — navbar, footer, icons, `**bold**` rendering, scroll reveal.
  - `src/home/contact.js` — the contact form is sent through Web3Forms with the public `form_key` of the contact section (empty = form off).
  - `src/glass/` — liquid glass: `v-glass` builds a per-element SVG displacement filter and sets `--glass-filter`. Chromium only; other browsers use the blur in the `var()` fallback. Knobs live in `GLASS` (`displacement.js`).
  - `src/monitor/` — retro 3D monitor on the Software page (three.js, loaded lazily). The screen is a normal DOM element placed with `CSS3DRenderer` behind a transparent hole in the WebGL canvas. At ≤900px or without WebGL it shows as a flat desktop.
  - `public/` — images, PDF, videos and monitor assets, served as-is.
- **`backend/`** — the control panel. It is its own **private** git repository cloned inside this folder and ignored here: commit and push panel changes from inside `backend/`, never to this repository. See `backend/README.md`.

When a content field is added: update the Vue template and `content.json` here, and `app/schema.py`, `panel/fields.js` and `tests/content.sample.json` in `backend/`; push both (the panel rejects content with fields it does not know). The tests in `backend/` check that the real `content.json` validates and that the panel can edit every field in it.

## Development

```
npm --prefix frontend install
npm --prefix frontend run dev        # http://localhost:5173
npm --prefix frontend test           # node --test
npm --prefix frontend run build
```

```
cd backend
python -m venv .venv && .venv/Scripts/pip install -r requirements-dev.txt
.venv/Scripts/uvicorn app.main:create_app --factory --env-file .env   # http://127.0.0.1:8000
.venv/Scripts/python -m pytest
node --test "tests/*.test.mjs"
```

Deployment: `.github/workflows/pages.yml` here (Pages source must be "GitHub Actions"); `render.yaml` in `backend/`. Steps in each `README.md`.

## Design System

CSS custom properties in `:root` of each page's stylesheet. Key tokens:
- Primary accent: `--c-primary: #e95e3f`
- Dark background: `--c-dark: #141414`
- Light text: `--c-light: #CFCFCF`
- Typography: Inter (body), Playfair Display (headings), IBM Plex Mono (monospace accents), Pixelify Sans (pixel accents), Microsoft Sans Serif + Gelasio (monitor desktop and its windows)

## Conventions

- Spanish is the source language. The navbar switch shows English: content texts are translated by `content.en` (Spanish text → English, edited in the panel tab «Inglés»); fixed template texts go through `t()` with their English in `frontend/src/shared/ui.en.js`. New user-facing text is written in Spanish and gets its English.
- Never render content with `v-html`; the only formatting is `**bold**` (`RichText.vue`).
- CSS is organized by section with comment block separators (`/* === SECTION NAME === */`).
- Responsive breakpoints: 900px (tablet), 600px (mobile).
- Third-party credits: liquid glass formula from Kyant0/AndroidLiquidGlass (Apache-2.0); monitor model, textures and effect from henryjeff/portfolio-website (MIT, `frontend/public/monitor/LICENSE.txt`).
