// A world is one file in this folder plus its screenshots.
//
// To add one:
//   1. node scripts/add-world-shots.js <slug> <folder of screenshots>
//   2. copy komorebi-house.ts to <slug>.ts and fill it in
//   3. add it to the list in index.ts, newest first
//
// Plans are drawn in metres, x to the right and y up the page (north), so camera
// positions can be pasted straight from the scene (Unity's x and z).

export type Point = [x: number, y: number];
export type Box = [x0: number, y0: number, x1: number, y1: number];

export type PlanShape =
  | { kind: 'room' | 'open' | 'deck' | 'sand' | 'roof' | 'wall' | 'pool'; box: Box; label?: string }
  | { kind: 'water' | 'tree'; at: Point; r: number }
  | { kind: 'line'; from: Point; to: Point }
  /** A raw SVG path, already flipped so that y points down. */
  | { kind: 'path'; d: string }
  /** A filled outline (a shore, a pier, an island), already flipped so that y points down. */
  | { kind: 'area'; fill: 'sand' | 'water' | 'deck'; d: string; label?: string; at?: Point };

export interface Shot {
  /** Matches the screenshot's file name. */
  id: string;
  title: string;
  caption: string;
  alt: string;
  /** The large file's size in pixels, when it isn't 1920 by 1080. */
  size?: [width: number, height: number];
  /** Where the camera stood, where it looked, and its horizontal angle of view. Only needed on a level with a plan. */
  at?: Point;
  to?: Point;
  fov?: number;
}

/** A few seconds of something happening, played muted and on a loop. */
export interface Clip {
  id: string;
  title: string;
  caption: string;
  /** Describes what happens, for people who can't see it. */
  alt: string;
}

export interface Film {
  /** The main playlist. Phones play the 720p copy beside it, at 720p/index.m3u8. */
  src: string;
  poster: string;
  title: string;
  caption: string;
  length: string;
}

/** One stage in how a world came about: a picture, or a film with that picture as its poster. */
export interface Step {
  id: string;
  /** A word or two, for the row of small pictures. */
  label: string;
  title: string;
  text: string;
  /** The picture's file name, and its size when it isn't 1920 by 1080. */
  image: string;
  size?: [width: number, height: number];
  alt: string;
  film?: Omit<Film, 'poster' | 'caption'>;
}

export interface Level {
  id: string;
  title: string;
  /** The part of the plan to show. */
  view?: Box;
  /** Leave out, with view, when there is nothing to walk around: the page then shows only the pictures. */
  plan?: PlanShape[];
  shots: Shot[];
}

export interface World {
  slug: string;
  name: string;
  /** One line, under the name. */
  line: string;
  /** What it is, for link previews. Defaults to 'A 3D world'. */
  kind?: string;
  about: string[];
  year: number;
  tools: string[];
  accent: string;
  /** A shot id. */
  cover: string;
  /** Up to four shot ids for the strip on the Worlds page. */
  strip: string[];
  facts: { value: string; label: string }[];
  /** Set once there is a version people can walk around in. */
  play?: string;
  /** What the play link says, when it isn't a place to walk around in. */
  playLabel?: string;
  /** A recorded walk through it, shown above the pictures. */
  film?: Film;
  /** The picture it started from, shown under the hero. A world with `steps` shows it there instead. */
  origin?: Omit<Step, 'label' | 'film'>;
  /** How it came about, one stage at a time, for a world that grew out of something else. */
  steps?: { title: string; intro: string; items: Step[] };
  /** Short silent loops, shown as a grid under the film. Files live in /worlds/<slug>/clips/<id>.mp4 and <id>.webp. */
  clips?: { title: string; intro: string; items: Clip[] };
  /**
   * A short story set in the world, shown under the film. It is told in parts: a few
   * paragraphs and, beside them, the shot (by id) they are about. The picture lines up
   * with the part's first paragraph, or with its last when `picture` is 'end'.
   */
  story?: {
    title: string;
    line: string;
    parts: { text: string[]; shot?: string; picture?: 'end' }[];
  };
  /** Models by other people, used under CC BY 4.0 and adapted. */
  credits?: { what: string; by: string; href: string }[];
  levels: Level[];
}

export const shotSrc = (w: World, id: string, width: 960 | 1920) =>
  `/worlds/${w.slug}/${id}-${width}.webp`;

export const shotSize = (s: { size?: [width: number, height: number] }) => {
  const [width, height] = s.size ?? [1920, 1080];
  return { width, height };
};

export const shotSet = (w: World, s: Pick<Shot, 'id' | 'size'>) =>
  `${shotSrc(w, s.id, 960)} 960w, ${shotSrc(w, s.id, 1920)} ${shotSize(s).width}w`;

export const allShots = (w: World) => w.levels.flatMap((l) => l.shots);

export const clipSrc = (w: World, id: string, kind: 'mp4' | 'webp') => `/worlds/${w.slug}/clips/${id}.${kind}`;
