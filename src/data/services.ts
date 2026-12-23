/**
 * Services (2026-12-09). Copy supplied by Kelan (source of truth); do not add skills, results or metrics.
 * Feeds the homepage "What I bring to a project." section, /services/ and the footer's Services list.
 *
 * `stage` is the art-directed picture for a service (blocks/ServiceVisual): a tinted portrait stage holding
 * genuine captures of one case-study project: a phone capture beside a page column, or a wide page column
 * with one detail floating over it. A column stacks whole captures at its own width (nothing is cropped at
 * the sides) and is long enough to run off the bottom of a 3:4 stage, so no empty band is left.
 * The last service has no captures: its stage shows facts already published in the case studies.
 */
import { process } from './process';

/** Line-drawing kinds of the retired placeholder previews (blocks/Schematic.astro, no longer rendered). */
export type Schematic = 'site' | 'app' | 'design' | 'store' | 'care';

export interface StageImage {
  base: string;
  widths: number[];
  width: number;
  height: number;
  /** Empty for captures that only continue the page above them. */
  alt: string;
}

export interface ServiceFacts {
  title: string;
  /** The one figure shown large; it must already appear in a case study. */
  /** Optional headline figure; none is shown since 2026-12-10 (developer test counts are not outcomes). */
  lead?: { value: string; label: string; project: string };
  rows: { project: string; fact: string }[];
}

export interface ServiceStage {
  /** Shown on the stage's tag, e.g. "01 / 05 · Manuja Creator Portfolio". */
  project: string;
  tone: 'rose' | 'sky' | 'sand' | 'sage' | 'ink';
  /** A real mobile capture, shown in a phone frame beside a narrow page column. */
  phone?: StageImage;
  /** Without a phone: one detail of the same project floating over a wide page column. */
  card?: StageImage;
  /** Captures stacked top to bottom, like one long page. */
  column: StageImage[];
  facts?: ServiceFacts;
}

export interface Service {
  id: string;
  title: string;
  /** Homepage row: one short line. */
  summary: string;
  /** /services/: index label, one-line pitch, what the work includes, tools, and where it can be seen. */
  category: string;
  lede: string;
  includes: string[];
  builtWith: string;
  seenIn: { label: string; href: string }[];
  /** /services/ chapter button: "Ask about …". */
  ask: string;
  stage: ServiceStage;
}

const SANDAGIRI = { label: 'Sandagiri Trading', href: '/work/sandagiri-trading/' };
const NEXORA = { label: 'NEXORA Gaming Arena', href: '/work/nexora-gaming-arena/' };
const MANUJA = { label: 'Manuja Creator Portfolio', href: '/work/manuja-creator-portfolio/' };
const THARU_MCR = { label: 'Tharu FM MCR (demo)', href: '/work/tharu-fm-mcr/' };

/** A desktop capture from public/images/work (800/1200/1600 wide, AVIF + WebP). */
const page = (name: string, height: number, alt = ''): StageImage => ({
  base: `/images/work/${name}`,
  widths: [800, 1200],
  width: 1600,
  height,
  alt,
});

/** A real phone capture (1170 × 2532 source, 360/720 wide). */
const phone = (name: string, alt: string): StageImage => ({
  base: `/images/work/${name}`,
  widths: [360, 720],
  width: 1170,
  height: 2532,
  alt,
});

export const servicesIntro =
  'I combine thoughtful design, practical engineering and a problem-solving mindset to turn ideas into digital products that work.';

