/**
 * The plant turntable's parts: what each one is called, how many there are and
 * what it does. Shapes come from public/play/plant-turntable/parts.bin, which
 * was exported from the CAD model, so the gears here are the gears that print.
 */
export type PartId =
  | 'handle'
  | 'platform'
  | 'cover'
  | 'shaft'
  | 'front'
  | 'planet'
  | 'sun'
  | 'bearing'
  | 'rod'
  | 'base';

export interface PartInfo {
  id: PartId;
  name: string;
  count: number;
  color: string;
  does: string;
}

/** In the order they come off. */
export const parts: PartInfo[] = [
  {
    id: 'handle',
    name: 'Lift-off handle',
    count: 1,
    color: '#c8694a',
    does: 'You turn this. A springy tab clicks onto the shaft, so it pulls off when you want the sill clear.',
  },
  {
    id: 'platform',
    name: 'Platform',
    count: 1,
    color: '#c8694a',
    does: 'Holds the pots. It is 5 inches across, and its ribs keep the pots out of drained water.',
  },
  {
    id: 'cover',
    name: 'Nose cover',
    count: 1,
    color: '#efe8dc',
    does: 'Hides the square teeth. A fork underneath drops over the shaft and stops it sliding out.',
  },
  {
    id: 'shaft',
    name: 'Crank shaft',
    count: 1,
    color: '#d9a441',
    does: 'Carries your turning inside. Its 8 square teeth push the front gear around at a right angle.',
  },
  {
    id: 'front',
    name: 'Front gear',
    count: 1,
    color: '#d9a441',
    does: 'Turns the corner. Square teeth on top meet the crank, and the small gear below drives the big one.',
  },
  {
    id: 'planet',
    name: 'Planet gears',
    count: 2,
    color: '#d9a441',
    does: 'Spin on fixed posts and hold the big gear steady, so the front gear can’t push it sideways.',
  },
  {
    id: 'sun',
    name: 'Big center gear',
    count: 1,
    color: '#c8694a',
    does: 'Slows everything down. Its 48 teeth take ten crank turns to go around, and the platform sits on top.',
  },
  {
    id: 'bearing',
    name: 'Ball bearings',
    count: 5,
    color: '#b9bec4',
    does: 'Carry the weight. The platform rolls on these instead of dragging on plastic.',
  },
  {
    id: 'rod',
    name: 'Steel rods',
    count: 5,
    color: '#8f959c',
    does: 'Axles for the bearings. Each 2 mm rod drops into an open slot, with no glue.',
  },
  {
    id: 'base',
    name: 'Base',
    count: 1,
    color: '#efe8dc',
    does: 'Holds every post, slot and bearing in place, and hides the gears.',
  },
];
