/**
 * Site-wide facts. Only confirmed values are written as-is; everything else is a visible,
 * bracketed placeholder that the release check (Phase 9) refuses to ship. Never invent values here.
 */
export const PLACEHOLDER = '[pending]';

export const site = {
  /** Confirmed: the approved text wordmark (D13). */
  name: 'Kelan Parker',
  /** Confirmed (hero completion, 2026-12-08): role title. */
  role: 'Full-Stack Developer',
  /** Pending: what Kelan builds, as it appears in the h1 (docs/02 §1). */
  focus: '[websites and web apps]',
  /** Pending: one-sentence value proposition (09 §1 #2). */
  valueProposition: '[pending: value proposition]',
  /**
   * PROFESSIONAL EMAIL: add the address here once its mailbox exists (e.g. on kelanparker.dev). Empty means
   * "not set up yet": the Contact button and footer then point to LinkedIn, the Contact line says the
   * email is coming soon, and no mailto: link exists anywhere. Setting it switches every surface to mailto:.
   */
  email: '' as string,
  /* Location and time zone: removed on Kelan's decision (2026-12-10); never shown on the site. */
  /** Confirmed (2026-12-08): freelancer, open to freelance projects and other professional opportunities. */
  availability: 'Open to freelance projects & other opportunities',
  /** Confirmed (Kelan, 2026-12-09): social links. */
  socials: [
    { label: 'GitHub', href: 'https://github.com/KelanParker' },
    { label: 'LinkedIn', href: 'https://www.linkedin.com/in/kalanapunsara/' },
  ] as { label: string; href: string }[],
  /** Primary navigation (docs/02 §0), in the reference order (docs/18 §2.1). Anchors on the homepage. */
  nav: [
    { label: 'Work', href: '/#work' },
    { label: 'About', href: '/#about' },
    { label: 'Services', href: '/#services' },
    { label: 'Contact', href: '/#contact' },
  ],
  /** Language of the site content. */
  lang: 'en',
  /** Default meta description (2026-12-10), built only from approved content: role, freelance status, services. */
  description:
    'Kelan Parker is a full-stack developer and freelancer who designs and builds websites, web applications, business systems and automation, from the first call to launch.',
} as const;

export type Site = typeof site;
