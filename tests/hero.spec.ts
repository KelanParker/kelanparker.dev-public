import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

/**
 * R1/R2: static hero with the approved portrait (docs/19 §3.2), checked against the reference geometry in docs/18 §2.1.
 * Geometry tolerances are deliberately loose (we never claim pixel-perfect; differences are listed in
 * the R1 report). Runs against the preview build.
 */
const VIEWPORTS: [number, number][] = [
  [2560, 1440],
  [1920, 1080],
  [1920, 800],
  [1440, 900],
  [1366, 768],
  [1366, 700],
  [1280, 720],
  [1024, 768],
  [768, 1024],
  [390, 844],
  [360, 780],
];

const settle = async (page: Page) => {
  await page.evaluate(() => document.fonts.ready);
};

const boxes = (page: Page) =>
  page.evaluate(() => {
    const b = (s: string) => {
      const r = document.querySelector(s)!.getBoundingClientRect();
      return { x: r.x, y: r.y, w: r.width, h: r.height };
    };
    return {
      card: b('.ah'),
      stage: b('.ah__stage'),
      name: b('.ah__name-text'),
      panel: b('.ah__panel'),
      intro: b('.ah__intro'),
      portrait: b('.ah__portrait'),
      logo: b('.ah__logo'),
      fontSize: parseFloat(getComputedStyle(document.querySelector('.ah__name')!).fontSize),
      // The logo sits at the --gut offset from the card edge (a clamp(), so read it from layout).
      gut:
        document.querySelector('.ah__logo')!.getBoundingClientRect().x -
        document.querySelector('.ah')!.getBoundingClientRect().x,
    };
  });

const near = (a: number, b: number, tol: number) => Math.abs(a - b) <= tol;

/** Pointer depth (Stage A): the stage's live --dx/--dy and whether the depth transforms are on. */
const depth = (page: Page) =>
  page.evaluate(() => {
    const st = document.querySelector<HTMLElement>('.ah__stage')!;
    return {
      active: st.dataset.depth === 'active',
      dx: parseFloat(st.style.getPropertyValue('--dx') || '0'),
      dy: parseFloat(st.style.getPropertyValue('--dy') || '0'),
    };
  });

/**
 * Moves the mouse to a fraction (0…1) of the orange stage (what the effect measures against) and waits
 * until the motion has settled there. Points are kept 8px inside: the card's rounded, clipped corners
 * (22px radius) are not part of it for hit-testing, so the true corners would count as leaving it.
 */
const pointTo = async (page: Page, fx: number, fy: number) => {
  const card = (await page.locator('.ah__stage').boundingBox())!;
  const x = Math.round(card.x + 8 + fx * (card.width - 16));
  const y = Math.round(card.y + 8 + fy * (card.height - 16));
  await page.mouse.move(x, y, { steps: 4 });
  const ex = Math.max(-1, Math.min(1, ((x - card.x) / card.width) * 2 - 1));
  const ey = Math.max(-1, Math.min(1, ((y - card.y) / card.height) * 2 - 1));
  await expect
    .poll(
      async () => {
        const d = await depth(page);
        return d.active && near(d.dx, ex, 0.002) && near(d.dy, ey, 0.002);
      },
      { intervals: [50], timeout: 10_000 },
    )
    .toBe(true);
};

/** Moves the mouse off the card (into the page margin) and waits for the hero to be back at rest. */
const leave = async (page: Page) => {
  await page.mouse.move(2, 2, { steps: 2 });
  await expect.poll(async () => (await depth(page)).active, { intervals: [50] }).toBe(false);
};

const CORNERS: [number, number][] = [
  [0, 0],
  [1, 0],
  [0, 1],
  [1, 1],
];

