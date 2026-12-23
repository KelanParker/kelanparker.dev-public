/**
 * Selected work (R4, 2026-12-08; NEXORA added 2026-12-22, Pasan Mahela 2026-12-23). Five projects, confirmed by Kelan; `order` sets their position.
 *
 * Every statement below comes from the project's own records (read-only):
 * - Sandagiri: the project README and documentation (demo acceptance, infrastructure and business
 *   features), and the hosted site itself, which carries a "Demo environment: not for real bookings" banner.
 * - Manuja: the project README and notes, and the live site.
 * - Tharu FM MCR (demo) (R7, updated 2026-12-09): the current application, an internal MCR system; screenshots from its
 *   anonymized demo environment (see data/case-studies.ts).
 * - NEXORA: the project source, and the hosted portfolio demo (captured 2026-12-22, online bookings disabled).
 * - Pasan Mahela: the project source and the live site (before its public launch; album artwork blurred, see case-studies.ts).
 * Screenshots are genuine captures (2026-12-08; Manuja 2026-12-23), in public/images/work/.
 * Nothing here is invented: no clients, metrics, outcomes or testimonials beyond those records.
 *
 * publication: 'approved' = Kelan confirmed it for the portfolio; 'own' = Kelan's own concept;
 * 'pending' = not cleared (shown only in dev/preview builds, see utils/build.ts).
 * `review` lists points for Kelan to confirm; it is never rendered.
 */
export type Publication = 'approved' | 'pending' | 'own';
export type Theme = 'light' | 'dark' | 'sand';

export interface Shot {
  /** Path without width and extension: `${base}-${w}.{avif,webp}`. */
  base: string;
  widths: number[];
  width: number;
  height: number;
  alt: string;
}

export interface Project {
  slug: string;
  title: string;
  publication: Publication;
  category: string;
  /** Honest status, shown on the card: live, public demo or concept. */
  status: { label: string; tone: 'live' | 'demo' | 'concept' };
  subtitle: string;
  summary: string;
  features: string[];
  stack: string[];
  figure?: { value: string; caption: string };
  link?: { label: string; href: string };
  /** Address shown in the screenshot frame when the capture was not taken at `link` (e.g. a local demo). */
  frameHost?: string;
  /** Internal case study (R5): the card links here instead of to the external site. */
  caseStudy?: string;
  /** `insetRight`: moves the inset to the right corner when the main shot's own title sits bottom left. */
  media: { kind: 'shots'; main: Shot; inset: Shot; insetRight?: boolean } | { kind: 'concept'; caption: string };
  theme: Theme;
  order: number;
  review?: string[];
}

/** NEXORA portfolio demo (online bookings disabled): the only place its address is stored. The real booking website is separate. */
export const NEXORA_URL = 'https://nexora-staging-demo.netlify.app/';

/** Pasan Mahela's website. The private admin panel has its own address, which is never published here. */
export const PASAN_URL = 'https://pasanmusic.com/';

const shot = (base: string, widths: number[], width: number, height: number, alt: string): Shot => ({
  base: `/images/work/${base}`,
  widths,
  width,
  height,
  alt,
});

