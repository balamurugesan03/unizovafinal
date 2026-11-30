// Image compression: keeps the website fast (page speed is a Google ranking factor).
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const MAX_WIDTH = 1920;

// Re-encodes a JPEG/PNG/WebP in place if that makes it meaningfully smaller.
// Same file name and format, so nothing that links to it changes.
export async function optimizeImage(file, { minBytes = 150 * 1024 } = {}) {
  const ext = path.extname(file).toLowerCase();
  if (!['.jpg', '.jpeg', '.png', '.webp'].includes(ext)) return null;
  const before = fs.statSync(file).size;
  if (before < minBytes) return null;

  const input = fs.readFileSync(file);
  let img = sharp(input, { failOn: 'none' }).rotate(); // respect phone-camera orientation
  const meta = await img.metadata();
  if (meta.width > MAX_WIDTH) img = img.resize({ width: MAX_WIDTH, withoutEnlargement: true });
  if (ext === '.png') img = img.png({ compressionLevel: 9, palette: !meta.hasAlpha || meta.channels === 4, quality: 85, effort: 8 });
  else if (ext === '.webp') img = img.webp({ quality: 80 });
  else img = img.jpeg({ quality: 78, mozjpeg: true, progressive: true });

  const out = await img.toBuffer();
  if (out.length >= before * 0.9) return null; // not worth it
  fs.writeFileSync(file, out);
  return { before, after: out.length };
}