test.describe('hero: structure and content', () => {
  test('one h1 with the full name and role; giant name and code tags are decorative', async ({ page }) => {
    await page.goto('/');
    const h1 = page.locator('h1');
    await expect(h1).toHaveCount(1);
    await expect(h1).toContainText('Kelan Parker');
    await expect(h1).toContainText('Full-Stack Developer');
    await expect(page.locator('.ah__name-text')).toHaveText('Kelan');
    await expect(page.locator('.ah__name-text')).toHaveAttribute('aria-hidden', 'true');
    for (const tag of await page.locator('.ah__tag').all()) await expect(tag).toHaveAttribute('aria-hidden', 'true');
    await expect(page.locator('h1')).toHaveAccessibleName(/Kelan Parker, Full-Stack Developer/);
  });

  test('portrait: approved artwork, AVIF/WebP with alpha, intrinsic size, eager; no head-turn code', async ({
    page,
  }) => {
    await page.goto('/');
    const img = page.locator('.ah__portrait picture img');
    await expect(img).toHaveCount(1);
    await expect(img).toHaveAttribute('width', '1351');
    await expect(img).toHaveAttribute('height', '1164');
    await expect(img).toHaveAttribute('loading', 'eager');
    await expect(img).toHaveAttribute('fetchpriority', 'high');
    await expect(img).toHaveAttribute('alt', /^Illustrated portrait of Kelan Parker/);
    const sources = await page
      .locator('.ah__portrait source')
      .evaluateAll((els) => els.map((el) => [el.getAttribute('type'), el.getAttribute('srcset')]));
    expect(sources.map(([t]) => t)).toEqual(['image/avif', 'image/webp', 'image/avif', 'image/webp']);
    // Narrow layouts stop at the 1000px file; wide layouts may use 1351.
    for (const [, srcset] of sources.slice(0, 2)) expect(srcset).toMatch(/-700\.\w+ 700w, .*-1000\.\w+ 1000w$/);
    for (const [, srcset] of sources.slice(2))
      expect(srcset).toMatch(/-700\.\w+ 700w, .*-1000\.\w+ 1000w, .*-1351\.\w+ 1351w$/);
    // The background must stay transparent: the decoded corner pixel is fully clear.
    await expect.poll(() => img.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0)).toBe(true);
    const corner = await img.evaluate((el: HTMLImageElement) => {
      const c = document.createElement('canvas');
      c.width = el.naturalWidth;
      c.height = el.naturalHeight;
      const ctx = c.getContext('2d')!;
      ctx.drawImage(el, 0, 0);
      return ctx.getImageData(2, 2, 1, 1).data[3];
    });
    expect(corner).toBe(0);
    // R-4: no frame sequence, canvas or pointer-driven portrait until the static portrait is reviewed.
    await expect(page.locator('.ah canvas, [data-turn]')).toHaveCount(0);
  });

  test('only genuine content: no proof row, the CV downloads a real PDF, drafts are marked', async ({
    page,
    request,
  }) => {
    await page.goto('/');
    // R-8: the reference's avatars, "+12" and trust line have no genuine equivalent, so they are absent.
    await expect(page.locator('.ah').getByText(/trusted by|\+\d+/i)).toHaveCount(0);
    const cv = page.getByRole('link', { name: 'Download CV (PDF)' });
    await expect(cv).toBeVisible();
    await expect(cv).toHaveAttribute('download', 'kelan-parker-cv.pdf');
    const pdf = await request.get((await cv.getAttribute('href'))!);
    expect(pdf.status()).toBe(200);
    expect(pdf.headers()['content-type']).toContain('application/pdf');
    expect((await pdf.body()).subarray(0, 5).toString()).toBe('%PDF-');
    await expect(page.locator('.ah__statement [data-draft]')).toHaveCount(0); // approved headline (2026-12-08)
    await expect(page.locator('.ah__notes [data-draft]')).toHaveCount(3);
    await expect(page.locator('.ah__avail')).toHaveText(/Open to freelance projects & other opportunities/);
  });

  test('the hero fonts load and Big Shoulders and Inter are preloaded on the homepage', async ({ page }) => {
    await page.goto('/');
    const preloads = await page
      .locator('link[rel="preload"][as="font"]')
      .evaluateAll((els) => els.map((el) => el.getAttribute('href')));
    expect(preloads).toEqual(
      expect.arrayContaining(['/fonts/big-shoulders-latin-variable.woff2', '/fonts/inter-latin-variable.woff2']),
    );
    const loaded = await page.evaluate(async () => {
      await document.fonts.ready;
      return {
        shoulders: document.fonts.check('800 100px "Big Shoulders"'),
        inter: document.fonts.check('600 16px "Inter"'),
        mono: document.fonts.check('500 12px "Spline Sans Mono"'),
      };
    });
    expect(loaded).toEqual({ shoulders: true, inter: true, mono: true });
  });

  test('accessibility (axe): no violations in the hero', async ({ page }) => {
    await page.goto('/');
    await settle(page);
    // Let finite entrance animations (the hero panel nav fades in after 1s) finish, so axe sees final colours.
    await page.evaluate(() =>
      Promise.all(
        document
          .getAnimations()
          .filter((a) => a.effect?.getComputedTiming().endTime !== Infinity)
          .map((a) => a.finished.catch(() => undefined)),
      ),
    );
    const { violations } = await new AxeBuilder({ page })
      .include('.ahw')
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'])
      .analyze();
    expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(' | ')}`)).toEqual([]);
  });

  test('keyboard reaches the logo, actions and panel links (desktop)', async ({ page, browserName, isMobile }) => {
    test.skip(isMobile || browserName === 'webkit', 'keyboard path tested on Chromium and Firefox desktop');
    await page.goto('/');
    const reached = new Set<string>();
    for (let i = 0; i < 12; i++) {
      await page.keyboard.press('Tab');
      reached.add(await page.evaluate(() => (document.activeElement as HTMLElement)?.className ?? ''));
    }
    const seen = [...reached].join(' ');
    for (const cls of ['ah__logo', 'ah__cta', 'ah__link']) expect(seen, cls).toContain(cls);
  });
});

test.describe('hero: layout against the reference', () => {
  test('name fits its box at every viewport, no overflow anywhere', async ({ page }, info) => {
    test.skip(info.project.name !== 'chromium-desktop', 'viewport sweep runs once');
    for (const [width, height] of VIEWPORTS) {
      await page.setViewportSize({ width, height });
      await page.goto('/');
      await settle(page);
      const m = await boxes(page);
      const at = `${width}x${height}`;
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      expect(overflow, `page overflow at ${at}`).toBeLessThanOrEqual(0);
      expect(m.name.x + m.name.w, `name inside the card at ${at}`).toBeLessThanOrEqual(m.card.x + m.card.w - 8);
      if (width >= 900) {
        expect(m.name.x + m.name.w, `name clear of the panel at ${at}`).toBeLessThan(m.panel.x - m.gut);
        // The CSS fit uses hero.nameEm; if the font or name changes, the name must still fill its box.
        const box = m.card.w - m.panel.w - (m.panel.y - m.card.y) - 3.4 * m.gut;
        if (m.fontSize < height * 0.64 - 1)
          expect(near(m.name.w, box, box * 0.015), `name fills its box at ${at}`).toBe(true);
        // Reference: the panel is 370px up to about 1450px wide, 26% of the card above, capped at 470px.
        expect(near(m.panel.w, Math.min(Math.max(370, m.card.w * 0.26), 470), 1), `panel width at ${at}`).toBe(true);
        // If the height cap applies, the name is centred in its box rather than left-aligned.
        const slackL = m.name.x - (m.card.x + 1.2 * m.gut);
        const slackR = m.card.x + 1.2 * m.gut + box - (m.name.x + m.name.w);
        expect(near(slackL, slackR, 12), `name centred in its box at ${at}`).toBe(true);
      }
    }
  });

  test('wide layout geometry matches the reference within tolerance (1440×900, 1024×768)', async ({ page }, info) => {
    test.skip(info.project.name !== 'chromium-desktop', 'geometry check runs once');
    // Reference values: docs/18 §2.1 (MEAS) and the d1440/00 and t1024/00 captures.
    const ref = {
      1440: { card: [12, 12, 1416, 876], panel: [1046, 24, 370, 852], nameX: 50, fontSize: 380.7, portraitTop: 170 },
      1024: { card: [8, 8, 1008, 752], panel: [637, 17, 370, 734], nameX: 35, fontSize: 228, portraitTop: 250 },
    } as const;
    for (const [width, height] of [
      [1440, 900],
      [1024, 768],
    ] as const) {
      await page.setViewportSize({ width, height });
      await page.goto('/');
      await settle(page);
      const m = await boxes(page);
      const r = ref[width];
      const at = `${width}x${height}`;
      const [cx, cy, cw, ch] = r.card;
      expect(near(m.card.x, cx, 2) && near(m.card.y, cy, 2), `card inset at ${at}`).toBe(true);
      expect(near(m.card.w, cw, 3) && near(m.card.h, ch, 3), `card size at ${at}`).toBe(true);
      const [px, py, pw, ph] = r.panel;
      expect(near(m.panel.x, px, 3) && near(m.panel.y, py, 3), `panel position at ${at}`).toBe(true);
      expect(near(m.panel.w, pw, 1) && near(m.panel.h, ph, 4), `panel size at ${at}`).toBe(true);
      expect(near(m.name.x, r.nameX, 4), `name left at ${at}`).toBe(true);
      // Our first name is one letter shorter, so the fitted size differs a little: ±8%.
      expect(near(m.fontSize, r.fontSize, r.fontSize * 0.08), `name size ${m.fontSize} at ${at}`).toBe(true);
      // Head top: the hair starts 11/1164 of the (transformed) portrait box below its top.
      const headTop = m.portrait.y + (m.portrait.h * 11) / 1164;
      expect(near(headTop, r.portraitTop, 20), `portrait head top ${headTop} at ${at}`).toBe(true);
      expect(m.intro.y + m.intro.h, `actions inside the card at ${at}`).toBeLessThanOrEqual(m.card.y + m.card.h);
    }
  });

  test('stacked layout (< 900px): stage, then the panel card inside the orange frame', async ({ page }, info) => {
    test.skip(info.project.name !== 'chromium-desktop', 'geometry check runs once');
    for (const [width, height] of [
      [768, 1024],
      [390, 844],
      [360, 780],
    ] as const) {
      await page.setViewportSize({ width, height });
      await page.goto('/');
      await settle(page);
      const m = await boxes(page);
      const at = `${width}x${height}`;
      // Reference: the orange stage is about two thirds of the viewport height (676/1024, 557/844).
      expect(near(m.stage.h, Math.max(height * 0.66, 520), 2), `stage height at ${at}`).toBe(true);
      expect(m.panel.y, `panel below the stage at ${at}`).toBeGreaterThanOrEqual(m.stage.y + m.stage.h);
      expect(m.panel.x - m.card.x, `panel inset at ${at}`).toBeCloseTo(8, 0);
      expect(m.card.y + m.card.h - (m.panel.y + m.panel.h), `orange frame below the panel at ${at}`).toBeCloseTo(8, 0);
      expect(m.intro.y + m.intro.h, `actions inside the stage at ${at}`).toBeLessThanOrEqual(m.stage.y + m.stage.h);
      expect(m.name.y + m.name.h, `name above the actions at ${at}`).toBeLessThan(m.intro.y);
      await expect(page.locator('.ah__pnav')).toBeHidden();
      await expect(page.locator('.ah__menu[data-menu-open]')).toBeVisible();
    }
  });

  test('wide layout shows the panel nav and hides the menu button', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    await expect(page.locator('.ah__pnav')).toBeVisible();
    await expect(page.locator('.ah__menu[data-menu-open]')).toBeHidden();
  });

  test('no layout shift in the hero while the page loads', async ({ page }, info) => {
    test.skip(!info.project.name.startsWith('chromium'), 'the layout-shift API exists only in Chromium');
    await page.goto('/');
    await settle(page);
    const shift = await page.evaluate(
      () =>
        new Promise<number>((resolve) => {
          let total = 0;
          new PerformanceObserver((list) => {
            for (const e of list.getEntries() as unknown as { value: number; hadRecentInput: boolean }[]) {
              if (!e.hadRecentInput) total += e.value;
            }
          }).observe({ type: 'layout-shift', buffered: true });
          setTimeout(() => resolve(total), 500);
        }),
    );
    expect(shift).toBe(0);
  });
});

/**
 * Contrast of the white text over the orange gradient (R-2, WCAG 2.2 AA). axe cannot judge text on a
 * gradient, so the text is made transparent and the rendered background under each text box is sampled.
 * Requirements: small text (role, secondary link) 4.5:1; large text (name; the 20px bold logo) 3:1.
 */
test.describe('hero: white text contrast on the orange field', () => {
  test('sampled backgrounds meet AA at every reference width, at rest and at every pointer extreme', async ({
    page,
  }, info) => {
    test.skip(info.project.name !== 'chromium-desktop', 'pixel sampling runs once');
    test.setTimeout(120_000);
    for (const [width, height] of [
      [1920, 800],
      [1440, 900],
      [1280, 720],
      [1024, 768],
      [768, 1024],
      [390, 844],
      [360, 780],
    ] as const) {
      await page.setViewportSize({ width, height });
      await page.goto('/');
      await settle(page);
      const targets = { '.ah__role': 4.5, '.ah__link': 4.5, '.ah__name-text': 3, '.ah__logo > span:last-child': 3 };
      await page.evaluate((sels) => {
        const style = document.createElement('style');
        style.textContent = `${sels.join(',')}, .ah__role::before { color: transparent !important; background: none !important; text-decoration-color: transparent !important; }`;
        document.head.append(style);
      }, Object.keys(targets));
      // Stage A: the resting hero, then the pointer at each corner (the layers' largest offsets).
      for (const corner of [null, ...CORNERS]) {
        if (corner) await pointTo(page, ...corner);
        const state = corner ? `pointer at ${corner.join(',')}` : 'at rest';
        const rects = await page.evaluate(
          (sels) =>
            sels.map((s) => {
              const r = document.querySelector(s)!.getBoundingClientRect();
              return [r.x, r.y, r.width, r.height].map(Math.round);
            }),
          Object.keys(targets),
        );
        // The portrait sits in front of the name, so the name's field is sampled with the portrait hidden
        // (the letters only show where the portrait is not). The other text is sampled both ways and
        // keeps the worse result.
        const shots = [(await page.screenshot()).toString('base64')];
        const hide = await page.addStyleTag({ content: '.ah__portrait { visibility: hidden !important; }' });
        shots.push((await page.screenshot()).toString('base64'));
        await hide.evaluate((el) => (el as Element).remove());
        const sample = (png: string) =>
          page.evaluate(
            async ([png, rects]) => {
              const img = new Image();
              img.src = `data:image/png;base64,${png}`;
              await img.decode();
              const c = document.createElement('canvas');
              c.width = img.width;
              c.height = img.height;
              const ctx = c.getContext('2d')!;
              ctx.drawImage(img, 0, 0);
              const lin = (v: number) => ((v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
              const white = 0.2126 * lin(255) + 0.7152 * lin(250) + 0.0722 * lin(245);
              return rects.map(([x, y, w, h]) => {
                const d = ctx.getImageData(x, y, Math.max(w, 1), Math.max(h, 1)).data;
                let maxL = 0;
                for (let i = 0; i < d.length; i += 16) {
                  const L = 0.2126 * lin(d[i]!) + 0.7152 * lin(d[i + 1]!) + 0.0722 * lin(d[i + 2]!);
                  if (L > maxL) maxL = L;
                }
                return (white + 0.05) / (maxL + 0.05);
              });
            },
            [png, rects] as const,
          );
        const [a, b] = await Promise.all(shots.map(sample));
        const keys = Object.keys(targets);
        const ratios = a!.map((r, i) => (keys[i] === '.ah__name-text' ? b![i]! : Math.min(r, b![i]!)));
        Object.entries(targets).forEach(([sel, min], i) => {
          expect(ratios[i]!, `${sel} contrast at ${width}x${height}, ${state}`).toBeGreaterThanOrEqual(min);
        });
      }
    }
  });
});

/**
 * R2 Stage A: pointer-responsive depth (src/scripts/modules/hero-depth.ts). Only a fine, hovering pointer
 * with full motion moves anything; at rest the hero is the approved static render (no transforms).
 */
test.describe('hero: pointer depth', () => {
  const transforms = (page: Page) =>
    page.evaluate(() => {
      const cs = (s: string) => getComputedStyle(document.querySelector(s)!);
      return {
        glow: cs('.ah__glow').translate,
        name: cs('.ah__name').translate,
        portrait: cs('.ah__portrait').translate,
        tilt: cs('.ah__portrait picture').transform,
      };
    });
  const xOf = (t: string) => parseFloat(t.split(' ')[0] ?? '0');

  test('layers respond to the pointer at different strengths; content stays visible and on top', async ({
    page,
  }, info) => {
    test.skip(info.project.name !== 'chromium-desktop', 'pointer behaviour checked once on a fine pointer');
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    await settle(page);
    expect(await transforms(page)).toEqual({ glow: 'none', name: 'none', portrait: 'none', tilt: 'none' });
    for (const [fx, fy] of CORNERS) {
      await pointTo(page, fx, fy);
      const t = await transforms(page);
      const sign = fx ? 1 : -1;
      // Nearest layer and light follow the pointer; the name (behind) moves the other way, less.
      expect(Math.sign(xOf(t.portrait)), 'portrait follows').toBe(sign);
      expect(Math.sign(xOf(t.glow)), 'glow follows').toBe(sign);
      expect(Math.sign(xOf(t.name)), 'name opposes').toBe(-sign);
      expect(Math.abs(xOf(t.name))).toBeLessThan(Math.abs(xOf(t.portrait)));
      expect(Math.abs(xOf(t.portrait))).toBeLessThanOrEqual(12.01);
      expect(t.tilt).toMatch(/^matrix3d/);
      // The actions and panel text are still the topmost elements where they sit.
      for (const sel of ['.ah__cta', '.ah__link', '.ah__statement', '.ah__cv-btn']) {
        const onTop = await page.locator(sel).evaluate((el) => {
          const r = el.getBoundingClientRect();
          const hit = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2);
          return !!hit && (hit === el || el.contains(hit));
        });
        expect(onTop, `${sel} on top with the pointer at ${fx},${fy}`).toBe(true);
      }
    }
  });

  test('returns smoothly to rest when the pointer leaves, and keyboard use never moves it', async ({ page }, info) => {
    test.skip(info.project.name !== 'chromium-desktop', 'pointer behaviour checked once on a fine pointer');
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    await settle(page);
    await pointTo(page, 1, 1);
    await page.mouse.move(2, 2);
    // Part-way back after a frame or two (eased, not a jump) ...
    await page.waitForTimeout(80);
    const mid = await depth(page);
    expect(mid.active).toBe(true);
    expect(mid.dx).toBeGreaterThan(0.05);
    expect(mid.dx).toBeLessThan(0.98);
    // ... then fully at rest: no custom properties, no transforms.
    await expect.poll(async () => (await depth(page)).active).toBe(false);
    expect(await transforms(page)).toEqual({ glow: 'none', name: 'none', portrait: 'none', tilt: 'none' });
    for (let i = 0; i < 8; i++) await page.keyboard.press('Tab');
    await page.waitForTimeout(200);
    expect((await depth(page)).active, 'keyboard focus does not move the hero').toBe(false);
  });

  test('reduced motion: nothing moves, and switching to it mid-motion returns to rest at once', async ({
    page,
  }, info) => {
    test.skip(info.project.name !== 'chromium-desktop', 'pointer behaviour checked once on a fine pointer');
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    await settle(page);
    await page.mouse.move(1300, 800, { steps: 6 });
    await page.waitForTimeout(300);
    expect(await depth(page)).toEqual({ active: false, dx: 0, dy: 0 });
    expect(await transforms(page)).toEqual({ glow: 'none', name: 'none', portrait: 'none', tilt: 'none' });
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await pointTo(page, 1, 0);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await expect.poll(async () => (await depth(page)).active, { timeout: 1000 }).toBe(false);
    // motion.css gives every property a 0.01ms transition under reduced motion, so the computed value
    // catches up on the next frame (one frame on screen); read after two.
    await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
    expect(await transforms(page)).toEqual({ glow: 'none', name: 'none', portrait: 'none', tilt: 'none' });
  });

  test('touch (no hover): a clean static hero', async ({ page }, info) => {
    test.skip(info.project.name !== 'chromium-mobile', 'touch device project');
    await page.goto('/');
    await settle(page);
    const card = (await page.locator('.ah__stage').boundingBox())!;
    await page.touchscreen.tap(card.x + card.width * 0.8, card.y + 40);
    await page.mouse.move(card.x + card.width * 0.9, card.y + card.height * 0.5, { steps: 4 });
    await page.waitForTimeout(300);
    expect(await depth(page)).toEqual({ active: false, dx: 0, dy: 0 });
    expect(await transforms(page)).toEqual({ glow: 'none', name: 'none', portrait: 'none', tilt: 'none' });
  });

  test('no horizontal overflow at any viewport with the pointer at the extremes', async ({ page }, info) => {
    test.skip(info.project.name !== 'chromium-desktop', 'viewport sweep runs once');
    test.setTimeout(120_000);
    for (const [width, height] of VIEWPORTS) {
      await page.setViewportSize({ width, height });
      await page.goto('/');
      await settle(page);
      for (const [fx, fy] of [CORNERS[0]!, CORNERS[3]!]) {
        await pointTo(page, fx, fy);
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
        expect(overflow, `overflow at ${width}x${height}, pointer ${fx},${fy}`).toBeLessThanOrEqual(0);
      }
      await leave(page);
    }
  });
});

test.describe('hero without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('name visible, the menu falls back to a link on phones', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/');
    await expect(page.locator('.ah__name-text')).toBeVisible();
    await expect(page.locator('.ah__menu--nojs')).toBeVisible();
    await expect(page.locator('.ah__menu[data-menu-open]')).toBeHidden();
  });
});

test.describe('hero: panel navigation', () => {
  test('reference order, working destinations, 14px / 550 at the top right of the panel', async ({ page }, info) => {
    test.skip(
      info.project.name === 'chromium-mobile',
      'the panel nav is hidden on the stacked layout (menu button instead)',
    );
    await page.goto('/');
    await settle(page);
    const nav = page.locator('.ah__pnav a');
    await expect(nav).toHaveText(['Work', 'About', 'Services', 'Contact']);
    for (const href of await nav.evaluateAll((as) => as.map((a) => a.getAttribute('href')!))) {
      expect(await page.locator(`#${href.split('#')[1]}`).count(), href).toBe(1);
    }
    const m = await page.evaluate(() => {
      const a = document.querySelector('.ah__pnav a')!;
      const p = document.querySelector('.ah__panel')!.getBoundingClientRect();
      const n = document.querySelector('.ah__pnav ul')!.getBoundingClientRect();
      const cs = getComputedStyle(a);
      return { size: cs.fontSize, weight: cs.fontWeight, top: n.top - p.top, right: p.right - n.right, w: p.width };
    });
    expect(m.size).toBe('14px');
    expect(m.weight).toBe('550');
    expect(m.top).toBeLessThan(60);
    expect(m.right).toBeLessThan(60);
  });

  test('fades in like the reference; hover draws the underline; focus is visible', async ({ page }, info) => {
    test.skip(info.project.name !== 'chromium-desktop', 'fine-pointer styling checked once');
    await page.goto('/');
    await settle(page);
    const navStyle = await page.locator('.ah__pnav').evaluate((el) => {
      const cs = getComputedStyle(el);
      return { name: cs.animationName, delay: cs.animationDelay, dur: cs.animationDuration };
    });
    expect(navStyle).toEqual({ name: 'ah-pnav-in', delay: '1s', dur: '0.7s' });
    await expect(page.locator('.ah__pnav')).toHaveCSS('opacity', '1', { timeout: 4000 });

    const link = page.locator('.ah__pnav a', { hasText: 'About' });
    const scale = () => link.evaluate((a) => getComputedStyle(a, '::after').transform);
    expect(await scale()).toBe('matrix(0, 0, 0, 1, 0, 0)');
    await link.hover();
    await expect.poll(scale).toBe('matrix(1, 0, 0, 1, 0, 0)');

    await page.mouse.move(5, 5);
    await link.focus();
    await page.keyboard.press('Shift+Tab');
    await page.keyboard.press('Tab');
    await expect(link).toBeFocused();
    expect(await link.evaluate((a) => getComputedStyle(a).outlineStyle)).not.toBe('none');
  });

  test('reduced motion: the nav is there at once and anchors jump without animation', async ({ page }, info) => {
    test.skip(info.project.name !== 'chromium-desktop', 'checked once');
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    await settle(page);
    await expect(page.locator('.ah__pnav')).toHaveCSS('opacity', '1');
    await page.locator('.ah__pnav a', { hasText: 'Services' }).click();
    await expect(page).toHaveURL(/#services$/);
    expect(
      Math.abs(await page.evaluate(() => document.querySelector('#services')!.getBoundingClientRect().top)),
    ).toBeLessThan(200);
  });

  test('a nav link scrolls smoothly to its section and moves focus there', async ({ page }, info) => {
    test.skip(info.project.name === 'chromium-mobile', 'the panel nav is hidden on the stacked layout');
    await page.goto('/');
    await settle(page);
    await page.locator('.ah__pnav a', { hasText: 'Services' }).click();
    await expect(page).toHaveURL(/#services$/);
    // Smooth: the first frames after the click are still in transit, then it lands.
    await page.waitForFunction(() => Math.abs(document.querySelector('#services')!.getBoundingClientRect().top) < 200);
    expect(await page.evaluate(() => document.activeElement?.id)).toBe('services');
  });
});
