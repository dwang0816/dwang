import { SITE, type PageMeta } from '../data/pages';

/** Points the open tab at a page: its title, search snippet and canonical link. */
export const applyMeta = (p: PageMeta) => {
  document.title = p.title;
  document.querySelector('meta[name="description"]')?.setAttribute('content', p.description);
  document.querySelector('link[rel="canonical"]')?.setAttribute('href', SITE + p.path);
};
