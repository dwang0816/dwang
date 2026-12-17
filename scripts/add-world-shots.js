// Turn a folder of screenshots into web images for a world:
//   node scripts/add-world-shots.js <world-slug> <folder of .png/.jpg/.webp>
// Writes public/worlds/<slug>/<name>-1920.webp and -960.webp. The file name
// becomes the shot's id in src/data/worlds/<slug>.ts. Nothing is enlarged: if the
// printed size isn't 1920x1080, copy it into that shot's `size`.
import sharp from 'sharp';
import { promises as fs } from 'fs';
import { basename, dirname, extname, join } from 'path';
import { fileURLToPath } from 'url';

const [slug, from] = process.argv.slice(2);
if (!slug || !from) {
  console.error('Usage: node scripts/add-world-shots.js <world-slug> <folder>');
  process.exit(1);
}

const out = join(dirname(fileURLToPath(import.meta.url)), '../public/worlds', slug);
await fs.mkdir(out, { recursive: true });

const files = (await fs.readdir(from)).filter((f) => /\.(png|jpe?g|webp)$/i.test(f));
for (const file of files) {
  const id = basename(file, extname(file));
  let size = '';
  for (const [width, quality] of [[1920, 80], [960, 76]]) {
    const info = await sharp(join(from, file))
      .resize({ width, withoutEnlargement: true })
      .webp({ quality, effort: 6 })
      .toFile(join(out, `${id}-${width}.webp`));
    size ||= `${info.width}x${info.height}`;
  }
  console.log(id, size);
}
console.log(`${files.length} shots written to public/worlds/${slug}`);
