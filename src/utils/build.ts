/**
 * Build flags.
 *
 * `showUnpublished`: true in `astro dev` and in preview builds (ENABLE_STYLEGUIDE=true), the same gate
 * as /styleguide (docs/05 §9). Pending projects (publication: 'pending') render only when this is true;
 * the public production build never contains them (docs/05 §7, Phase 2 decision P2-WORK).
 */
export const showUnpublished: boolean = import.meta.env.DEV || process.env.ENABLE_STYLEGUIDE === 'true';
