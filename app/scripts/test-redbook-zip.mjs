import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { mkdirSync, existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { unzipSync } from 'fflate';
const closeup = process.argv.includes('--closeup');
const out = closeup ? 'test-results/tingyao-closeup' : 'test-results/tingyao';
const files = unzipSync(readFileSync(closeup ? 'dist/tingyao-closeup.zip' : 'dist/tingyao.zip'));
assert.ok(files['index.html']?.length, 'Missing index.html');
const html = Buffer.from(files['index.html']).toString('utf8');
const script = html.match(/<script\b[^>]*\bsrc=["']\.\/(app-[A-Z0-9]{8}\.js)["']/)?.[1];
const style = html.match(/<link\b[^>]*\bhref=["']\.\/(app-[A-Z0-9]{8}\.css)["']/)?.[1];
assert.ok(script && files[script]?.length, 'Missing hashed entry script');
assert.ok(style && files[style]?.length, 'Missing hashed stylesheet');
const js = Buffer.from(files[script]).toString('utf8');
assert.doesNotMatch(
  js,
  /localStorage|sessionStorage|\beval\(|new Function\(|\bfetch\(|navigator\.clipboard/,
);
const edge = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';

mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ executablePath: existsSync(edge) ? edge : undefined });
const problems = [];
try {
  const p = await browser.newPage({ viewport: { width: 360, height: 740 }, hasTouch: true });
  p.setDefaultTimeout(5000);
  p.on('pageerror', (e) => {
    console.error(e);
    problems.push(e.message);
  });
  const shot = (n) => p.screenshot({ path: out + '/' + n + '.png', fullPage: true });
  const btn = (name) => p.getByRole('button', { name, exact: true }).click();
  const mock = {};
  await p.exposeFunction('cache', (action, key, value) => {
    if (action === 'read') return mock[key];
    if (action === 'write') mock[key] = value;
    if (action === 'remove') delete mock[key];
    if (action === 'list') return Object.keys(mock);
  });
  // Serve the actual ZIP through intercepted requests, with no external traffic.
  await p.route('**/*', (r) => {
    const u = new URL(r.request().url()),
      file = u.pathname.slice(1);
    if (u.host !== 'tingyao.test' || !files[file]) {
      problems.push(u.href);
      return r.abort();
    }
    return r.fulfill({
      body: Buffer.from(files[file]),
      contentType: {
        js: 'application/javascript',
        html: 'text/html; charset=utf-8',
        css: 'text/css',
        webp: 'image/webp',
        mp3: 'audio/mpeg',
        png: 'image/png',
      }[file.split('.').pop()],
    });
  });
  await p.addInitScript({ path: fileURLToPath(import.meta.resolve('jsqr')) });
  await p.addInitScript(() => {
    window.failWrite = false;
    window.outgoing = [];
    window.xhs = {
      miniTool: {
        getLaunchOptions: async () => ({
          errMsg: 'getLaunchOptions:ok',
          miniToolEnv: { buildVersion: 9560001 },
        }),
        getWindowInfo: async () => ({
          errMsg: 'getWindowInfo:ok',
          safeArea: { top: 24 },
          menuButtons: { capsule: { bottom: 55 } },
        }),
        getStorageInfo: async () => ({ errMsg: 'getStorageInfo:ok', keys: await window.cache('list') }),
        getStorage: async ({ key }) => ({
          errMsg: 'getStorage:ok',
          data: await window.cache('read', key),
        }),
        setStorage: async ({ key, data }) => {
          if (window.failWrite) return { errMsg: 'setStorage:fail' };
          await window.cache('write', key, data);
          return { errMsg: 'setStorage:ok' };
        },
        removeStorage: async ({ key }) => {
          await window.cache('remove', key);
          return { errMsg: 'removeStorage:ok' };
        },
        saveImageToPhotosAlbum: async (arg) => {
          window.outgoing.push(arg);
          return { errMsg: 'saveImageToPhotosAlbum:ok' };
        },
        share: async (arg) => {
          window.outgoing.push(arg);
          return { errMsg: 'share:ok' };
        },
        postNote: async (arg) => {
          window.outgoing.push(arg);
          return { errMsg: 'postNote:ok' };
        },
        vibrateShort: async () => ({ errMsg: 'vibrateShort:ok' }),
      },
    };
    // Model an older client that cannot create the WebGL renderer.
    Object.fromEntries = undefined;
    const get = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (type, ...rest) {
      return type === '2d' ? get.call(this, type, ...rest) : null;
    };
  });
  const where = 'https://tingyao.test/index.html';
  await p.goto(where);
  await p.locator('.home').waitFor();
  await p.waitForTimeout(310);
  await shot('small');
  const draft = {
    id: 'cached',
    method: 'coins',
    at: '2026-12-18T14:00',
    created: Date.now(),
    hidden: true,
    temporary: false,
    question: '私人问题',
    topic: '',
    lines: [7, 9, 7, 8, 7].map((value) => ({ value })),
  };
  mock['ty1-cached'] = JSON.stringify(draft);
  await p.reload();
  await p.getByText(/继续上次起卦/).click();
  await p.locator('.flat').waitFor();
  const el = await p.locator('.stage').boundingBox();
  const c = await p.context().newCDPSession(p);
  const touch = (type) =>
    c.send('Input.dispatchTouchEvent', {
      type,
      touchPoints: type === 'touchStart' ? [{ x: el.x + el.width / 2, y: el.y + el.height / 2 }] : [],
    });
  const cast = async () => {
    await touch('touchStart');
    await p.locator('.ready').waitFor();
    await touch('touchEnd');
  };
  await touch('touchStart');
  await p.waitForTimeout(690);
  if (closeup) {
    const ratio = await p
      .locator('.lift')
      .evaluate((el) => el.getBoundingClientRect().width / el.offsetWidth);
    assert.ok(ratio > 1.85);
    await shot('flat-hold');
  }
  await touch('touchCancel');
  await p.waitForTimeout(360);
  assert.equal(JSON.parse(mock['ty1-cached']).lines.length, 5);
  await p.evaluate(() => (window.failWrite = true));
  if (closeup) {
    // Simulate a host stall during set-down. A wall-clock animation used to
    // skip the pour and show all three coins already on the tray.
    await p.evaluate(() => {
      const start = AudioBufferSourceNode.prototype.start;
      window.samples = [];
      AudioBufferSourceNode.prototype.start = function (when, offset, ...args) {
        if (offset && !this.loop) {
          const animation = document.querySelector('.flat .lift')?.getAnimations()[0];
          window.samples.push([Math.round(offset * 1000), animation?.currentTime ?? 0]);
        }
        return start.call(this, when, offset, ...args);
      };
      document.addEventListener('pointerup', () => {
        const trace = window.flightTrace = { poses: [], coins: [] };
        setTimeout(() => {
          const until = performance.now() + 1200;
          while (performance.now() < until) { /* intentional main-thread stall */ }
          function inspect() {
            const scene = document.querySelector('.flat');
            if (!scene || document.querySelector('.landing')) return;
            const pour = scene.querySelector('.pour');
            if (pour && getComputedStyle(pour).visibility === 'visible') {
              trace.poses.push(getComputedStyle(pour.firstElementChild).transform);
            }
            trace.coins.push([...scene.querySelectorAll('.castCoin')].filter(
              (el) => el.width && el.offsetWidth && +getComputedStyle(el).opacity > .1,
            ).length);
            requestAnimationFrame(inspect);
          }
          requestAnimationFrame(inspect);
        }, 180);
      }, { once: true });
    });
  }
  await cast();
  await p.getByRole('alert').waitFor();
  if (closeup) {
    await p.locator('.landing').waitFor({ timeout: 7500 });
    const trace = await p.evaluate(() => window.flightTrace);
    assert.ok(new Set(trace.poses).size > 8, 'The tube must still tip after a stall');
    assert.deepEqual([...new Set(trace.coins)], [0, 1, 2, 3]);
    const samples = await p.evaluate(() => window.samples);
    const contacts = [0, 420, 874, 1041, 1140, 1211, 1310, 1470, 1674];
    assert.equal(samples.length, contacts.length, 'Trigger exactly one sound per motion event');
    assert.equal(new Set(samples.map(([offset]) => offset)).size, contacts.length);
    for (const [i, [, elapsed]] of samples.entries()) {
      assert.ok(Math.abs(elapsed - contacts[i]) <= 51, 'Cue outside its visible frame ' + i);
    }
  }
  assert.equal(JSON.parse(mock['ty1-cached']).lines.length, 5);
  await p.locator('.reading').waitFor({ timeout: 8300 });
  await p.evaluate(() => (window.failWrite = false));
  await btn('重新保存');
  await p.getByRole('alert').waitFor({ state: 'hidden' });
  assert.equal(Object.keys(mock).length, 1);
  assert.equal(JSON.parse(mock['ty1-cached']).lines.length, 6);
  assert.doesNotMatch(await p.locator('body').innerText(), /私人问题/);
  await btn('生成卦笺');
  const questionSwitch = p.getByRole('switch', { name: '显示原问', exact: true });
  const qrSwitch = p.getByRole('switch', { name: '分享二维码', exact: true });
  const entry = 'xhsdiscover://miniTool/6b29d06bbdb4550015600a37?source=h5&page_key=28&xhsMpScreenMode=full';
  async function checkCard(questionOn, qrOn) {
    await p.locator('.save').waitFor();
    assert.equal(await p.getByRole('switch').count(), questionOn === null ? 1 : 2);
    if (questionOn === null) assert.equal(await questionSwitch.count(), 0);
    else assert.equal(await questionSwitch.getAttribute('aria-checked'), String(questionOn));
    assert.equal(await qrSwitch.getAttribute('aria-checked'), String(qrOn));
    const qr = await p.locator('img.card').evaluate((img) => {
      const canvas = document.createElement('canvas');
      canvas.width = canvas.height = 240;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 786, 1152, 240, 240, 0, 0, 240, 240);
      return window.jsQR(ctx.getImageData(0, 0, 240, 240).data, 240, 240)?.data ?? null;
    });
    assert.equal(qr, qrOn ? entry : null);
    await btn('保存卦笺');
    await btn('分享图片');
    await btn('发笔记');
    const matches = await p.evaluate(() => {
      const [save, share, note] = window.outgoing.splice(0);
      const src = document.querySelector('img.card').src;
      return (
        save.filePath === src &&
        share.type === 'image' &&
        share.image_resource === src &&
        note.mediaInfo.image_resources[0].url === src &&
        !note.content
      );
    });
    assert.ok(matches, 'Saved, shared and posted images must match the current preview');
    return p.locator('img.card').getAttribute('src');
  }
  const neutral = await checkCard(false, false);
  await questionSwitch.click();
  assert.ok((await checkCard(true, false)) !== neutral);
  await qrSwitch.click();
  await checkCard(true, true);
  await questionSwitch.click();
  await checkCard(false, true);
  await btn('返回');
  await btn('生成卦笺');
  assert.ok((await checkCard(false, false)) === neutral);
  await btn('返回');
  await btn('写回响');
  await p.locator('input[type=date]').fill('2020-12-24');
  await p.locator('textarea').fill('私人进展');
  await btn('保存回响');
  await p.waitForTimeout(160);
  await p.reload();
  await p.getByText(/件事待回看/).click();
  await p.locator('.item').click();
  await btn('更多');
  await btn('再问一次');
  await btn('仍要起卦');
  await p.locator('.flat').waitFor();
  await cast();
  await p.locator('.landing').waitFor();
  await shot('simple');
  assert.equal(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
  assert.equal(Object.keys(mock).length, 2);
  const [old, next] = Object.values(mock).map((v) => JSON.parse(v));
  assert.equal(old.events.length, 1);
  assert.equal(next.lines.length, 1);
  assert.notEqual(old.id, next.id);
  // Complete a question-free cast with reduced motion. Ask AI requires a real question.
  mock['ty1-blank'] = JSON.stringify({ ...draft, id: 'blank', question: '', created: Date.now() + 100 });
  await p.emulateMedia({ reducedMotion: 'reduce' });
  await p.reload();
  await p.getByText(/继续上次起卦/).click();
  await p.locator('.flat').waitFor();
  assert.equal(await p.locator('.ritualControl.closeup').count(), 0);
  assert.doesNotMatch(await p.locator('audio').last().getAttribute('src'), /release-close/);
  await cast();
  await p.locator('.reading').waitFor({ timeout: 6600 });
  await btn('生成卦笺');
  await checkCard(null, false);
  await qrSwitch.click();
  await checkCard(null, true);
  await btn('返回');
  await btn('问 AI');
  assert.ok(await p.getByRole('button', { name: '生成提示词' }).isDisabled());
  await p.locator('textarea').fill('我还有哪些选择？');
  await btn('生成提示词');
  assert.match(await p.locator('textarea').inputValue(), /我还有哪些选择？/);
  assert.deepEqual(problems, []);
  console.log(
    'ZIP mocked bridge passed storage retry, hidden question, sharing, scheduled Echo, repeat, blank prompt, reduced motion and canceled touch tests.',
  );
  await p.close();
} finally {
  await browser.close();
}
