/**
 * About (docs/02 §7; rebuilt 2026-12-09). APPROVED COPY (Kelan, 2026-12-10) in Kelan's voice, built only from confirmed facts:
 * name, role (site.ts), freelance + availability (site.ts), SLIIT Software Engineering & Computer Science
 * undergraduate (Kelan, 2026-12-09), and the three portfolio projects (projects.ts).
 * Portrait: Kelan's approved photo (supplied 2026-12-09 as kelan-portrait.webp, a 1254px
 * square PNG; original now in artifacts/private/, not deployed), encoded to AVIF + WebP at 600/900/1254 in public/images/about/. Null shows the placeholder.
 */
export interface AboutFact {
  title: string;
  body: string;
}

export const about = {
  /** First words are set in ink, the rest in the muted tone (reference .dim2 pattern). */
  heading: { strong: 'I’m Kelan.', soft: 'I build software that is plain to use and solid underneath.' },
  lead: 'I’m a full-stack developer and a Software Engineering and Computer Science undergraduate at SLIIT. Alongside my degree I take on freelance work: websites, full-stack applications and the practical systems behind a business, like a booking platform for a car-care company with two branches, or a tablet tracker for a radio control room.',
  facts: [
    { title: 'Studying', body: 'Software Engineering & Computer Science, SLIIT.' },
    { title: 'Working', body: 'Freelance, from first call to launch.' },
    { title: 'Building with', body: 'React, Next.js, Node.js and Astro.' },
    { title: 'Open to', body: 'Freelance work and other opportunities.' },
  ] satisfies AboutFact[],
  /** Approved photo, when one exists: `${base}-${w}.{avif,webp}`. */
  portrait: {
    base: '/images/about/kelan-portrait',
    widths: [600, 900, 1254],
    width: 1254,
    height: 1254,
    alt: 'Portrait of Kelan Parker',
  } as null | Portrait,
};

export interface Portrait {
  base: string;
  widths: number[];
  width: number;
  height: number;
  alt: string;
}

/**
 * Contact panel portrait (2026-12-10): Kelan's second photo, supplied as kelan-portrait2.webp
 * (a 1254px square PNG, untouched; original in artifacts/private/, not deployed), encoded the same way to public/images/contact/. About keeps its own.
 */
export const contactPortrait: null | Portrait = {
  base: '/images/contact/kelan-portrait2',
  widths: [600, 900, 1254],
  width: 1254,
  height: 1254,
  alt: 'Portrait of Kelan Parker',
};
