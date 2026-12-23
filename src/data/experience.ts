/**
 * Experience & stack (docs/02 §8; rebuilt 2026-12-09). Facts only, each traceable:
 * - Role: `site.role` (confirmed 2026-12-08) and freelance status (`site.availability`).
 * - Projects and roles: `projects.ts` / `case-studies.ts` (Sandagiri: solo designer & full-stack developer;
 *   Manuja: web design & development; Tharu FM MCR (demo): developer; NEXORA: project lead, full-stack development;
 *   Pasan Mahela: full-stack developer, project lead).
 * - Education: Kelan, 2026-12-09 ("Software Engineering and Computer Science undergraduate at SLIIT"); dates 2024 – present
 *   (CV, approved by Kelan 2026-12-11; the only date in this list). Official degree title: NEEDS USER CONFIRMATION.
 * - Stack: the `tech` lists of the case studies, this site's package.json, and the technologies Kelan
 *   named in his service descriptions. Evidence-only since 2026-12-10: MongoDB, WordPress and Elementor were
 *   removed (no portfolio project shows them); re-add only once Kelan confirms active use.
 * No dates, employers, titles or certifications are stated: none are confirmed.
 */
export interface CvRow {
  /** Mono row label (left column); empty continues the previous group. */
  label: string;
  title: string;
  /** Short mono note on the right (no dates: none confirmed). */
  meta?: string;
  body: string;
  /** Case study, when the row is a project. */
  href?: string;
}

export const cv: CvRow[] = [
  {
    label: 'Now',
    title: 'Full-stack developer, freelance',
    meta: 'Open to work',
    body: 'Websites, full-stack applications and practical business systems, taken from the first conversation to launch.',
  },
  {
    label: 'Projects',
    title: 'NEXORA Gaming Arena',
    body: 'Project lead and full-stack development: a website, booking system and admin panel for a gaming arena in Ragama, shown as a portfolio demo.',
    href: '/work/nexora-gaming-arena/',
  },
  {
    label: '',
    title: 'Sandagiri Trading',
    body: 'Solo designer and full-stack developer: a website and booking platform for a car-care business with two branches.',
    href: '/work/sandagiri-trading/',
  },
  {
    label: '',
    title: 'Manuja Creator Portfolio',
    body: 'Web design and development: a cinematic portfolio with a video library the owner runs himself.',
    href: '/work/manuja-creator-portfolio/',
  },
  {
    label: '',
    title: 'Tharu FM MCR (demo)',
    body: 'Developer: an internal system that tracks shared tablets in a radio master control room, shown as an anonymized demo.',
    href: '/work/tharu-fm-mcr/',
  },
  {
    label: '',
    title: 'Pasan Mahela',
    body: 'Full-stack developer and project lead: a music producer’s website with an interactive Spotify player, listener reviews and a private admin panel.',
    href: '/work/pasan-mahela/',
  },
  {
    label: 'Education',
    title: 'Software Engineering & Computer Science',
    meta: 'Undergraduate · 2024 – present',
    body: 'SLIIT, Sri Lanka Institute of Information Technology.',
  },
];

export const stackGroups: { group: string; items: string[] }[] = [
  {
    group: 'Frontend',
    items: ['React', 'Next.js', 'TypeScript', 'JavaScript', 'Astro', 'Tailwind CSS', 'Vite', 'HTML & CSS'],
  },
  { group: 'Backend', items: ['Node.js', 'Express', 'REST APIs', 'Zod', 'JWT', 'Netlify Functions'] },
  { group: 'Databases', items: ['PostgreSQL', 'SQLite', 'Prisma', 'Supabase'] },
  {
    group: 'Tools & infrastructure',
    items: ['Git & GitHub', 'Vitest', 'Playwright', 'Netlify', 'Render', 'Neon', 'Bunny Stream', 'Resend'],
  },
  { group: 'Design', items: ['Interface design', 'Responsive layouts', 'Canvas animation'] },
];

/** Positioning section tech strip (docs/02 §2): the approved About fact "React, Next.js, Node.js and Astro". */
export const techStrip: string[] = ['React', 'Next.js', 'Node.js', 'Astro'];
