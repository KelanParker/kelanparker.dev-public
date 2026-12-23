// @ts-check
import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import excludePrivateAssets from './integrations/exclude-private-assets.ts';
import styleguide from './integrations/styleguide.ts';

/**
 * PRODUCTION DOMAIN (confirmed by Kelan, 2026-12-10): the single source of the site's absolute URL.
 * Astro exposes it as `Astro.site`; canonical and og:url (components/seo/SEO.astro), the og:image URL,
 * the sitemap (@astrojs/sitemap) and robots.txt (src/pages/robots.txt.ts) are all derived from it.
 * Set here only; do not hard-code the domain anywhere else.
 */
const SITE_URL = 'https://kelanparker.dev';

/** Preview builds (with /styleguide) go to a separate folder so they can't be mistaken for production. */
const isPreviewBuild = process.env.ENABLE_STYLEGUIDE === 'true';

export default defineConfig({
  site: SITE_URL,
  outDir: isPreviewBuild ? './dist-preview' : './dist',
  trailingSlash: 'always',
  build: { format: 'directory' },
  output: 'static',
  integrations: [
    styleguide(),
    excludePrivateAssets(),
    mdx(),
    sitemap({
      // Belt and braces: never list the styleguide, even in preview builds.
      filter: (page) => !new URL(page).pathname.startsWith('/styleguide'),
    }),
  ],
  devToolbar: { enabled: false },
});
