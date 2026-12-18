import type { World } from './types';
import { afterglowBay } from './afterglow-bay';
import { komorebiHouse } from './komorebi-house';

/** Newest first. */
export const worlds: World[] = [afterglowBay, komorebiHouse];

export * from './types';
