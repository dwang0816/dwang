/**
 * Makes the 1200×630 link-preview cards in public/og/ (see src/data/pages.ts).
 *
 * Each card is a small HTML page in the site's own look, photographed by
 * headless Chrome or Edge and saved as JPEG with ffmpeg.
 *
 *   node scripts/og-cards.mjs            every card
 *   node scripts/og-cards.mjs about      only the ones named
 */
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const root = resolve(import.meta.dirname, '..');
const pub = (p) => pathToFileURL(join(root, 'public', p)).href;

const browser = [
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
].find(existsSync);
if (!browser) throw new Error('No Chrome or Edge found');

const colors = {
  gold: '#e9c45c',
  green: '#5fd48a',
  teal: '#2ed3c3',
  violet: '#b48cf2',
  blue: '#6fa8ff',
};

/**
 * kicker, title, line, accent, and either images (1–4) or a list of lines.
 * Images are paths from public/. Ones used only on a card live in scripts/og-shots/.
 */
const cards = {
  home: {
    kicker: 'Dennis Wang · New York City',
    title: 'I build websites and automations.',
    line: 'For small businesses, nonprofits and towns. Plus 3D worlds and small games for fun.',
    accent: colors.gold,
    images: [
      'chasing-grails.webp',
      'incoming-orders.webp',
      'worlds/afterglow-bay/her-960.webp',
      'worlds/komorebi-house/garden-path-960.webp',
    ],
  },
  projects: {
    kicker: 'Dennis Wang · Projects',
    title: 'Websites and automations.',
    line: 'For small businesses, nonprofits and towns. Plus my own tools, games and experiments.',
    accent: colors.green,
    images: [
      '../scripts/og-shots/etna-green.webp',
      '../scripts/og-shots/press-peels.webp',
      'chasing-grails.webp',
      'worldsim.webp',
    ],
  },
  worlds: {
    kicker: 'Dennis Wang · Worlds',
    title: 'Small places, seen from inside.',
    line: 'Built in Unity, Blender and VRoid Studio, then photographed and filmed.',
    accent: colors.violet,
    images: [
      'worlds/small-hours/arrival-960.webp',
      'worlds/afterglow-bay/her-960.webp',
      'worlds/komorebi-house/garden-path-960.webp',
      'worlds/worldsim/mother-tree-960.webp',
    ],
  },
  writing: {
    kicker: 'Dennis Wang · Writing',
    title: 'Writing.',
    line: 'Essays on making things, and write-ups of what I build and how.',
    accent: colors.blue,
    list: [
      'Chasing Grails: a trading-card drop tracker that updates itself',
      'Incoming Orders: my shopping app was missing 4 of my 10 packages',
      'WorldSim: an ant farm with ten worlds and God at the top',
      'Creating Without a Cause',
    ],
  },
  'late-night-meal-loop': {
    kicker: 'Dennis Wang · Writing',
    title: 'The late-night meal loop',
    line: 'What eating right before bed can do to your body, and why it repeats.',
    accent: '#ff8468',
    images: ['../scripts/og-shots/late-night-fridge.webp'],
  },
  play: {
    kicker: 'Dennis Wang · Play',
    title: 'Games and experiments.',
    line: 'They run in the browser. Open one and try it.',
    accent: colors.teal,
    images: ['play/soft-merge/cover.webp', 'play/plant-turntable/cover.webp'],
  },
  'soft-merge': {
    kicker: 'Dennis Wang · Play',
    title: 'Soft Merge',
    line: 'Two blobs of the same color squish into a bigger one. Play it in the browser.',
    accent: colors.teal,
    images: ['play/soft-merge/cover.webp', 'play/soft-merge/squash.webp'],
  },
  'plant-turntable': {
    kicker: 'Dennis Wang · Play',
    title: 'Plant turntable',
    line: 'Turn the crank, see the gears and take it apart.',
    accent: colors.teal,
    images: ['play/plant-turntable/straight.webp', 'play/plant-turntable/apart.webp'],
  },
  about: {
    kicker: 'Dennis Wang · About',
    title: 'Dennis Wang',
    line: 'Software engineer in New York City. Websites and automations.',
    accent: colors.gold,
    list: [
      'Websites for small businesses, nonprofits and towns',
      'Automations and Claude scheduled tasks',
      'Next.js · React · Supabase · Stripe',
      'For fun: 3D worlds and small games',
    ],
  },
};

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');

