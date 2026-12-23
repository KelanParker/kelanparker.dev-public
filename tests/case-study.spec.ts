import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { deniedTermHits } from './support/anonymity';

/**
 * Case studies (R5 Sandagiri, R6 Manuja, R7 Tharu FM MCR (demo), NEXORA, Pasan Mahela) and the cards that open them. Every case study meets the same
 * standard: overview, "My role", chapters in order, the live link at the top and the bottom, explained
 * screenshots that load, no overflow, axe clean.
 */
const AXE_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'];

const STUDIES = [
  {
    slug: 'sandagiri-trading',
    title: 'Sandagiri Trading',
    live: 'https://sandagiri-web.onrender.com/',
    status: 'Public demo',
    role: 'Solo designer & full-stack developer',
    images: 7,
    h2: [
      'The brief',
      'My role',
      'My approach',
      'Key features',
      'A visual walkthrough',
      'Technical implementation',
      'About the demo',
      'See it running',
    ],
    features: ['Multi-branch management', 'Automated car wash booking', 'Service discovery'],
  },
  {
    slug: 'nexora-gaming-arena',
    title: 'NEXORA Gaming Arena',
    live: 'https://nexora-staging-demo.netlify.app/',
    linkName: 'Open Portfolio Demo',
    status: 'Portfolio demo',
    role: 'Project Lead · Full-Stack Development',
    images: 8,
    h2: [
      'The brief',
      'My role',
      'My approach',
      'Challenges and decisions',
      'Key features',
      'A visual walkthrough',
      'Technical implementation',
      'Outcome and next steps',
      'See it running',
    ],
    features: ['Gaming experiences', 'The arena at a glance', 'Five-step booking'],
  },
  {
    slug: 'manuja-creator-portfolio',
    title: 'Manuja Creator Portfolio',
    live: 'https://filmyingx.online/',
    status: 'Live',
    role: 'Web designer & developer',
    images: 8,
    h2: [
      'The brief',
      'My role',
      'My approach',
      'Design decisions',
      'Key features',
      'A visual walkthrough',
      'Technical implementation',
      'See it live',
    ],
    features: ['Film index and film pages', 'Full-screen player', 'Streamed video playback'],
  },
  {
    slug: 'tharu-fm-mcr',
    route: 'tharu-fm-mcr',
    title: 'Tharu FM MCR (demo)',
    status: 'Anonymized demo',
    role: 'Developer',
    images: 6,
    h2: [
      'The brief',
      'My role',
      'My approach',
      'Key features',
      'A visual walkthrough',
      'Technical implementation',
      'Deployment and context',
      'Built for the control room',
    ],
    features: ['QR employee verification', 'Tablet QR labels', 'Manual fallback'],
  },
  {
    slug: 'pasan-mahela',
    title: 'Pasan Mahela — Music Producer Website',
    live: 'https://pasanmusic.com/',
    status: 'Live, pre-launch',
    role: 'Full-Stack Developer · Project Lead',
    images: 9,
    h2: [
      'The brief',
      'My role',
      'My approach',
      'Design decisions',
      'Key features',
      'A visual walkthrough',
      'Technical implementation',
      'Live, with next steps',
      'Press play',
    ],
    features: ['Interactive music player', 'Listener reviews', 'Private admin panel'],
  },
] as {
  slug: string;
  route?: string;
  title: string;
  live?: string;
  linkName?: string;
  status: string;
  role: string;
  images: number;
  h2: string[];
  features: string[];
}[];
const routeOf = (s: (typeof STUDIES)[number]) => `/work/${s.route ?? s.slug}/`;

const axe = async (page: Page) => {
  await page.evaluate(() => document.fonts.ready);
  const { violations } = await new AxeBuilder({ page }).withTags(AXE_TAGS).analyze();
  return violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(' | ')}`);
};

test.describe('selected work → case studies', () => {
  for (const s of STUDIES) {
    test(`the ${s.title} card opens its internal case study, not the external site`, async ({ page }) => {
      const url = routeOf(s);
      await page.goto('/');
      const card = page.locator(`#${s.slug}`);
      const link = card.locator('a.card__link');
      await expect(link).toHaveCount(1);
      await expect(link).toHaveAttribute('href', url);
      await expect(link).not.toHaveAttribute('target', /.+/);
      await expect(link).toHaveText('View case study');
      if (s.live) await expect(card.locator(`a[href^="${s.live}"]`)).toHaveCount(0);
      await link.scrollIntoViewIfNeeded();
      await link.click();
      await expect(page).toHaveURL(new RegExp(`${url}$`));
      await expect(page.locator('h1')).toHaveText(s.title);
    });
  }

  test('the whole card is a target: clicking the screenshot opens the case study', async ({ page }, info) => {
    test.skip(info.project.name !== 'chromium-desktop', 'pointer geometry checked once');
    await page.goto('/');
    const img = page.locator('#nexora-gaming-arena .card__shot');
    await img.scrollIntoViewIfNeeded();
    const box = (await img.boundingBox())!;
    await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
    await expect(page).toHaveURL(/\/work\/nexora-gaming-arena\/$/);
  });
});

