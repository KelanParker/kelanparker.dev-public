import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join } from 'node:path';
import { expect, test } from '@playwright/test';
import { deniedTermHits } from './support/anonymity';

/**
 * Build-output checks (docs/05 §9, docs/08). Run after `npm run build && npm run build:preview`
 * (`npm run test:all` does both). Filesystem only, so run once (chromium-desktop).
 */
const ROOT = process.cwd();
const DIST = join(ROOT, 'dist');
const PREVIEW = join(ROOT, 'dist-preview');

function listFiles(dir: string): string[] {
  return readdirSync(dir, { recursive: true, withFileTypes: true })
    .filter((d) => d.isFile())
    .map((d) =>
      join(d.parentPath, d.name)
        .slice(dir.length + 1)
        .replace(/\\/g, '/'),
    );
}

test.describe('build output', () => {
  test('production build exists and does NOT contain /styleguide or the hero concepts', () => {
    expect(existsSync(DIST), 'run `npm run build` first').toBe(true);
    const files = listFiles(DIST);
    expect(files.filter((f) => f.startsWith('styleguide') || f.startsWith('concepts'))).toEqual([]);
    // Nothing anywhere in the production output references the styleguide.
    for (const f of files.filter((f) => /\.(html|xml|txt|js|css)$/.test(f))) {
      expect(readFileSync(join(DIST, f), 'utf8'), f).not.toContain('/styleguide');
      expect(readFileSync(join(DIST, f), 'utf8'), f).not.toContain('/concepts/');
    }
  });

  test('the private poster files are in neither build, by name or by content', () => {
    const isPoster = (f: string) => f.includes('manuja-posters-redacted');
    const sha = (path: string) => createHash('sha256').update(readFileSync(path)).digest('hex');
    // The originals exist only on Kelan's machine; elsewhere only the names can be checked.
    const source = join(ROOT, 'public');
    const hashes = new Set(
      listFiles(source)
        .filter(isPoster)
        .map((f) => sha(join(source, f))),
    );
    for (const dir of [DIST, PREVIEW]) {
      expect(listFiles(dir).filter((f) => isPoster(f) || hashes.has(sha(join(dir, f))))).toEqual([]);
    }
  });

  test('the CV is the only PDF published, and git will not ignore it', () => {
    for (const dir of [DIST, PREVIEW]) {
      expect(listFiles(dir).filter((f) => /\.pdf$/i.test(f))).toEqual(['files/kelan-parker-cv.pdf']);
    }
    // The site deploys from git, so an ignored file would work here and be missing online.
    expect(readFileSync(join(ROOT, '.gitignore'), 'utf8')).toContain('!public/files/kelan-parker-cv.pdf');
  });

  test('preview build contains /styleguide, marked noindex and excluded from any sitemap', () => {
    expect(existsSync(PREVIEW), 'run `npm run build:preview` first').toBe(true);
    const html = readFileSync(join(PREVIEW, 'styleguide', 'index.html'), 'utf8');
    expect(html).toMatch(/<meta name="robots" content="noindex/);
    for (const f of listFiles(PREVIEW).filter((f) => f.startsWith('sitemap'))) {
      expect(readFileSync(join(PREVIEW, f), 'utf8'), f).not.toContain('styleguide');
    }
  });

  test('publication gate (P2-WORK, R4): the confirmed projects ship in production, no placeholders', () => {
    const titles = [
      'NEXORA Gaming Arena',
      'Sandagiri Trading',
      'Manuja Creator Portfolio',
      'Tharu FM MCR (demo)',
      'Pasan Mahela',
    ];
    for (const dir of [DIST, PREVIEW]) {
      const html = readFileSync(join(dir, 'index.html'), 'utf8');
      const at = titles.map((t) => html.indexOf(t));
      for (const [i, t] of titles.entries()) expect(at[i], dir + ' is missing ' + t).toBeGreaterThan(-1);
      expect(at).toEqual([...at].sort((a, b) => a - b));
      expect(html).not.toContain('Selected work is coming soon.');
      expect(html).not.toContain('Permission pending');
      expect(html).not.toContain('Placeholder content');
      // The MCR showcase is anonymized (Kelan, 2026-12-10): no real station, no system codename.
      expect(deniedTermHits(html), dir + ' index.html').toEqual([]);
      expect(html).not.toContain('Not a deployed production system.');
    }
  });

  test('case studies (R5–R7): built, the external link twice each, listed in the sitemap', () => {
    const studies = {
      'sandagiri-trading': 'https://sandagiri-web.onrender.com/',
      'manuja-creator-portfolio': 'https://filmyingx.online/',
      'nexora-gaming-arena': 'https://nexora-staging-demo.netlify.app/',
      'pasan-mahela': 'https://pasanmusic.com/',
    };
    for (const dir of [DIST, PREVIEW]) {
      for (const [slug, live] of Object.entries(studies)) {
        const html = readFileSync(join(dir, 'work', slug, 'index.html'), 'utf8');
        expect(html.split(`href="${live}"`).length - 1, slug).toBe(2);
      }
      // Tharu FM MCR (demo) has no public link yet: no external CTA on its page.
      const mcr = readFileSync(join(dir, 'work', 'tharu-fm-mcr', 'index.html'), 'utf8');
      expect(mcr).not.toContain('cs-live');
      const pages = listFiles(dir)
        .filter((f) => f.startsWith('work/'))
        .sort();
      expect(pages).toEqual([
        'work/manuja-creator-portfolio/index.html',
        'work/nexora-gaming-arena/index.html',
        'work/pasan-mahela/index.html',
        'work/sandagiri-trading/index.html',
        'work/tharu-fm-mcr/index.html',
      ]);
    }
    const sitemap = listFiles(DIST)
      .filter((f) => f.startsWith('sitemap'))
      .map((f) => readFileSync(join(DIST, f), 'utf8'))
      .join('');
    for (const slug of Object.keys(studies)) expect(sitemap).toContain(`/work/${slug}/`);
  });

  test('Under the hood build facts stay true of the repository', () => {
    const sheet = readFileSync(join(DIST, 'index.html'), 'utf8');
    const pkg = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8'));
    const deps = { ...pkg.dependencies, ...pkg.devDependencies };
    const config = readFileSync(join(ROOT, 'astro.config.mjs'), 'utf8');

    // 01 Framework: Astro 7, static HTML output.
    expect(sheet).toContain('Astro 7');
    expect(pkg.dependencies.astro).toMatch(/^\^?7\./);
    expect(config).toMatch(/output:\s*'static'/);

    // 02 Languages: TypeScript (strict); no hand-written .js in the client scripts.
    expect(readFileSync(join(ROOT, 'tsconfig.json'), 'utf8')).toContain('astro/tsconfigs/strict');
    expect(listFiles(join(ROOT, 'src', 'scripts')).filter((f) => f.endsWith('.js'))).toEqual([]);

    // 05 Performance: no UI framework runtime.
    for (const fw of ['react', 'react-dom', 'vue', 'svelte', 'preact', 'solid-js', '@astrojs/react', '@astrojs/vue']) {
      expect(deps[fw], fw).toBeUndefined();
    }
    expect(sheet).not.toContain('<astro-island');

    // No placeholders or unmeasured scores are published on the sheet.
    const hood = sheet.slice(sheet.indexOf('Sheet KP-05'), sheet.indexOf('Facts only'));
    expect(hood).not.toMatch(/\[|Lighthouse|To be decided/);
  });

  test('approved fonts and licences ship', () => {
    const fonts = listFiles(join(DIST, 'fonts')).sort();
    expect(fonts).toEqual(
      expect.arrayContaining([
        'geist-variable.woff2',
        'geist-mono-variable.woff2',
        'instrument-serif-italic.woff2',
        'OFL-Geist.txt',
        'OFL-InstrumentSerif.txt',
        'inter-latin-variable.woff2',
        'spline-sans-mono-latin-variable.woff2',
        'big-shoulders-latin-variable.woff2',
        'OFL-Inter.txt',
        'OFL-SplineSansMono.txt',
        'OFL-BigShoulders.txt',
      ]),
    );
  });

  test('npm is the only package manager (single lockfile)', () => {
    expect(existsSync(join(ROOT, 'package-lock.json'))).toBe(true);
    for (const other of ['pnpm-lock.yaml', 'yarn.lock', 'bun.lockb', 'bun.lock']) {
      expect(existsSync(join(ROOT, other)), other).toBe(false);
    }
  });

  test('production domain (Kelan, 2026-12-10): canonical, social URLs, sitemap and robots.txt', () => {
    const SITE = 'https://kelanparker.dev';
    const pages = listFiles(DIST).filter((f) => f.endsWith('index.html'));
    expect(pages.length).toBe(7);
    for (const f of listFiles(DIST).filter((f) => /\.(html|xml|txt)$/.test(f))) {
      expect(readFileSync(join(DIST, f), 'utf8'), f).not.toContain('example.com');
    }
    for (const f of pages) {
      const html = readFileSync(join(DIST, f), 'utf8');
      const path = '/' + f.replace(/index\.html$/, '');
      expect(html, f).toContain(`<link rel="canonical" href="${SITE}${path}"`);
      expect(html, f).toContain(`<meta property="og:url" content="${SITE}${path}"`);
      expect(html, f).toContain(`<meta property="og:image" content="${SITE}/images/og/og-image.jpg"`);
      expect(html, f).toContain('<meta name="twitter:card" content="summary_large_image"');
      expect(html, f).toContain('<link rel="icon" href="/favicon.ico"');
      expect(html, f).not.toMatch(/content="\[pending/);
    }
    for (const asset of ['favicon.ico', 'icon-192.png', 'apple-touch-icon.png', 'images/og/og-image.jpg']) {
      expect(existsSync(join(DIST, asset)), asset).toBe(true);
    }
    const robots = readFileSync(join(DIST, 'robots.txt'), 'utf8');
    expect(robots).toContain('User-agent: *');
    expect(robots).toContain(`Sitemap: ${SITE}/sitemap-index.xml`);
    expect(readFileSync(join(DIST, 'sitemap-index.xml'), 'utf8')).toContain(`<loc>${SITE}/sitemap-0.xml</loc>`);
    const locs = [...readFileSync(join(DIST, 'sitemap-0.xml'), 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map(
      (m) => m[1],
    );
    expect(locs.sort()).toEqual(pages.map((f) => SITE + '/' + f.replace(/index\.html$/, '')).sort());
    // Preview builds use the same domain (the styleguide page is noindex).
    const html = readFileSync(join(PREVIEW, 'styleguide', 'index.html'), 'utf8');
    expect(html).toContain(`<link rel="canonical" href="${SITE}/styleguide/"`);
    // 404 page (launch preparation): built as dist/404.html for static hosts, noindex, not in the sitemap.
    const notFound = readFileSync(join(DIST, '404.html'), 'utf8');
    expect(notFound).toContain('<meta name="robots" content="noindex, nofollow"');
    expect(notFound).toContain('<a href="/"');
    expect(locs.some((l) => l.includes('404'))).toBe(false);
  });

  test('MCR anonymity (Kelan, 2026-12-10): nothing published names the real station, its channels or the codename', () => {
    // Every file name and every text file in both builds (HTML incl. titles, meta, Open Graph and alt text,
    // the sitemap, robots.txt, scripts and styles).
    for (const dir of [DIST, PREVIEW]) {
      const files = listFiles(dir);
      expect(
        files.filter((f) => deniedTermHits(f).length > 0),
        dir + ': file names',
      ).toEqual([]);
      for (const f of files.filter((f) => /\.(html|xml|txt|js|mjs|css|json|svg|webmanifest)$/.test(f))) {
        expect(deniedTermHits(readFileSync(join(dir, f), 'utf8')), join(dir, f)).toEqual([]);
      }
    }
    // The source the showcase is built from (comments included: the repository may become public).
    const sources = [
      ...['case-studies', 'projects', 'services', 'experience', 'site', 'faq', 'process', 'about'].map(
        (n) => `src/data/${n}.ts`,
      ),
      'src/pages/work/[slug].astro',
      'src/components/sections/case/CaseStudy.astro',
      'src/components/seo/SEO.astro',
    ];
    for (const f of sources) expect(deniedTermHits(readFileSync(join(ROOT, f), 'utf8')), f).toEqual([]);

    // The case study page: fictional identity in title and social metadata; route in the sitemap.
    const page = readFileSync(join(DIST, 'work/tharu-fm-mcr/index.html'), 'utf8');
    expect(page).toMatch(/<title>[^<]*Tharu FM MCR \(demo\)/);
    expect(page).toMatch(/<meta property="og:title" content="[^"]*Tharu FM MCR \(demo\)/);
    expect(readFileSync(join(DIST, 'sitemap-0.xml'), 'utf8')).toContain('https://kelanparker.dev/work/tharu-fm-mcr/');

    // Screenshots: neutral names, and no embedded EXIF / XMP metadata (WebP chunks, AVIF items).
    const shots = listFiles(join(DIST, 'images/work')).filter((f) => f.startsWith('tharu-mcr-'));
    expect(shots.length).toBe(50);
    for (const f of shots) {
      const buf = readFileSync(join(DIST, 'images/work', f));
      if (f.endsWith('.webp')) {
        const chunks: string[] = [];
        for (let at = 12; at + 8 <= buf.length;) {
          const size = buf.readUInt32LE(at + 4);
          chunks.push(buf.toString('latin1', at, at + 4));
          at += 8 + size + (size % 2);
        }
        expect(
          chunks.filter((c) => c === 'EXIF' || c === 'XMP '),
          f,
        ).toEqual([]);
      } else {
        const raw = buf.toString('latin1');
        expect(/infe[\s\S]{0,16}Exif|rdf\+xml|xmpmeta/.test(raw), f).toBe(false);
      }
    }
  });
  test('Cloudflare Pages _headers ships, and its CSP hashes match every inline script in the build', () => {
    const headersFile = join(DIST, '_headers');
    expect(existsSync(headersFile), 'public/_headers must be copied into dist/').toBe(true);
    const headers = readFileSync(headersFile, 'utf8');
    const csp = headers.match(/^\s+Content-Security-Policy: (.+)$/m)?.[1] ?? '';
    expect(csp).toContain("default-src 'self'");
    expect(csp).toContain("object-src 'none'");
    expect(csp).toContain("frame-ancestors 'none'");
    expect(csp).not.toMatch(/script-src[^;]*'unsafe-(inline|eval)'/);
    const allowed = new Set([...csp.matchAll(/'(sha256-[A-Za-z0-9+/=]+)'/g)].map((m) => m[1]));
    const used = new Set<string>();
    for (const f of listFiles(DIST).filter((f) => f.endsWith('.html'))) {
      const html = readFileSync(join(DIST, f), 'utf8');
      for (const m of html.matchAll(/<script(?![^>]*\bsrc=)([^>]*)>([\s\S]*?)<\/script>/g)) {
        if (/type=["']?application\/(ld\+)?json/.test(m[1])) continue; // data blocks are not executed
        used.add('sha256-' + createHash('sha256').update(m[2]).digest('base64'));
      }
    }
    // A changed inline script in BaseLayout.astro needs its new hash in public/_headers (docs/DEPLOYMENT-CHECKLIST.md §3).
    expect(
      [...used].filter((h) => !allowed.has(h)),
      'inline scripts not allowed by the CSP',
    ).toEqual([]);
    expect(
      [...allowed].filter((h) => !used.has(h)),
      'stale CSP hashes',
    ).toEqual([]);
  });
  test('no unsupported project metrics (Kelan, 2026-12-10): the old Manuja test counts never return', () => {
    for (const f of listFiles(DIST).filter((f) => f.endsWith('.html'))) {
      const text = readFileSync(join(DIST, f), 'utf8')
        .replace(/<(script|style)[\s\S]*?<\/\1>/g, ' ')
        .replace(/<[^>]+>/g, ' ');
      expect(text, f).not.toMatch(/\b(755|245)\b/);
    }
  });
});
