/**
 * Case studies (R5/R6, 2026-12-08). One entry per project page at /work/<slug>/, rendered by
 * components/sections/case/CaseStudy.astro. The standard for every featured project: overview, Kelan's
 * contribution, brief, approach, features, a walkthrough of genuine screenshots, verified technology,
 * the external link (top and bottom) and no fabricated metrics or claims. A project gets a page by adding
 * an entry here and `caseStudy` on its card (data/projects.ts).
 *
 * Sources (read-only), Sandagiri: the project README and documentation (demo acceptance, business
 * features, demo infrastructure), the web and API package manifests, and the hosted demo itself. Screenshots: genuine captures of the hosted demo on 2026-12-08 (public pages and the
 * booking flow up to step 4; nothing was submitted). Raw captures: artifacts/work/case/ (git-ignored).
 *
 * Not used, because the records describe them as planned rather than built: GSAP, pg-boss, SMS/email
 * delivery and online payments. No outcomes, client quotes or performance figures exist, so none are shown.
 * Authorship: Kelan confirmed on 2026-12-08 that they designed and built Sandagiri alone.
 *
 * Sources (read-only), Manuja: the project README and notes, the scope line of the project
 * statement (04 Dec 2026; nothing financial is used), and the live site and its published bundle (React 19,
 * Lenis, HLS from Bunny's CDN, Supabase, /.netlify/functions/contact). The production repository is private and
 * not on this machine. Screenshots: the redesigned live site on 2026-12-23, at 1440×900, 390×844 and 390×700.
 * Netlify's "Powered by" badge was blocked, and Manuja's phone number and email are masked. Permission
 * covers the homepage hero screenshot only, with its portrait and small film still (Kelan confirmed, 2026-12-23).
 * None is on record for other portraits, reels (people, brands), film stills and artwork, or posters: never show
 * them until it is. The studio dashboard was captured signed in, with the account's email address masked.
 * Raw captures: artifacts/work/manuja/2026-12-23-safe/ and 2026-12-23-dashboard/ (git-ignored).
 * Sources (read-only), Tharu FM MCR (demo) (updated 2026-12-09): the current version of the original application's
 * local source (client/server package.json, routes, db.js), running locally in its own
 * anonymized demo environment (fictional THARU channels incl. "THARU 4", THR-xxx staff, one shared tablet pool with
 * no per-channel allocation; dedicated demo database). Demo labels changed on 2026-12-11 (Kelan's request); the
 * real records were not touched. Screenshots (2026-12-11): that running demo, 1600 px wide (admin at a 1200
 * viewport, scaled); the employee verified with a signed token via the app's paste fallback, the tablet looked up
 * by code. The pool size is never shown: no totals in the UI, dashboard and admin are cropped partway down the
 * tablet lists, and history only shows the first tablet codes. The internal deployment was not accessed.
 * Sources (read-only), NEXORA (2026-12-22): the project source and the hosted staging site
 * (nothing changed). Shown with the client’s permission. Equipment figures: confirmed by the venue. Screenshots: the portfolio demo on 2026-12-22, with
 * online bookings disabled (Kelan confirmed it; the server refuses them) and the demo's own sample details. Raw captures: artifacts/work/nexora/ (git-ignored).
 * Not claimed, because they are not in use: online payment, SMS/email messages, and online booking for the VR headsets.
 * The real booking website is a separate, future deliverable: never describe it as finished.
 * Sources (read-only), Pasan Mahela (2026-12-23): the project source and README, and the live client preview, where
 * the player, filters and menus were tried at desktop and phone sizes (the contact form was not submitted).
 * Screenshots: that preview on 2026-12-23. Every image request was replaced by a heavily blurred copy during capture,
 * because permission to reproduce the album artwork is not on record; Netlify's badge was hidden. The About portrait
 * and the empty commercial section are not shown. Raw captures: artifacts/work/pasan-mahela/ (git-ignored).
 * Not claimed: a finished launch, form delivery, commercial work, or playback of his own audio files (built, no files yet).
 * Updated the same day for the site at pasanmusic.com: listener reviews, the admin panel and Supabase, checked in the
 * source, its database migration and the live page. The admin panel is private: its address and screens are never shown.
 * The five listener reviews on the live site are placeholders: never present them as testimonials.
 * `review` lists points for Kelan; it is never rendered.
 */
import { NEXORA_URL, PASAN_URL, type Shot } from './projects';

export interface CaseStudy {
  slug: string;
  title: string;
  category: string;
  status: string;
  statusTone: 'live' | 'demo';
  /** Image stage behind screenshots: light tint (default) or dark, for dark sites. */
  stage?: 'light' | 'dark';
  summary: string;
  /** The external link at the top and bottom (live site, public demo or repository). Omit when none is
   *  public yet: no button is rendered, and adding the URL later turns both buttons on. */
  liveUrl?: string;
  /** Text for that link; defaults to "Visit Live Website". */
  linkLabel?: string;
  /** Address shown in the screenshot frames when it differs from the link (e.g. a local run). */
  frameHost?: string;
  facts: { label: string; value: string }[];
  hero: Shot;
  brief: { lede: string; body: string[] };
  /** Kelan's individual contribution (the "My role" chapter). */
  contribution?: { title: string; summary: string; items: string[]; note?: string };
  approach: { title: string; body: string }[];
  /** Optional "Design decisions" chapter. */
  decisions?: { title: string; body: string }[];
  /** Overrides that chapter's label and heading (default "Design decisions"). */
  decisionsHeading?: { label: string; lead: string; em: string };
  features: { title: string; body: string }[];
  walkthroughIntro: string;
  walkthrough: { shot: Shot; title: string; body: string; path?: string; narrow?: boolean }[];
  tech: { group: string; items: string[] }[];
  /** Only for sites that need a hosting note; `short` is the line under the top CTA. */
  hosting?: {
    text: string;
    note: string;
    short: string;
    points?: string[];
    /** Overrides the chapter's label and heading (default "Hosting" / "About the demo"). */
    heading?: { label: string; lead: string; em: string };
  };
  closing: { lead: string; em: string; body: string };
  review?: string[];
}

const shot = (base: string, height1600: number, alt: string, widths = [800, 1200, 1600]): Shot => ({
  base: `/images/work/${base}`,
  widths,
  width: 1600,
  height: height1600,
  alt,
});

