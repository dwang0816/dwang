// Slides for the featured carousel on the home page, newest first.
// To feature a new article, add an entry at the top.

export interface SpotlightTag {
  label: string;
  color: string; // a CSS colour, usually one of the --c-* group variables
}

export interface SpotlightAction {
  label: string;
  href: string;
  main?: boolean;
}

export type SpotlightMedia =
  | {
      kind: 'image';
      src: string;
      width: number;
      height: number;
      alt: string;
      href: string;
      // Which part of the picture to keep when the column crops it, e.g. 'left center'.
      position?: string;
    }
  | {
      // A week of habits, one row each: a value or '·' (rest) per day, then the week's total.
      kind: 'week';
      label: string;
      days: string[];
      rows: { habit: string; cells: string[]; total: string; change: string; up?: boolean }[];
      caption: string;
    }
  | {
      kind: 'stats';
      stats: { value: string; label: string }[];
      caption: string;
    };

export interface Spotlight {
  id: string;
  title: string;
  accent: string;
  tags: SpotlightTag[];
  quote: string;
  body: string;
  media: SpotlightMedia;
  actions: SpotlightAction[];
}

const WORLDSIM_READ =
  'https://www.notion.so/WorldSim-an-idle-fantasy-world-built-by-prompting-AI-432d1d71cfeb81caa01ae1e1837567af';
const CLIPPING_READ =
  'https://www.notion.so/AI-Run-Short-Form-Clipping-Pipeline-Case-Study-Nov-Dec-2026-432d1d71cfeb81b0824cc8a81773cf11';
const GRAILS_READ =
  'https://www.notion.so/Chasing-Grails-a-self-updating-drop-tracker-with-a-Vercel-site-Claude-scheduled-tasks-and-a-Discor-433d1d71cfeb812dbdc4d8beb57f16f5';
const HABITS_READ =
  'https://www.notion.so/Building-a-self-updating-weekly-recap-for-a-two-person-habit-tracker-433d1d71cfeb81f7ba42cfdeddf3f783';
const ORDERS_READ =
  'https://www.notion.so/Incoming-Orders-a-package-tracker-built-as-a-Claude-artifact-432d1d71cfeb81d89532c11c1cf8a62d';
const GUIDE_READ =
  'https://www.notion.so/Creating-Without-a-Cause-What-The-Beginner-s-Guide-Teaches-Us-About-Escaping-Creative-Paralysis-214d1d71cfeb8024adc0c4e293cd8ad8';