export const projects: Project[] = [
  {
    slug: 'sandagiri-trading',
    title: 'Sandagiri Trading',
    publication: 'approved',
    category: 'Website & booking platform',
    status: { label: 'Public demo', tone: 'demo' },
    subtitle: 'Automated car wash & automotive services',
    summary:
      'A website and online booking system for a car wash and automotive services business with two branches, Wattala and Kiribathgoda, run from one branch-aware admin console.',
    features: [
      'Guest booking by branch, service, vehicle and time',
      'Server-side capacity checks, so a time is never double-booked',
      'Admin roles for each branch: approvals, schedule and payments',
    ],
    stack: ['Next.js', 'Express', 'PostgreSQL', 'Prisma'],
    figure: { value: '2', caption: 'Branches on one booking system' },
    link: { label: 'Open the demo', href: 'https://sandagiri-web.onrender.com/' },
    caseStudy: '/work/sandagiri-trading/',
    media: {
      kind: 'shots',
      main: shot(
        'sandagiri-home',
        [800, 1200, 1600],
        1600,
        1000,
        'Sandagiri Trading homepage: “A better standard.” beside a silver saloon car',
      ),
      inset: shot(
        'sandagiri-booking',
        [480, 760],
        760,
        418,
        'Booking flow, step 1 of 6: choose a branch, Kiribathgoda or Wattala',
      ),
    },
    theme: 'light',
    order: 2,
    review: [
      'The hosted site is a public demonstration (its banner: “not for real bookings”), so the card says “Public demo”, not live production.',
      'The card opens the case study (/work/sandagiri-trading/); the demo URL is linked from that page, which explains the Render wake-up delay.',
    ],
  },
  {
    slug: 'nexora-gaming-arena',
    title: 'NEXORA Gaming Arena',
    publication: 'approved',
    category: 'Gaming arena & booking',
    status: { label: 'Portfolio demo', tone: 'demo' },
    subtitle: 'PS5, PC, racing & VR · Ragama, Sri Lanka',
    summary:
      'A gaming arena platform with an interactive experience catalogue, a responsive booking journey, pricing calculations and an administration interface. Online bookings are disabled in the demo.',
    features: [
      'Five-step booking journey with free times and prices',
      'Overlapping reservations refused by the database itself',
      'Admin panel for bookings, stations, members and prices',
    ],
    stack: ['React', 'Vite', 'PostgreSQL', 'Netlify'],
    figure: { value: '10+', caption: 'Gaming setups in one arena' },
    link: { label: 'Open the portfolio demo', href: NEXORA_URL },
    caseStudy: '/work/nexora-gaming-arena/',
    media: {
      kind: 'shots',
      main: shot(
        'nexora-home',
        [800, 1200, 1600],
        1600,
        1000,
        'NEXORA Gaming Arena homepage: “Now open in Ragama” over a neon-lit room of gaming PCs, with the portfolio demo notice',
      ),
      inset: shot(
        'nexora-booking',
        [480, 760],
        760,
        387,
        'Booking journey, step 3 of 5: choosing a date, a number of stations and a free start time',
      ),
    },
    theme: 'dark',
    order: 1,
    review: [
      'Portfolio demo with online bookings disabled. The production booking website is separate and not finished.',
    ],
  },
  {
    slug: 'manuja-creator-portfolio',
    title: 'Manuja Creator Portfolio',
    publication: 'approved',
    category: 'Filmmaker portfolio',
    status: { label: 'Live', tone: 'live' },
    subtitle: 'Cinematographer & filmmaker · filmyingx.online',
    summary:
      'A redesigned portfolio for a filmmaker and video editor: title-card typography, a page for every short film, and streamed video the owner publishes without a developer.',
    features: [
      'Film index with a page and streaming player for every short film',
      'Reel edits, before-and-after clips and poster design, each in its own format',
      'Admin media library with bulk video upload and poster management',
    ],
    stack: ['Supabase', 'Bunny Stream', 'Resend', 'Netlify'],
    link: { label: 'Visit the site', href: 'https://filmyingx.online/' },
    caseStudy: '/work/manuja-creator-portfolio/',
    media: {
      kind: 'shots',
      main: shot(
        'manuja-portfolio-home',
        [800, 1200, 1600],
        1600,
        1000,
        'Manuja’s homepage: his name in very large capitals over a portrait of him holding a camera',
      ),
      inset: shot(
        'manuja-portfolio-contact-card',
        [480, 760],
        760,
        388,
        'Contact panel with the heading “Have a story to tell?”',
      ),
      insetRight: true,
    },
    theme: 'dark',
    order: 3,
    review: ['No figure (Kelan, 2026-12-10): developer test counts are not shown as project outcomes.'],
  },
  {
    slug: 'tharu-fm-mcr',
    title: 'Tharu FM MCR (demo)',
    publication: 'own',
    category: 'Tablet management system',
    status: { label: 'Anonymized demo', tone: 'demo' },
    subtitle: 'Internal system · radio master control room',
    summary:
      'An internal system for a radio master control room that manages its shared tablets: who has which tablet, for which channel, and every issue and return.',
    features: [
      'Signed employee QR passes verify who takes a tablet',
      'Tablets issued and returned by QR label or code',
      'Live dashboard, searchable history and admin',
    ],
    stack: ['React', 'Express', 'SQLite'],
    caseStudy: '/work/tharu-fm-mcr/',
    frameHost: 'localhost · demo environment',
    media: {
      kind: 'shots',
      main: shot(
        'tharu-mcr-card',
        [800, 1200, 1600],
        1600,
        1000,
        'THARU MCR Tablet Management System dashboard in its demo environment: tablets currently issued, registered staff and shared tablet pool cards per channel',
      ),
      inset: shot(
        'tharu-mcr-loan',
        [480, 760],
        760,
        377,
        'Active loan found by scanning a tablet QR label, with a Confirm Return button',
      ),
    },
    theme: 'sand',
    order: 4,
    review: [
      'Anonymized showcase (Kelan, 2026-12-10): the real station is never named; the card, case study and site use “Tharu FM MCR (demo)”, status “Anonymized demo”. The real system’s own name is not shown either.',
      'Screenshots: the current app’s anonymized demo environment, 2026-12-09 (fictional THARU channels and staff).',
    ],
  },
  {
    slug: 'pasan-mahela',
    title: 'Pasan Mahela',
    publication: 'approved',
    category: 'Music producer website',
    status: { label: 'Live, pre-launch', tone: 'demo' },
    subtitle: 'Music producer, Sri Lanka · pasanmusic.com',
    summary:
      'A full music website for a Sri Lankan producer, with an interactive player, his Spotify catalogue and listener reviews, plus a private admin panel so he can run it himself.',
    features: [
      'Spotify player that opens under the chosen song, coloured by its cover',
      'Listener reviews that appear only once the client approves them',
      'Admin panel for songs, commercials and reviews, no code needed',
    ],
    stack: ['Astro', 'TypeScript', 'Supabase', 'Netlify'],
    link: { label: 'Visit the site', href: PASAN_URL },
    caseStudy: '/work/pasan-mahela/',
    media: {
      kind: 'shots',
      main: shot(
        'pasan-mahela-home',
        [800, 1200, 1600],
        1600,
        1000,
        'Pasan Mahela’s homepage: his name in very large type across a red and grey sound wave on near-black',
      ),
      inset: shot(
        'pasan-mahela-player-card',
        [480, 760],
        760,
        321,
        'The site’s music player: a deep red glass panel with playback controls and a colourful timeline',
      ),
      insetRight: true,
    },
    theme: 'dark',
    order: 5,
    review: [
      'Live on its own domain, but not publicly launched (hidden from search). Approvals still open: see the case study’s review notes.',
    ],
  },
];

/** Projects allowed in this build, in homepage order. */
export function getFeaturedProjects(showUnpublished: boolean): Project[] {
  return projects.filter((p) => p.publication !== 'pending' || showUnpublished).sort((a, b) => a.order - b.order);
}
