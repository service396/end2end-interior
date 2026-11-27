// Pulls every image used on the site straight from the Figma file, compresses it and
// drops it into static/assets/img/. Run once, then `npm run build`.
//
//   FIGMA_TOKEN=xxxx npm run images
//
// Get a token in Figma: Settings > Security > Personal access tokens (read-only "File content" scope is enough).
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const FILE = 'MZL1TvWRDhsQxxFcapG5Bj';
const TOKEN = process.env.FIGMA_TOKEN;
if (!TOKEN) { console.error('Set FIGMA_TOKEN first.'); process.exit(1); }

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const imgDir = path.join(root, 'static/assets/img');
const refs = JSON.parse(fs.readFileSync(path.join(root, 'image-refs.json'), 'utf8'));
const LOGO = '0542d2e8';

// Display widths (px) used on the site; images are saved at 2x for sharp screens, capped at 2000.
const WIDE = new Set(['bde33ba0', '2a02a9e7', '8b6ee33e', '249127eb', '90198f35', '5fecafaa', '91f9e863']);

const res = await fetch(`https://api.figma.com/v1/files/${FILE}/images`, { headers: { 'X-Figma-Token': TOKEN } });
if (!res.ok) { console.error('Figma API error', res.status, await res.text()); process.exit(1); }
const { meta } = await res.json();
const byPrefix = {};
for (const [hash, url] of Object.entries(meta.images)) byPrefix[hash.slice(0, 8)] = url;

const manifest = {};
for (const h of [...refs.filter((r) => /^[0-9a-f]{8}$/.test(r)), LOGO]) {
  const url = byPrefix[h];
  if (!url) { console.warn('Not found in Figma:', h); continue; }
  const buf = Buffer.from(await (await fetch(url)).arrayBuffer());
  if (h === LOGO) {
    // Supplied logo: kept exactly as is (PNG, transparency preserved). Never recoloured or redrawn.
    fs.writeFileSync(path.join(imgDir, 'logo.png'), buf);
    await sharp(buf).resize(64, 64, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } }).png().toFile(path.join(imgDir, 'favicon.png'));
    console.log('logo ✓');
    continue;
  }
  const width = WIDE.has(h) ? 2000 : 1400;
  await sharp(buf).rotate().resize({ width, withoutEnlargement: true }).webp({ quality: 78 }).toFile(path.join(imgDir, `${h}.webp`));
  const old = path.join(imgDir, `${h}.jpg`);
  if (fs.existsSync(old)) fs.unlinkSync(old);
  manifest[h] = 'webp';
  console.log(h, '✓');
}
fs.writeFileSync(path.join(imgDir, 'manifest.json'), JSON.stringify(manifest));
console.log('Done. Now run: npm run build');