export const services: Service[] = [
  {
    id: 'web-design',
    ask: 'Ask about web design',
    title: 'Web design',
    summary: 'Clean, responsive websites with a clear visual direction.',
    category: 'Design',
    lede: 'A website that looks like your business and is easy to read on any screen.',
    includes: [
      'Site structure and page hierarchy',
      'Visual direction, type and colour',
      'Responsive, mobile-first layouts',
      'Interaction and motion details',
      'Reviewed with you in the browser',
    ],
    builtWith: 'Designed in the browser; built with React, Next.js or Astro',
    seenIn: [SANDAGIRI, MANUJA],
    stage: {
      project: 'Manuja Creator Portfolio',
      tone: 'rose',
      phone: phone(
        'manuja-portfolio-phone',
        'Manuja site on a phone: the pale contact panel with the heading “Have a story to tell?”, contact links and an enquiry form',
      ),
      column: [
        page(
          'manuja-portfolio-films',
          1000,
          'Manuja site on desktop: an index of short films in large condensed capitals',
        ),
        page('manuja-portfolio-film-page', 522),
        page('manuja-portfolio-services', 1565),
        page('manuja-portfolio-contact', 1000),
      ],
    },
  },
  {
    id: 'full-stack',
    ask: 'Ask about full-stack development',
    title: 'Full-stack development',
    summary: 'Complete web applications, from frontend to database.',
    category: 'Engineering',
    lede: 'One person on both sides of the app, so the interface and the data agree.',
    includes: [
      'Frontends in React and Next.js',
      'APIs with Node.js and Express',
      'Databases: SQLite and PostgreSQL',
      'Staff sign-in and protected admin areas',
      'Integrations such as video hosting and email',
    ],
    builtWith: 'React, Next.js, Node.js, Express, SQL databases',
    seenIn: [NEXORA, SANDAGIRI, THARU_MCR],
    stage: {
      project: 'Tharu FM MCR (demo)',
      tone: 'sky',
      column: [
        page(
          'tharu-mcr-dashboard',
          1306,
          'MCR tablet dashboard in its anonymized demo environment: tablets currently issued, the shared tablet pool by channel and the first tablet cards',
        ),
        page('tharu-mcr-history', 1928),
      ],
      card: {
        base: '/images/work/tharu-mcr-loan',
        widths: [480, 760],
        width: 760,
        height: 377,
        alt: 'Return screen detail: the active loan’s employee, tablet and issue time, above “Confirm return”',
      },
    },
  },
  {
    id: 'ui-ux',
    ask: 'Ask about UI/UX & product design',
    title: 'UI/UX & product design',
    summary: 'Simple interfaces and practical user experiences.',
    category: 'Product',
    lede: 'Flows planned around the task people came to do, then designed screen by screen.',
    includes: [
      'User flows for the key journeys',
      'Information architecture',
      'Wireframes and prototypes',
      'Interface design and states',
      'Clear labels, feedback and error states',
    ],
    builtWith: 'Sketches and prototypes, then the real interface',
    seenIn: [SANDAGIRI, THARU_MCR],
    stage: {
      project: 'Sandagiri Trading',
      tone: 'sand',
      phone: phone(
        'sandagiri-phone',
        'Sandagiri Trading homepage on a phone: a silver saloon car above the headline “A better standard.” and a “Book a service” button',
      ),
      column: [
        page(
          'sandagiri-book-service',
          1000,
          'Booking flow, step 1: choosing a branch and a service, with the six steps shown as a progress bar',
        ),
        page('sandagiri-book-time', 841, 'Booking flow, step 4: a fortnight of dates and the free times for one day'),
        page('sandagiri-services', 1018),
        page('sandagiri-branches', 966),
      ],
    },
  },
  {
    id: 'business-systems',
    ask: 'Ask about business systems',
    title: 'Business systems & automation',
    summary: 'Tools that simplify everyday business operations.',
    category: 'Operations',
    lede: 'Tools shaped around how a team already works, so everyday tasks take fewer steps.',
    includes: [
      'Booking and request systems',
      'Dashboards and admin panels',
      'Multi-branch workflows',
      'QR-based issue and return',
      'Automating repeated steps',
    ],
    builtWith: 'React or Next.js with an Express API and SQL database',
    seenIn: [NEXORA, SANDAGIRI, THARU_MCR],
    stage: {
      project: 'Tharu FM MCR (demo)',
      tone: 'sage',
      column: [
        page(
          'tharu-mcr-admin',
          2639,
          'MCR administration page in its anonymized demo environment: staff and tablets with their channels and QR passes',
        ),
      ],
      card: {
        base: '/images/work/tharu-mcr-qr-pass-sanitized',
        widths: [360, 480],
        width: 480,
        height: 601,
        alt: 'Employee QR pass for a fictional demo staff member, with the QR code and token hidden, and “Copy payload”, “Download PNG” and “Close”',
      },
    },
  },
  {
    id: 'performance-support',
    ask: 'Ask about ongoing support',
    title: 'Performance & ongoing support',
    summary: 'Reliable websites, maintenance and improvements.',
    category: 'Care',
    lede: 'Launch is the middle of the project: the product has to keep working afterwards.',
    includes: [
      'Performance and responsiveness',
      'Deployment and hosting set-up',
      'Automated tests and checks',
      'Backups, maintenance and troubleshooting',
      'Improvements after launch',
    ],
    builtWith: 'Render, Neon, Netlify, or the client’s own environment',
    seenIn: [SANDAGIRI, MANUJA, THARU_MCR],
    stage: {
      project: 'From the case studies',
      tone: 'ink',
      column: [],
      facts: {
        title: 'How the projects run',
        rows: [
          { project: 'Sandagiri Trading', fact: 'Website and API on Render, PostgreSQL on Neon' },
          { project: 'Manuja Creator Portfolio', fact: 'Netlify, with video streamed from Bunny Stream' },
          {
            project: 'Tharu FM MCR (demo)',
            fact: 'Runs in the control room’s local environment, with scheduled backups',
          },
        ],
      },
    },
  },
];

/** /services/ page: technology rows. "usedIn" only names portfolio projects that actually use it. */
export const technologies: { name: string; use: string; usedIn?: string }[] = [
  {
    name: 'React',
    use: 'Interfaces and web apps, with Next.js when pages need a server.',
    usedIn: 'NEXORA, Sandagiri (Next.js), Manuja, Tharu FM MCR',
  },
  { name: 'JavaScript', use: 'The language under all of it, from interface details to build scripts.' },
  {
    name: 'Node.js / Express',
    use: 'APIs, business rules and the jobs that run behind the screen.',
    usedIn: 'NEXORA (Node.js), Sandagiri, Tharu FM MCR',
  },
  {
    name: 'Astro',
    use: 'Fast, content-led websites that ship little JavaScript.',
    usedIn: 'This portfolio, Pasan Mahela',
  },
  {
    name: 'SQLite / PostgreSQL',
    use: 'Chosen by size: local and simple, or relational and shared.',
    usedIn: 'NEXORA and Sandagiri (PostgreSQL), Tharu FM MCR (SQLite)',
  },
];

/**
 * /services/ page: how a project runs. The same delivery steps as the homepage Process (data/process.ts:
 * Discover, Design, Build, Launch), so the wording never contradicts; maintenance is offered separately.
 * No durations: none are confirmed.
 */
export const projectStages: { title: string; summary: string }[] = process
  .slice(0, 4)
  .map(({ title, summary }) => ({ title, summary }));