for (const s of STUDIES) {
  const url = routeOf(s);
  const linkName = s.linkName ?? 'Visit Live Website';

  test.describe(`case study: ${s.title}`, () => {
    test('chapters in order, honest status, and my role', async ({ page }) => {
      await page.goto(url);
      // The title is matched literally ("Tharu FM MCR (demo)" contains parentheses).
      await expect(page).toHaveTitle(new RegExp(s.title.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
      await expect(page.locator('h1')).toHaveCount(1);
      await expect(page.locator('.cs-status')).toHaveText(s.status);
      await expect(page.locator('.cs h2')).toHaveText(s.h2);
      await expect(page.locator('.cs-role__title')).toHaveText(s.role);
      await expect(page.locator('.cs-facts')).toContainText(
        s.role === 'Web designer & developer' ? 'Web design' : s.role,
      );
      await expect(page.locator('.cs-features h3')).toContainText(s.features);
    });

    test(`“${linkName}” at the top and the bottom: exact URL, new tab, announced`, async ({ page }) => {
      await page.goto(url);
      if (!s.live) {
        // No public link yet (Tharu FM MCR demo): no external button anywhere, never a dead one.
        await expect(page.locator('a.cs-live')).toHaveCount(0);
        return;
      }
      const live = page.getByRole('link', { name: new RegExp(linkName) });
      await expect(live).toHaveCount(2);
      for (const a of await live.all()) {
        await expect(a).toHaveAttribute('href', s.live);
        await expect(a).toHaveAttribute('target', '_blank');
        await expect(a).toHaveAttribute('rel', /noopener/);
        await expect(a).toHaveAccessibleName(/opens in a new tab/);
      }
      await expect(page.locator('.cs-intro a.cs-live')).toHaveCount(1);
      await expect(page.locator('.cs-end a.cs-live')).toHaveCount(1);
    });

    test('back to Selected Work, from the top and the bottom', async ({ page }) => {
      await page.goto(url);
      await expect(page.locator('.cs-back')).toHaveAttribute('href', '/#work');
      await page.locator('.cs-end').getByRole('link', { name: 'Back to Selected Work' }).click();
      await expect(page).toHaveURL(/\/#work$/);
    });

    test('every screenshot loads, with alt text and dimensions; each is explained', async ({ page }) => {
      await page.goto(url);
      const imgs = page.locator('.cs img');
      expect(await imgs.count()).toBe(s.images);
      for (const img of await imgs.all()) {
        await expect(img).toHaveAttribute('alt', /^.{20,}$/);
        await expect(img).toHaveAttribute('width', /\d+/);
        await img.scrollIntoViewIfNeeded();
        await expect.poll(() => img.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0)).toBe(true);
      }
      for (const cap of await page.locator('.cs-walk__cap-body').all()) await expect(cap).toHaveText(/\w.{40,}/);
    });

    test('no horizontal overflow', async ({ page }) => {
      for (const width of [360, 390, 768, 1024, 1440, 1920]) {
        await page.setViewportSize({ width, height: 900 });
        await page.goto(url);
        const over = await page.evaluate(
          () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
        );
        expect(over, `${width}px`).toBeLessThanOrEqual(0);
      }
    });

    test('accessibility (axe): no violations, also with reduced motion', async ({ page }) => {
      await page.goto(url);
      expect(await axe(page)).toEqual([]);
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.reload();
      await expect(page.locator('html')).toHaveAttribute('data-motion', 'reduce');
      expect(await axe(page)).toEqual([]);
    });

    test('the site header is visible from the top and its links lead home', async ({ page }) => {
      await page.goto(url);
      const header = page.locator('header.header');
      await expect(header).toBeVisible();
      await expect(header.locator('a[href="/#work"]').first()).toBeAttached();
    });
  });
}

test.describe('case study: Sandagiri hosting note', () => {
  test('the agreed wording, and the top CTA points to it; Manuja has none', async ({ page }) => {
    await page.goto('/work/sandagiri-trading/');
    await expect(page.locator('.cs-hosting__text')).toHaveText(
      'The live demo is hosted on Render. After periods of inactivity, the hosting service may need time to wake up before the website becomes available. Once active, you can explore the booking experience normally.',
    );
    await expect(page.locator('.cs-intro__wake')).toHaveAttribute('href', '#hosting');
    await page.goto('/work/manuja-creator-portfolio/');
    await expect(page.locator('#hosting, .cs-intro__wake')).toHaveCount(0);
  });

  test('Sandagiri credits Kelan as the only designer and developer', async ({ page }) => {
    await page.goto('/work/sandagiri-trading/');
    await expect(page.locator('.cs-role__summary')).toContainText('on my own');
    await expect(page.locator('.cs-role__list li')).toHaveText([
      'UI/UX design',
      'Visual direction and branding implementation',
      'Frontend development',
      'Backend development and API',
      'Multi-branch management',
      'Booking system',
      'Admin console',
    ]);
  });
});

test.describe('case study: NEXORA demo note', () => {
  test('confirmed equipment only, bookings stated as disabled, nothing unfinished presented as working', async ({
    page,
  }) => {
    await page.goto('/work/nexora-gaming-arena/');
    await expect(page.locator('#brief')).toContainText(
      'more than ten setups: three high-end PCs, five PlayStation 5 setups, a car racing simulator, and VR with a Meta Quest headset and PS5 VR',
    );
    await expect(page.locator('.cs-intro__wake')).toHaveAttribute('href', '#hosting');
    const note = page.locator('#hosting');
    await expect(page.locator('.cs-intro__wake')).toContainText('online bookings are disabled');
    await expect(note).toContainText('it does not accept customers or process real reservations');
    await expect(note).toContainText('Visitors cannot submit real bookings through the portfolio demo.');
    await expect(note).toContainText('isolated demonstration database');
    await expect(note).toContainText('Online payment and SMS or email messages are not connected');
    await expect(note).toContainText('the VR headsets have no online price yet');
    await expect(note).toContainText('separate, future deliverable and is not finished');
    // The wording from before online bookings were disabled must not come back.
    await expect(page.locator('main')).not.toContainText(/staging (site|demo)|don’t (send|confirm)/i);
    // Visitors are never pointed at the staff sign-in.
    expect(await page.content()).not.toMatch(/\/admin\b/);
    await expect(page.locator('main a[href*="github.com"]')).toHaveCount(0);
  });
});

test.describe('case study: Pasan Mahela status note', () => {
  test('live but not launched; unfinished parts are stated, not claimed', async ({ page }) => {
    await page.goto('/work/pasan-mahela/');
    const note = page.locator('#hosting');
    await expect(page.locator('.cs-intro__wake')).toHaveAttribute('href', '#hosting');
    await expect(note).toContainText('not the finished public launch');
    await expect(note).toContainText('No audio files have been supplied yet');
    await expect(note).toContainText('its delivery has not been tested yet');
    await expect(note).toContainText('hidden from Google');
    await expect(note).toContainText('The five listener reviews are placeholders');
    await expect(note).toContainText('may pause after about a week');
    await expect(page.locator('#walkthrough')).toContainText('not testimonials');
    // The admin panel is for the client only: described, never linked.
    expect(await page.content()).not.toMatch(/https?:\/\/admin\.|supabase\.co/);
    await expect(page.locator('#features')).toContainText('Every song plays through Spotify today.');
    // The design came from chosen mockups; only the build and project lead are claimed.
    await expect(page.locator('#role')).toContainText('Two interface mockups were explored');
    await expect(page.locator('.cs-role__list')).not.toContainText(/design/i);
    await expect(page.locator('.cs-walk__lede')).toContainText('Album artwork is blurred');
  });
});

test.describe('case study: Tharu FM MCR (demo) deployment note', () => {
  test('internal system, anonymized demo screenshots, no public demo claimed, no repository link', async ({ page }) => {
    await page.goto('/work/tharu-fm-mcr/');
    const note = page.locator('#hosting');
    await expect(note).toContainText('used internally by a radio master control room');
    await expect(note).toContainText('fictional channels and staff');
    await expect(note).toContainText('Tharu FM is not a real organization.');
    await expect(note).toContainText('A public demo is not available yet.');
    await expect(page.locator('.cs-intro__wake')).toHaveAttribute('href', '#hosting');
    await expect(page.locator('.cs-facts')).toContainText('Shared between channels');
    // Task 3 (2026-12-11): no real staffing figures or tablet allocation breakdown in the copy or alt text.
    const main = page.locator('main');
    await expect(main).not.toContainText(/seven tablets|twenty people|two each for three|five or six on duty/i);
    expect(deniedTermHits(await main.innerText())).toEqual([]);
    for (const alt of await main.locator('img').evaluateAll((els) => els.map((e) => e.getAttribute('alt') ?? ''))) {
      expect(alt).not.toMatch(/\b7 tablets\b|\b12 (registered )?staff\b/i);
    }
    await expect(page.locator('main').locator('a[href*="github.com"], a[href*="netlify"]')).toHaveCount(0);
    await expect(page.locator('main')).not.toContainText(/public demo build|older demo build/i);
  });

  test('anonymized (Kelan, 2026-12-10): no real station, channel or system codename anywhere on the page', async ({
    page,
  }) => {
    await page.goto('/work/tharu-fm-mcr/');
    const html = await page.content();
    expect(deniedTermHits(html)).toEqual([]);
    await expect(page.locator('.cs-facts')).toContainText('Radio master control room (anonymized)');
  });
});
