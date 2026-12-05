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
├── docs/
│   ├── 01-competitor-research.md     # Competitor & open-source library research
│   ├── 02-product-direction.md       # Product positioning & core value
│   ├── 03-ia-and-user-flow.md        # Information architecture (5 tabs) & core flows
│   ├── 04-prd-and-data-schema.md     # Tech stack, PRD & data schema
│   ├── 05-design-spec.md             # v2/v3 design spec library (Anthropic warm paper × Oriental materials × 3D/Shader)
│   ├── 06-ai-iteration-log.md        # AI collaboration roles & iteration case log
│   ├── 07-dev-plan-and-task-cards.md # v1/v2 archive & v3 productization launch roadmap
│   ├── 08-execution-guide.md         # Execution progress & handoff log
│   └── 09-v3-productization-plan.md  # v3 productization detailed execution plan
├── app/                              # Vite + React + TS + PWA web app source & Netlify Functions
├── design/                           # Visual references & multi-device QA screenshots (incl. v3 P0–P5 visual baselines)
├── submission/                       # Final submission notes & 2-minute screen-recording script
├── netlify.toml                      # Netlify build, caching strategy & Serverless Functions config
├── .env.example                      # AI proxy & anonymous analytics env var examples
└── README.md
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
