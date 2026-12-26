/**
 * Every project, in one place.
 *
 * `category` is who the work was for, which is how the Projects page groups it.
 * `year` is when the project was started, so each group reads newest first.
 * `url` is only set when the link was checked and resolves; internal tools and
 * client sites behind a login say so instead of linking to a login page.
 */
export type Category = 'client' | 'personal' | 'play' | 'template' | 'early';

export type Via = 'company' | 'contract';

export interface Project {
  name: string;
  blurb: string;
  stack: string[];
  category: Category;
  /** Client work only: built on the job (company) or taken on directly (contract). */
  via?: Via;
  year: number;
  url?: string;
  /** Second link, usually source code. */
  code?: string;
  /** Shown instead of a link when there is nothing public to open. */
  access?: string;
  /** A write-up about it, shown as a Read link. */
  article?: string;
  /** Pulled onto the home page. */
  featured?: boolean;
  /** The day it went up, as YYYY-MM-DD. Dated projects lead the lists, newest first. */
  added?: string;
  /** Pictures for the big card at the top of Play. The newest project that has them gets it. */
  pictures?: { cover: Picture; strip: Picture[] };
}

export interface Picture {
  src: string;
  width: number;
  height: number;
  alt: string;
  /** Where on the project's page this picture leads, such as '#inside'. */
  hash?: string;
}

export const categories: Record<Category, { title: string; blurb: string; color: string }> = {
  client: {
    title: 'Client work',
    blurb: 'Websites, stores, automations and internal tools for small businesses, nonprofits and towns, most of them in northern Indiana. Company means built on the job; contract means taken on directly.',
    color: 'var(--c-client)',
  },
  personal: {
    title: 'Personal projects',
    blurb: 'Built on my own time: automations that run on a schedule, trackers for trading cards and mahjong, and tools that scratch an itch.',
    color: 'var(--c-personal)',
  },
  play: {
    title: 'Play',
    blurb: 'Interactive experiments and games. Open one and try it.',
    color: 'var(--c-play)',
  },
  template: {
    title: 'Templates',
    blurb: 'Started for clients and never finished. Kept as starting points for the next one.',
    color: 'var(--c-template)',
  },
  early: {
    title: 'Earlier work',
    blurb: 'Full-stack projects from 2021 to 2023, from around the time I moved into software.',
    color: 'var(--c-early)',
  },
};

export const vias: Record<Via, { title: string; color: string }> = {
  company: { title: 'Company', color: 'var(--c-company)' },
  contract: { title: 'Contract', color: 'var(--c-contract)' },
};

export const categoryOrder: Category[] = ['client', 'personal', 'play', 'template', 'early'];

