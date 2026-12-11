/**
 * Process (docs/02 §6, D6 = bento grid). Step names and descriptions are DRAFT COPY describing a
 * typical way of working; Kelan confirms them. No durations are stated anywhere (rebuild 2026-12-09):
 * timings are added only once Kelan confirms real ones.
 * One narrative (2026-12-10): delivery is the first four steps and ends with the handover; Support is
 * ongoing maintenance, available separately (Kelan's wording). /services/ shows the same four steps,
 * read from this file (services.ts `projectStages`), so the two pages cannot drift apart.
 */
export interface ProcessStep {
  title: string;
  summary: string;
  receive: string;
}

export const process: ProcessStep[] = [
  {
    title: 'Discover',
    summary: 'We agree on goals, audience, scope and what a good result looks like.',
    receive: 'A short written brief and plan',
  },
  {
    title: 'Design',
    summary: 'Structure first, then visual direction, reviewed in the browser early.',
    receive: 'Wireframes and key screens',
  },
  {
    title: 'Build',
    summary: 'Built in small, reviewable steps you can follow and comment on.',
    receive: 'A preview link that updates as work lands',
  },
  {
    title: 'Launch',
    summary: 'Final checks, deployment and a careful handover.',
    receive: 'A live site and handover notes',
  },
  {
    title: 'Support',
    summary: 'Fixes, updates and improvements once the site is live, arranged separately.',
    receive: 'Delivery includes the handover; ongoing maintenance is available separately',
  },
];
