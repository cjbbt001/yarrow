import { chromium } from 'playwright';
import { build } from 'esbuild';
import assert from 'node:assert/strict';
import { mkdirSync, existsSync, writeFileSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { createHash } from 'node:crypto';

const root = 'test-results/tingyao-art';
const out = join(root, 'cards');
mkdirSync(out, { recursive: true });
const code = await build({
  stdin: {
    contents: `
    export {paintCard, printFor} from './src/redbook/poster'
    export {default as jsQR} from 'jsqr'
    export {readCast} from './src/redbook/reading'
    export {scenes} from './src/redbook/art/scenes'
    export {kingWenToBinary} from './src/engine/kingWen'`,
    resolveDir: process.cwd(),
  },
  write: false,
  bundle: true,
  loader: { '.png': 'dataurl', '.webp': 'dataurl' },
  format: 'iife',
  globalName: 'ty',
});
const paper =
  'data:image/webp;base64,' + readFileSync('src/redbook/scene/paper.webp').toString('base64');
const edge = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const browser = await chromium.launch({ executablePath: existsSync(edge) ? edge : undefined });
const jpeg = (s) => Buffer.from(s.split(',')[1], 'base64');
try {
  const p = await browser.newPage();
  await p.addScriptTag({ content: code.outputFiles[0].text });
  const entry = 'xhsdiscover://miniTool/6b29d06bbdb4550015600a37?source=h5&page_key=28&xhsMpScreenMode=full';
  async function checkCode(img, enabled, widths = [1080]) {
    const results = await p.evaluate(async ({ img, widths }) => {
      const original = new Image();
      original.src = img;
      await original.decode();
      return Promise.all(widths.map(async (width) => {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        const k = width / 1080;
        const side = Math.round(240 * k);
        canvas.width = width;
        canvas.height = 1440 * k;
        ctx.drawImage(original, 0, 0, width, canvas.height);
        if (width !== 1080) {
          const compressed = new Image();
          compressed.src = canvas.toDataURL('image/jpeg', 0.75);
          await compressed.decode();
          ctx.drawImage(compressed, 0, 0);
        }
        const { data } = ctx.getImageData(786 * k, 1152 * k, side, side);
        return ty.jsQR(data, side, side, { inversionAttempts: 'dontInvert' })?.data ?? null;
      }));
    }, { img, widths });
    assert.deepEqual(results, widths.map(() => enabled ? entry : null));
  }
  await p.evaluate(async (src) => {
    window.paper = new Image();
    paper.src = src;
    await paper.decode();
    const pictures = new Map();
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 128;
    const probe = canvas.getContext('2d', { willReadFrequently: true });
    for (let id = 1; id <= 64; id++) {
      const lines = Array.from(ty.kingWenToBinary(id), (v) => v === '1' ? 7 : 8);
      const src = ty.printFor(lines);
      if (!src || pictures.has(src)) throw new Error('Missing or repeated print ' + id);
      const image = new Image();
      image.src = src;
      await image.decode();
      probe.clearRect(0, 0, 128, 128);
      probe.drawImage(image, 0, 0, 128, 128);
      const pixels = probe.getImageData(0, 0, 128, 128).data;
      let ink = 0, paper = 0;
      for (let i = 3; i < pixels.length; i += 4) {
        if (pixels[i] > 180) ink++;
        if (pixels[i] < 32) paper++;
      }
      if (ink < 1200 || paper < 600) throw new Error('Check foreground and transparency ' + id);
      pictures.set(src, image);
    }
    const ctx = CanvasRenderingContext2D.prototype;
    const text = ctx.fillText;
    const rect = ctx.fillRect;
    const captions = [];
    let linesBottom = 0;
    ctx.fillRect = function (x, y, w, h) {
      if (w > h) linesBottom = Math.max(linesBottom, y + h);
      return rect.call(this, x, y, w, h);
    };
    ctx.fillText = function (s, x, y, ...args) {
      const m = this.measureText(s);
      captions.push({
        s,
        left: x - m.actualBoundingBoxLeft,
        right: x + m.actualBoundingBoxRight,
        top: y - m.actualBoundingBoxAscent,
        bottom: y + m.actualBoundingBoxDescent,
      });
      return text.call(this, s, x, y, ...args);
    };
    window.make = (id, mask = 0, options = {}, format = 'image/jpeg', fallback = false) => {
      const lines = Array.from(ty.kingWenToBinary(id), (v, i) =>
        (mask >> i) & 1 ? (v === '1' ? 9 : 6) : v === '1' ? 7 : 8,
      );
      const r = ty.readCast(lines);
      const print = ty.printFor(lines);
      if (!pictures.has(print)) throw new Error('Incorrect illustration for ' + r.name);
      captions.length = 0;
      linesBottom = 0;
      const verse = r.advice;
      const img = ty.paintCard(
        { name: r.name, changed: r.changed, lines, verse, question: options.question, showQr: options.showQr },
        paper,
        fallback ? undefined : pictures.get(print),
        format,
      );
      return {
        img, name: r.name, changed: r.changed, verse, linesBottom,
        labels: captions.map((item) => item.s),
        text: [...captions],
      };
    };
  }, paper);
  assert.deepEqual(
    await p.evaluate(() => Object.keys(ty.scenes).map(Number)),
    Array.from({ length: 64 }, (_, i) => i + 1),
  );
  const artHashes = new Set();
  for (let id = 1; id <= 64; id++) {
    const res = await p.evaluate(async (id) => {
      const card = make(id);
      const image = new Image();
      image.src = card.img;
      await image.decode();
      const canvas = document.createElement('canvas');
      canvas.width = 240;
      canvas.height = 261;
      canvas.getContext('2d').drawImage(image, 320, 100, 760, 827, 0, 0, 240, 261);
      return { ...card, size: [image.width, image.height], art: canvas.toDataURL('image/png') };
    }, id);
    assert.deepEqual(res.size, [1080, 1440]);
    await checkCode(res.img, false);
    await checkCode(await p.evaluate((id) => make(id, 0, { showQr: true }).img, id), true);
    assert.doesNotMatch(res.labels.join(''), /爻皆静|静卦|无动爻|变卦|变为|所问/);
    assert.ok(res.verse.trim());
    assert.deepEqual(res.labels.slice(-2), [res.verse, '听 爻']);
    artHashes.add(createHash('sha256').update(res.art).digest('hex'));
    writeFileSync(join(out, String(id).padStart(2, '0') + '-' + res.name + '.jpg'), jpeg(res.img));
  }
  assert.equal(artHashes.size, 64);
  const short = '这周适合见面吗？';
  const long = '如果接下来有机会再见面，我要不要先问清楚彼此的想法，再决定要不要重新开始这段关系？';
  for (const [id, title, moving, changed] of [
    [58, '第五十八卦兑为泽', 37, '天风姤'],
    [63, '第六十三卦水火既济', 63, '火水未济'],
  ]) {
    for (const mask of [0, moving]) {
      for (const question of ['', short, long]) {
        const card = await p.evaluate((args) => make(...args), [id, mask, { question }]);
        const { verse } = card;
        assert.equal(card.changed, mask ? changed : null);
        const rows = card.text.slice(card.labels.indexOf(verse) + 1, question ? -2 : -1);
        assert.deepEqual(card.labels, [
          ...title,
          ...(mask ? ['变卦', changed] : []),
          verse,
          ...(question ? [...rows.map((r) => r.s), '所问'] : []),
          '听 爻',
        ]);
        const caption = (s) => card.text.find((item) => item.s === s);
        if (mask) {
          const label = caption('变卦');
          const name = caption(changed);
          assert.ok(card.linesBottom > 0 && Math.min(label.top, name.top) > card.linesBottom);
          assert.ok(label.bottom < name.top && name.bottom < (question ? 952 : 1016) - 25);
          for (const row of [label, name]) {
            assert.ok(row.left > 50 && row.right < 284);
            assert.ok(Math.abs((row.left + row.right) / 2 - 194) < 4);
          }
        }
        assert.equal(rows.length, !question ? 0 : question === short ? 1 : 2);
        if (question) {
          assert.ok(caption(verse).bottom < Math.min(caption('所问').top, rows[0].top));
          assert.ok(rows.at(-1).bottom < 1204, 'Question overlaps the QR quiet zone');
          if (question === short) assert.equal(rows[0].s, short);
          else {
            assert.ok(rows[0].bottom < rows[1].top);
            assert.ok(long.startsWith(rows[0].s + rows[1].s.slice(0, -1)));
            assert.match(rows[1].s, /…$/);
          }
        }
        const brand = caption('听 爻');
        assert.ok(brand.left > 148 && brand.right < 310, 'Wordmark must sit between the left seal and rule');
        await checkCode(card.img, false);
        const withCode = await p.evaluate((args) => make(...args), [id, mask, { question, showQr: true }]);
        assert.deepEqual(withCode.labels, card.labels);
        await checkCode(withCode.img, true, [1080, 720, 540]);
        if (id === 58 && mask && question !== long) {
          writeFileSync(join(root, question ? 'with-question.jpg' : 'example.jpg'), jpeg(card.img));
        }
      }
    }
  }
  const repeat = await p.evaluate(() => make(58));
  const fallback = await p.evaluate(() => make(58, 0, {}, 'image/jpeg', true));
  await checkCode(fallback.img, false);
  await checkCode(await p.evaluate(() => make(58, 0, { showQr: true }, 'image/jpeg', true).img), true);
  assert.ok(repeat.img !== fallback.img, 'The PNG should replace the fallback lotus');
  const proof = await p.evaluate(() => make(58, 37, {}, 'image/png'));
  assert.ok(proof.img.startsWith('data:image/png;'));
  await checkCode(proof.img, false);
  await checkCode(await p.evaluate(() => make(58, 37, { showQr: true }, 'image/png').img), true);
  writeFileSync(join(root, 'dui.png'), Buffer.from(proof.img.split(',')[1], 'base64'));
  assert.ok(jpeg(repeat.img).equals(readFileSync(join(out, '58-兑为泽.jpg'))));
  console.log('64 distinct 1080×1440 cards, repeatability and 12 static/changing layouts passed');
} finally {
  await browser.close();
}
