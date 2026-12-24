// Checks site/: node src/check.mjs. No dependencies. Exit code 1 on any failure.
import fs from 'fs'; import path from 'path';
const ROOT = new URL(`../${process.argv[2] === 'preview' ? 'preview' : 'site'}/`, import.meta.url).pathname, SITE = 'https://boldtextcall.com';
// In the DRAFTS preview, pages with the draft banner show [VERIFY] markers on purpose; production (site/) never has the banner.
const isDraft = h => process.argv[2] === 'preview' && /class="draft-banner"/.test(h);
const files = []; (function walk(d) { for (const f of fs.readdirSync(d)) { const p = path.join(d, f); fs.statSync(p).isDirectory() ? walk(p) : p.endsWith('.html') && files.push(p); } })(ROOT);
const urlOf = f => { const r = '/' + path.relative(ROOT, f).replace(/\.html$/, ''); return r === '/index' ? '/' : r; };
const fileOf = u => { if (u === '/') return path.join(ROOT, 'index.html'); const a = path.join(ROOT, u); if (fs.existsSync(a) && fs.statSync(a).isFile()) return a; return fs.existsSync(a + '.html') ? a + '.html' : null; };
const META = {}; for (const l of fs.readFileSync(new URL('../seo/ia-v2.csv', import.meta.url), 'utf8').trim().split('\n').slice(1)) { const o = []; let c = '', q = false; for (const ch of l) { if (ch === '"') q = !q; else if (ch === ',' && !q) { o.push(c); c = ''; } else c += ch; } o.push(c); META[o[0].replace(SITE, '') || '/'] = { title: o[3], desc: o[4], h1: o[5], status: o[2] }; }
const dec = s => s.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&nbsp;/g, ' ');
const text = h => dec(h.replace(/<(script|style)[\s\S]*?<\/\1>/g, ' ').replace(/<\/?(a|b|strong|em|i|span|code|small|abbr|time)\b[^>]*>/g, '').replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();
const ids = {}; for (const f of files) ids[urlOf(f)] = new Set([...fs.readFileSync(f, 'utf8').matchAll(/\sid="([^"]+)"/g)].map(m => m[1]));
let fail = 0; const out = [];
const bad = (u, m) => { fail++; out.push(`FAIL ${u}: ${m}`); };
const extLinks = new Set();
const redirects = [];
for (const f of files) {
  const u = urlOf(f), h = fs.readFileSync(f, 'utf8'), is404 = u === '/404';
  // Redirect pages (GitHub Pages has no server redirects): only check refresh, canonical and noindex.
  const refresh = (h.match(/<meta http-equiv="refresh" content="0; url=([^"]+)">/) || [])[1];
  if (refresh) { if ((h.match(/<link rel="canonical" href="([^"]+)"/) || [])[1] !== refresh) bad(u, 'redirect canonical != target'); if (!/<meta name="robots" content="noindex/.test(h)) bad(u, 'redirect page not noindex'); if (!/http-equiv="Content-Security-Policy"/.test(h)) bad(u, 'missing CSP meta'); redirects.push(u); continue; }
  const noindex = /<meta name="robots" content="noindex/.test(h);
  if (!/<meta http-equiv="Content-Security-Policy"/.test(h)) bad(u, 'missing CSP meta');
  const h1 = [...h.matchAll(/<h1[^>]*>([\s\S]*?)<\/h1>/g)];
  if (h1.length !== 1) bad(u, `${h1.length} h1`);
  const title = dec((h.match(/<title>([^<]*)<\/title>/) || [])[1] || ''), desc = dec((h.match(/<meta name="description" content="([^"]*)"/) || [])[1] || '');
  if (!title || !desc) bad(u, 'missing title/description');
  if (!is404) {
    const canon = (h.match(/<link rel="canonical" href="([^"]+)"/) || [])[1];
    if (canon !== SITE + (u === '/' ? '/' : u)) bad(u, `canonical ${canon}`);
    for (const k of ['og:title', 'og:description', 'og:image', 'og:url', 'twitter:card']) if (!h.includes(`"${k}"`)) bad(u, `missing ${k}`);
    const m = META[u];
    if (!m) { if (!noindex) bad(u, 'not in ia-v2.csv'); }
    else { if (m.title !== title) bad(u, `title "${title}" != CSV "${m.title}"`); if (m.desc !== desc) bad(u, `description != CSV`); if (h1[0] && text(h1[0][1]) !== m.h1) bad(u, `h1 "${text(h1[0][1])}" != CSV "${m.h1}"`); }
  }
  if (!/<a class="skip" href="#main"/.test(h) || !/<main id="main"/.test(h)) bad(u, 'skip link or main landmark');
  if (!/<html lang="en-US">/.test(h)) bad(u, 'lang');
  const types = [];
  for (const [, j] of h.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) { try { const o = JSON.parse(j); (o['@graph'] || [o]).forEach(n => types.push(n['@type'])); if (!isDraft(h) && /VERIFY|<!--/.test(j)) bad(u, 'VERIFY or comment in JSON-LD'); } catch (e) { bad(u, 'JSON-LD parse: ' + e.message); } }
  if (u.startsWith('/blog/')) { for (const t of ['BlogPosting', 'BreadcrumbList', 'FAQPage']) if (!types.includes(t)) bad(u, 'missing ' + t); if (types.includes('Article')) bad(u, 'Article type left'); }
  if (u === '/') for (const t of ['Organization', 'WebSite', 'SoftwareApplication']) if (!types.includes(t)) bad(u, 'missing ' + t);
  // FAQ parity
  if (!isDraft(h)) for (const [, j] of h.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) { let o; try { o = JSON.parse(j); } catch { continue; } const t = text(h); for (const n of (o['@graph'] || [o]).filter(n => n['@type'] === 'FAQPage')) for (const q of n.mainEntity) { if (!t.includes(q.name)) bad(u, 'FAQ question not visible: ' + q.name); if (!t.includes(text(q.acceptedAnswer.text))) bad(u, 'FAQ answer not visible word for word: ' + q.name); } }
  if (!isDraft(h) && /VERIFY|<!--/.test(h.replace(/<script[\s\S]*?<\/script>/g, ''))) bad(u, 'VERIFY or HTML comment in page');
  if (/Bold Text and Call/.test(text(h).replace(/I agree to receive SMS messages from Bold Text and Call/g, '')) || /Bold Text and Call/.test(title + desc)) bad(u, '"Bold Text and Call" outside SMS consent text');
  for (const [, im] of h.matchAll(/<meta (?:property|name)="(?:og|twitter):image" content="([^"]+)"/g)) if (im.startsWith(SITE + '/') && !fileOf(im.slice(SITE.length))) bad(u, 'missing og image ' + im);
  for (const [tag] of h.matchAll(/<img\b[^>]*>/g)) { if (!/\balt="/.test(tag)) bad(u, 'img without alt ' + tag.slice(0, 80)); if (!/\bwidth="\d+"/.test(tag) || !/\bheight="\d+"/.test(tag)) bad(u, 'img without width/height ' + tag.slice(0, 80)); const src = (tag.match(/src="([^"]+)"/) || [])[1]; if (src && src.startsWith('/') && !fileOf(src.split('?')[0])) bad(u, 'missing image ' + src); }
  for (const m of h.matchAll(/(?:srcset|imagesrcset)="([^"]+)"/g)) for (const part of m[1].split(',')) { const s = part.trim().split(' ')[0]; if (s.startsWith('/') && !fileOf(s)) bad(u, 'missing srcset file ' + s); }
  for (const [tag, href] of h.matchAll(/<a\b[^>]*href="([^"]+)"[^>]*>/g)) {
    if (/^(mailto|tel):/.test(href)) continue;
    if (/^https?:/.test(href)) { extLinks.add(href); if (!/rel="[^"]*noopener/.test(tag)) bad(u, 'external link without noopener ' + href); continue; }
    if (href.startsWith('/api/')) continue;
    if (href.startsWith(SITE)) bad(u, 'absolute on-site link ' + href);
    const [p, frag] = href.split('#'); const target = p === '' ? u : p;
    if (target.length > 1 && target.endsWith('/')) bad(u, 'trailing slash ' + href);
    const tf = fileOf(target.split('?')[0]);
    if (!tf) { bad(u, 'broken link ' + href); continue; }
    if (frag && tf.endsWith('.html') && !ids[urlOf(tf)]?.has(frag)) bad(u, 'missing anchor ' + href);
  }
  for (const m of h.matchAll(/(?:href|src)="(\/(?!api\/)[^"#?]+\.(?:css|js|png|webp|avif|jpg|svg|woff2|webmanifest|mp4|pdf))/g)) { const f = fileOf(m[1]); if (!f) bad(u, 'missing asset ' + m[1]); else if (m[1].endsWith('.pdf') && fs.readFileSync(f).subarray(0, 5).toString() !== '%PDF-') bad(u, 'not a PDF ' + m[1]); }
  const dupe = [...h.matchAll(/\sid="([^"]+)"/g)].map(m => m[1]).filter((x, i, a) => a.indexOf(x) !== i); if (dupe.length) bad(u, 'duplicate ids ' + dupe.join(','));
}
// sitemap
const sm = fs.readFileSync(path.join(ROOT, 'sitemap.xml'), 'utf8'), locs = [...sm.matchAll(/<loc>([^<]+)<\/loc><lastmod>\d{4}-\d\d-\d\d<\/lastmod>/g)].map(m => m[1]);
for (const u of Object.keys(META)) { const f = fileOf(u); if (!f) { bad(u, 'no page for ia-v2.csv URL'); continue; } const ni = /<meta name="robots" content="noindex/.test(fs.readFileSync(f, 'utf8')); if (!ni && !locs.includes(SITE + (u === '/' ? '/' : u))) bad('sitemap', 'missing ' + u); }
// demo videos: every /media/*.mp4 a page links to exists in site/media with its captions file
for (const f of files) { const h = fs.readFileSync(f, 'utf8'); for (const m of h.matchAll(/(?:href|src)="(\/media\/[^"]+\.mp4)"/g)) { const v = path.join(ROOT, m[1]); if (!fs.existsSync(v)) bad(urlOf(f), 'missing video ' + m[1]); else if (!fs.existsSync(v.replace(/\.mp4$/, '.vtt'))) bad(urlOf(f), 'no captions for ' + m[1]); } if (/\/api\/product-media\//.test(h)) bad(urlOf(f), 'still links /api/product-media'); }
// v2 navigation: every page has the primary nav with working disclosure buttons
for (const f of files) { const u = urlOf(f), h = fs.readFileSync(f, 'utf8'); if (/http-equiv="refresh"/.test(h)) continue; const nav = (h.match(/<nav class="nav" id="primary-nav"[\s\S]*?<\/nav>/) || [])[0]; if (!nav) { bad(u, 'no primary nav'); continue; } const btns = [...nav.matchAll(/<button class="nav-btn" type="button" aria-expanded="false" aria-controls="([^"]+)">/g)].map(m => m[1]); if (btns.length !== 4) bad(u, `nav has ${btns.length} dropdown buttons`); for (const id of btns) if (!new RegExp(`<div class="drop[^"]*" id="${id}">`).test(nav)) bad(u, 'nav button controls missing list ' + id); if (!/<button class="nav-toggle" type="button" aria-expanded="false" aria-controls="primary-nav">/.test(h)) bad(u, 'no mobile menu button'); }
for (const l of locs) if (!fileOf(l.replace(SITE, '') || '/')) bad('sitemap', 'no file for ' + l);
for (const l of locs) { const f = fileOf(l.replace(SITE, '') || '/'); if (f && /<meta name="robots" content="noindex|http-equiv="refresh"/.test(fs.readFileSync(f, 'utf8'))) bad('sitemap', 'noindex page listed ' + l); }
// GitHub Pages files
for (const f of ['CNAME', '.nojekyll']) if (!fs.existsSync(path.join(ROOT, f))) bad('pages', 'missing ' + f);
for (const f of ['_redirects', '_headers']) if (fs.existsSync(path.join(ROOT, f))) bad('pages', f + ' left (Pages ignores it)');
if (fs.existsSync(path.join(ROOT, 'CNAME')) && fs.readFileSync(path.join(ROOT, 'CNAME'), 'utf8').trim() !== 'boldtextcall.com') bad('pages', 'CNAME is not boldtextcall.com');
// Web-to-Lead forms: no fetch endpoints, posts to Salesforce, returns to /thank-you
for (const f of files) { const h = fs.readFileSync(f, 'utf8'); for (const [form] of h.matchAll(/<form\b[\s\S]*?<\/form>/g)) { const u = urlOf(f); if (!form.includes('action="https://webto.salesforce.com/servlet/servlet.WebToLead?encoding=UTF-8" method="POST"')) bad(u, 'form not Web-to-Lead'); for (const n of ['oid', 'retURL', 'lead_source', 'email', 'last_name', 'captcha_settings']) if (!form.includes(`name="${n}"`)) bad(u, 'form missing ' + n); if (!form.includes('value="https://boldtextcall.com/thank-you"')) bad(u, 'retURL not /thank-you'); if (/data-api=/.test(form)) bad(u, 'old fetch form'); } }
if (!fileOf('/thank-you')) bad('pages', 'missing /thank-you');
// required section ids from the link plan
for (const id of ['messaging', 'messaging-capabilities', 'calling', 'calling-capabilities', 'agents', 'compare', 'why-bold', 'textolic', 'industries', 'customers', 'relationship', 'pricing', 'top', 'connect', 'voice']) if (!ids['/'].has(id)) bad('/', 'missing id ' + id);
for (const id of ['product-mass-email', 'product-verification', 'product-timezone', 'product-file-sync', 'product-datacraft', 'product-aeo']) if (!ids['/more-products'].has(id)) bad('/more-products', 'missing id ' + id);
// posts linked from site pages (link plan section 4)
const siteToPost = new Set(); for (const f of files) { const u = urlOf(f); if (u.startsWith('/blog')) continue; for (const m of fs.readFileSync(f, 'utf8').matchAll(/href="\/blog\/([a-z0-9-]+)"/g)) siteToPost.add(m[1]); }
console.log(out.join('\n'));
console.log(`redirect pages: ${redirects.join(', ') || 'none'}`);
console.log(`${files.length} pages, ${locs.length} sitemap URLs, ${extLinks.size} distinct external links, ${siteToPost.size} posts linked from site pages: ${[...siteToPost].sort().join(', ')}`);
if (process.argv.includes('--ext')) fs.writeFileSync(new URL('../qa-external-links.txt', import.meta.url), [...extLinks].sort().join('\n') + '\n');
console.log(fail ? `${fail} failures` : 'all checks pass');
process.exit(fail ? 1 : 0);
