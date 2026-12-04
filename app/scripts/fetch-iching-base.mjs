import { writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUT_PATH = resolve(__dirname, '../src/data/hexagrams.base.json');
const SOURCE_URL =
  'https://raw.githubusercontent.com/spikinglabs/wengua/main/data/iching.json';

function capitalize(str) {
  if (!str) return '';
  return str.charAt(0).toUpperCase() + str.slice(1);
}

async function main() {
  console.log(`Fetching ${SOURCE_URL} ...`);
  const res = await fetch(SOURCE_URL);
  if (!res.ok) {
    throw new Error(`Failed to fetch source JSON: ${res.status} ${res.statusText}`);
  }
  const raw = await res.json();
  const list = Array.isArray(raw) ? raw : raw.hexagrams ?? Object.values(raw);
  if (!Array.isArray(list) || list.length !== 64) {
    throw new Error(`Expected 64 hexagrams, got ${list?.length}`);
  }

  const normalized = list
    .slice()
    .sort((a, b) => a.number - b.number)
    .map((h) => {
      if (!/^[01]{6}$/.test(h.binary)) {
        throw new Error(`Invalid binary for hexagram ${h.number}: ${h.binary}`);
      }
      if (!Array.isArray(h.lines) || h.lines.length !== 6) {
        throw new Error(`Invalid lines count for hexagram ${h.number}`);
      }

      const lines = h.lines
        .slice()
        .sort((a, b) => a.position - b.position)
        .map((line) => {
          const zh = (line.text?.zh_hant || line.text?.zh_hans || '').trim();
          const legge = (line.text?.en_legge || '').trim();
          if (!zh || !legge) {
            throw new Error(
              `Empty line text at hexagram ${h.number} line ${line.position}`,
            );
          }
          return {
            position: line.position,
            zh,
            legge,
          };
        });

      const judgmentZh = (h.judgment?.zh_hant || h.judgment?.zh_hans || '').trim();
      const judgmentLegge = (h.judgment?.en_legge || '').trim();
      const imageZh = (h.image?.zh_hant || h.image?.zh_hans || '').trim();
      const imageLegge = (h.image?.en_legge || '').trim();

      if (!judgmentZh || !judgmentLegge || !imageZh || !imageLegge) {
        throw new Error(`Empty judgment/image at hexagram ${h.number}`);
      }

      return {
        id: h.number,
        binary: h.binary,
        chineseName: (h.name?.zh_hant || h.name?.zh_hans || '').trim(),
        pinyin: capitalize((h.name?.pinyin || '').trim()),
        leggeTitle: (h.name?.en || h.name?.pinyin || '').trim(),
        lowerTrigram: h.binary.slice(0, 3),
        upperTrigram: h.binary.slice(3, 6),
        judgment: {
          zh: judgmentZh,
          legge: judgmentLegge,
        },
        image: {
          zh: imageZh,
          legge: imageLegge,
        },
        lines,
      };
    });

  writeFileSync(OUT_PATH, `${JSON.stringify(normalized, null, 2)}\n`, 'utf8');
  console.log(`Wrote 64 hexagrams (384 lines) to ${OUT_PATH}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
