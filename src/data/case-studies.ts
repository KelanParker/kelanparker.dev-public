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
 * HLS from Bunny's CDN, Supabase, /.netlify/functions/contact). The production repository is private and
 * not on this machine. Screenshots: the live site on 2026-12-08; the contact capture is cropped to the
 * form so Manuja's personal email and phone are not reproduced. Raw captures: artifacts/work/manuja/.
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
 * `review` lists points for Kelan; it is never rendered.
 */
import { NEXORA_URL, type Shot } from './projects';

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

/** A capture smaller than 1600px: its largest width and height. */
const small = (base: string, width: number, height: number, alt: string): Shot => ({
  base: `/images/work/${base}`,
  widths: [width],
  width,
  height,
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
      'A cinematic portfolio for Manuja, an independent filmmaker and video editor in Colombo, Sri Lanka. It presents Manuja’s short films, reel edits, raw-footage edits and poster design, streams every video, and lets Manuja publish new work through a private studio admin.',
    liveUrl: 'https://filmyingx.online/',
    facts: [
      { label: 'Role', value: 'Web design & development' },
      { label: 'Year', value: '2026' },
      { label: 'Client', value: 'Manuja, filmmaker & editor' },
      { label: 'Built with', value: 'React · Supabase · Bunny Stream' },
    ],
    hero: shot(
      'manuja-home',
      1000,
      'Manuja Creator homepage: a filmmaker checking a camera beside the title “Manuja Creator”, with “Explore my work” and “Let’s collaborate” buttons',
    ),
    brief: {
      lede: 'Manuja is an independent filmmaker and video editor. The portfolio needed to feel like the work itself, cinematic, dark and in motion, with every film and edit watchable without leaving the page.',
      body: [
        'The agreed scope was the design and development of the portfolio website: the hero and selected-work presentation, motion and visual elements such as a showcase of the editing software behind the work, and a responsive build of every page and section.',
        'The work comes in very different shapes, landscape short films, vertical reel edits, raw-footage edits and posters, so each needed its own presentation. The project later grew to include a private studio admin, so new work can be published without a developer.',
      ],
    },
    contribution: {
      title: 'Web designer & developer',
      summary:
        'I designed and built the website and its studio admin, and set up how it is delivered: hosting, video streaming, email and automated testing.',
      items: [
        'UI/UX and visual design',
        'Scroll-driven hero animation',
        'Selected Works presentation and filters',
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
        title: 'Video that streams',
        body: 'Every film and edit plays through Bunny Stream as adaptive (HLS) video, and the video CDN only serves the site’s own domain. Thumbnails and players load as they come into view.',
      },
      {
        title: 'An opening built from frames',
        body: 'The hero is a scroll-driven sequence drawn frame by frame on a canvas: a pull into a camera lens that hands over to the work archive. It was reworked for performance before launch.',
      },
      {
        title: 'Publishing without a developer',
        body: 'A studio admin on Supabase holds a media library: Manuja uploads videos, organises them into projects, manages poster designs and publishes when ready. Bulk upload turns each video file into its own draft project.',
      },
      {
        title: 'Enquiries that arrive',
        body: 'The contact form posts to a Netlify Function that sends each enquiry by email through Resend from the site’s verified domain. Delivery was confirmed end to end before launch.',
      },
    ],
    decisions: [
      {
        title: 'A cinematic, dark identity',
        body: 'Near-black backgrounds, a single red accent, and condensed display capitals paired with a red script (“Creator”, “Works.”, “Final Cut.”), in the manner of film titles.',
      },
      {
        title: 'Each format in its own shape',
        body: 'Short films get a landscape feature and a playlist, reel edits sit in vertical cards, raw edits get a before-and-after slider and an editor timeline, and posters a gallery.',
      },
      {
        title: 'Scroll as storytelling',
        body: 'The page plays like a sequence: the lens pull, the archive, the story behind the lens, a services track that advances as you scroll, the four-step process, then the contact form.',
      },
      {
        title: 'Quick ways in',
        body: 'The archive opens with filters for short films, reel edits, raw edits, before-and-after and poster design, so a client can go straight to the kind of work they need.',
      },
    ],
    features: [
      {
        title: 'Scroll-driven hero',
        body: 'A frame-by-frame lens sequence on canvas, with the logos of the editing software Manuja uses, leading into the Selected Works archive.',
      },
      {
        title: 'Selected Works archive',
        body: 'A featured short film with its playlist, reel edits, raw-footage edits, before-and-after comparisons and poster design, filterable by kind of work.',
      },
      {
        title: 'Streamed video playback',
        body: 'Adaptive HLS streaming from Bunny Stream, restricted to the site’s domain, with players and thumbnails that load on demand.',
      },
      {
        title: 'Before-and-after comparisons',
        body: 'A slider between the raw footage and the final edit, plus a “See the difference” row of short before-and-after clips.',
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
      'Captured from the live site on 8 December 2026: the opening sequence, the work archive, services and contact, then the studio sign-in.',
    walkthrough: [
      {
        shot: shot(
          'manuja-lens',
          1000,
          'Hero sequence mid-scroll: a close-up of a camera lens held in a hand, with the logos of editing apps floating around it',
        ),
        title: 'Into the lens',
        body: 'Scrolling pulls the camera into its lens while the logos of editing tools drift past, the software showcase from the original brief. The sequence ends at the door of the archive.',
      },
      {
        shot: shot(
          'manuja-selected',
          1000,
          'Selected Works header with filters for all, short films, reel edits, raw edits, before after and poster design, above a featured short film and a playlist',
        ),
        title: 'The Selected Works archive',
        body: 'Filters by kind of work, a featured short film with its playlist, and the archive’s own counts. Every video streams in place.',
      },
      {
        shot: shot(
          'manuja-reels',
          1000,
          'Reel edits as a row of vertical video cards, above raw footage edits with a raw-versus-final slider and an editor timeline',
        ),
        title: 'Reels and raw edits',
        body: 'Vertical reels keep the shape they were made in. Raw edits compare the original footage with the finished cut on a slider.',
      },
      {
        shot: shot(
          'manuja-services',
          1000,
          'Services section “From frame to final cut” with the fourth of six services, film direction, shown beside a framed film still',
        ),
        title: 'Services, one at a time',
        body: 'Six services, from cinematography to creative content, advance one by one as the visitor scrolls, each beside a framed film still.',
      },
      {
        shot: small(
          'manuja-contact',
          800,
          656,
          'Contact form with fields for name, email, project type and message, and a “Start a project” button',
        ),
        title: 'Starting a project',
        body: 'A short form with a project-type choice. Each enquiry is delivered to Manuja by email.',
        narrow: true,
      },
      {
        shot: shot('manuja-admin-login', 1000, 'Studio admin sign-in page with email and password fields'),
        title: 'Studio admin',
        body: 'The owner signs in to manage the media library. The library, upload and poster screens sit behind this sign-in and are not shown here.',
        path: '/admin',
        narrow: true,
      },
    ],
    tech: [
      { group: 'Website', items: ['React 19', 'Vite', 'Canvas frame-sequence animation'] },
      { group: 'Video', items: ['Bunny Stream', 'HLS adaptive streaming', 'Domain-restricted playback'] },
      { group: 'Content & admin', items: ['Supabase database', 'Supabase sign-in', 'Supabase storage'] },
      { group: 'Email', items: ['Netlify Functions', 'Resend, from a verified domain'] },
      { group: 'Hosting', items: ['Netlify'] },
    ],
    closing: { lead: 'See it', em: 'live', body: 'Watch the films and edits on Manuja’s live site.' },
    review: [
      'Role reads “Web design & development” (the project statement’s scope: design and development). If you worked alone, as on Sandagiri, it can say “Solo designer & developer”.',
      'Test counts removed from the page (Kelan, 2026-12-10): developer metrics are not shown as outcomes.',
      '“Reworked for performance” refers to the hero optimisation merged on 2026-12-04; no measurements are quoted.',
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
];

export const getCaseStudy = (slug: string) => caseStudies.find((c) => c.slug === slug);
