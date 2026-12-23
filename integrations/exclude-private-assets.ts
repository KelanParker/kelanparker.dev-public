import { readdir, rm } from 'node:fs/promises';
import type { AstroIntegration } from 'astro';

/** Local-only files in public/images/work/ that must never be published (no permission on record). */
const PRIVATE_ASSET = /^manuja-posters-redacted-/;

/**
 * Astro copies everything in public/ into the build, tracked by Git or not. This removes the private files from
 * the build output only; the originals in public/ are never touched.
 */
export default function excludePrivateAssets(): AstroIntegration {
  return {
    name: 'local:exclude-private-assets',
    hooks: {
      'astro:build:done': async ({ dir, logger }) => {
        const work = new URL('./images/work/', dir);
        const files = (await readdir(work)).filter((f) => PRIVATE_ASSET.test(f));
        await Promise.all(files.map((f) => rm(new URL(f, work))));
        if (files.length > 0) logger.info(`${files.length} private file(s) left out of the build.`);
      },
    },
  };
}