export const spotlights: Spotlight[] = [
  {
    id: 'chasing-grails',
    title: 'Chasing Grails',
    accent: 'var(--c-template)',
    tags: [
      { label: 'Scheduled task', color: 'var(--c-template)' },
      { label: 'Discord webhook', color: 'var(--c-early)' },
    ],
    quote: 'The scheduled task writes data, never UI code.',
    body: 'Trading-card drops sell out in minutes. Twice a day a Claude scheduled task reads stores, X and price data, updates the site’s data files, and posts a summary to Discord.',
    media: {
      kind: 'image',
      src: '/chasing-grails.webp',
      width: 800,
      height: 590,
      alt: 'Chasing Grails home page: deals ranked by tier, such as Legendary and Epic, with prices against MSRP and market.',
      href: 'https://chasing-grails.vercel.app',
      position: 'left top',
    },
    actions: [
      { label: 'Open the site', href: 'https://chasing-grails.vercel.app', main: true },
      { label: 'Read', href: GRAILS_READ },
    ],
  },
  {
    id: 'habit-recap',
    title: 'A self-updating weekly recap',
    accent: 'var(--c-personal)',
    tags: [
      { label: 'Scheduled agent', color: 'var(--c-personal)' },
      { label: 'Article', color: 'var(--c-template)' },
    ],
    quote: 'Lead with the conclusion, then the action, then the evidence.',
    body: 'Two people log exercise in a shared Google Sheet. Every week a Claude agent reads the log, does the math, and rewrites a one-page recap of what happened and what to do next.',
    media: {
      kind: 'week',
      label: 'Partner A',
      days: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
      rows: [
        { habit: 'Reps', cells: ['20', '·', '·', '·', '·', '·', '100'], total: '120', change: 'was 3 days' },
        { habit: 'Miles', cells: ['5', '·', '·', '3', '4', '·', '7.5'], total: '19.5', change: 'was 3 mi', up: true },
        { habit: 'Water', cells: ['✓', '✓', '✓', '✓', '✓', '✓', '✓'], total: '7/7', change: 'same' },
      ],
      caption: 'The recap’s day-by-day grid',
    },
    actions: [{ label: 'Read', href: HABITS_READ, main: true }],
  },
  {
    id: 'incoming-orders',
    title: 'Incoming Orders',
    accent: 'var(--c-client)',
    tags: [
      { label: 'Claude artifact', color: 'var(--c-client)' },
      { label: 'Article', color: 'var(--c-template)' },
    ],
    quote: 'Every open order on one road, in the order it lands.',
    body: 'My shopping app was tracking 6 of my 10 orders. Claude now reads my email, linked accounts and carrier tracking, and keeps one page of what lands when, what needs attention, and preorders by month.',
    media: {
      kind: 'image',
      src: '/incoming-orders.webp',
      width: 800,
      height: 443,
      position: 'left center',
      alt: 'Incoming Orders road map: open orders as stops on a winding road, each with product photos, a date, a total and a countdown.',
      href: ORDERS_READ,
    },
    actions: [{ label: 'Read', href: ORDERS_READ, main: true }],
  },
  {
    id: 'worldsim',
    title: 'WorldSim',
    accent: 'var(--c-early)',
    tags: [
      { label: 'Play', color: 'var(--c-play)' },
      { label: 'Built by prompting', color: 'var(--c-template)' },
    ],
    quote: 'A fantasy world that runs itself, built by talking to an AI.',
    body: 'Villagers farm and trade across 50 towns while adventurer parties climb ten stacked worlds toward the Throne of God. The code and all 410 models came from plain-English requests to Claude Code, driving Unity and Blender.',
    media: {
      kind: 'image',
      src: '/worldsim.webp',
      width: 800,
      height: 450,
      alt: 'WorldSim at midday: low-poly cottages around a town square, a pine wood, and a list of villagers and their jobs.',
      href: 'https://worldsim-henna.vercel.app',
    },
    actions: [
      { label: 'Play in the browser', href: 'https://worldsim-henna.vercel.app', main: true },
      { label: 'Read', href: WORLDSIM_READ },
    ],
  },
  {
    id: 'clipping',
    title: 'An AI-run clipping pipeline',
    accent: 'var(--c-contract)',
    tags: [
      { label: 'Agents', color: 'var(--c-contract)' },
      { label: 'Case study', color: 'var(--c-template)' },
    ],
    quote: 'Pick the name before the payout.',
    body: 'Claude agents find paid brand campaigns, cut clips from approved footage, check them, post to 11 accounts and submit them for payment. I steer from a dashboard.',
    media: {
      kind: 'stats',
      stats: [
        { value: '600+', label: 'posts tracked' },
        { value: '278', label: 'campaign submissions' },
        { value: '11', label: 'accounts on 4 platforms' },
        { value: '45.6K', label: 'views on the best clip' },
      ],
      caption: 'First month, Nov–Dec 2026',
    },
    actions: [{ label: 'Read the case study', href: CLIPPING_READ, main: true }],
  },
  {
    id: 'beginners-guide',
    title: 'The Beginner’s Guide',
    accent: 'var(--c-play)',
    tags: [
      { label: 'Play', color: 'var(--c-play)' },
      { label: 'Thought journal', color: 'var(--c-template)' },
    ],
    quote:
      'Build something no one wants. Build without purpose, until the act itself becomes the meaning.',
    body: 'Maybe you don’t need a story to start. Maybe you just need space, language, and the willingness to be misunderstood.',
    media: {
      kind: 'image',
      src: '/beginners-guide.webp',
      width: 800,
      height: 506,
      alt: "The Beginner's Guide canvas: a white drawing area with a colour swatch, a brush-size slider, and Clear and Save buttons.",
      href: 'https://the-beginners-guide.netlify.app',
    },
    actions: [
      { label: 'Open the canvas', href: 'https://the-beginners-guide.netlify.app', main: true },
      { label: 'Read', href: GUIDE_READ },
    ],
  },
];
