import { copyFile, mkdir, rm } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const out = resolve(root, 'dist');
// The 2022 Express experiment and its vendored modules live under src too.
// Only these browser resources may be served on the portfolio domain.
const files = [
  'index.html',
  'src/portfolio.css', 'src/portfolio.js', 'src/journey.css',
  'src/assets/flower.svg', 'src/assets/fonts/outfit.woff2', 'src/assets/fonts/outfit-LICENSE.txt',
  ...['books', 'carrot', 'hajin', 'laptop', 'plant']
    .map(name => 'src/assets/miniatures/' + name + '.webp'),
  ...[512, 640, 768].map(width => `src/assets/miniatures/hajin-${width}.webp`),
  ...['books', 'carrot', 'laptop'].flatMap(name =>
    [208, 320].map(width => `src/assets/miniatures/${name}-${width}.webp`)),
  ...[320, 640].map(width => `src/assets/work/garment-cut-${width}.webp`),
  ...['arrow-ui.webp', 'dear-buddy.png', 'garment-cut.webp', 'kkukku.png', 'rewind.webp', 'sky.webp', 'wavecard.webp']
    .map(name => 'src/assets/work/' + name),
];

await rm(out, { force: true, recursive: true });
for (const name of files) {
  const dest = resolve(out, name);
  await mkdir(dirname(dest), { recursive: true });
  await copyFile(resolve(root, name), dest);
}
console.log('Published ' + files.length + ' static files to dist/.');
