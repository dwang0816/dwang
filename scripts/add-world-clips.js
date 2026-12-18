// Turn a folder of recorded clips into web loops for a world:
//   node scripts/add-world-clips.js <world-slug> <folder of .mp4/.mov> [seconds]
// Writes public/worlds/<slug>/clips/<name>.mp4 (720p H.264, silent, starts
// playing before it has fully loaded) and <name>.webp (its poster, a frame one
// second in). The file name becomes the clip's id in src/data/worlds/<slug>.ts.
// Clips longer than [seconds] (default 12) are cut to that length.
// Needs ffmpeg on the PATH.
import { execFileSync } from 'child_process';
import sharp from 'sharp';
import { promises as fs } from 'fs';
import { basename, dirname, extname, join } from 'path';
import { fileURLToPath } from 'url';
import { tmpdir } from 'os';

const [slug, from, seconds = '12'] = process.argv.slice(2);
if (!slug || !from) {
  console.error('Usage: node scripts/add-world-clips.js <world-slug> <folder> [seconds]');
  process.exit(1);
}

const out = join(dirname(fileURLToPath(import.meta.url)), '../public/worlds', slug, 'clips');
await fs.mkdir(out, { recursive: true });

const ffmpeg = (...args) => execFileSync('ffmpeg', ['-v', 'error', '-y', ...args], { stdio: 'inherit' });

const files = (await fs.readdir(from)).filter((f) => /\.(mp4|mov|mkv|webm)$/i.test(f));
for (const file of files) {
  const id = basename(file, extname(file));
  const mp4 = join(out, `${id}.mp4`);
  ffmpeg(
    '-i', join(from, file),
    '-t', seconds,
    '-an',
    '-vf', 'scale=1280:-2:flags=lanczos,fps=30',
    '-c:v', 'libx264', '-preset', 'slow', '-crf', '26', '-pix_fmt', 'yuv420p',
    '-movflags', '+faststart',
    mp4,
  );
  const frame = join(tmpdir(), `${slug}-${id}-poster.png`);
  ffmpeg('-ss', '1', '-i', mp4, '-frames:v', '1', frame);
  await sharp(frame).webp({ quality: 74, effort: 6 }).toFile(join(out, `${id}.webp`));
  await fs.rm(frame);
  const { size } = await fs.stat(mp4);
  console.log(id, `${(size / 1e6).toFixed(1)} MB`);
}
console.log(`${files.length} clips written to public/worlds/${slug}/clips`);
