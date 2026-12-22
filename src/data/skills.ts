// What I do now, shown on the home page under the intro.
// `shown` names projects from projects.ts as proof; keep them in step.

export type Skill = {
  name: string;
  line: string;
  shown: string[];
  color: string;
};

export const skills: Skill[] = [
  {
    name: 'Next.js websites',
    line: 'Sites for small businesses, nonprofits and towns, from a one-page site to a store with checkout.',
    shown: ['Town of Etna Green', 'Cass County Historical Society', 'Fulton County Airport'],
    color: 'var(--c-client)',
  },
  {
    name: 'WordPress to Next.js moves',
    line: 'Moving a WordPress site to Next.js without changing how it looks, and bringing its forms, email and domain along.',
    shown: ['Hardesty Printing', 'Visit Starke County', "Joe's Hope Foundation"],
    color: 'var(--c-company)',
  },
  {
    name: 'Online stores and payments',
    line: 'Stores, order builders and invoice pages that take card and ACH payments through Stripe.',
    shown: ['Press Peels', 'Client invoice portal', 'MSDC company store'],
    color: '#ef86ad',
  },
  {
    name: 'API integrations',
    line: 'Connecting the services a business already pays for: payments, marketplaces, social platforms and databases.',
    shown: ['Stripe', 'TCGplayer', 'Buffer', 'Airtable'],
    color: 'var(--c-early)',
  },
  {
    name: 'Claude scheduled tasks and artifacts',
    line: 'Claude agents that run on a schedule and do the work, with an artifact dashboard for the calls only I should make.',
    shown: ['Automated clipping operation', 'Chasing Grails'],
    color: 'var(--c-contract)',
  },
  {
    name: 'Scraping and data pipelines',
    line: 'Pulling listings, prices and stock levels on a timer and moving them where they are needed.',
    shown: ['Free Finds', 'TCG Forecast', 'Hadson Toko'],
    color: 'var(--c-play)',
  },
  {
    name: 'Dashboards and spreadsheets',
    line: 'Turning raw numbers into something people check: dashboards, weekly recaps, Excel and Google Sheets.',
    shown: ['Weekly exercise recap', 'Quote generator', 'Incoming Orders'],
    color: 'var(--c-personal)',
  },
  {
    name: 'Discord automation',
    line: 'Bots and alerts that post to a Discord server when something changes.',
    shown: ['Chasing Grails'],
    color: 'var(--c-template)',
  },
];
