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
    id: 'soft-merge',
    title: 'Soft Merge',
    accent: 'var(--c-play)',
    tags: [
      { label: 'Play', color: 'var(--c-play)' },
      { label: 'Game', color: 'var(--c-early)' },
    ],
    quote: 'I watched merge game clips nearly every night, so I made my own.',
    body: 'I wanted to know why people can watch these for hours. Bump two blobs of the same color together and they squish into a bigger one. It’s an early concept, but you can play it.',
    media: {
      kind: 'image',
      src: '/play/soft-merge/cover.webp',
      width: 1920,
      height: 914,
      alt: 'Nine soft blobs, each a different color and size, squished together on a round dish.',
      href: '/play/soft-merge',
    },
    actions: [{ label: 'Play it', href: '/play/soft-merge', main: true }],
  },
  {
    id: 'plant-turntable',
    title: 'Plant turntable',
    accent: 'var(--c-play)',
    tags: [
      { label: 'Play', color: 'var(--c-play)' },
      { label: '3D printing', color: 'var(--ink-dim)' },
    ],
    quote: 'Windowsill plants grow sideways. This turns them around.',
    body: 'A hand-cranked turntable for small pots, designed for a 3D printer. Turn the crank, see the gears inside and take all 19 pieces apart in the browser.',
    media: {
      kind: 'image',
      src: '/play/plant-turntable/cover.webp',
      width: 1920,
      height: 914,
      alt: 'Three potted seedlings leaning toward a window from a round terracotta turntable with a small crank.',
      href: '/play/plant-turntable',
    },
    actions: [
      { label: 'Turn the crank', href: '/play/plant-turntable', main: true },
      { label: 'Take it apart', href: '/play/plant-turntable#apart' },
    ],
  },
  {
    id: 'komorebi-house',
    title: 'Komorebi House',
    accent: '#ff8a66',
    tags: [
      { label: 'World', color: '#ff8a66' },
      { label: 'Unity + Blender', color: 'var(--ink-dim)' },
    ],
    quote: 'A Japandi house and its garden, an hour before sunset.',
    body: 'Eighty pictures of a house that only exists in Blender and Unity, from the garden gate to the guest wing, the basement den and a lake full of lanterns.',
    media: {
      kind: 'image',
      src: '/worlds/komorebi-house/garden-path-960.webp',
      width: 960,
      height: 540,
      alt: 'A stone slab path beside a lit lantern and a cloud-pruned pine, leading to a long low house by a pond.',
      href: '/worlds/komorebi-house',
    },
    actions: [{ label: 'Look around', href: '/worlds/komorebi-house', main: true }],
  },
  {
    id: 'chasing-grails',
    title: 'Chasing Grails',
    accent: 'var(--c-personal)',
    tags: [
      { label: 'Trading cards', color: 'var(--c-personal)' },
      { label: 'Article', color: 'var(--ink-dim)' },
    ],
    quote: 'What can I buy right now, and is the price any good?',
    body: 'Trading-card drops, drawings, restocks and deals in one place, updated twice a day.',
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
    title: 'Weekly exercise recap',
    accent: 'var(--c-template)',
    tags: [
      { label: 'Fitness', color: 'var(--c-template)' },
      { label: 'Article', color: 'var(--ink-dim)' },
    ],
    quote: 'Are we still doing the basics?',
    body: 'A shared exercise log that turns into a one-page recap every week.',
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
      { label: 'Shopping', color: 'var(--c-client)' },
      { label: 'Article', color: 'var(--ink-dim)' },
    ],
    quote: 'I had no single view of what was coming.',
    body: 'Every package I’m waiting on, from every store, on one road in the order it lands.',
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
      { label: 'Game', color: 'var(--c-early)' },
    ],
    quote: 'Think of an ant farm in a fantasy world.',
    body: 'The first world I made: a game you watch, with villagers, adventurer parties and sixteen stacked worlds of bosses.',
    media: {
      kind: 'image',
      src: '/worldsim.webp',
      width: 1200,
      height: 675,
      alt: 'A picture from WorldSim: two tall windmills and a few cottages on a bright green floating island, with a snowy mountain and blue sky behind.',
      href: 'https://worldsim-henna.vercel.app',
    },
    actions: [
      { label: 'Play in the browser', href: 'https://worldsim-henna.vercel.app', main: true },
      { label: 'Look around', href: '/worlds/worldsim' },
      { label: 'Read', href: WORLDSIM_READ },
    ],
  },
  {
    id: 'clipping',
    title: 'Automated clipping operation',
    accent: 'var(--c-contract)',
    tags: [
      { label: 'Video', color: 'var(--c-contract)' },
      { label: 'In production', color: 'var(--ink-dim)' },
    ],
    quote: 'Brands pay per view. The system makes the clips.',
    body: 'An automated clipping operation that earns money from content reward campaigns: it finds the campaigns, cuts and posts the clips to 11 accounts, and submits each one for payment.',
    media: {
      kind: 'stats',
      stats: [
        { value: '600+', label: 'posts tracked' },
        { value: '278', label: 'clips submitted for pay' },
        { value: '11', label: 'accounts on 4 platforms' },
        { value: '45.6K', label: 'views on the best clip' },
      ],
      caption: 'First month, Nov–Dec 2026',
    },
    actions: [{ label: 'Read', href: CLIPPING_READ, main: true }],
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
