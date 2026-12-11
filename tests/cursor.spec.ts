import { expect, test, type Page } from '@playwright/test';

/**
 * Custom cursor (components/blocks/Cursor.astro + scripts/modules/cursor.ts; reference docs/18 §1.4):
 * a 10px white dot, mix-blend-mode: difference, on a hovering fine pointer with full motion only.
 */

const dot = (page: Page) =>
  page.evaluate(() => {
    const cur = document.querySelector<HTMLElement>('.cur')!;
    const d = cur.querySelector<HTMLElement>('.cur__dot')!.getBoundingClientRect();
    const cs = getComputedStyle(cur);
    return {
      on: cur.hasAttribute('data-on'),
      hover: cur.hasAttribute('data-hover'),
      hasCur: document.documentElement.classList.contains('has-cur'),
      cx: d.x + d.width / 2,
      cy: d.y + d.height / 2,
      size: d.width,
      blend: cs.mixBlendMode,
      events: cs.pointerEvents,
      bodyCursor: getComputedStyle(document.body).cursor,
    };
  });

/** RGB of one screen pixel, read from a real screenshot (so blending is included). */
const pixel = async (page: Page, x: number, y: number) => {
  const png = await page.screenshot({ clip: { x: Math.round(x), y: Math.round(y), width: 1, height: 1 } });
  return page.evaluate(async (b64) => {
    const img = await createImageBitmap(await (await fetch(`data:image/png;base64,${b64}`)).blob());
    const c = new OffscreenCanvas(1, 1).getContext('2d')!;
    c.drawImage(img, 0, 0);
    return [...c.getImageData(0, 0, 1, 1).data.slice(0, 3)];
  }, png.toString('base64'));
};

const ready = async (page: Page) => {
  await page.goto('/');
  await page.evaluate(() => document.fonts.ready);
  await page.waitForFunction(() => document.documentElement.dataset.motion !== undefined);
  await page.locator('.cur[data-ready]').waitFor({ state: 'attached' }); // module loaded and listening
};

