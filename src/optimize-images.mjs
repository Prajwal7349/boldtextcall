// One-off image step. Needs sharp (free): NODE_PATH=<dir with sharp> node src/optimize-images.mjs
import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const sharp = require('sharp');
const S = new URL('../site/', import.meta.url).pathname;
const jobs = [
  ['product/hero-overview-v5-poster.jpg', 'product/hero-overview-v5-poster', [1280, 640]],
  ['product/record-messaging-v6-poster.webp', 'product/record-messaging-v6-poster', [1280, 720]],
  ['product/product-overview-v2-poster.webp', 'product/product-overview-v2-poster', [1280, 640]],
];
for (const [src, base, widths] of jobs) for (const w of widths) {
  const suffix = w === widths[0] ? '' : `-${w}`;
  await sharp(S + src).resize({ width: w }).webp({ quality: 78 }).toFile(`${S}${base}${suffix}.webp`.replace('.webp.webp', '.webp')).catch(async e => {
    if (String(e).includes('same file')) { const b = await sharp(S + src).resize({ width: w }).webp({ quality: 78 }).toBuffer(); (await import('fs')).writeFileSync(S + src, b); } else throw e; });
  await sharp(S + src).resize({ width: w }).avif({ quality: 55 }).toFile(`${S}${base}${suffix}.avif`);
}
await sharp(S + 'brand/logo-on-dark.png').resize({ width: 124 }).webp({ quality: 90 }).toFile(S + 'brand/logo-on-dark-124.webp');

await sharp(S + 'brand/favicon.png').resize(32).png().toFile(S + 'favicon-32.png');
await sharp(S + 'brand/favicon.png').resize(180).png().toFile(S + 'apple-touch-icon.png');
await sharp(S + 'brand/favicon.png').png().toFile(S + 'icon-192.png');
await sharp(S + 'brand/favicon.png').resize(512, 512, { kernel: 'lanczos3' }).png().toFile(S + 'icon-512.png');
console.log('images done');
