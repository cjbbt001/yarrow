import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import { existsSync, mkdirSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const closeup = process.argv.includes('--closeup');
const out = closeup ? 'test-results/tingyao-closeup' : 'test-results/tingyao';
mkdirSync(out, { recursive: true });
const edge = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const browser = await chromium.launch({
  executablePath: existsSync(edge) ? edge : undefined,
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--enable-webgl'],
});
try {
  // Exercise the live WebGL path here. The ZIP test drives mobile touch events.
  const p = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: false });
  const errors = [];
  p.on('pageerror', (e) => {
    errors.push(e.message);
    console.error(e);
  });
  p.on('request', (req) => {
    if (!['file:', 'data:', 'blob:'].includes(new URL(req.url()).protocol)) errors.push(req.url());
  });
  p.setDefaultTimeout(5500);
  const shot = (name) => p.screenshot({ path: out + '/' + name + '.png', fullPage: true });
  const button = (name) => p.getByRole('button', { name, exact: true }).click();
  const sel = (s) => p.locator(s);
  const keys = () =>
    p.evaluate(() =>
      Object.keys(localStorage)
        .filter((k) => k.startsWith('ty1-'))
        .map((k) => JSON.parse(localStorage[k])),
    );
  const url = pathToFileURL(
    closeup ? 'dist/redbook-closeup-preview/index.html' : 'dist/redbook-preview/index.html',
  ).href;
  await p.goto(url);
  await sel('.home').waitFor();
  await shot('home');
  assert.doesNotMatch(await sel('body').innerText(), /例题|手动录入|心中默念/);
  const question = '这周要主动约他见面吗？';
  await p.getByLabel('你的问题').fill(question);
  await button('主题');
  const pop = p.getByRole('listbox');
  await pop.waitFor();
  await p.keyboard.press('Escape');
  assert.equal(await pop.count(), 0);
  await button('主题');
  await p.waitForTimeout(250);
  await shot('themes');
  await p.getByRole('option', { name: '关系' }).click();
  assert.equal(await pop.count(), 0);
  assert.equal(await sel('.topicButton').innerText(), '关系');
  await button('开始起卦');
  await sel('.stage canvas').waitFor();
  assert.equal(await sel('.ritualControl.closeup').count(), closeup ? 1 : 0);
  assert.equal((await sel('audio').last().getAttribute('src')).includes('release-close'), closeup);
  await p.waitForTimeout(720);
  await shot('wait');
  const press = async (t, held = false, target = '.stage') => {
    const b = await sel(target).boundingBox();
    await p.mouse.move(b.x + b.width / 2, b.y + b.height / 2);
    await p.mouse.down();
    await p.waitForTimeout(t);
    if (held) {
      await sel('.holdButton.ready').waitFor();
      await shot('hold');
    }
    await p.mouse.up();
  };
  await press(110);
  assert.equal((await keys()).length, 0);
  await press(1010, true);
  await p.waitForTimeout(695 + (closeup ? 420 : 0));
  await shot('spill');
  await sel('.throw .glyph i:not(.vacant)').first().waitFor();
  await shot('land');
  assert.equal((await keys()).length, 1);
  await p.reload();
  await p.getByText(/继续上次起卦/).click();
  assert.match(await sel('.round').innerText(), /二爻/);
  for (let i = 1; i < 6; i++) {
    await sel('.ritualControl.idle').waitFor();
    await press(740, false, i % 2 ? '.holdButton' : '.stage');
  }
  await sel('.reveal').waitFor();
  const [e] = await keys();
  assert.equal(e.lines.length, 6);
  assert.equal(e.topic, '关系');
  for (const l of e.lines)
    assert.equal(
      l.value,
      l.faces.reduce((a, b) => a + b),
    );
  assert.equal(await sel('.reveal h1').textContent(), e.reading.name);
  await p.waitForTimeout(1550);
  await shot('reveal');
  assert.equal(await sel('.reveal h1').last().isVisible(), true);
  await sel('.reading').waitFor();
  await p.waitForTimeout(720);
  assert.equal(await sel('.answer h1').textContent(), e.reading.name);
  assert.doesNotMatch(await sel('body').innerText(), /为什么这样解|六爻排盘|心中默念/);
  assert.equal(await sel('.meaning h3').innerText(), '卦意');
  assert.ok(await sel('.meaning').evaluate((x) => x.nextElementSibling.matches('.judgment')));
  const verifyPassage = async (scope, index) => {
    const passage = sel(scope + ' .judgment');
    const original = e.reading.original.split('\n').filter((s) => s.startsWith('卦辞　'))[index];
    assert.equal(await passage.locator('blockquote').textContent(), original.replace('　', ''));
    assert.ok((await passage.locator('p').textContent()).length > 15);
  };
  await verifyPassage('.answer >', 0);
  assert.doesNotMatch(await sel('.movement').innerText(), /静卦|爻皆静/);
  const moves = e.lines.filter((l) => [6, 9].includes(l.value));
  assert.equal(await sel('.changes').count(), moves.length ? 1 : 0);
  if (moves.length) {
    await verifyPassage('.outcome', 1);
    assert.deepEqual(await sel('.diagram h3').allTextContents(), [e.reading.name, e.reading.changed]);
    assert.deepEqual(await sel('.diagram small').allTextContents(), ['本卦', '之卦']);
    assert.equal((await sel('.shift').textContent()).trim(), '');
    assert.equal(await sel('.present .glyph em').count(), moves.length);
    assert.equal(await sel('.future .glyph em').count(), 0);
    const rendered = await sel('.future i').evaluateAll((nodes) =>
      nodes.map((n) => [n.classList.contains('yang'), n.classList.contains('turning')]),
    );
    assert.deepEqual(
      rendered,
      e.lines.map((l) => [[6, 7].includes(l.value), [6, 9].includes(l.value)]),
    );
    assert.equal(await sel('.lines li').count(), moves.length);
    assert.ok(
      await sel('.pair').evaluate(
        (x) =>
          x.nextElementSibling.matches('.lines') &&
          x.nextElementSibling.nextElementSibling.matches('.outcome'),
      ),
    );
    for (const li of await sel('.lines li').all()) {
      const words = await li.locator('blockquote').textContent();
      assert.ok(e.reading.original.replace(/（动）|\s/g, '').includes(words.replace(/\s/g, '')));
      assert.ok(await li.locator('p').textContent());
      assert.ok(await li.locator('strong').textContent());
    }
    await button('重播卦变');
    await sel('.future.playing').waitFor();
    assert.equal((await keys()).length, 1);
    assert.deepEqual((await keys())[0].lines, e.lines);
    await p.evaluate(() => window.scrollTo(0, 0));
  }
  assert.equal(await sel('.segment button[aria-pressed=true]').innerText(), '关系');
  const readings = new Set();
  const suggestions = new Set();
  for (const topic of ['工作', '学业', '生活', '综合', '关系']) {
    await button(topic);
    readings.add(await sel('.perspective p').textContent());
    const counsel = await sel('.counsel strong').textContent();
    assert.match(counsel, /^宜[\u4e00-\u9fff]{2,8}$/);
    suggestions.add(counsel);
  }
  assert.equal(readings.size, 5);
  assert.equal(suggestions.size, 5);
  assert.equal((await keys())[0].topic, '关系');
  assert.equal(await sel('.interpret h2').textContent(), e.reading.advice);
  await shot('read');
  await p.getByText('卦爻辞', { exact: true }).click();
  await sel('details[open]').waitFor();
  assert.doesNotMatch(await sel('body').innerText(), /spikinglabs|CC BY-SA|资料来源/);
  await button('更多');
  assert.doesNotMatch(await sel('[role=dialog]').innerText(), /spikinglabs|CC BY-SA|资料来源/);
  await button('取消');
  await button('生成卦笺');
  await sel('img.card').waitFor();
  assert.deepEqual(
    await sel('img.card').evaluate((x) => [x.naturalWidth, x.naturalHeight]),
    [1080, 1440],
  );
  await shot('card');
  const questionSwitch = p.getByRole('switch', { name: '显示原问', exact: true });
  const qrSwitch = p.getByRole('switch', { name: '分享二维码', exact: true });
  const snapshot = async (questionOn, qrOn) => {
    await sel('.save').waitFor();
    assert.equal(await p.getByRole('switch').count(), 2);
    assert.equal(await questionSwitch.getAttribute('aria-checked'), String(questionOn));
    assert.equal(await qrSwitch.getAttribute('aria-checked'), String(qrOn));
    const src = await sel('img.card').getAttribute('src');
    assert.ok(src && (await sel('.save a').getAttribute('href')) === src, 'Download differs from preview');
    return src;
  };
  const neutral = await snapshot(false, false);
  await qrSwitch.click();
  const qrOnly = await snapshot(false, true);
  await questionSwitch.click();
  const both = await snapshot(true, true);
  await qrSwitch.click();
  const questionOnly = await snapshot(true, false);
  assert.equal(new Set([neutral, qrOnly, both, questionOnly]).size, 4);
  await questionSwitch.click();
  assert.ok((await snapshot(false, false)) === neutral);
  await questionSwitch.click();
  await qrSwitch.click();
  assert.ok((await snapshot(true, true)) === both);
  await button('返回');
  await button('生成卦笺');
  assert.ok((await snapshot(false, false)) === neutral);
  await button('返回');
  await button('问 AI');
  const text = await sel('textarea').inputValue();
  for (const part of [
    '朱熹筮法',
    '京房纳甲',
    '不要迎合',
    question,
    e.reading.name,
    e.reading.original,
    ...e.pan.rows,
  ])
    assert.ok(text.includes(part));
  await button('生成私人长图');
  await sel('img.private').waitFor();
  await button('返回');
  await button('写回响');
  for (const s of ['给对方一点时间', '约好了周末见面']) {
    await sel('textarea').first().fill(s);
    await button('7 天后');
    await button('保存回响');
  }
  assert.equal((await keys())[0].events.length, 2);
  await shot('timeline');
  // Reopen a legacy record. Its old text must not override the current cast.
  await p.evaluate((id) => {
    const key = 'ty1-' + id;
    const entry = JSON.parse(localStorage.getItem(key));
    entry.reading.advice = '旧版断语';
    localStorage.setItem(key, JSON.stringify(entry));
  }, e.id);
  await p.reload();
  await p.getByLabel('你的问题').fill(' 这周 要主动约他见面吗?  ');
  await button('开始起卦');
  await sel('[role=dialog]').waitFor();
  await p.waitForTimeout(360);
  await shot('duplicate');
  await button('回看上一卦');
  assert.equal(await sel('.interpret h2').textContent(), e.reading.advice);
  await button('查看回响');
  assert.equal(await sel('main.echo > small').textContent(), e.reading.advice);
  assert.equal((await keys())[0].reading.advice, '旧版断语');
  assert.equal(await sel('.timeline li').count(), 2);
  await button('返回');
  await button('更多');
  await button('删除这一卦');
  await button('确认删除');
  await sel('.empty').waitFor();
  assert.equal((await keys()).length, 0);
  await button('返回');
  await button('临时起卦');
  await button('开始起卦');
  await sel('.stage').waitFor();
  await press(790);
  // Losing GL mid-throw must not replay the animation after the result is shown.
  await p.waitForTimeout(1050);
  await p.evaluate(() =>
    document.querySelector('.stage canvas')?.dispatchEvent(new Event('webglcontextlost')),
  );
  await sel('.flat').waitFor();
  await sel('.landing').waitFor();
  assert.deepEqual(
    await sel('.flat').evaluate((n) =>
      Array.from(n.querySelectorAll(n.classList.contains('projected') ? '.tube,.castCoin' : '.tube,img'), (item) => {
        const style = getComputedStyle(item);
        return style.visibility === 'hidden' ? '0' : style.opacity;
      }),
    ),
    ['0', '1', '1', '1'],
  );
  assert.equal(await sel('.flat .pour:visible').count(), 0);
  await sel('.ritualControl.idle').waitFor();
  await button('返回');
  await button('退出并清除');
  assert.equal((await keys()).length, 0);
  assert.deepEqual(errors, []);
  console.log(
    'Offline WebGL, six casts, resume, reveal, reading, AI, card, Echo, duplicate detection, deletion and temporary cast passed',
  );
  await p.close();
} finally {
  await browser.close();
}
