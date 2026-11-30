// Compresses every large image in the website's images folder and in uploads/.
// Usage: npm run optimize-images
// Files keep their names and formats. The original template images remain in the parent html/images folder.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { optimizeImage } from '../src/images.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DIRS = [path.resolve(__dirname, '../../website/public/images'), path.resolve(__dirname, '../uploads')];

const files = [];
const walk = (d) => {
  if (!fs.existsSync(d)) return;
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const f = path.join(d, e.name);
    if (e.isDirectory()) walk(f);
    else files.push(f);
  }
};
DIRS.forEach(walk);

let saved = 0;
let count = 0;
for (const f of files) {
  try {
    const r = await optimizeImage(f);
    if (r) {
      count++;
      saved += r.before - r.after;
      console.log(`${(r.before / 1024).toFixed(0).padStart(5)} KB → ${(r.after / 1024).toFixed(0).padStart(4)} KB  ${path.relative(path.resolve(__dirname, '../..'), f)}`);
    }
  } catch (e) {
    console.warn('skipped', f, e.message);
  }
}
console.log(`\nOptimised ${count} images, saved ${(saved / 1048576).toFixed(1)} MB.`);
