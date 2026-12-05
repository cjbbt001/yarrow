import { expect, test, type Page } from '@playwright/test';

const STORE_SEED = {
  state: {
    settings: {
      locale: 'en',
      castMethod: 'coins',
      demoMode: false,
      simulateSubscribed: false,
      reducedMotion: 'off',
      onboarded: true,
    },
    journal: [],
    journalSeeded: false,
    birthProfile: null,
    activeCast: null,
    tempReadings: {},
  },
  version: 0,
};

async function setupDeterministicEnv(
  page: Page,
  options: { reducedMotion?: 'on' | 'off' } = {},
) {
  await page.clock.setFixedTime(new Date('2026-12-05T04:00:00Z'));

  const storePayload = {
    ...STORE_SEED,
    state: {
      ...STORE_SEED.state,
      settings: {
        ...STORE_SEED.state.settings,
        reducedMotion: options.reducedMotion ?? 'off',
      },
    },
  };

  await page.addInitScript((serializedStore) => {
    window.localStorage.setItem('yarrow-store', serializedStore);

    // Deterministic mulberry32 PRNG for reproducible coin casts
    let a = 20261205;
    Math.random = () => {
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };

    // Allow freezing RAF momentarily during WebGL screenshot stability checks
    const origRaf = window.requestAnimationFrame.bind(window);
    const origCancel = window.cancelAnimationFrame.bind(window);
    let nextVirtualId = -1;
    const pendingRafs = new Map<number, FrameRequestCallback>();
    const w = window as unknown as {
      __freezeRaf: boolean;
      __setFreezeRaf: (freeze: boolean) => void;
    };
    w.__freezeRaf = false;
    w.__setFreezeRaf = (freeze: boolean) => {
      w.__freezeRaf = freeze;
      if (!freeze && pendingRafs.size > 0) {
        const callbacks = Array.from(pendingRafs.values());
        pendingRafs.clear();
        for (const cb of callbacks) {
          origRaf(cb);
        }
      }
    };
    window.requestAnimationFrame = (cb: FrameRequestCallback) => {
      if (w.__freezeRaf) {
        const id = nextVirtualId--;
        pendingRafs.set(id, cb);
        return id;
      }
      return origRaf(cb);
    };
    window.cancelAnimationFrame = (id: number) => {
      if (id < 0) {
        pendingRafs.delete(id);
        return;
      }
      origCancel(id);
    };
  }, JSON.stringify(storePayload));
}

async function waitForPageReady(page: Page) {
  await page.evaluate(async () => {
    if (document.fonts && 'ready' in document.fonts) {
      await document.fonts.ready;
    }
  });
  await page.waitForTimeout(750);
}

async function takeStableScreenshot(page: Page, name: string) {
  await page.evaluate(() => {
    (window as unknown as { __setFreezeRaf?: (f: boolean) => void }).__setFreezeRaf?.(true);
  });
  try {
    await expect(page).toHaveScreenshot(name, { animations: 'disabled' });
  } finally {
    await page.evaluate(() => {
      (window as unknown as { __setFreezeRaf?: (f: boolean) => void }).__setFreezeRaf?.(false);
    });
  }
}

test.describe('P0 visual baselines', () => {
  test('Today page', async ({ page }) => {
    await setupDeterministicEnv(page);
    await page.goto('/#/today');
    await expect(page.getByRole('button', { name: 'Ask the Oracle' })).toBeVisible();
    await waitForPageReady(page);
    await takeStableScreenshot(page, 'today.png');
  });

  test('Cast Ask page', async ({ page }) => {
    await setupDeterministicEnv(page);
    await page.goto('/#/cast');
    await expect(page.getByRole('button', { name: 'Enter the ritual' })).toBeVisible();
    await waitForPageReady(page);
    await takeStableScreenshot(page, 'cast-ask.png');
  });

  test('Cast Ritual, Reveal, and Reading flow (6 throws)', async ({ page }) => {
    await setupDeterministicEnv(page);
    await page.goto('/#/cast');

    const textarea = page.locator('textarea');
    await textarea.fill('Should I focus on one calm craft this quarter?');
    await page.getByRole('button', { name: 'Enter the ritual' }).click();

    await expect(page.getByText('Line 1 of 6')).toBeVisible();
    const canvas = page.locator('canvas').nth(1);
    await expect(canvas).toBeVisible();

    const stage = page.locator('.surface-silk').first();
    const stageBox = await stage.boundingBox();
    const canvasBox = await canvas.boundingBox();
    expect(stageBox).not.toBeNull();
    expect(canvasBox).not.toBeNull();
    if (stageBox && canvasBox) {
      expect(canvasBox.width).toBeGreaterThanOrEqual(stageBox.width - 4);
      expect(canvasBox.height).toBeGreaterThanOrEqual(stageBox.height - 4);
    }

    await waitForPageReady(page);

    const castBtn = page.getByRole('button', {
      name: /Hold to shake and cast bronze coins/i,
    });

    for (let i = 1; i <= 6; i++) {
      await expect(castBtn).toBeEnabled();
      const box = await castBtn.boundingBox();
      expect(box).not.toBeNull();
      if (!box) break;

      await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
      await page.mouse.down();
      await page.waitForTimeout(700);
      await page.mouse.up();

      if (i < 6) {
        await expect(page.getByText(`${i} of 6 lines cast`)).toBeVisible({ timeout: 5000 });
      }

      if (i === 1) {
        await expect(castBtn).toBeEnabled({ timeout: 5000 });
        await page.evaluate(() => window.scrollTo(0, 0));
        await page.waitForTimeout(300);
        await takeStableScreenshot(page, 'cast-ritual.png');
      }
    }

    // Reveal step appears after line 6 finishes (~1650ms) and title appears at +600ms
    const revealHeading = page.locator('h1.type-display');
    await expect(revealHeading).toBeVisible({ timeout: 6000 });
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(150);
    await takeStableScreenshot(page, 'cast-reveal.png');

    // Wait for auto-advance to Reading page
    await page.waitForURL(/#\/reading\//, { timeout: 6000 });
    await expect(page.getByRole('button', { name: 'Ask a follow-up' })).toBeVisible();
    await waitForPageReady(page);
    await takeStableScreenshot(page, 'reading.png');

    const shiftingSection = page.getByText('Present → Shifting to');
    if (await shiftingSection.count()) {
      await shiftingSection.first().scrollIntoViewIfNeeded();
      await page.waitForTimeout(650);
      await takeStableScreenshot(page, 'reading-shifting.png');
    }
  });

  test('Cast Ritual reduced motion fallback', async ({ page }) => {
    await setupDeterministicEnv(page, { reducedMotion: 'on' });
    await page.goto('/#/cast');

    await page.locator('textarea').fill('How does reduced motion frame the coins?');
    await page.getByRole('button', { name: 'Enter the ritual' }).click();

    await expect(page.getByText('Line 1 of 6')).toBeVisible();
    await expect(page.locator('canvas')).toHaveCount(0);
    await waitForPageReady(page);
    await takeStableScreenshot(page, 'cast-ritual-reduced.png');
  });

  test('Library page', async ({ page }) => {
    await setupDeterministicEnv(page);
    await page.goto('/#/library');
    await expect(page.getByText('#64')).toBeVisible();
    await waitForPageReady(page);
    await takeStableScreenshot(page, 'library.png');
  });

  test('Journal page', async ({ page }) => {
    await setupDeterministicEnv(page);
    await page.goto('/#/journal');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expect(page.locator('a[href^="#/journal/"]').first()).toBeVisible();
    await waitForPageReady(page);
    await takeStableScreenshot(page, 'journal.png');
  });
});