const right = (c) => {
  if (c.list) {
    return `<ul class="list">${c.list.map((l) => `<li>${esc(l)}</li>`).join('')}</ul>`;
  }
  const n = c.images.length;
  return `<div class="grid n${n}">${c.images.map((i) => `<div style="background-image:url('${pub(i)}')"></div>`).join('')}</div>`;
};

const page = (c) => `<!doctype html><html><head><meta charset="utf-8">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;700&family=IBM+Plex+Mono:wght@500&display=block">
<style>
  * { margin: 0; box-sizing: border-box; }
  html, body { width: 1200px; height: 630px; overflow: hidden; }
  body {
    background: radial-gradient(900px 500px at 0% 100%, ${c.accent}1f, transparent 70%), #0c0c10;
    color: #f4f4f6; font-family: 'Space Grotesk', sans-serif;
    display: grid; grid-template-columns: 520px 1fr; gap: 48px; padding: 56px;
  }
  .text { display: flex; flex-direction: column; }
  .kicker { font: 500 20px 'IBM Plex Mono', monospace; color: ${c.accent}; letter-spacing: .02em; }
  h1 { font-size: 64px; line-height: 1.04; font-weight: 700; letter-spacing: -.02em; margin-top: 28px; text-wrap: balance; }
  p { font-size: 26px; line-height: 1.4; color: #b4b6c2; margin-top: 24px; text-wrap: balance; }
  .site { margin-top: auto; font: 500 20px 'IBM Plex Mono', monospace; color: #80838f; }
  .site b { color: #f4f4f6; font-weight: 500; }
  .grid { display: grid; gap: 10px; height: 518px; }
  .grid div { background: #141419 center / cover no-repeat; border: 1px solid #26262e; border-radius: 10px; }
  .n4 { grid-template: 1fr 1fr / 1fr 1fr; }
  .n2 { grid-template-rows: 1fr 1fr; }
  .n1 { grid-template-rows: 1fr; }
  .list { list-style: none; padding: 0; display: flex; flex-direction: column; gap: 12px; justify-content: center; height: 518px; }
  .list li {
    font-size: 24px; line-height: 1.3; padding: 20px 24px; background: #141419;
    border: 1px solid #26262e; border-left: 4px solid ${c.accent}; border-radius: 8px;
  }
</style></head><body>
<div class="text">
  <span class="kicker">${esc(c.kicker)}</span>
  <h1>${esc(c.title)}</h1>
  <p>${esc(c.line)}</p>
  <span class="site"><b>dwang.in</b></span>
</div>
${right(c)}
</body></html>`;

const only = process.argv.slice(2);
const work = mkdtempSync(join(tmpdir(), 'og-'));
mkdirSync(join(root, 'public/og'), { recursive: true });
try {
  for (const [name, c] of Object.entries(cards)) {
    if (only.length && !only.includes(name)) continue;
    const html = join(work, `${name}.html`);
    const png = join(work, `${name}.png`);
    writeFileSync(html, page(c));
    execFileSync(browser, [
      '--headless=new',
      '--disable-gpu',
      '--hide-scrollbars',
      '--allow-file-access-from-files',
      '--force-device-scale-factor=1',
      '--window-size=1200,630',
      '--virtual-time-budget=8000',
      `--screenshot=${png}`,
      pathToFileURL(html).href,
    ], { stdio: 'ignore' });
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', png, '-q:v', '3', join(root, 'public/og', `${name}.jpg`)]);
    console.log(`public/og/${name}.jpg`);
  }
} finally {
  rmSync(work, { recursive: true, force: true });
}