export const projects: Project[] = [
  // ───────────────────────── Client work ─────────────────────────
  {
    name: 'Hardesty Printing',
    blurb: 'Commercial printer in Warsaw since 1974. Moved from WordPress to Next.js with every page looking the same and its contact and payment-request forms carried over.',
    stack: ['Next.js', 'SendGrid'],
    category: 'client',
    via: 'company',
    year: 2026,
    url: 'https://hardestyprinting.com',
    featured: true,
  },
  {
    name: 'Visit Starke County',
    blurb: 'Tourism site for a county visitors commission: attractions, outdoors, dining, lodging and events. Moved from WordPress to Next.js, with grant applications as fillable PDFs.',
    stack: ['Next.js', 'SendGrid'],
    category: 'client',
    via: 'company',
    year: 2026,
    url: 'https://visitstarkecounty.com',
    featured: true,
  },
  {
    name: 'Team to Elect Amy Roe',
    blurb: 'Campaign site for a Rochester city council candidate: platform, news, volunteer signup and a poll. Moved from WordPress to Next.js.',
    stack: ['Next.js', 'SendGrid'],
    category: 'client',
    via: 'company',
    year: 2026,
    url: 'https://ontheateam.com',
  },
  {
    name: 'Fulton County Disc Golf League',
    blurb: 'League site that posts weekly results, player stats, handicaps and leaderboards.',
    stack: ['Next.js', 'Tailwind'],
    category: 'client',
    via: 'company',
    year: 2026,
    url: 'https://www.fcdgl.com',
    featured: true,
  },
  {
    name: 'Press Peels',
    blurb: 'Store for a custom DTF transfer printer, with a gang-sheet builder for bulk orders.',
    stack: ['Next.js', 'Tailwind', 'Stripe'],
    category: 'client',
    via: 'company',
    year: 2025,
    url: 'https://www.presspeels.com',
  },
  {
    name: 'Cass County Historical Society',
    blurb: 'Rebuilt site for the museum in Logansport: exhibits, events and membership.',
    stack: ['Next.js', 'Tailwind', 'Neon'],
    category: 'client',
    via: 'company',
    year: 2026,
    url: 'https://www.casscountyhistory.org',
    featured: true,
  },
  {
    name: 'Made Here 2026',
    blurb: 'Event site for a manufacturing showcase and networking evening in Winona Lake.',
    stack: ['Next.js', 'Tailwind'],
    category: 'client',
    via: 'company',
    year: 2025,
    url: 'https://www.madehere.events',
  },
  {
    name: 'Town of Etna Green',
    blurb: 'Official town site: pay utility bills, check the calendar, find municipal codes, reach Town Hall.',
    stack: ['Next.js', 'Tailwind'],
    category: 'client',
    via: 'company',
    year: 2026,
    url: 'https://etnagreen.in.gov',
    featured: true,
  },
  {
    name: "Mike's Trash Service",
    blurb: 'Family-owned trash service in Fulton County: residential pickup, dumpsters, bulk and roll-off rentals.',
    stack: ['Next.js', 'Tailwind'],
    category: 'client',
    via: 'company',
    year: 2025,
    url: 'https://www.mikestrashllc.com',
  },
  {
    name: 'Eaton Fencing',
    blurb: 'Fencing contractor in Rochester building agricultural gates and residential and commercial fence, with quote requests.',
    stack: ['Next.js', 'Tailwind'],
    category: 'client',
    via: 'company',
    year: 2026,
    url: 'https://www.eatonfencing.com',
  },
  {
    name: "RIP 'EM ALL",
    blurb: 'Pokémon TCG site that tracks trending sets and ranks every card by live TCGplayer market price.',
    stack: ['Next.js', 'Tailwind', 'Stripe'],
    category: 'client',
    via: 'company',
    year: 2026,
    url: 'https://www.ripemall.com',
  },
  {
    name: 'Quote generator',
    blurb: 'Internal dashboard for an agency to quote print, design, web and media work: builds PDFs and emails them to accounting and the client.',
    stack: ['Next.js', 'Postgres', 'Stripe'],
    category: 'client',
    via: 'company',
    year: 2025,
    access: 'Internal tool',
  },
  {
    name: 'PrintEst',
    blurb: 'Web rebuild of a 1990s DOS print-estimating program, matching its screens and pricing for a commercial offset shop.',
    stack: ['Next.js', 'Tailwind'],
    category: 'client',
    via: 'company',
    year: 2026,
    access: 'Private',
  },
  {
    name: 'Client store hub',
    blurb: 'One deployment that hosts several small client stores, starting with a church merch shop.',
    stack: ['Next.js', 'Tailwind', 'Stripe'],
    category: 'client',
    via: 'company',
    year: 2026,
    url: 'https://shop.splitroadmedia.com',
  },
  {
    name: 'Kosciusko Senior Services',
    blurb: 'Nonprofit serving seniors with Mobile Meals, accessible van transportation and a senior activity center.',
    stack: ['Next.js', 'Tailwind'],
    category: 'client',
    via: 'company',
    year: 2026,
    url: 'https://www.kosciuskoseniors.org',
  },
  {
    name: 'Summers Insurance Agency',
    blurb: 'Veteran-owned agency with offices in Rochester and Mishawaka: auto, home, life and Medicare coverage.',
    stack: ['Next.js', 'Tailwind'],
    category: 'client',
    via: 'company',
    year: 2026,
    url: 'https://www.summers-insurance.com',
  },
  {
    name: 'Fallen Timber',
    blurb: 'Tree service in Warsaw: removal, topping, trimming and stump grinding.',
    stack: ['Next.js', 'Tailwind'],
    category: 'client',
    via: 'company',
    year: 2026,
    url: 'https://www.fallen-timber.com',
  },
  {
    name: "Joe's Hope Foundation",
    blurb: 'Nonprofit giving financial and practical help to cancer patients and their families. Moved from WordPress to Next.js, with a sponsor form.',
    stack: ['Next.js', 'SendGrid'],
    category: 'client',
    via: 'company',
    year: 2026,
    url: 'https://www.joeshopefoundation.org',
  },
  {
    name: 'Ruthless Bar & Patio',
    blurb: 'Bar and patio with craft beer and cocktails, a downloadable menu and contact details.',
    stack: ['Next.js', 'Tailwind'],
    category: 'client',
    via: 'contract',
    year: 2025,
    url: 'https://ruthlessbar.com',
  },
  {
    name: "Chuck's U-Stor-It",
    blurb: 'Self-storage in Rochester, listing unit sizes from 5×10 to 10×30.',
    stack: ['Next.js', 'Tailwind'],
    category: 'client',
    via: 'company',
    year: 2026,
    url: 'https://www.chucksustorit.com',
  },
  {
    name: 'Solid Rock Roofing & Exteriors',
    blurb: 'Residential roofing, gutters and siding contractor.',
    stack: ['Next.js', 'Tailwind'],
    category: 'client',
    via: 'company',
    year: 2026,
    url: 'https://www.callsolidrock.com',
  },
  {
    name: 'Akron Veterinary Clinic',
    blurb: 'Small-animal and exotic-pet clinic in Akron, Indiana: services, staff and contact.',
    stack: ['Next.js', 'Tailwind'],
    category: 'client',
    via: 'company',
    year: 2026,
    url: 'https://www.akronvetclinic.com',
  },
  {
    name: 'The Dam Landing',
    blurb: 'Restaurant and tiki bar on Lake Manitou: burgers, tacos, craft beer and live music.',
    stack: ['Next.js', 'Tailwind'],
    category: 'client',
    via: 'company',
    year: 2026,
    url: 'https://www.damlanding.com',
  },
  {
    name: 'Fulton County Airport',
    blurb: 'Public-use general aviation airport (KRCR): fuel, hangars, flight instruction and visitor information.',
    stack: ['Next.js', 'Tailwind'],
    category: 'client',
    via: 'company',
    year: 2026,
    url: 'https://www.fultoncountyairport.net',
  },
  {
    name: 'Fulton Economic Development Corporation',
    blurb: 'County economic development site: relocation, small-business programs, workforce data and top employers.',
    stack: ['Next.js', 'Tailwind'],
    category: 'client',
    via: 'company',
    year: 2025,
    url: 'https://www.fultonedc.com',
  },
  {
    name: 'Rochester Metal Products',
    blurb: 'ISO 9001 foundry making gray and ductile iron castings, with careers information.',
    stack: ['Next.js', 'Tailwind', 'Neon'],
    category: 'client',
    via: 'company',
    year: 2026,
    url: 'https://rochestermetal.vercel.app',
  },
  {
    name: '2A Constitution MFG',
    blurb: 'Precision manufacturer offering Swiss turning, 4- and 5-axis milling and CMM inspection.',
    stack: ['Next.js', 'Tailwind'],
    category: 'client',
    via: 'company',
    year: 2025,
    url: 'https://www.constmfg.com',
  },
  {
    name: 'Client invoice portal',
    blurb: 'Where an agency’s clients pay invoices online by ACH or card.',
    stack: ['Next.js', 'Stripe'],
    category: 'client',
    via: 'company',
    year: 2025,
    access: 'Internal tool',
  },
  {
    name: 'MSDC company store',
    blurb: 'Employee apparel ordering store with payment and order notifications.',
    stack: ['Next.js', 'Tailwind', 'Stripe'],
    category: 'client',
    via: 'company',
    year: 2025,
    access: 'Private',
  },
  {
    name: 'Hartland Enterprises',
    blurb: 'Spray foam roofing, roof coatings and foam insulation contractor in northern Indiana.',
    stack: ['Next.js', 'Tailwind'],
    category: 'client',
    via: 'company',
    year: 2025,
    url: 'https://www.hartlandenterprise.com',
  },
  {
    name: 'Elevated Solutions',
    blurb: 'Mechanical insulation, scaffolding, painting and maintenance for industrial clients across the Midwest.',
    stack: ['Next.js', 'Tailwind'],
    category: 'client',
    via: 'company',
    year: 2025,
    url: 'https://www.elevated-i-s.com',
  },
  {
    name: 'Core Mechanical',
    blurb: 'HVAC, refrigeration and industrial piping contractor serving facility managers in northern Indiana.',
    stack: ['Next.js', 'Tailwind'],
    category: 'client',
    via: 'company',
    year: 2025,
    url: 'https://core-mechanical.vercel.app',
  },
  {
    name: 'Discs4Bros',
    blurb: 'Limited-edition disc golf disc drops for a crew of regulars.',
    stack: ['Next.js', 'Tailwind'],
    category: 'client',
    via: 'contract',
    year: 2025,
    url: 'https://discs4bros.com',
  },
  {
    name: 'City of Rochester',
    blurb: 'Municipal site for Rochester, Indiana: services, utilities, government and events.',
    stack: ['WordPress'],
    category: 'client',
    via: 'company',
    year: 2025,
    url: 'https://rochester.in.us',
  },
  {
    name: 'Split Road Media',
    blurb: 'Media agency: web, photography, video, graphics and print.',
    stack: ['WordPress'],
    category: 'client',
    via: 'company',
    year: 2025,
    url: 'https://splitroadmedia.com',
  },
  {
    name: 'Creekside Guest House',
    blurb: 'Booking requests for a family-run guest house and adventures in north-central Indiana.',
    stack: ['WordPress'],
    category: 'client',
    via: 'company',
    year: 2025,
    url: 'https://missionsbnb.com',
  },
  {
    name: "Healey's Home Center",
    blurb: 'Hardware, building materials, cabinetry and greenhouse departments for a local home center.',
    stack: ['WordPress'],
    category: 'client',
    via: 'company',
    year: 2025,
    url: 'https://healeyshomecenter.com',
  },
  {
    name: 'The Times Theater',
    blurb: 'Historic theater: events, live music, movies and a newsletter.',
    stack: ['WordPress'],
    category: 'client',
    via: 'company',
    year: 2025,
    url: 'https://thetimestheater.com',
  },
  {
    name: 'Quality Lift Equipment',
    blurb: 'Forklift dealer with an electric, diesel and LPG catalog plus repair services.',
    stack: ['WordPress'],
    category: 'client',
    via: 'company',
    year: 2024,
    url: 'https://qle-lift.com',
  },

  // ───────────────────────── Personal projects ─────────────────────────
  {
    name: 'Chasing Grails',
    blurb: 'Where to find Pokémon, One Piece and other TCG product: official drops, drawings, restocks, conventions and card shows, rescanned twice a day.',
    stack: ['HTML', 'JSON', 'Vercel'],
    category: 'personal',
    year: 2026,
    url: 'https://chasing-grails.vercel.app',
    code: 'https://github.com/dwang0816/chasing-grails',
    article:
      'https://www.notion.so/Chasing-Grails-a-self-updating-drop-tracker-with-a-Vercel-site-Claude-scheduled-tasks-and-a-Discor-433d1d71cfeb812dbdc4d8beb57f16f5',
    featured: true,
  },
  {
    name: 'Incoming Orders',
    blurb: 'Every package I’m waiting on, from every store, on one page in the order it lands.',
    stack: ['HTML'],
    category: 'personal',
    year: 2026,
    access: 'Private',
    article:
      'https://www.notion.so/Incoming-Orders-a-package-tracker-built-as-a-Claude-artifact-432d1d71cfeb81d89532c11c1cf8a62d',
    featured: true,
  },
  {
    name: 'Weekly exercise recap',
    blurb: 'A shared exercise log that turns into a one-page recap every week.',
    stack: ['Google Sheets'],
    category: 'personal',
    year: 2026,
    access: 'Private',
    article:
      'https://www.notion.so/Building-a-self-updating-weekly-recap-for-a-two-person-habit-tracker-433d1d71cfeb81f7ba42cfdeddf3f783',
    featured: true,
  },
  {
    name: 'Automated clipping operation',
    blurb: 'An automated clipping operation that earns money from content reward campaigns: it finds the campaigns, cuts and posts the clips to 11 accounts, and submits each one for payment.',
    stack: ['Python', 'ffmpeg'],
    category: 'personal',
    year: 2026,
    access: 'Private',
    article:
      'https://www.notion.so/AI-Run-Short-Form-Clipping-Pipeline-Case-Study-Nov-Dec-2026-432d1d71cfeb81b0824cc8a81773cf11',
    featured: true,
  },
  {
    name: 'TCG Forecast',
    blurb: 'Price tracker for Pokémon, One Piece and Riftbound cards: the biggest risers and fallers from TCGplayer data, with a score for how much to trust each move.',
    stack: ['Next.js', 'Postgres', 'Drizzle'],
    category: 'personal',
    year: 2026,
    url: 'https://tcg-forecast.vercel.app',
    code: 'https://github.com/dwang0816/tcg-forecast',
    featured: true,
  },
  {
    name: 'Tilebook',
    blurb: 'Match history and Elo ratings for Taiwanese and Cantonese mahjong, with player profiles and head-to-head records.',
    stack: ['Next.js', 'Supabase'],
    category: 'personal',
    year: 2026,
    code: 'https://github.com/dwang0816/mahjong-rating',
    featured: true,
  },
  {
    name: 'Pure Play Mahjong',
    blurb: 'Classes in traditional Chinese mahjong, played without reference cards or yearly rule changes.',
    stack: ['Next.js', 'Tailwind'],
    category: 'client',
    via: 'contract',
    year: 2026,
    url: 'https://www.pureplaymahjong.com',
  },
  {
    name: 'Free Finds',
    blurb: 'Dashboard of free Facebook Marketplace listings near Flushing, filled by an hourly scraper with estimated eBay resale values.',
    stack: ['Next.js', 'Playwright', 'Postgres'],
    category: 'personal',
    year: 2026,
    access: 'Password protected',
    code: 'https://github.com/dwang0816/fb-market-dashboard',
  },
  {
    name: 'Our Family Tree',
    blurb: 'Interactive family tree that connects generations of family history for relatives to explore.',
    stack: ['Next.js', 'Neon', 'Framer Motion'],
    category: 'personal',
    year: 2026,
    access: 'Password protected',
  },
  {
    name: 'East Side Stories',
    blurb: 'Documentary films, video series and community events centered on Asian American stories.',
    stack: ['Next.js', 'Tailwind'],
    category: 'client',
    via: 'contract',
    year: 2025,
    url: 'https://www.eastsidestories.org',
  },
  {
    name: 'Bears by Brit',
    blurb: 'Handmade resin art shop that also books crafting events: moms’ nights, fundraisers, birthday parties.',
    stack: ['Next.js', 'Tailwind'],
    category: 'client',
    via: 'contract',
    year: 2026,
    url: 'https://www.bearsbybrit.com',
  },
  {
    name: 'Interior designer template',
    blurb: 'Remodeling and interior design site: services, project gallery, quote request. Started for a NYC contractor.',
    stack: ['Next.js', 'Tailwind'],
    category: 'template',
    year: 2026,
    url: 'https://qspacecrafter.vercel.app',
  },
  {
    name: 'Print shop template',
    blurb: 'Custom apparel printer site: screen printing, embroidery, DTF gang sheets and patches, with a quote flow and checkout.',
    stack: ['Next.js', 'Tailwind', 'Stripe'],
    category: 'template',
    year: 2026,
  },
  {
    name: 'GED Prep',
    blurb: '200 practice questions across all four GED subjects, with explanations, progress tracking and study plans.',
    stack: ['Next.js', 'Tailwind'],
    category: 'personal',
    year: 2026,
    url: 'https://ged-prep.vercel.app',
  },
  {
    name: 'Daily Pump',
    blurb: 'Builds a randomized workout every day at the intensity you pick.',
    stack: ['Next.js', 'Tailwind'],
    category: 'personal',
    year: 2026,
  },
  {
    name: 'Inventory automation for Hadson Toko',
    blurb: 'Azure Data Factory pipeline moving stock levels from an on-premises SQL Server into Airtable every hour, with logging and a maintenance plan. Written up as a case study.',
    stack: ['Azure Data Factory', 'SQL Server', 'Airtable'],
    category: 'client',
    via: 'contract',
    year: 2025,
    access: 'Internal tool',
    article: 'https://www.notion.so/Case-Study-Automating-Inventory-Updates-for-Hadson-Toko-24bd1d71cfeb80fc9230db9d763d2475',
  },
  {
    name: 'The Mental Gym',
    blurb: 'Daily reflection prompts with AI feedback, for practising critical thinking.',
    stack: ['Vite', 'React', 'OpenAI'],
    category: 'personal',
    year: 2025,
    url: 'https://mental-gym.netlify.app',
  },
  {
    name: "What Char Doing?",
    blurb: 'Live poll where friends vote on whether Char watches a movie, plays a game or decides herself.',
    stack: ['Vite', 'React', 'Socket.IO'],
    category: 'personal',
    year: 2025,
    url: 'https://whatchardoing3.netlify.app',
  },
  {
    name: "Journey's End",
    blurb: 'Restaurant and bar on Main Street in Bourbon, Indiana.',
    stack: ['Vite', 'React'],
    category: 'client',
    via: 'contract',
    year: 2025,
    code: 'https://github.com/dwang0816/journeys-end-website',
  },
  {
    name: 'Pantry Tracker',
    blurb: 'Keeps track of what is in the pantry and what is running low.',
    stack: ['Next.js'],
    category: 'personal',
    year: 2024,
  },
  {
    name: 'This site',
    blurb: 'dwang.in, the page you are reading.',
    stack: ['Vite', 'React', 'TypeScript'],
    category: 'personal',
    year: 2021,
    code: 'https://github.com/dwang0816/dwang',
  },

  // ───────────────────────── Play ─────────────────────────
  {
    name: 'Soft Merge',
    blurb: 'I watched merge game clips nearly every night, so I made my own. Two blobs of the same color squish into a bigger one, from tiny pink up to big black. An early concept you can play.',
    stack: ['JavaScript', 'Canvas', 'Web Audio'],
    category: 'play',
    year: 2026,
    url: '/play/soft-merge',
    added: '2026-12-25',
    pictures: {
      cover: {
        src: '/play/soft-merge/cover.webp',
        width: 1920,
        height: 914,
        alt: 'Nine soft blobs on a round dish, each a different color and size, with a yellow and a pink one squished between the big ones.',
      },
      strip: [
        {
          src: '/play/soft-merge/lineup.webp',
          width: 960,
          height: 540,
          alt: 'All ten blobs from smallest to biggest: pink, orange, yellow, green, teal, blue, purple, magenta, red and black.',
        },
        {
          src: '/play/soft-merge/squash.webp',
          width: 960,
          height: 540,
          alt: 'A yellow blob squished between a purple one and a magenta one.',
        },
        {
          src: '/play/soft-merge/join.webp',
          width: 960,
          height: 540,
          alt: 'A new purple blob, still wobbling, just after two blue ones joined.',
        },
        {
          src: '/play/soft-merge/rim.webp',
          width: 960,
          height: 540,
          alt: 'The biggest blob, the black one, on a dish with three pieces of its rim gone.',
        },
      ],
    },
  },
  {
    name: 'Plant turntable',
    blurb: 'A hand-cranked, 3D-printable turntable that keeps windowsill plants growing upright. Turn the crank, look inside and take it apart.',
    stack: ['Three.js', 'React', 'CAD'],
    category: 'play',
    year: 2026,
    url: '/play/plant-turntable',
    added: '2026-12-23',
    pictures: {
      cover: {
        src: '/play/plant-turntable/cover.webp',
        width: 1920,
        height: 914,
        alt: 'Three potted seedlings leaning toward a window from a round terracotta turntable with a small crank.',
      },
      strip: [
        {
          src: '/play/plant-turntable/straight.webp',
          width: 960,
          height: 540,
          alt: 'The same seedlings standing straight after a half turn.',
        },
        {
          src: '/play/plant-turntable/inside.webp',
          width: 960,
          height: 540,
          alt: 'The turntable with a see-through case: the crank drives a yellow gear, which drives a big orange one.',
          hash: '#inside',
        },
        {
          src: '/play/plant-turntable/teeth.webp',
          width: 960,
          height: 540,
          alt: 'Close view of square gear teeth meeting at a right angle.',
          hash: '#inside',
        },
        {
          src: '/play/plant-turntable/apart.webp',
          width: 960,
          height: 540,
          alt: 'Every part of the turntable lifted off its base, one above the other.',
          hash: '#apart',
        },
      ],
    },
  },
  {
    name: 'WorldSim',
    blurb: 'An idle fantasy game you watch: villagers, adventurer parties and sixteen stacked worlds of bosses.',
    stack: ['Unity', 'Blender', 'Next.js'],
    category: 'play',
    year: 2026,
    url: 'https://worldsim-henna.vercel.app',
    article:
      'https://www.notion.so/WorldSim-an-idle-fantasy-world-built-by-prompting-AI-432d1d71cfeb81caa01ae1e1837567af',
    featured: true,
  },
  {
    name: "We're Not Really Strangers",
    blurb: 'Digital version of the conversation card game, with Original, Honest Dating, Relationship and Family editions.',
    stack: ['Next.js', 'Tailwind'],
    category: 'play',
    year: 2026,
    url: 'https://we-are-not-really-strangers.vercel.app',
  },
  {
    name: 'How Deep Will You Go?',
    blurb: 'Conversation card game for 2 to 8 players: 99 cards across three levels plus secret wildcards.',
    stack: ['Next.js', 'Tailwind'],
    category: 'play',
    year: 2026,
    url: 'https://how-deep-will-you-go-delta.vercel.app',
  },
  {
    name: 'Loop Visualizer',
    blurb: 'Full-screen WebGL audio visualizer that renders reactive tunnel effects.',
    stack: ['Three.js', 'React Three Fiber'],
    category: 'play',
    year: 2026,
    url: 'https://miraj-visualizer.vercel.app',
  },
  {
    name: "The Beginner's Guide",
    blurb: 'A drawing canvas inspired by the game of the same name. Sketch without a reason; there is a thought journal that goes with it.',
    stack: ['Vite', 'React'],
    category: 'play',
    year: 2025,
    url: 'https://the-beginners-guide.netlify.app',
  },

  // ───────────────────────── Earlier work ─────────────────────────
  {
    name: 'NYC Trees',
    blurb: 'Map of New York City’s oldest trees, with details on each one.',
    stack: ['React', 'Mapbox', 'Ruby on Rails'],
    category: 'early',
    year: 2019,
    url: 'https://scintillating-pasca-0fd429.netlify.app',
    code: 'https://github.com/dwang0816/Nyc-Trees-Frontend',
  },
  {
    name: 'Stripeify',
    blurb: 'Create playlists, listen, and vote on other people’s playlists. Built with Janet Mendez.',
    stack: ['React', 'Ruby on Rails', 'PostgreSQL'],
    category: 'early',
    year: 2019,
    code: 'https://github.com/dwang0816/Stripeify-Frontend',
  },
  {
    name: 'Moodi Day',
    blurb: 'A place to share art, video and plant-based remedies for relaxation and wellbeing.',
    stack: ['React', 'Next.js'],
    category: 'early',
    year: 2022,
    url: 'https://deploy--stunning-semolina-2fbfd2.netlify.app',
  },
  {
    name: 'iWomanTV',
    blurb: 'Media and community platform for women and minorities.',
    stack: ['WordPress'],
    category: 'early',
    year: 2021,
    url: 'https://www.iwoman.tv',
  },
];

const newestFirst = (a: Project, b: Project) => (b.added ?? '').localeCompare(a.added ?? '');

export function byCategory(category: Category): Project[] {
  return projects.filter((p) => p.category === category).sort((a, b) => b.year - a.year || newestFirst(a, b));
}

/**
 * The most recent projects, for the home page: dated ones first, then newest
 * year first, featured ones leading each year, and the groups taken in turn so one group does not
 * fill the list.
 */
export function recent(limit = 25): Project[] {
  const years = [...new Set(projects.map((p) => p.year))].sort((a, b) => b - a);
  const out: Project[] = projects.filter((p) => p.added).sort(newestFirst);
  for (const year of years) {
    for (const isFeatured of [true, false]) {
      const queues = categoryOrder.map((c) =>
        projects.filter((p) => !p.added && p.year === year && p.category === c && !!p.featured === isFeatured),
      );
      while (queues.some((q) => q.length)) {
        for (const q of queues) {
          const next = q.shift();
          if (next) out.push(next);
        }
      }
    }
  }
  return out.slice(0, limit);
}
