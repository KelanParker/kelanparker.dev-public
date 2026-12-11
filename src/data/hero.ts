/**
 * Hero content (R1, docs/19 §3.2; reference layout docs/18 §2.1).
 *
 * Rules (R-8, COPY): only confirmed facts are written as-is. Facts not yet supplied are [bracketed]
 * placeholders. Wording Kelan has not approved is rendered inside <Draft>. Nothing is copied from the
 * reference site's text (R-9). The reference's proof row (client avatars, "+12", a trust claim) has no
 * genuine equivalent yet, so it is left out (R-8).
 */
import { site } from './site';

export const hero = {
  /** Confirmed: the giant name is the first name (the reference shows the first name only). */
  firstName: 'Kelan',
  /**
   * Width of "KELAN" in Big Shoulders 800 with the hero letter-spacing, in em (measured in Chromium
   * with the self-hosted font; guarded by tests/hero.spec.ts). The CSS fits the name to its box with it.
   */
  nameEm: 2.359,

  /**
   * Kelan's approved R-4 stage-1 portrait (static). Master: artifacts/private/ (never committed).
   * Web files: public/images/hero/kelan-portrait-{width}.{avif,webp}, alpha preserved. No head turn
   * before R-4 stage 2 is approved.
   */
  portrait: {
    base: '/images/hero/kelan-portrait',
    widths: [700, 1000, 1351],
    narrowWidths: [700, 1000],
    width: 1351,
    height: 1164,
    /* Rendered width: 59% of the card on wide layouts; on stacked layouts 82% of the stage height
       (max(66svh, 520px)) × 1351/1164 ≈ max(63vh, 495px). */
    sizes: '(min-width: 900px) 58vw, max(63vh, 495px)',
    alt: 'Illustrated portrait of Kelan Parker in a black jacket, looking up and to the right',
  },

  /** Primary actions (our own labels, carried over from Phase 2). */
  primary: { label: 'See selected work', href: '/#work' },
  secondary: { label: 'Start a project', href: '/#contact' },

  /** Panel navigation (the four homepage anchors). */
  nav: site.nav,

  /**
   * Panel statement: APPROVED headline (2026-12-08). Segments with `accent` are shown in the accent ink,
   * like the reference's highlighted phrases.
   */
  statement: [
    { text: 'I’m ' },
    { text: 'Kelan', accent: true },
    { text: '. I design and engineer ' },
    { text: 'clear, quick', accent: true },
    { text: ' websites and web apps, ' },
    { text: 'built to last.', accent: true },
  ],

  /** Short approach notes (DRAFT wording; descriptions of practice, not claims of results). */
  notes: ['Accessible by default', 'Built to load fast', 'Responsive at every width'],

  /**
   * Résumé card. Confirmed (2026-12-08): status Freelancer; the CV is not ready, so there is no link and
   * the pending state is styled as a note, not a button.
   */
  resume: {
    label: 'Résumé',
    name: site.name,
    line: `${site.role} · Freelancer`,
    cvUrl: null as string | null,
    cvPending: 'CV not available yet',
    cvMeta: null as string | null,
  },

  /** Availability: pending fact from site.ts (09 §1 #5). */
  availability: site.availability,
} as const;

export type Hero = typeof hero;
