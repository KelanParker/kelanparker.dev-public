import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

/** About, Experience & stack, FAQ, Contact and Footer (rebuilt 2026-12-09, reference: ashishtewari.in). */
const GITHUB = 'https://github.com/KelanParker';
const LINKEDIN = 'https://www.linkedin.com/in/kalanapunsara/';
const SECTIONS = ['section.about', 'section.exp', 'section.faq', 'section.cta', 'footer.footer'];

test.describe('closing sections', () => {
  test('about: verified identity, supplied portrait, confirmed profile links', async ({ page }) => {
    await page.goto('/');
    const s = page.locator('section.about');
    await expect(s.locator('h2')).toHaveText(/^I’m Kelan\. I build/);
    await expect(s.locator('.about__lead')).toContainText('undergraduate at SLIIT');
    const photo = s.getByRole('img', { name: 'Portrait of Kelan Parker' });
    await photo.scrollIntoViewIfNeeded();
    await expect(photo).toBeVisible();
    await expect(photo).toHaveAttribute('width', '1254');
    await expect(photo).toHaveAttribute('height', '1254');
    await expect
      .poll(() => photo.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth))
      .toBeGreaterThan(0);
    await expect(s.locator('.about__facts li')).toHaveCount(4);
    await expect(s.locator('.about__links a')).toHaveCount(2);
    for (const a of await s.locator('.about__links a').all()) await expect(a).toHaveAttribute('target', '_blank');
    await expect(s.locator('.about__links a').nth(0)).toHaveAttribute('href', GITHUB);
    await expect(s.locator('.about__links a').nth(1)).toHaveAttribute('href', LINKEDIN);
  });

  test('experience: facts only, case-study links resolve, five stack groups', async ({ page, request }) => {
    await page.goto('/');
    const s = page.locator('section.exp');
    await expect(s.locator('.exp__name')).toHaveText([
      'Full-stack developer, freelance',
      'NEXORA Gaming Arena',
      'Sandagiri Trading',
      'Manuja Creator Portfolio',
      'Tharu FM MCR (demo)',
      'Pasan Mahela',
      'Software Engineering & Computer Science',
    ]);
    // The only date is the approved study period (Kelan, 2026-12-11); nothing else in the list is dated.
    await expect(s.locator('.exp__list')).toContainText('Undergraduate · 2024 – present');
    expect((await s.locator('.exp__list').innerText()).replace('2024 – present', '')).not.toMatch(
      /\b(19|20)\d{2}\b|\[/,
    );
    await expect(s.locator('.exp__group-name')).toHaveText([
      'Frontend',
      'Backend',
      'Databases',
      'Tools & infrastructure',
      'Design',
    ]);
    for (const href of await s.locator('a[href^="/"]').evaluateAll((as) => as.map((a) => a.getAttribute('href')!))) {
      if (href.includes('#')) continue;
      expect((await request.get(href)).status(), href).toBe(200);
    }
  });

  test('faq: six honest answers, first open, one open at a time, keyboard works', async ({ page }) => {
    await page.goto('/');
    const items = page.locator('.faq__item');
    await expect(items).toHaveCount(6);
    await expect(page.locator('.faq__question')).toHaveText([
      'How do you price projects?',
      'How long does a typical project take?',
      'Which technologies do you use?',
      'Do you offer support after launch?',
      'Can we work remotely?',
      'Who owns the code and design?',
    ]);
    await expect(page.locator('.faq__list')).not.toContainText(/guarantee|unlimited|warranty|\d+\s*(days?|weeks?)/i);
    await expect(items.nth(0)).toHaveAttribute('open', '');

    await items.nth(2).locator('summary').click();
    await expect(items.nth(2)).toHaveAttribute('open', '');
    await expect(items.nth(0)).not.toHaveAttribute('open');
    await expect(items.nth(2).locator('.faq__answer')).toBeVisible();

    const summary = items.nth(3).locator('summary');
    await summary.focus();
    await page.keyboard.press('Enter');
    await expect(items.nth(3)).toHaveAttribute('open', '');
    await expect(items.nth(2)).not.toHaveAttribute('open');
    await page.keyboard.press('Enter');
    await expect(items.nth(3)).not.toHaveAttribute('open');
  });

  test('faq: the open item settles at its full height with no layout jump', async ({ page }) => {
    await page.goto('/');
    const item = page.locator('.faq__item').nth(1);
    await item.scrollIntoViewIfNeeded();
    await item.locator('summary').click();
    const answer = item.locator('.faq__answer');
    await expect
      .poll(async () => {
        const [h, full] = await answer.evaluate((el) => [el.getBoundingClientRect().height, el.scrollHeight]);
        return Math.abs(h - full);
      })
      .toBeLessThan(1);
  });

  test('contact: supplied headline, verified availability, LinkedIn until the email is set up, no fake mailto', async ({
    page,
  }) => {
    await page.goto('/');
    const s = page.locator('section.cta');
    await expect(s.locator('h2')).toHaveText('Your next project starts with one short message.');
    await expect(s.locator('h2 em')).toHaveText('one short message.');
    await expect(s.locator('.cta__status')).toContainText('Open to freelance projects & other opportunities');
    // No email yet (site.email empty, 2026-12-10): an honest line, and LinkedIn as the working contact.
    await expect(s.locator('#cta-email')).toHaveText('Messages are open on LinkedIn.');
    const btn = s.getByRole('link', { name: /Message me on LinkedIn/ });
    await expect(btn).toHaveAttribute('href', LINKEDIN);
    await expect(btn).toHaveAttribute('target', '_blank');
    await expect(btn).toContainText('(opens in a new tab)');
    await expect(s.locator('a')).toHaveCount(1);
    await expect(s.locator('a[href^="mailto:"]')).toHaveCount(0);
    await expect(s).not.toContainText(/\[email/);
    await expect(s.getByRole('img', { name: 'Portrait of Kelan Parker' })).toHaveCount(1);
    await expect(s).not.toContainText(/Book a call|\[City|\[UTC|reply time/);
  });

  test('contact: the pattern draws in once when scrolled to, and is static without motion', async ({ page }) => {
    await page.goto('/');
    const svg = page.locator('.cta__pattern');
    await expect(svg).toHaveAttribute('data-draw', 'ready');
    await page.locator('.cta__panel').scrollIntoViewIfNeeded();
    await expect(svg).toHaveAttribute('data-draw', 'run');
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.reload();
    await expect(svg).not.toHaveAttribute('data-draw', /.+/);
  });

  test('footer: current year, services link to their chapters, wordmark', async ({ page, request }) => {
    await page.goto('/');
    const f = page.locator('footer.footer');
    await expect(f.locator('.footer__legal')).toContainText(`© ${new Date().getFullYear()} Kelan Parker`);
    await expect(f.locator('#footer-nav a')).toHaveText(['Work', 'About', 'Services', 'Contact']);
    const services = f.locator('.footer__col:nth-child(2) a');
    await expect(services).toHaveCount(5);
    expect((await request.get('/services/')).status()).toBe(200);
    for (const href of await services.evaluateAll((as) => as.map((a) => a.getAttribute('href')!))) {
      const id = href.split('#')[1]!;
      const html = await (await request.get('/services/')).text();
      expect(html, href).toContain(`id="${id}"`);
    }
    await expect(f.locator('.footer__col:nth-child(2) a')).toHaveText([
      'Web design',
      'Full-stack development',
      'UI/UX and product design',
      'Business systems and automation',
      'Performance and ongoing support',
    ]);
    const follow = f.locator('.footer__col:nth-child(3) a');
    await expect(follow).toHaveCount(2);
    await expect(follow.nth(0)).toHaveAttribute('href', GITHUB);
    await expect(follow.nth(1)).toHaveAttribute('href', LINKEDIN);
    for (const a of await follow.all()) await expect(a).toHaveAttribute('target', '_blank');
    await expect(f.locator('.footer__address')).toHaveAttribute('href', LINKEDIN);
    await expect(f.locator('.footer__address')).toContainText('On LinkedIn');
    await expect(f).not.toContainText(/\[email/);
    await expect(f.locator('a[href^="mailto:"]')).toHaveCount(0);
    await expect(f.locator('.footer__word')).toHaveText('Kelan\u00a0Parker.');
    await expect(f).not.toContainText(/privacy|terms|legal/i);
  });

  test('footer: wordmark fills its column exactly at 1440, 1024, 768, 390', async ({ page }) => {
    for (const [width, height] of [
      [1440, 900],
      [1024, 768],
      [768, 1024],
      [390, 844],
    ] as const) {
      await page.setViewportSize({ width, height });
      await page.goto('/');
      await page.locator('.footer__word').scrollIntoViewIfNeeded();
      await expect
        .poll(async () =>
          page.evaluate(() => {
            const word = document.querySelector('.footer__word')!;
            const cells = [...word.querySelectorAll('.footer__wc')];
            const span = cells.at(-1)!.getBoundingClientRect().right - cells[0]!.getBoundingClientRect().left;
            return Math.abs(span - word.parentElement!.clientWidth);
          }),
        )
        .toBeLessThan(2);
    }
  });

  test('footer: wordmark weight follows scroll, letters rise, back to top works', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    const word = page.locator('.footer__word');
    const weight = () =>
      word
        .locator('.footer__wc')
        .first()
        .evaluate((el) => parseFloat((el as HTMLElement).style.getPropertyValue('--w')));
    await expect(word).toHaveAttribute('data-anim', 'down');
    const max = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
    await page.evaluate((y) => scrollTo(0, y), max - 520);
    await expect.poll(weight).toBeLessThan(400);
    await page.evaluate((y) => scrollTo(0, y), max);
    await expect(word).toHaveAttribute('data-anim', 'up');
    await expect.poll(weight).toBeGreaterThan(540);
    await page.locator('[data-top]').click();
    await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);
  });

  test('reveal: content below the fold rises in once; nothing stays hidden', async ({ page }) => {
    await page.goto('/');
    const fig = page.locator('.about__figure');
    await expect(fig).toHaveAttribute('data-reveal', 'pending');
    await fig.scrollIntoViewIfNeeded();
    await expect(fig).toHaveAttribute('data-reveal', 'in');
    await expect.poll(() => fig.evaluate((el) => getComputedStyle(el).opacity)).toBe('1');
    await page.locator('.cta__photo').scrollIntoViewIfNeeded();
    await expect(page.locator('.cta__photo')).toHaveAttribute('data-reveal', 'in');
  });

  test('reduced motion: no reveal states; accordion still toggles', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    await expect(page.locator('[data-reveal="pending"]')).toHaveCount(0);
    await expect(page.locator('.footer__word')).not.toHaveAttribute('data-anim', /.+/);
    await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
    await expect.poll(() => page.locator('.footer__in').evaluate((el) => (el as HTMLElement).style.transform)).toBe('');
    const item = page.locator('.faq__item').nth(4);
    await item.locator('summary').click();
    await expect(item).toHaveAttribute('open', '');
  });

  test('no overflow and nothing wider than the page at 1440, 1024, 768, 390', async ({ page }) => {
    for (const [width, height] of [
      [1440, 900],
      [1024, 768],
      [768, 1024],
      [390, 844],
    ] as const) {
      await page.setViewportSize({ width, height });
      await page.goto('/');
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth - innerWidth),
        `${width}`,
      ).toBeLessThanOrEqual(0);
      for (const sel of SECTIONS) {
        const box = (await page.locator(sel).boundingBox())!;
        expect(box.x + box.width, `${sel} @${width}`).toBeLessThanOrEqual(width + 0.5);
      }
    }
  });

  test('no axe violations in the five sections (reduced motion, settled)', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    let builder = new AxeBuilder({ page });
    for (const sel of SECTIONS) builder = builder.include(sel);
    expect((await builder.analyze()).violations).toEqual([]);
  });
});
