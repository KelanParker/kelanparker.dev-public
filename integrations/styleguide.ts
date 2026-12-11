import type { AstroIntegration } from 'astro';

/**
 * Injects /styleguide (and the Phase 2 hero concept pages) only in `astro dev`, or in builds/previews run with ENABLE_STYLEGUIDE=true
 * (preview deploys). Production builds never emit it (docs/05 §9, approved Phase 0).
 *
 * The page lives in src/dev/, outside src/pages/, so Astro never routes it on its own.
 */
export function isStyleguideEnabled(command: string): boolean {
  return command === 'dev' || process.env.ENABLE_STYLEGUIDE === 'true';
}

export default function styleguide(): AstroIntegration {
  return {
    name: 'local:styleguide',
    hooks: {
      'astro:config:setup': ({ command, injectRoute, logger }) => {
        if (!isStyleguideEnabled(command)) return;
        injectRoute({
          pattern: '/styleguide',
          entrypoint: './src/dev/styleguide.astro',
          prerender: true,
        });
        // Phase 2 pre-gate: hero composition concepts (wireframes for review, never in production).
        for (const id of ['a', 'b', 'c']) {
          injectRoute({
            pattern: `/concepts/hero-${id}`,
            entrypoint: `./src/dev/concepts/hero-${id}.astro`,
            prerender: true,
          });
        }
        logger.info('/styleguide and /concepts/hero-{a,b,c} enabled (dev or preview build).');
      },
    },
  };
}
