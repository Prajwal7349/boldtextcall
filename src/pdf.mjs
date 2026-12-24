// One PDF per published resource, from the print stylesheet. Called by build.mjs: node src/pdf.mjs <outDir> <url>...
// Uses puppeteer from qa/tools; Chrome comes from $CHROME, puppeteer's own download, or the Playwright cache.
import fs from 'fs'; import path from 'path'; import http from 'http'; import os from 'os';
import { createRequire } from 'module';
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const [OUT, ...urls] = process.argv.slice(2);
if (!urls.length) process.exit(0);
const puppeteer = createRequire(path.join(ROOT, 'qa/tools/package.json'))('puppeteer');
const TYPES = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.json': 'application/json' };
const srv = http.createServer((q, r) => {
  let p = decodeURIComponent(q.url.split(/[?#]/)[0]); if (p === '/') p = '/index';
  let f = path.join(OUT, p); if (!f.startsWith(OUT)) { r.writeHead(403).end(); return; }
  if (!(fs.existsSync(f) && fs.statSync(f).isFile())) f += '.html';
  if (!fs.existsSync(f)) { r.writeHead(404).end(); return; }
  r.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
});
await new Promise(ok => srv.listen(0, '127.0.0.1', ok));
const base = `http://127.0.0.1:${srv.address().port}`;
const pwChrome = () => { const d = path.join(os.homedir(), 'Library/Caches/ms-playwright'); if (!fs.existsSync(d)) return;
  for (const c of fs.readdirSync(d).filter(x => /^chromium-\d+$/.test(x)).sort().reverse()) for (const m of fs.readdirSync(path.join(d, c)).filter(x => x.startsWith('chrome-mac'))) for (const a of fs.readdirSync(path.join(d, c, m)).filter(x => x.endsWith('.app'))) { const e = path.join(d, c, m, a, 'Contents/MacOS'); const b = fs.readdirSync(e)[0]; if (b) return path.join(e, b); } };
let executablePath = process.env.CHROME; if (!executablePath) { try { executablePath = puppeteer.executablePath(); if (!executablePath || !fs.existsSync(executablePath)) executablePath = undefined; } catch {} }
executablePath = executablePath || pwChrome();
const browser = await puppeteer.launch({ executablePath, headless: true, args: ['--no-first-run'] });
let made = 0;
try {
  for (const u of urls) {
    const pg = await browser.newPage();
    await pg.goto(base + u, { waitUntil: 'networkidle0' });
    await pg.emulateMediaType('print');
    // Same as the Print button: open every collapsed block so the PDF holds the full text; load lazy images.
    await pg.evaluate(async () => { document.querySelectorAll('details').forEach(d => { d.open = true; }); document.querySelectorAll('img[loading=lazy]').forEach(i => { i.loading = 'eager'; }); await Promise.all([...document.images].map(i => i.complete ? 0 : new Promise(r => { i.onload = i.onerror = r; }))); });
    const file = path.join(OUT, u.slice(1) + '.pdf'); fs.mkdirSync(path.dirname(file), { recursive: true });
    await pg.pdf({ path: file, format: 'Letter', printBackground: true, margin: { top: '18mm', bottom: '18mm', left: '16mm', right: '16mm' }, displayHeaderFooter: true, headerTemplate: '<span></span>', footerTemplate: `<div style="font-size:8px;width:100%;padding:0 16mm;color:#555;display:flex;justify-content:space-between"><span>boldtextcall.com${u}</span><span><span class="pageNumber"></span> / <span class="totalPages"></span></span></div>` });
    await pg.close(); made++;
  }
} finally { await browser.close(); srv.close(); }
console.log(`pdf: ${made} of ${urls.length} written`);
