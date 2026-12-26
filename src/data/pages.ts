/**
 * What each page says about itself when it is shared or opened in a tab:
 * the tab title, the search snippet, and the link-preview card (Discord,
 * iMessage, Slack, X). Read by the build, which writes a copy of index.html
 * per page with these tags, and by the app, which updates the tab title as
 * you move between pages (see layout/applyMeta.ts).
 *
 * Every card image is 1200×630 and lives in public/og/ (worlds use their own
 * folder). They are made by scripts/og-cards.mjs.
 */
import type { World } from './worlds/types';

export const SITE = 'https://www.dwang.in';

export interface PageMeta {
  path: string;
  title: string;
  description: string;
  image: string;
  imageAlt: string;
}

const home: PageMeta = {
  path: '/',
  title: 'Dennis Wang — Software Engineer',
  description:
    'Dennis Wang is a software engineer in New York City who builds websites, online stores and automations for small businesses, nonprofits and towns, plus 3D worlds and small games for fun.',
  image: '/og/home.jpg?v=4',
  imageAlt: 'Dennis Wang: I build websites and automations.',
};

/** Every page except the worlds, which come from worldMeta. */
export const pages: PageMeta[] = [
  home,
  {
    path: '/projects',
    title: 'Projects — Dennis Wang',
    description:
      'Websites, stores and automations for small businesses, nonprofits and towns, plus tools built for myself, small games and experiments.',
    image: '/og/projects.jpg?v=3',
    imageAlt: 'Projects by Dennis Wang',
  },
  {
    path: '/worlds',
    title: 'Worlds — Dennis Wang',
    description:
      'Small 3D places built in Unity, Blender and VRoid Studio, then photographed and filmed from the inside: the last diner before an endless tower, a purple beach from a dream, a Japandi house before sunset, and a fantasy game with sixteen worlds.',
    image: '/og/worlds.jpg?v=2',
    imageAlt: 'Small Hours, Afterglow Bay, Komorebi House and WorldSim',
  },
  {
    path: '/writing',
    title: 'Writing — Dennis Wang',
    description: 'Essays on making things, and write-ups of what I build and how.',
    image: '/og/writing.jpg',
    imageAlt: 'Writing by Dennis Wang',
  },
  {
    path: '/writing/late-night-meal-loop',
    title: 'The late-night meal loop — Dennis Wang',
    description:
      'What eating right before bed can do to your blood sugar, hunger and sleep, and why it repeats. An infographic with every number linked to its study.',
    image: '/og/late-night-meal-loop.jpg',
    imageAlt: 'The late-night meal loop, beside an open fridge at night',
  },
  {
    path: '/play',
    title: 'Play — Dennis Wang',
    description: 'Interactive experiments and games that run in the browser. Open one and try it.',
    image: '/og/play.jpg?v=3',
    imageAlt: 'Games and experiments by Dennis Wang',
  },
  {
    path: '/play/soft-merge',
    title: 'Soft Merge — Dennis Wang',
    description:
      'I watched merge game clips nearly every night, so I made my own. Two blobs of the same color squish into a bigger one. An early concept you can play in the browser.',
    image: '/og/soft-merge.jpg?v=2',
    imageAlt: 'Soft blobs in different colors squished together on a round dish',
  },
  {
    path: '/play/plant-turntable',
    title: 'Plant turntable — Dennis Wang',
    description:
      'A hand-cranked turntable that keeps windowsill plants growing upright. Turn the crank, see the gears inside and take all 19 pieces apart, in 3D.',
    image: '/og/plant-turntable.jpg',
    imageAlt: 'A plant turntable taken apart to show its gears',
  },
  {
    path: '/about',
    title: 'About — Dennis Wang',
    description:
      'Software engineer in New York City. I build websites and automations for small businesses, nonprofits and towns, plus 3D worlds and small games for fun.',
    image: '/og/about.jpg?v=2',
    imageAlt: 'About Dennis Wang',
  },
  { ...home, path: '/highlights' },
];

/** A world's page. Kept apart so the worlds' text stays out of the main bundle. */
export const worldMeta = (w: World): PageMeta => ({
  path: `/worlds/${w.slug}`,
  title: `${w.name} — Dennis Wang`,
  description: `${w.line} ${w.kind ?? 'A 3D world'} made in ${w.tools.join(' and ')}.`,
  image: `/worlds/${w.slug}/og.jpg`,
  imageAlt: w.name,
});

/** The page's own entry, or the home page's for anything unknown. */
export const metaFor = (path: string): PageMeta => {
  const clean = path.replace(/\/+$/, '') || '/';
  return pages.find((p) => p.path === clean) ?? home;
};
