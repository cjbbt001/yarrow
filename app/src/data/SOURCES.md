# Data Sources & Licensing

## 1. Classical Chinese Text & James Legge 1882 English Translation (`hexagrams.base.json`, `trigrams.json`)

- **Primary structured source**: [spikinglabs/wengua](https://github.com/spikinglabs/wengua) (`data/iching.json`)
- **Dataset license**: Creative Commons Attribution-ShareAlike 4.0 International (`CC BY-SA 4.0`)
- **Underlying public-domain texts**:
  - Classical Chinese *Zhouyi* (《周易》): collated from Kanseki Repository (`KR1a0001`), Song-era *Sibu Congkan* (`KR1a0006`, SBCK), and Chinese Wikisource — Public Domain.
  - English classical translation: James Legge (1882), *The Yî King* (*Sacred Books of the East*, Vol. 16) — Public Domain. No copyrighted 20th-century translations (such as Wilhelm/Baynes 1950) are used.
- **Processing**: `app/scripts/fetch-iching-base.mjs` normalizes all 64 hexagrams (384 lines, judgments, and great images) into the `HexagramBase` schema and verifies 6-bit bottom-to-top binary alignment against the King Wen sequence (`111111 = 1 Qian`, `000000 = 2 Kun`, `100010 = 3 Zhun`, `010001 = 4 Meng`).

## 2. AI-Generated Modern Content (`hexagrams.modern.json`, `scenarios.json`, `followups.json`, `journal.seed.json`, `today.json`)

- **AI-generated content**: All modern English titles, one-liners, energy tags, curated psychological/strategic interpretations (12 curated hexagrams: 1, 2, 3, 5, 8, 11, 17, 24, 29, 39, 49, 52), scenario prompts, simulated counseling follow-up scripts, seed journal entries, and daily stem climate reflections were drafted with AI assistance specifically for this interactive Demo, grounded in the classical meaning of each hexagram while avoiding fatalistic language.