test.describe('custom cursor: fine pointer', () => {
  test.skip(({ isMobile }) => isMobile, 'fine-pointer behaviour');

  test('appears on the first move, follows 1:1, hides the native cursor only while shown', async ({ page }) => {
    await ready(page);
    let d = await dot(page);
    expect(d.on).toBe(false);
    expect(d.hasCur).toBe(false);
    expect(d.bodyCursor).not.toBe('none');
    expect(d.events).toBe('none');

    for (const [x, y] of [
      [400, 300],
      [913, 457],
      [120, 640],
    ] as const) {
      await page.mouse.move(x, y);
      await expect.poll(async () => (await dot(page)).on).toBe(true);
      await expect.poll(async () => Math.hypot((await dot(page)).cx - x, (await dot(page)).cy - y)).toBeLessThan(1.5);
    }
    d = await dot(page);
    expect(d.hasCur).toBe(true);
    expect(d.bodyCursor).toBe('none');
    expect(d.size).toBeCloseTo(10, 0);
    expect(d.blend).toBe('difference');
  });

  test('grows over links and buttons, shrinks back elsewhere; clicks and hit-testing are untouched', async ({
    page,
  }) => {
    await ready(page);
    for (const sel of ['.ah__cta', '.ah__pnav a >> nth=0', '.ah__link']) {
      const box = (await page.locator(sel).boundingBox())!;
      await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
      await expect.poll(async () => (await dot(page)).hover, sel).toBe(true);
      await expect.poll(async () => Math.round((await dot(page)).size), sel).toBe(34);
      // The dot never becomes the hit-test target.
      const hit = await page.evaluate(
        ([x, y]) => document.elementFromPoint(x!, y!)?.closest('.cur') === null,
        [box.x + box.width / 2, box.y + box.height / 2],
      );
      expect(hit).toBe(true);
    }
    await page.mouse.move(700, 120);
    await expect.poll(async () => (await dot(page)).hover).toBe(false);
    await expect.poll(async () => Math.round((await dot(page)).size)).toBe(10);

    // A real click on a nav link still navigates.
    await page.locator('.ah__pnav a', { hasText: 'About' }).click();
    await expect(page).toHaveURL(/#about$/);
  });

  test('leaving the window hides the dot and restores the native cursor; re-entry shows it at the pointer', async ({
    page,
  }) => {
    await ready(page);
    await page.mouse.move(500, 400);
    await expect.poll(async () => (await dot(page)).on).toBe(true);
    await page.evaluate(() =>
      document.body.dispatchEvent(
        new PointerEvent('pointerout', { bubbles: true, pointerType: 'mouse', relatedTarget: null }),
      ),
    );
    let d = await dot(page);
    expect(d.on).toBe(false);
    expect(d.hasCur).toBe(false);
    await expect.poll(async () => (await dot(page)).bodyCursor).not.toBe('none');
    await page.mouse.move(640, 300);
    await expect.poll(async () => (await dot(page)).on).toBe(true);
    d = await dot(page);
    expect(Math.hypot(d.cx - 640, d.cy - 300)).toBeLessThan(1.5);
  });

  test('inverts the colour underneath: orange field and cream panel', async ({ page }, info) => {
    test.skip(info.project.name !== 'chromium-desktop', 'pixel check runs once');
    await ready(page);
    const pts = await page.evaluate(() => {
      const stage = document.querySelector('.ah__stage')!.getBoundingClientRect();
      const panel = document.querySelector('.ah__panel')!.getBoundingClientRect();
      const free = (x: number, y: number, ok: (el: Element) => boolean) => {
        const el = document.elementFromPoint(x, y);
        return !!el && ok(el);
      };
      const orange: [number, number][] = [];
      for (let y = stage.top + 40; y < stage.bottom - 40 && orange.length < 1; y += 23)
        for (let x = stage.left + 40; x < stage.right - 40; x += 37)
          if (free(x, y, (el) => el.matches('.ah__stage, .ah__glow'))) {
            orange.push([x, y]);
            break;
          }
      const cream: [number, number][] = [];
      for (let y = panel.top + panel.height * 0.45; y < panel.bottom - 10 && cream.length < 1; y += 13)
        for (let x = panel.left + 4; x < panel.right - 4; x += 3)
          if (free(x, y, (el) => el.matches('.ah__panel'))) {
            cream.push([x, y]);
            break;
          }
      return { orange: orange[0]!, cream: cream[0]! };
    });
    for (const [name, [x, y]] of Object.entries(pts)) {
      await page.mouse.move(5, 5);
      await expect.poll(async () => (await dot(page)).on).toBe(true);
      const before = await pixel(page, x, y);
      await page.mouse.move(x, y);
      await page.waitForTimeout(100);
      const after = await pixel(page, x, y);
      after.forEach((v, i) => expect(Math.abs(v - (255 - before[i]!)), `${name} channel ${i}`).toBeLessThanOrEqual(16));
    }
  });

  test('keyboard use never shows the dot; the hero depth effect still responds', async ({ page }, info) => {
    await ready(page);
    for (let i = 0; i < 4; i++) await page.keyboard.press('Tab');
    const d = await dot(page);
    expect(d.on).toBe(false);
    expect(d.hasCur).toBe(false);
    // WebKit's Tab skips links and lands further down the page; bring the hero back into view.
    await page.evaluate(() => window.scrollTo(0, 0));
    const stage = (await page.locator('.ah__stage').boundingBox())!;
    await page.mouse.move(stage.x + 20, stage.y + 20);
    await page.mouse.move(stage.x + 40, stage.y + 40);
    // Stage A's depth behaviour is checked on Chromium (tests/hero.spec.ts); here only that both coexist.
    if (info.project.name === 'chromium-desktop')
      await expect(page.locator('.ah__stage')).toHaveAttribute('data-depth', 'active');
    await expect.poll(async () => (await dot(page)).on).toBe(true);
  });

  test('reduced motion keeps the native cursor', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await ready(page);
    await page.mouse.move(400, 300);
    await page.mouse.move(420, 320);
    await page.waitForTimeout(100);
    const d = await dot(page);
    expect(d.on).toBe(false);
    expect(d.hasCur).toBe(false);
    expect(d.bodyCursor).not.toBe('none');
  });
});

test('touch: no custom cursor, native interaction', async ({ page }, info) => {
  test.skip(info.project.name !== 'chromium-mobile', 'touch device');
  await ready(page);
  await page.locator('.ah__cta').tap();
  const d = await dot(page);
  expect(d.on).toBe(false);
  expect(d.hasCur).toBe(false);
  await expect(page.locator('.cur')).toBeHidden();
});
