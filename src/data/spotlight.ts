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
const GUIDE_READ =
  'https://www.notion.so/Creating-Without-a-Cause-What-The-Beginner-s-Guide-Teaches-Us-About-Escaping-Creative-Paralysis-214d1d71cfeb8024adc0c4e293cd8ad8';

export const spotlights: Spotlight[] = [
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
