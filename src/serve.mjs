// Local preview: node src/serve.mjs [port] [preview]. Add 'preview' to serve the DRAFTS=1 build (src/preview.mjs does both). Serves site/ with clean URLs (/pricing -> pricing.html) like Cloudflare Pages / Netlify.
// Demo videos (/api/product-media/*) are redirected to the live site; form endpoints are not available locally.
import http from 'http'; import fs from 'fs'; import path from 'path';
const ROOT = new URL(`../${process.argv[3] === 'preview' ? 'preview' : 'site'}/`, import.meta.url).pathname, PORT = +process.argv[2] || 8080;
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.xml': 'application/xml', '.txt': 'text/plain', '.png': 'image/png', '.webp': 'image/webp', '.avif': 'image/avif', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.mp4': 'video/mp4' };
http.createServer((req, res) => {
  const u = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  if (u.startsWith('/api/product-media/')) { res.writeHead(302, { Location: 'https://boldtextcall.com' + u }); return res.end(); }
  if (u.length > 1 && u.endsWith('/')) { res.writeHead(301, { Location: u.slice(0, -1) }); return res.end(); }
  const tries = u === '/' ? ['index.html'] : [u, u + '.html'];
  for (const t of tries) {
    const f = path.join(ROOT, path.normalize(t).replace(/^(\.\.[/\\])+/, ''));
    if (f.startsWith(ROOT) && fs.existsSync(f) && fs.statSync(f).isFile()) { res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' }); return fs.createReadStream(f).pipe(res); }
  }
  res.writeHead(404, { 'Content-Type': TYPES['.html'] }); fs.createReadStream(path.join(ROOT, '404.html')).pipe(res);
}).listen(PORT, () => console.log(`http://localhost:${PORT}`));
