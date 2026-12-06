中文版：[README.zh-CN.md](README.zh-CN.md)

# Yarrow

> A modern I Ching divination & decision-review PWA web app for overseas users aged 20–45 (Mobile-first + Desktop Showcase).  
> **GitHub**: https://github.com/cjbbt001/yarrow  
> **Live deployment (Netlify)**: `https://yarrow-iching.netlify.app/` (automatic builds and PR Deploy Previews enabled on GitHub `cjbbt001/yarrow`).

## Product Screenshots

### Desktop 3D Casting Ritual (Desktop Showcase & Cast)

![Desktop Cast Ritual](./design/screenshots/v3/p5/desktop-1440/cast-ritual.png)

### Mobile Core Screens (Mobile 390px)

| Today · Daily Ganzhi Climate | Reading · Primary Hexagram & Vermilion Changing Lines | Library · 64-Hexagram Cross Lookup |
| :---: | :---: | :---: |
| ![Today](./design/screenshots/v3/p5/mobile-390/today.png) | ![Reading Shifting](./design/screenshots/v3/p5/mobile-390/reading-shifting.png) | ![Library](./design/screenshots/v3/p5/mobile-390/library.png) |

| Journal · Six-Line Monthly Review | Chart · BaZi & Ziwei Chart Base |
| :---: | :---: |
| ![Journal](./design/screenshots/v3/p5/mobile-390/journal.png) | ![Chart](./design/screenshots/final/chart-390.png) |

## Figma Design Drafts & Specs (Design System)

An Oriental magazine-editorial design system built on warm rice paper (`#FAF9F5`), raw-silk backgrounds, 1px hairlines, and a restrained raspberry-vermilion accent (≤ 5% of a single screen):

![Figma Design System](./design/figma.png)
## Directory Structure

```text
├── app/                              # Vite + React + TS + PWA web app source & Netlify Functions
├── design/                           # Figma design system & core product screenshots referenced in README
├── submission/
│   ├── Yarrow-产品说明.md            # Product brief (Markdown)
│   └── Yarrow-产品说明.pdf           # Product brief (A4 PDF)
├── netlify.toml                      # Netlify build, caching strategy & Serverless Functions config
├── .env.example                      # AI proxy & anonymous analytics env var examples
├── README.md
└── README.zh-CN.md
```

## Run Locally

```powershell
cd app
npm install
npm run test    # 56 unit tests (all 64 hexagrams, 100k-draw distribution, calendar, migration, manual casting, multi-school AI, BYOK, calendar & stats)
npm run dev     # Local dev preview
npm run build   # Build production bundle to app/dist (incl. PWA Service Worker & Manifest)
npm run e2e     # Playwright end-to-end checks across three viewports (390×844 / 412×915 / 1440×900), 18 checks
```

## AI Environment Variables & Bring Your Own Key (BYOK)

By default it connects to DeepSeek through a Netlify Edge/Functions proxy (OpenAI-compatible format, `VITE_AI_MODE=remote`); when `AI_API_KEY` is not configured or `VITE_AI_MODE=mock` is set, it automatically falls back to local rules and streaming mock (see `.env.example`). Visitors can also enter their own OpenAI-compatible API key in Settings or the hexagram-reading AI panel (stored only in local `localStorage` under `yarrow-ai-byok`, connecting directly to the model provider, and never included in journal JSON exports):

```env
VITE_AI_MODE=mock
AI_BASE_URL=https://api.deepseek.com
AI_API_KEY=
AI_MODEL=deepseek-chat
AI_MAX_TOKENS=600
```
