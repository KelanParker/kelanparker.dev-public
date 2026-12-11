/**
 * FAQ (docs/02 §9; rewritten 2026-12-09). Questions and answers are DRAFT COPY: honest descriptions of
 * how Kelan works, with no fixed prices, delivery times, revision counts, warranties, support periods or
 * payment terms (none are established). No time zone or location is given (Kelan, 2026-12-10).
 * Phase 8 generates the FAQPage JSON-LD from this file, once Kelan approves the answers.
 */
export interface FaqEntry {
  question: string;
  answer: string;
}

export const faq: FaqEntry[] = [
  {
    question: 'How do you price projects?',
    answer:
      'By scope. After a first conversation I write down what will be built and send an estimate for exactly that, so you know what is included before any work starts.',
  },
  {
    question: 'How long does a typical project take?',
    answer:
      'It depends on the size. A small website moves much faster than a booking system with an admin console. You get a realistic timeline with the estimate, and a preview link to follow the work as it lands.',
  },
  {
    question: 'Which technologies do you use?',
    answer:
      'Mostly React and Next.js on the front end, Node.js and Express on the server, and PostgreSQL or SQLite for data. Astro for content-led sites. The project decides, not habit.',
  },
  {
    question: 'Do you offer support after launch?',
    answer:
      'Yes, separately. Every project is delivered with a handover; ongoing maintenance (fixes, updates and improvements once the site is live) is available as a separate arrangement, and we agree what it covers before launch rather than after.',
  },
  {
    question: 'Can we work remotely?',
    answer:
      'Yes. Most of the work happens remotely: we talk by message or on a call, and you follow progress on a preview link in between.',
  },
  {
    question: 'Who owns the code and design?',
    answer:
      'You do, once the project is complete. I hand over the code, the design files and access to the accounts the site runs on. Anything licensed from a third party, such as a font or a paid plugin, keeps its own terms, and I tell you about those up front.',
  },
];