export const caseStudies: CaseStudy[] = [
  {
    slug: 'sandagiri-trading',
    title: 'Sandagiri Trading',
    category: 'Website & booking platform',
    status: 'Public demo',
    statusTone: 'demo',
    summary:
      'A website and online booking platform for an automated car wash and automotive services business with two branches in Sri Lanka. Customers request a service online; each branch reviews, schedules and records its bookings from one shared operations console.',
    liveUrl: 'https://sandagiri-web.onrender.com/',
    facts: [
      { label: 'Role', value: 'Solo designer & full-stack developer' },
      { label: 'Year', value: '2026' },
      { label: 'Branches', value: 'Wattala · Kiribathgoda' },
      { label: 'Built with', value: 'Next.js · Express · PostgreSQL' },
    ],
    hero: shot(
      'sandagiri-home',
      1000,
      'Sandagiri Trading homepage: the headline “A better standard.” beside a silver saloon car, with “Book a service” and “Explore services” buttons',
    ),
    brief: {
      lede: 'Sandagiri runs an automated car wash and automotive services from two branches, Wattala and Kiribathgoda. Customers needed a clear way to find the right service and branch, and to book it online.',
      body: [
        'The business offers an automated car wash, promoted around a wash cycle of about six minutes, alongside tyres and batteries, wheel alignment and alloy wheel repairs. The website had to present all of that, and both locations, with a premium feel that still loads quickly on a mid-range phone.',
        'Behind the website, the booking system had to take requests for either branch without ever double-booking a time, and give each branch its own view of approvals, the day’s schedule and payments, without exposing the other branch’s bookings.',
      ],
    },
    contribution: {
      title: 'Solo designer & full-stack developer',
      summary:
        'I designed and built Sandagiri Trading on my own, from the visual direction to the database. No other designer or developer worked on it.',
      items: [
        'UI/UX design',
        'Visual direction and branding implementation',
        'Frontend development',
        'Backend development and API',
        'Multi-branch management',
        'Booking system',
        'Admin console',
      ],
    },
    approach: [
      {
        title: 'An editorial, automotive look',
        body: 'Dark, cinematic sections, large type and a single red accent give the services a premium presence. The site was built to stay quick and accessible on mid-range phones.',
      },
      {
        title: 'A booking is a request, not a promise',
        body: 'Every step of the six-step flow says plainly that the branch confirms a booking before it is final, and that a time is not held until the request is sent.',
      },
      {
        title: 'Capacity enforced on the server',
        body: 'The API works out availability and enforces each branch’s capacity, so customers only see genuinely free times and the same time cannot be booked twice, even with repeated submissions. Database tests cover the boundaries, overlaps and repeats.',
      },
      {
        title: 'One console, scoped by branch',
        body: 'Only the API touches the database, and it enforces every permission. A branch manager sees only their own branch; a Super Admin sees both. Another branch’s booking simply reads as not found.',
      },
    ],
    features: [
      {
        title: 'Multi-branch management',
        body: 'Two branches with their own addresses, opening hours, directions and WhatsApp contact, and their own list of services bookable online. Staff accounts belong to a branch, and each branch works only with its own bookings.',
      },
      {
        title: 'Automated car wash booking',
        body: 'The automated wash has its own section on the homepage, with the six-minute cycle and a direct “Book a wash” button. Car Wash is bookable online alongside tyres, batteries, alloy wheels and wheel alignment.',
      },
      {
        title: 'Service discovery',
        body: 'The homepage explains each service and which branch offers it. In the booking flow, each service asks only for the vehicle details it needs: a tyre size for tyres, a make and model for batteries.',
      },
      {
        title: 'Guided six-step booking',
        body: 'Branch, service, vehicle, date and time, details, review. The customer receives a booking reference and can follow its status under “Your bookings” in the same browser, through a secure cookie and without an account.',
      },
      {
        title: 'Booking management',
        body: 'Managers approve requests or reject them with a required reason. Staff work from a day view, add walk-in and phone bookings, check customers in and complete visits. Reschedules and cancellations follow the branch’s rules, and some moves need a second administrator’s approval.',
      },
      {
        title: 'Payments and accountability',
        body: 'Staff set the amount and record payments; refunds are recorded by a Super Admin only, and no money moves through the system. Every booking keeps a payment ledger, a status history and an activity log of who did what.',
      },
    ],
    walkthroughIntro:
      'Captured from the hosted demo: the public website first, then the booking flow, then the staff side.',
    walkthrough: [
      {
        shot: shot(
          'sandagiri-wash',
          900,
          'Automated car wash section: “A cleaner car in 6 minutes.” beside a car in a wash tunnel, with “How it works” and “Book a wash” buttons',
        ),
        title: 'The automated wash',
        body: 'The car wash gets its own chapter on the homepage: the six-minute cycle, what the wash promises, and a direct route into booking.',
      },
      {
        shot: shot(
          'sandagiri-services',
          1018,
          'Services section: “Precision in every detail.” listing tyres and batteries, wheel alignment, and alloy wheels and repairs, beside workshop photographs',
        ),
        title: 'Services at a glance',
        body: 'Tyres and batteries, wheel alignment, and alloy wheels and repairs, each with one clear sentence, so customers know what to book before they start.',
      },
      {
        shot: shot(
          'sandagiri-branches',
          967,
          'Branches section: “Two locations. One standard.” with cards for Wattala and Kiribathgoda showing address, opening hours, services, and Contact Branch and Get Directions buttons',
        ),
        title: 'Two branches, one standard',
        body: 'Both locations side by side, with address, hours, the services each offers, WhatsApp contact and directions. The site labels its branch photos as illustrative.',
      },
      {
        shot: shot(
          'sandagiri-book-service',
          1000,
          'Booking flow, step 2 of 6: choosing a service at the Wattala branch, with Car Wash selected and a “Your selection” summary; a banner reads “Demo environment: not for real bookings”',
        ),
        title: 'Choosing a service',
        body: 'Step 2 of 6. Services are listed for the chosen branch, each with the details it will ask for, while the summary keeps every choice in view. The demo banner states that the values are examples.',
      },
      {
        shot: shot(
          'sandagiri-book-time',
          841,
          'Booking flow, step 4: a fortnight of dates and the free times for Thursday 10 December, with 10:00 selected; the summary notes the time is not held until the request is accepted',
        ),
        title: 'Only free times appear',
        body: 'Step 4. Dates and times come from the server’s capacity rules, in the branch’s local time. The summary reminds the customer that the time is not held until the branch accepts the request.',
      },
      {
        shot: shot(
          'sandagiri-admin-login',
          1000,
          'Branch operations sign-in page: “Sandagiri Operations” on the left and a staff sign-in form with Login ID and Password on the right',
        ),
        title: 'Branch operations',
        body: 'Staff sign in to a separate operations console, with accounts created by an administrator. The bookings, day view and payment screens sit behind this sign-in and are not shown here.',
      },
    ],
    tech: [
      { group: 'Website', items: ['Next.js (App Router)', 'React', 'TypeScript', 'Tailwind CSS'] },
      { group: 'API', items: ['Node.js', 'Express 5', 'Zod schemas shared with the website', 'Helmet'] },
      { group: 'Data', items: ['PostgreSQL', 'Prisma'] },
      {
        group: 'Security',
        items: [
          'Argon2 password hashing',
          'Two-step sign-in (TOTP)',
          'Cloudflare Turnstile',
          'Rate limits',
          'Branch-scoped permissions',
        ],
      },
      { group: 'Testing', items: ['Vitest', 'Playwright on desktop and phone sizes'] },
      { group: 'Demo hosting', items: ['Render (website and API)', 'Neon (PostgreSQL)'] },
    ],
    hosting: {
      text: 'The live demo is hosted on Render. After periods of inactivity, the hosting service may need time to wake up before the website becomes available. Once active, you can explore the booking experience normally.',
      note: 'It is a public demonstration: the services, times and rules are example values, customers are fictional, and no messages are sent.',
      short: 'Public demo: it may take a minute to wake',
    },
    closing: { lead: 'See it', em: 'running', body: 'Walk through the booking flow yourself on the hosted demo.' },
    review: [
      'Admin console screenshots need a demo staff sign-in; not captured (credentials were not opened). Supply screenshots or approve a capture.',
      'No timeline, client quote or outcome is shown: none is recorded.',
    ],
  },
  {
    slug: 'nexora-gaming-arena',
    title: 'NEXORA Gaming Arena',
    category: 'Gaming Arena Website & Booking Management System',
    status: 'Portfolio demo',
    statusTone: 'demo',
    stage: 'dark',
    summary:
      'A modern gaming arena platform for NEXORA in Ragama, Sri Lanka, featuring an interactive gaming experience catalogue, a responsive booking journey, pricing calculations and an administration interface.',
    liveUrl: NEXORA_URL,
    linkLabel: 'Open Portfolio Demo',
    facts: [
      { label: 'Role', value: 'Project Lead · Full-Stack Development' },
      { label: 'Year', value: '2026' },
      { label: 'Location', value: '110C/1/1, Thewatta Rd, Ragama, Sri Lanka' },
      { label: 'Built with', value: 'React · Node.js · PostgreSQL' },
    ],
    hero: shot(
      'nexora-home',
      1000,
      'NEXORA Gaming Arena homepage: “Now open in Ragama” over a neon-lit room of gaming PCs, with a notice reading “Portfolio demo: online bookings disabled”',
    ),
    brief: {
      lede: 'NEXORA is a gaming arena in Ragama with more than ten setups: three high-end PCs, five PlayStation 5 setups, a car racing simulator, and VR with a Meta Quest headset and PS5 VR.',
      body: [
        'The website had to do two jobs. First, announce the arena’s grand opening on 19 December 2026 and show new visitors what they can play, where it is and how to get there. Then, let them reserve a station without calling ahead.',
        'Behind it, the arena needed one dependable record of who has which station and when. PlayStation is priced by players and hours, PCs by packages and racing by the minute, and online bookings, walk-ins and phone bookings would all compete for the same few stations.',
      ],
    },
    contribution: {
      title: 'Project Lead · Full-Stack Development',
      summary:
        'I led the project and built the NEXORA website and the booking system behind it: the public pages, the booking flow, the API, the database and the admin panel.',
      items: [
        'Landing page and motion',
        'Responsive front end',
        'Five-step booking flow',
        'API and business rules',
        'Database design',
        'Member accounts',
        'Admin panel',
        'Automated testing',
      ],
      note: 'The landing page follows visual references prepared for the project. NEXORA supplied the equipment details, prices and booking rules. The room and equipment pictures on the site are concept renders, not photographs of the venue.',
    },
    approach: [
      {
        title: 'The feel of the arena',
        body: 'Near-black backgrounds, purple and cyan neon light, and wide italic headings with a chrome finish. Motion is short, and the site shows everything at once to visitors who ask for reduced motion.',
      },
      {
        title: 'Answers first, then booking',
        body: 'The landing page runs in the order a new visitor asks: what is it, what can I play, what is inside, where is it. Booking, booking status and memberships have their own pages.',
      },
      {
        title: 'Booking on a phone',
        body: 'The menu opens full screen with large links. In the booking flow, choices become big tappable tiles, and the Back and Continue buttons stay at the bottom of the screen.',
      },
      {
        title: 'One system for web and desk',
        body: 'The system puts online bookings, desk bookings, walk-ins and maintenance through the same API and the same record of who holds each station, so the website and the front desk work from the same picture.',
      },
    ],
    decisionsHeading: { label: 'Challenges & decisions', lead: 'Challenges and', em: 'decisions' },
    decisions: [
      {
        title: 'Two people, one station',
        body: 'Checking for a free time before saving is not enough when two people press the button together. A rule in PostgreSQL itself refuses overlapping reservations for one station, whatever the application does.',
      },
      {
        title: 'Friends who want to play together',
        body: 'A group can reserve several stations of the same kind at once. They are saved in a single step: every station is booked, or none is, so nobody arrives to find half a booking.',
      },
      {
        title: 'Three ways to charge',
        body: 'The pricing rules live in code shared by the browser and the server. The customer sees the price as they choose; the server works it out again and refuses a booking whose price no longer matches.',
      },
      {
        title: 'A demo that cannot take a booking',
        body: 'Hiding a button is not enough on a public link. In the demo the server itself refuses every booking a visitor sends, and it runs on its own database of invented records, apart from any real one.',
      },
    ],
    features: [
      {
        title: 'Gaming experiences',
        body: 'PS5 multiplayer, high-end PCs, the racing simulator and VR each have a card with what to expect and a direct link into booking.',
      },
      {
        title: 'The arena at a glance',
        body: 'An equipment board gives the confirmed numbers: more than ten setups, with three PCs, five PlayStation 5 setups, one racing simulator, and VR with Meta Quest and PlayStation VR.',
      },
      {
        title: 'Five-step booking',
        body: 'Experience, session, time, details, review, with the price worked out along the way. In the portfolio demo, sample details are filled in and the journey ends at the review: no booking can be submitted. No payment is taken online.',
      },
      {
        title: 'Free times and station counts',
        body: 'Start times come from the server, inside the arena’s opening hours, up to 30 days ahead. Each one shows how many stations are free for the length of session chosen. In the demo, the bookings behind them are invented.',
      },
      {
        title: 'Booking status and memberships',
        body: 'The system can look up a booking by its reference and mobile number, and gives members an account for prepaid PlayStation hours, game credits and referral rewards. New accounts are switched off in the demo.',
      },
      {
        title: 'Admin panel',
        body: 'Ten sections: overview, bookings, new booking, stations, members, prices, settings, messages, activity history and backups. Staff and owners have different access; activity history and backups are for owners only.',
      },
    ],
    walkthroughIntro:
      'Captured from the portfolio demo on 22 December 2026, with online bookings disabled: the landing page, the booking journey and the phone layout. The guest details are the demo’s own samples. The admin panel is for staff, so its screens are not shown.',
    walkthrough: [
      {
        shot: shot(
          'nexora-experiences',
          1044,
          'Experiences section: “Next level gaming experiences” with four cards for PS5 multiplayer, high-end PC gaming, the professional racing simulator and VR gaming',
        ),
        title: 'Choose an experience',
        body: 'Four ways to play, side by side. Each card opens the booking page for that experience.',
      },
      {
        shot: shot(
          'nexora-arena',
          1000,
          'The Arena section: “Inside the NEXORA Arena” with an equipment board listing 10+ gaming setups, 3 high-end gaming PCs, 5 PlayStation 5 setups, 1 racing simulator and VR, beside renders of the room',
        ),
        title: 'Inside the arena',
        body: 'The equipment board states what is really there, using the numbers confirmed by the venue, beside concept renders of the room.',
      },
      {
        shot: shot(
          'nexora-book-experience',
          1156,
          'Booking journey, step 1 of 5: a “Portfolio demo” notice saying online bookings are disabled, above cards for PlayStation 5, PC gaming, the racing simulator and VR gaming with their station counts and starting prices',
        ),
        title: 'Start the booking journey',
        body: 'Step 1 of 5. The notice says first that online bookings are disabled. Each experience shows its stations and starting price; VR has no online price yet.',
        path: '/book',
      },
      {
        shot: shot(
          'nexora-book-time',
          1044,
          'Booking journey, step 3 of 5: Thursday 24 December, two stations and a 1:00 PM start selected, with the number of free stations under every start time and a running total of Rs. 2,400',
        ),
        title: 'Pick a free time',
        body: 'Step 3. Every start time shows how many stations are free. This example uses two stations, and the summary keeps the choices and the total in view.',
        path: '/book',
      },
      {
        shot: shot(
          'nexora-book-review',
          1106,
          'Booking journey, step 5 of 5: “Review your session” with a notice that nothing has been booked or saved, above the service, date, time, stations, sample guest details and a total of Rs. 2,400',
        ),
        title: 'Review, and the end of the demo',
        body: 'Step 5. Everything on one card, with the total. The demo stops here: there is no confirm button, and the page says that nothing has been booked or saved.',
        path: '/book',
      },
      {
        shot: shot(
          'nexora-phones',
          1092,
          'Three phone screens side by side: the NEXORA homepage, the full-screen menu, and the booking step for choosing players and duration',
        ),
        title: 'On a phone',
        body: 'Three captures side by side: the homepage, the full-screen menu, and the session step, with the price and the Continue button within reach of a thumb.',
      },
      {
        shot: shot(
          'nexora-location',
          867,
          'Location and contact section: “Find us at Ragama” with the address, phone number and Instagram, beside an illustrated map and storefront',
        ),
        title: 'Find the arena',
        body: 'Address, phone and Instagram beside an illustrated map. “Get directions” opens the address in Google Maps.',
      },
    ],
    tech: [
      { group: 'Website', items: ['React 19', 'Vite', 'JavaScript', 'Plain CSS', 'GSAP animation'] },
      { group: 'API', items: ['Node.js', 'Netlify Functions', 'Scheduled job for no-shows'] },
      { group: 'Data', items: ['PostgreSQL', 'SQL migrations', 'Database-level overlap rule'] },
      {
        group: 'Security',
        items: ['Staff and owner roles', 'Optional two-step sign-in', 'Rate limits', 'Activity log'],
      },
      { group: 'Testing', items: ['Node.js test runner', 'Tests against a real PostgreSQL', 'Browser tests'] },
      { group: 'Demo hosting', items: ['Netlify', 'Isolated demonstration database'] },
    ],
    hosting: {
      heading: { label: 'Outcome', lead: 'Outcome and', em: 'next steps' },
      short: 'Portfolio demo: online bookings are disabled',
      text: 'The portfolio demo is complete. Visitors can explore the website and walk through the booking experience, but online bookings are disabled: it does not accept customers or process real reservations.',
      points: [
        'Visitors cannot submit real bookings through the portfolio demo.',
        'The demo uses its own isolated demonstration database, filled with invented records.',
        'Online payment and SMS or email messages are not connected, and the VR headsets have no online price yet.',
        'Next: the real booking website for the arena. It is a separate, future deliverable and is not finished.',
      ],
      note: 'No visitor, booking or revenue figures are shown, because none have been supplied.',
    },
    closing: {
      lead: 'See it',
      em: 'running',
      body: 'Explore the arena and walk through the booking steps in the portfolio demo. Online bookings are disabled there.',
    },
    review: [
      'Role “Project Lead · Full-Stack Development” (Kelan, 2026-12-22). Design is not claimed: the page follows supplied visual references.',
      'When the separate production website is live: review the address (NEXORA_URL in projects.ts), the status and this page’s outcome text.',
    ],
  },
  {
    slug: 'manuja-creator-portfolio',
    title: 'Manuja Creator Portfolio',
    category: 'Filmmaker portfolio',
    status: 'Live',
    statusTone: 'live',
    stage: 'dark',
    summary:
      'A cinematic portfolio for Manuja, an independent filmmaker and video editor in Colombo, Sri Lanka. The redesigned site gives every short film its own page, streams films, reels and edits in place, and lets Manuja publish new work through a private studio admin.',
    liveUrl: 'https://filmyingx.online/',
    facts: [
      { label: 'Role', value: 'Web design & development' },
      { label: 'Year', value: '2026' },
      { label: 'Client', value: 'Manuja, filmmaker & editor' },
      { label: 'Built with', value: 'React · Supabase · Bunny Stream' },
    ],
    hero: shot(
      'manuja-portfolio-home',
      1000,
      'Manuja’s homepage: his name in very large capitals over a portrait of him holding a camera, with a short introduction and a “Now showing” film card',
    ),
    brief: {
      lede: 'Manuja is an independent filmmaker and video editor. The portfolio needed to feel like the work itself, cinematic and dark, with every film and edit watchable without leaving the site.',
      body: [
        'The agreed scope was the design and development of the portfolio website, with a responsive build of every page and section. The project later grew to include a private studio admin, so new work can be published without a developer.',
        'The first version opened with a long, scroll-driven camera sequence. The redesign is more direct: one strong photograph, the name, and the work a single scroll away. The work itself comes in very different shapes, landscape films, vertical reels, before-and-after edits and posters, so each still needed its own presentation.',
      ],
    },
    contribution: {
      title: 'Web designer & developer',
      summary:
        'I designed and built the website and its studio admin, and set up how it is delivered: hosting, video streaming, email and automated testing.',
      items: [
        'UI/UX and visual design',
        'Redesign of the public site',
        'Film pages and video player',
        'Video streaming integration',
        'Studio admin and media library',
        'Contact form and email delivery',
        'Hosting and deployment',
        'Automated testing',
      ],
      note: 'The films, edits, photographs and posters shown on the site are Manuja’s own work.',
    },
    approach: [
      {
        title: 'The work comes first',
        body: 'The featured film follows directly after the hero, and a “Now showing” card plays it from the first screen. A visitor can be watching within one click of arriving.',
      },
      {
        title: 'Video that streams',
        body: 'Every film and edit plays through Bunny Stream as adaptive (HLS) video, and the video CDN only serves the site’s own domain. Reels load a short moving preview only when a visitor points at them.',
      },
      {
        title: 'Publishing without a developer',
        body: 'A studio admin on Supabase holds a media library: Manuja uploads videos, organises them into projects, manages poster designs and publishes when ready. Bulk upload turns each video file into its own draft project.',
      },
      {
        title: 'Enquiries that arrive',
        body: 'The contact form posts to a Netlify Function that sends each enquiry by email through Resend from the site’s verified domain. Delivery was confirmed end to end before the first launch.',
      },
    ],
    decisions: [
      {
        title: 'A title-card identity',
        body: 'Near-black backgrounds, warm off-white type and a single red accent. Heavy condensed capitals set names and film titles like title cards, so the typography carries the mood and the footage supplies the colour.',
      },
      {
        title: 'Details from the edit suite',
        body: 'A running timecode in the hero, a red recording dot, and runtimes and resolutions in monospaced type. They borrow from a camera display and also tell visitors how long each piece is.',
      },
      {
        title: 'Each format in its own shape',
        body: 'Short films are a numbered index, reels sit in a row of vertical cards, before-and-after clips have their own row, and posters form a grid. One template would have flattened the differences.',
      },
      {
        title: 'Motion that can be turned off',
        body: 'Smooth scrolling, the running timecode and the moving previews all stop when a visitor’s device asks for reduced motion. The content stays the same.',
      },
    ],
    features: [
      {
        title: 'Film index and film pages',
        body: 'Five short films in a numbered list. Pointing at one dims the others and brings up a still. Each opens a page with its runtime, format, player and a link to the next film.',
      },
      {
        title: 'Full-screen player',
        body: 'Films play over the page with a strip of the other films below. Arrow keys move between them, Escape closes the player, and focus returns to where the visitor was.',
      },
      {
        title: 'Streamed video playback',
        body: 'Adaptive HLS streaming from Bunny Stream, so quality follows the visitor’s connection, and restricted to the site’s own domain.',
      },
      {
        title: 'Reels, edits and posters',
        body: 'Reel edits and “See the difference” before-and-after clips in scrolling rows, a raw-footage edit, and a poster gallery with its own viewer.',
      },
      {
        title: 'Studio admin and media library',
        body: 'Sign-in for the owner, video upload to Bunny Stream, bulk upload with one draft project per file, publishing, poster design management, and tools to tidy records that no longer match the video library.',
      },
      {
        title: 'Contact form with email delivery',
        body: 'Name, email, project type (short film and narrative, commercial or brand story, other creative collaboration) and message, delivered to Manuja by email.',
      },
    ],
    walkthroughIntro:
      'Captured from the redesigned live site on 23 December 2026. The screenshots show the interface; Manuja’s client reels and posters are described here but not reproduced.',
    walkthrough: [
      {
        shot: shot(
          'manuja-portfolio-films',
          1000,
          'Short films index on Manuja’s site: five numbered titles in large condensed capitals, each with its runtime and resolution',
        ),
        title: 'Short films as title cards',
        body: 'Five films in a numbered list, each set in large condensed capitals with its runtime and resolution. Each title opens that film’s own page.',
      },
      {
        shot: shot(
          'manuja-portfolio-film-page',
          522,
          'Top of the film page for Silent Hours: the title in very large capitals above its runtime, 01:06, and format, 1080p 16:9',
        ),
        title: 'A page for every film',
        body: 'Each short film has its own address to share, with its title, runtime and format above a full-width player, and the next film at the end.',
        path: '/work/silent-hours',
      },
      {
        shot: {
          base: '/images/work/manuja-portfolio-services',
          widths: [800, 1200],
          width: 1200,
          height: 1174,
          alt: 'Detail of the About section: a short introduction above a list of six services, each with a few words of explanation',
        },
        title: 'Services in plain words',
        body: 'Six services in a simple list, from cinematography to poster design, each explained in a few words. On the site this sits beside a portrait, which is left out of this detail.',
        narrow: true,
      },
      {
        shot: shot(
          'manuja-portfolio-contact',
          1000,
          'Contact section on a pale panel: the heading “Have a story to tell?”, contact links with the phone number and email address hidden, and an enquiry form',
        ),
        title: 'A change of tone to close',
        body: 'The page turns from black to a pale panel, so the invitation to get in touch stands out. Manuja’s phone number and email address are hidden in this capture.',
      },
      {
        shot: shot(
          'manuja-portfolio-mobile',
          728,
          'Four phone screens: the services list, the open menu, the four production steps, and the enquiry form with the footer',
        ),
        title: 'Reworked for phones',
        body: 'Navigation moves into a compact menu, the production steps sit two by two, and the services list and enquiry form use the full width. With no hover on a phone, the film index shows a large still for each film.',
      },
      {
        shot: shot('manuja-portfolio-admin', 1000, 'Studio admin sign-in page with email and password fields'),
        title: 'Studio admin',
        body: 'The owner signs in to manage the media library. Everything else in the studio sits behind this sign-in.',
        path: '/admin',
        narrow: true,
      },
      {
        shot: shot(
          'manuja-portfolio-dashboard',
          750,
          'Studio admin dashboard: totals for projects, published and drafts, a row of video status counts, a “Needs attention” panel and a list of recent activity',
        ),
        title: 'The production dashboard',
        body: 'The first screen after signing in counts projects, published work and drafts, and shows the state of every video: live on Bunny Stream, ready, processing or failed. Anything that needs attention is listed beside recent activity, and the menu leads to projects, the video library, poster designs, categories and settings. The account’s email address is hidden in this capture.',
        path: '/admin',
      },
    ],
    tech: [
      { group: 'Website', items: ['React 19', 'Vite', 'Lenis smooth scrolling'] },
      { group: 'Video', items: ['Bunny Stream', 'HLS adaptive streaming', 'Domain-restricted playback'] },
      { group: 'Content & admin', items: ['Supabase database', 'Supabase sign-in', 'Supabase storage'] },
      { group: 'Email', items: ['Netlify Functions', 'Resend, from a verified domain'] },
      { group: 'Hosting', items: ['Netlify'] },
    ],
    closing: { lead: 'See it', em: 'live', body: 'Watch the films and edits on Manuja’s live site.' },
    review: [
      'Role reads “Web design & development” (the project statement’s scope: design and development). If you worked alone, as on Sandagiri, it can say “Solo designer & developer”.',
      'Test counts removed from the page (Kelan, 2026-12-10): developer metrics are not shown as outcomes.',
      'Redesign (2026-12-23): the dashboard overview was checked signed in; the other admin screens, Resend and automated testing were not; their wording is carried over from the first version.',
    ],
  },
  {
    slug: 'tharu-fm-mcr',
    title: 'Tharu FM MCR (demo)',
    category: 'Tablet management system',
    status: 'Anonymized demo',
    statusTone: 'demo',
    // No public demo yet: a sanitized Netlify demo is planned. Add its URL here (with linkLabel
    // 'View public demo') and the top and bottom buttons appear.
    frameHost: 'localhost · demo environment',
    summary:
      'An anonymized demo of an internal tablet-management system built for a radio master control room. Staff verify who is taking a tablet with a signed employee QR pass, issue and return tablets by scanning or typing their codes, and see live which tablets are out and with whom.',
    facts: [
      { label: 'Role', value: 'Developer' },
      { label: 'Setting', value: 'Radio master control room (anonymized)' },
      { label: 'Tablets', value: 'Shared between channels' },
      { label: 'Built with', value: 'React · Express · SQLite' },
    ],
    hero: shot(
      'tharu-mcr-dashboard',
      1306,
      'MCR tablet dashboard in the demo environment: tablets currently issued and registered staff, shared tablet pool cards per channel, and the first tablet cards with their status and custodian',
    ),
    brief: {
      lede: 'The master control room shares a small pool of tablets between the staff of several radio channels. Knowing who had which tablet, and since when, depended on people remembering.',
      body: [
        'The tablets are allocated by channel and shared across shifts, so the same tablets pass through many hands.',
        'The system had to make every handover reliable without slowing the room down: confirm who is taking a tablet, record exactly which tablets they took, close each loan when the tablet comes back, and keep a history the team can check later.',
      ],
    },
    contribution: {
      title: 'Developer',
      summary: 'I built the system for the MCR: the web app used at the desk, the API and the database behind it.',
      items: [
        'Issue and return workflow',
        'Signed employee QR passes',
        'Tablet QR labels and lookup',
        'Live dashboard by channel',
        'History, filters and activity log',
        'Admin tools and backups',
      ],
    },
    approach: [
      {
        title: 'Verify the person first',
        body: 'Every issue starts with the employee’s QR pass, so a tablet is always recorded against a verified person. Tablets are then added by scanning their QR labels or typing their codes.',
      },
      {
        title: 'Passes that cannot be made up',
        body: 'An employee’s QR pass holds a token signed by the server (JWT), not just an ID. The server checks the signature before it accepts who is at the desk.',
      },
      {
        title: 'The server keeps loans consistent',
        body: 'The API refuses to issue a tablet that is already out, names the tablet in the refusal, and closes a loan only against its open record. Every issue and return lands in the history and the activity log.',
      },
      {
        title: 'Organised around channels',
        body: 'Every staff member belongs to a channel, so the dashboard can show which tablets each channel’s staff hold and what is available right now, and every record carries its channel.',
      },
    ],
    features: [
      {
        title: 'QR employee verification',
        body: 'Admins generate a signed QR pass for each employee. Scanning it at the issue screen verifies the signature and shows the verified custodian, with their ID and channel. A signed token can also be pasted if a camera is not available.',
      },
      {
        title: 'Tablet QR labels',
        body: 'Each tablet has its own QR label. On the return screen, scanning it finds the tablet’s active loan: who has it, which channel it belongs to and when it was issued.',
      },
      {
        title: 'Issue and return tracking',
        body: 'One person can take several tablets in a single, confirmed issue. A tablet that is already out cannot be issued again, and a return closes exactly that loan.',
      },
      {
        title: 'Manual fallback',
        body: 'When a label will not scan, the tablet code can be typed: added to an issue, or looked up on the return screen.',
      },
      {
        title: 'Live dashboard',
        body: 'The dashboard refreshes every ten seconds with what is currently issued, the tablets each channel’s staff hold, and a card per tablet showing its current custodian and issue time.',
      },
      {
        title: 'History, administration and backups',
        body: 'History can be searched by name, ID, tablet or channel and filtered by issued or returned. The activity log records each action. Admins manage staff and tablets with their channels and QR codes, and export or import backups.',
      },
    ],
    walkthroughIntro:
      'Captured from the current version of the application running in its demo environment. The demo is anonymized: the channel names and staff are fictional stand-ins, and no operational data appears. The employee was verified with a signed token, using the app’s paste fallback, and the tablet was looked up by its code.',
    walkthrough: [
      {
        shot: shot(
          'tharu-mcr-issue',
          1238,
          'Issue Tablets screen after employee verification: a verified custodian with ID THR-012 and their channel, and tablet TAB003 queued for checkout',
        ),
        title: 'Issue: verify, then select',
        body: 'The employee’s signed QR pass is scanned and verified first. The selected tablets are listed for review before the issue is confirmed.',
        path: '/issue',
      },
      {
        shot: shot(
          'tharu-mcr-return',
          1024,
          'Return Tablet screen after a tablet lookup: the active loan for TAB003, with the custodian, their ID, the channel and the issue time, and a Confirm Return button',
        ),
        title: 'Return: scan the tablet',
        body: 'Scanning the tablet’s label, or typing its code, brings up its active loan, so the return is recorded against the right person.',
        path: '/return',
      },
      {
        shot: shot(
          'tharu-mcr-history',
          1928,
          'Transaction History with search, All, Issued and Returned filters, and records showing tablet, channel, employee, issue and return times and status',
        ),
        title: 'History',
        body: 'A searchable ledger of every issue and return, filterable by status, with each record’s channel and custodian ID.',
        path: '/history',
      },
      {
        shot: shot(
          'tharu-mcr-admin',
          2639,
          'Administration page: employees with IDs and channels, tablets with channels, QR buttons for each, and Export Backup and Import Backup',
        ),
        title: 'Administration',
        body: 'Staff and tablets are registered with their channels, each with a QR code to print. Backups are exported and imported from the same page.',
        path: '/admin',
      },
      {
        shot: shot(
          'tharu-mcr-employee-qr-sanitized',
          1000,
          'Employee QR dialog for a generated signed QR pass, with the QR code and token hidden, and download and close buttons',
        ),
        title: 'Employee QR pass',
        body: 'Generated on request from a signed token, ready to download and print.',
        path: '/admin',
      },
    ],
    tech: [
      {
        group: 'Client',
        items: ['React 19', 'Vite', 'Tailwind CSS 4', 'React Router', 'In-browser QR scanning and QR generation'],
      },
      {
        group: 'Server',
        items: [
          'Node.js',
          'Express 5',
          'SQLite (better-sqlite3)',
          'Signed QR passes (JWT)',
          'Scheduled backups (node-cron)',
        ],
      },
    ],
    hosting: {
      heading: { label: 'Deployment', lead: 'Deployment and', em: 'context' },
      short: 'Internal system: about the screenshots',
      text: 'The real system is used internally by a radio master control room and runs on its local environment, so it is not publicly reachable. To keep that station anonymous, this page presents it as Tharu FM MCR: the same application running in a separate demo environment, with fictional channels and staff. Tharu FM is not a real organization.',
      points: ['A public demo is not available yet.'],
      note: 'No internal addresses, staff details or operational data appear on this page.',
    },
    closing: {
      lead: 'Built for the',
      em: 'control room',
      body: 'A small, dependable tool for a busy room: every tablet accounted for, every handover recorded.',
    },
    review: [
      'Anonymized 2026-12-10 (Kelan): the real station, its channel names and the original project codename are not shown; the showcase identity is “Tharu FM MCR (demo)”. Route renamed to /work/tharu-fm-mcr/; screenshots renamed tharu-mcr-* (2026-12-10).',
      'Role: the records show you as developer; confirm whether anyone else worked on it, and adjust.',
      'No external link: a public demo is not live yet. Add liveUrl + linkLabel when it is.',
      'Status reads “Anonymized demo”. The screenshots show the app’s own anonymized demo branding (THARU channel names incl. “THARU 4”, THR-xxx staff, one shared tablet pool; recaptured 2026-12-11). No pool size is shown anywhere: no totals, and the tablet lists are cropped.',
      'Verified in the running demo (2026-12-09): QR employee scan, issue with confirm, duplicate issue refused, tablet QR return, history filters, admin. One issue and return (THR-012, TAB002) were added to the demo history.',
    ],
  },
  {
    slug: 'pasan-mahela',
    title: 'Pasan Mahela — Music Producer Website',
    category: 'Music producer website',
    status: 'Live, pre-launch',
    statusTone: 'demo',
    stage: 'dark',
    summary:
      'A premium, dark website for Sri Lankan music producer Pasan Mahela: his productions, a player that opens under the song you choose, listener reviews, and a private admin panel where he manages the content without touching code.',
    liveUrl: PASAN_URL,
    facts: [
      { label: 'Role', value: 'Full-Stack Developer · Project Lead' },
      { label: 'Year', value: '2026' },
      { label: 'Client', value: 'Pasan Mahela, music producer' },
      { label: 'Built with', value: 'Astro · TypeScript · Supabase · Netlify' },
    ],
    hero: shot(
      'pasan-mahela-home',
      1000,
      'Pasan Mahela’s homepage: his name in very large type across a red and grey sound wave on near-black, with a short introduction and a latest release card',
    ),
    brief: {
      lede: 'A music producer’s website has one job before any other: let people hear the music. The brief was a premium home for Pasan Mahela’s releases, commercial work and services, with listening at the centre, that he could run himself.',
      body: [
        'That meant bringing three things together that usually live apart: a portfolio, a music catalogue and a player. A visitor should be able to find a song, play it and move to the next one without leaving the page or losing their place.',
        'The music already lives on Spotify, so the site had to work with Spotify’s own player and its rules, while still feeling like one designed experience. It also had to be ready for Pasan’s own audio files, which may come later.',
        'The project then grew past a portfolio. Songs, commercials and listener comments change after a site goes live, so it gained a database, a reviews section and a private admin panel, and publishing no longer needs a developer.',
      ],
    },
    contribution: {
      title: 'Full-Stack Developer · Project Lead',
      summary:
        'I led the project and built both sides of it: the public website with its music player and reviews, and the private admin panel, database and access rules behind them.',
      items: [
        'Astro architecture and components',
        'Music catalogue and content model',
        'Spotify playback integration',
        'Custom player interface',
        'Listener reviews with approval',
        'Private admin panel and sign-in',
        'Supabase database and access rules',
        'Animation and responsive implementation',
        'Netlify hosting, domain and SSL',
      ],
      note: 'The visual direction began as a concept sketch. Two interface mockups were explored, one light and one dark, and the dark one was chosen before I built it. The music and artwork belong to Pasan and the credited artists.',
    },
    approach: [
      {
        title: 'Music before everything',
        body: 'The latest release, Chaiya with Coolo NK, is playable from the first screen, and the productions come straight after it. A moving strip of collaborators, commercial work, six services, the introduction, listener reviews and contact follow in that order.',
      },
      {
        title: 'One player, wherever the song is',
        body: 'Instead of a bar fixed to the bottom of the screen, the player opens directly under the song that was chosen. The list makes room for it, and the page glides so the song stays in view.',
      },
      {
        title: 'Load Spotify only when it is needed',
        body: 'Spotify’s script is not part of the first page load. It is requested when a visitor points at or taps a song, and one Spotify controller is then reused for the whole visit instead of building a new embed for each track.',
      },
      {
        title: 'The client runs the content',
        body: 'Songs, commercials and reviews live in a database that Pasan edits from a private admin panel, on a computer or a phone. The catalogue, the year filters and the player’s track list are all built from that one source.',
      },
      {
        title: 'Fast, and hard to break',
        body: 'Netlify keeps a ready copy of the homepage, and each save in the admin panel clears it, so changes show within seconds. If the database cannot be reached, the site falls back to the 13 songs built into it.',
      },
    ],
    decisions: [
      {
        title: 'Dark wine, warm red',
        body: 'A near-black background with a wine tint, warm off-white text and a single red-orange accent. The accent is kept for what matters: the active song, the play button and the main action.',
      },
      {
        title: 'Two typefaces, clear roles',
        body: 'Instrument Sans does all the work, from the oversized name in the hero to the track times. Its sibling, Instrument Serif in italic, appears once, in the pull quote.',
      },
      {
        title: 'Colour from the song',
        body: 'The player is a sheet of frosted glass over a blurred copy of the song’s own cover, so it turns deep red for one release and electric blue for another. The rest of the page stays calm.',
      },
      {
        title: 'Movement with a purpose',
        body: 'Smooth scrolling and soft reveals set the pace, and the timeline only moves while music plays. For visitors who ask for reduced motion, the reveals, the smooth scrolling and the wave are switched off.',
      },
    ],
    features: [
      {
        title: 'Interactive music player',
        body: 'A glass panel with the cover, title, artists, controls and timeline. It opens under a row or a featured card, moves with the music, and only one is ever open. The active song is marked with a small moving equaliser.',
      },
      {
        title: 'Spotify integration',
        body: 'Songs play in the page through the Spotify iFrame API, driven by the site’s own controls. Spotify’s box stays visible, as its rules require. Visitors who are not signed in to Spotify hear a short preview.',
      },
      {
        title: 'A living timeline',
        body: 'Three strands of colour swell while a song plays and settle into a flat line when it pauses. Tap or drag to seek. Spotify reports its position about once a second, so the site fills in the movement between.',
      },
      {
        title: 'Catalogue of 13 releases',
        body: 'Every single from 2019 to 2026, with its year, credited artists, length and a link to Spotify. Two featured singles show their Spotify play counts. On a computer, the cover follows the pointer along the list.',
      },
      {
        title: 'Year filters the player follows',
        body: 'Choose 2026, 2025 or Earlier and the list narrows. Next, previous and automatic play then follow the songs that are showing, not the full catalogue.',
      },
      {
        title: 'Listener reviews',
        body: 'Approved reviews drift slowly from right to left in two rows, set like bricks, with the second row half a card along. Pointing at them or pressing Pause stops the movement, and it stays off for visitors who ask for reduced motion.',
      },
      {
        title: 'Nothing published without approval',
        body: 'A fan’s review waits until Pasan approves it. A hidden field catches simple bots, the database accepts at most 20 public reviews an hour, and Pasan can switch the form off whenever he likes.',
      },
      {
        title: 'Private admin panel',
        body: 'Behind an email and password sign-in, with public sign-ups disabled, Pasan can add, edit, hide and reorder songs and commercials, upload covers and MP3s, and add, approve, edit or delete reviews. The 13 Spotify singles are already imported.',
      },
      {
        title: 'Rules enforced by the database',
        body: 'Visitors can only read what is published and, while the form is on, send a review that starts as pending. Every other change needs a signed-in account on the admin list, checked by the database itself and not only by the page.',
      },
      {
        title: 'Ready for Pasan’s own audio',
        body: 'Built, and waiting for files: an HTML5 audio player for the MP3s he uploads, with a timeline shaped by the loudness of the song, volume, lock-screen and headphone controls, and early loading of the songs either side that respects data saver. Every song plays through Spotify today.',
      },
    ],
    walkthroughIntro:
      'Captured from the live site on 23 December 2026, with music playing in the player screens. Album artwork is blurred here because its use outside the client’s site is not yet confirmed. The admin panel is private to the client, so it is described above and not shown.',
    walkthrough: [
      {
        shot: shot(
          'pasan-mahela-player',
          1000,
          'The music player open under “Melody of Wasana”: a deep red glass panel with cover, artists, a pink to blue wave timeline at 0:11, playback controls and Spotify’s small player',
        ),
        title: 'A player that opens where you are',
        body: 'Choose a song and the list parts to make room. The title turns red, a small equaliser moves on its cover, and the panel takes its colour from the artwork. The large controls are the site’s own; Spotify’s box, bottom right, supplies the sound.',
      },
      {
        shot: shot(
          'pasan-mahela-player-featured',
          1000,
          'The same player open under the featured single “Meena”: the glass panel is now electric blue and magenta, and the featured card has a red outline',
        ),
        title: 'The same player, a different song',
        body: 'Started from a featured card, the same panel opens under the cards instead of the list, and the blue artwork changes the whole mood. When the visitor switches songs, the panel moves and the covers cross-fade, so it never blinks out and back.',
      },
      {
        shot: shot(
          'pasan-mahela-productions',
          1000,
          'Selected productions section: two featured singles, Meena and Radha, above year filters and the start of the full list of singles',
        ),
        title: 'Featured releases first',
        body: 'The two singles with the most plays get larger cards. Directly below, the full catalogue starts with the newest release.',
      },
      {
        shot: shot(
          'pasan-mahela-catalogue',
          750,
          'The catalogue filtered to 2025: five singles, each with cover, title, year, credited artists, length and a Spotify link',
        ),
        title: 'A catalogue built for browsing',
        body: 'Here the list is filtered to 2025. Each row gives the title, year, artists and length at a glance, and the whole row is the play button. The Spotify link stays separate for people who want the full song there.',
      },
      {
        shot: shot(
          'pasan-mahela-services',
          1000,
          'Services section titled “What I do”: six services in a ruled list, from music production to music for ads and film, each with a short description',
        ),
        title: 'Services as a simple list',
        body: 'Six services in large type with one plain sentence each, separated by fine lines like the catalogue above. The wording is a draft, still to be approved by Pasan.',
      },
      {
        shot: shot(
          'pasan-mahela-reviews',
          1000,
          'Reviews section titled “From the listeners”: two offset rows of cards that all read “Placeholder: a real fan comment will go here”, a Pause button, and a “Leave a review” form with a name, a review and an optional star rating',
        ),
        title: 'A review wall, waiting for real voices',
        body: 'The five cards here are placeholders, labelled as such on the site, and not testimonials. They will be replaced by real, approved comments or removed. On a phone, the reviews sit above the form.',
      },
      {
        shot: shot(
          'pasan-mahela-contact',
          900,
          'Contact section: “Let’s make something heard.” beside an enquiry form, with the WhatsApp number and email address marked as still to come',
        ),
        title: 'An honest contact section',
        body: 'A short form asks for a name, an email address, the type of project and a message. Pasan’s own contact details are not in yet, and the page says so instead of showing invented ones.',
      },
      {
        shot: shot(
          'pasan-mahela-mobile',
          728,
          'Four phone screens: the hero with its sound wave, the open menu, the music player open under a song, and the contact section',
        ),
        title: 'The full experience on a phone',
        body: 'The player is rearranged for a narrow screen, with the controls centred and Spotify’s box below them. The menu opens in large type, and the list keeps the year and artists together under each title.',
      },
    ],
    tech: [
      { group: 'Website', items: ['Astro 5', 'TypeScript', 'Plain CSS', 'Astro content collections'] },
      {
        group: 'Content and admin',
        items: ['Supabase database', 'Supabase Auth', 'Supabase Storage', 'Row-level security'],
      },
      { group: 'Motion', items: ['GSAP', 'GSAP ScrollTrigger', 'Lenis smooth scrolling'] },
      {
        group: 'Playback today',
        items: ['Spotify iFrame API', 'One shared embed controller', 'Loaded on first interest', 'Canvas timeline'],
      },
      {
        group: 'Ready for own audio',
        items: ['HTML5 Audio', 'Media Session API', 'Level curve made on upload'],
      },
      {
        group: 'Hosting and forms',
        items: ['Netlify', 'Netlify Functions', 'Netlify Forms', 'Custom domain with SSL'],
      },
    ],
    hosting: {
      heading: { label: 'Project status', lead: 'Live, with', em: 'next steps' },
      short: 'Live before its public launch: some content is still to come',
      text: 'The website is live on its own domain, but this is not the finished public launch: it stays hidden from Google until the points below are done. The catalogue, the filters, the Spotify player, the reviews section and the admin panel are built and in place.',
      points: [
        'The five listener reviews are placeholders, to be replaced by real approved comments or deleted.',
        'The commercial section (TV commercials, jingles, radio spots and brand films) shows placeholders until the films and their credits arrive.',
        'No audio files have been supplied yet, so every song plays through Spotify.',
        'The texts, the portrait and the cover artwork are waiting for Pasan’s final approval.',
        'The WhatsApp number, email address, and YouTube, Instagram and TikTok links are still to come.',
        'The contact form is built, but its delivery has not been tested yet.',
        'New reviews do not send an email yet, so the admin panel has to be checked for them.',
        'The database is on a free plan that may pause after about a week without use. The 13 built-in songs are shown until it is active again.',
      ],
      note: 'No audience, performance or business results are shown, because the site has not had its public launch.',
    },
    closing: {
      lead: 'Press',
      em: 'play',
      body: 'Open the website, choose a song and watch the page make room for it.',
    },
    review: [
      'Role “Full-Stack Developer · Project Lead” (Kelan, 2026-12-23). Visual design is not claimed.',
      'When the site launches: change the status here and on the card (projects.ts), the “Live, with next steps” chapter, and the reviews screenshot.',
      'The admin panel’s address is left out on purpose: it is for Pasan only.',
      'Not shown, no approval on record: the About portrait and the album artwork (blurred in every screenshot).',
      'Pasan gave permission for the site to be featured here (Kelan, 2026-12-23). This does not cover the portrait or unblurred artwork.',
    ],
  },
];

export const getCaseStudy = (slug: string) => caseStudies.find((c) => c.slug === slug);
