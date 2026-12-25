// Static build for boldtextcall.com. No dependencies: `node src/build.mjs` writes site/.
// Content comes from the live site (crawled 2026-12-24) and the approved blog build in /Users/admin/boldtextcall/publish/blog.
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { frontMatter, markdown as mdRender, inline as mdInline, plain as plainText } from './md.mjs';
import { applyBlogEdits, applyTextFixes, fixCrumbs, LINK_EDITS, FAQ_EDITS, TEXT_FIXES } from './blog-edits.mjs';

const ROOT = new URL('..', import.meta.url).pathname;
// DRAFTS=1 (the local preview, src/preview.mjs) renders every draft in full into preview/; the default production build writes site/.
const DRAFTS = process.env.DRAFTS === '1';
const OUT = path.join(ROOT, DRAFTS ? 'preview' : 'site');
// The preview reuses site/'s static assets (fonts, brand, product, team, blog images); pages are rebuilt.
if (DRAFTS) fs.cpSync(path.join(ROOT, 'site'), OUT, { recursive: true, filter: f => !/\.html$|[\/]media[\/]?/.test(f.slice(ROOT.length)) || /[\/]blog[\/]images/.test(f) });
const SRC = path.join(ROOT, 'src');
const BLOG_SRC = '/Users/admin/boldtextcall/publish/blog';
const SITE = 'https://boldtextcall.com';
const MEDIA_SRC = path.join(ROOT, 'media-out'); // Andy's re-encoded demos (media-out/MANIFEST.md): H.264 + AAC, narrated, with English WebVTT captions
// Salesforce Web-to-Lead (GO-LIVE.md section 9). Plain HTML POST, no server, no fetch.
// TODO(go-live): the client's Salesforce admin supplies every TODO value below. All are public by design (visible in any Web-to-Lead form).
const W2L = {
  action: 'https://webto.salesforce.com/servlet/servlet.WebToLead?encoding=UTF-8',
  oid: 'TODO-ORG-ID',
  retURL: 'https://boldtextcall.com/thank-you',
  consent: 'TODO-CONSENT-FIELD-ID', // custom checkbox "SMS Consent" (00N...)
  consentVersion: 'TODO-CONSENT-VERSION-FIELD-ID', // custom text "SMS Consent Text Version" (00N...)
  consentVersionValue: 'sms-consent-2026-12',
  privacy: 'TODO-PRIVACY-FIELD-ID', // custom checkbox "Privacy Accepted" (00N...), AEO form
  honeypot: 'TODO-HONEYPOT-FIELD-ID', // custom text "Honeypot" (00N...); a Lead validation rule rejects filled values
  recaptchaSiteKey: 'TODO-RECAPTCHA-SITE-KEY', // reCAPTCHA v2 checkbox; site.js loads Google's script only once this is set
  recaptchaKeyName: 'TODO-RECAPTCHA-KEY-NAME',
};
// CSP as a meta tag: GitHub Pages cannot send headers. frame-ancestors is ignored in a meta tag, so it is left out (see BUILD-NOTES.md).
// 360 web chat: off until the vendor confirms a production key (BTC-compromised-audit). WEBCHAT_KEY=<key> node src/build.mjs turns it back on:
// the loader in site.js, data-chat on <body> and the webchat host in the CSP all depend on it.
const WEBCHAT_KEY = process.env.WEBCHAT_KEY || '';
const WC = WEBCHAT_KEY ? ' https://webchat.360degreeapps.com' : '';
const CSP = `default-src 'self'; script-src 'self'${WC} https://www.google.com https://www.gstatic.com; style-src 'self' 'unsafe-inline'${WC}; font-src 'self'; img-src 'self' data: blob:${WC}; media-src 'self' blob:; connect-src 'self'; frame-src 'self' https://rgbolder-crm-sf.revenuegrid.com${WC} https://www.google.com https://www.gstatic.com; base-uri 'self'; object-src 'none'; form-action 'self' https://webto.salesforce.com`;
const BOOK = 'https://rgbolder-crm-sf.revenuegrid.com/book/u/5GsVitoy';
const CHAT = WEBCHAT_KEY ? `https://webchat.360degreeapps.com/webchat/widget?key=h8X8BF5JJXwOhZ3YtyUXYvEpRcDH3dm1FqLQi1bwYk1PHszgYt4hGCsBhIbbP2xX&webchatkey=${encodeURIComponent(WEBCHAT_KEY)}` : '';
const APPX = 'https://appexchange.salesforce.com/appxListingDetail?listingId=a0N3000000DpSyIEAV';
const TODAY = '2026-12-24';

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const write = (rel, data) => { const f = path.join(OUT, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, data); };
const META = {};
{
  const rows = fs.readFileSync(path.join(ROOT, 'seo', 'ia-v2.csv'), 'utf8').trim().split('\n').slice(1);
  const parse = l => { const o = []; let c = '', q = false; for (const ch of l) { if (ch === '"') q = !q; else if (ch === ',' && !q) { o.push(c); c = ''; } else c += ch; } o.push(c); return o; };
  for (const l of rows) { const [u, parent, status, title, desc, h1] = parse(l); META[u.replace(SITE, '') || '/'] = { title, desc, h1, parent, status }; }
}
// ---------- V2 CONTENT (BTC-9): content-v2/*.md, keyed by their ia-v2.csv URL ----------
// A file is published only when its `status:` is absent or `published` and it has no visible [VERIFY] (HTML comments are dropped).
// Anything else gets a placeholder page: noindex, left out of the sitemap, built from the CSV only.
const PDF = !DRAFTS && !process.env.NOPDF; // production builds print one PDF per published resource (src/pdf.mjs)
const V2_DIR = path.join(ROOT, 'content-v2');
const V2 = {}; // url -> { data, body, file, ready, why }
for (const dir of ['pages', 'whitepapers', 'guides', 'ebooks']) {
  const dp = path.join(V2_DIR, dir); if (!fs.existsSync(dp)) continue;
  for (const f of fs.readdirSync(dp).filter(f => f.endsWith('.md'))) {
    const src = fs.readFileSync(path.join(dp, f), 'utf8'), { data, body } = frontMatter(src);
    const url = String(data.url || '').replace(SITE, '') || null; if (!url || !META[url]) { console.warn(`content-v2/${dir}/${f}: url "${data.url}" not in ia-v2.csv, skipped`); continue; }
    const visible = body.replace(/<!--[\s\S]*?-->/g, ''), verify = (visible.match(/\[(?:CLIENT )?VERIFY/gi) || []).length;
    const st = String(data.status || '').trim().replace(/^"|"$/g, ''), why = st && !/^published$/i.test(st) ? `status: ${st}` : verify ? `${verify} [VERIFY] note(s)` : '';
    // In DRAFTS mode a draft renders in full (banner, noindex, not in the sitemap); in production it gets a placeholder.
    V2[url] = { data, body, file: `content-v2/${dir}/${f}`, ready: !why || DRAFTS, draft: !!why, why };
  }
}
const json = f => JSON.parse(fs.readFileSync(path.join(SRC, 'data', f), 'utf8'));

// ---------- assets ----------
const fontsCss = `@font-face{font-family:"Bricolage Grotesque";src:url(/assets/fonts/bricolage-grotesque.woff2) format("woff2");font-weight:200 800;font-display:swap}
@font-face{font-family:"DM Sans";src:url(/assets/fonts/dm-sans.woff2) format("woff2");font-weight:100 1000;font-display:swap}
@font-face{font-family:"Spline Sans Mono";src:url(/assets/fonts/spline-sans-mono.woff2) format("woff2");font-weight:300 700;font-display:swap}`;
let css = (fontsCss + '\n' + fs.readFileSync(path.join(SRC, 'base.css'), 'utf8') + '\n' + fs.readFileSync(path.join(SRC, 'pages.css'), 'utf8') + '\n' + fs.readFileSync(path.join(SRC, 'theme-v2.css'), 'utf8'))
  .replace(/\/\*[\s\S]*?\*\//g, '').replace(/\n+/g, '\n').trim();
const js = fs.readFileSync(path.join(SRC, 'site.js'), 'utf8').replace(WEBCHAT_KEY ? /^$/ : /\n *\/\/ WEBCHAT-START[\s\S]*?\/\/ WEBCHAT-END\n/, '\n');
// Utility classes that replace inline style attributes (html-validate no-inline-style). Map style -> class.
const STYLE_CLASS = {"margin-top:18px": "mt-18", "display:flex;flex-wrap:wrap;gap:4px 24px": "links-row", "margin-top:8px": "mt-8", "margin-top:14px": "mt-14", "margin-top:24px": "mt-24", "color:var(--sky)": "c-sky", "margin:0": "m-0", "margin-top:16px": "mt-16", "max-width:860px": "mw-860", "max-width:1000px": "mw-1000", "margin-top:56px": "mt-56", "margin-top:28px": "mt-28", "margin-top:20px": "mt-20", "margin-top:10px": "mt-10", "margin-top:0": "mt-0", "font-size:clamp(1.6rem,1.2rem + 1.4vw,2.4rem)": "fs-quote", "color:#fff": "c-white", "padding-top:0": "pt-0", "margin-top:6px": "mt-6", "margin-top:64px": "mt-64", "margin-top:56px;font:700 1.5rem/1.3 var(--display)": "h-logos", "margin-top:12px": "mt-12", "font:700 1.5rem/1.25 var(--display);color:var(--heading);margin:0 0 12px": "h-card", "font:500 12px/1.4 var(--mono);color:var(--sky)": "kick-sky", "font:500 12px/1.4 var(--mono)": "kick-mono", "font-style:normal;margin-top:12px;color:var(--on-dark-2)": "addr-dark", "font-size:clamp(1.6rem,1.2rem + 1.6vw,2.6rem)": "fs-quote-lg", "font-size:1.5rem": "fs-15", "font-size:1.0625rem": "fs-1063", "color:var(--heading)": "c-heading", "color:#ffffffdb;margin-top:20px;font-size:1.1875rem;line-height:1.6;max-width:34em": "hero-lead", "border-radius:50%;width:120px;height:120px": "avatar-120"};
css += ".mt-18{margin-top:18px!important}.links-row{display:flex!important;flex-wrap:wrap!important;gap:4px 24px!important}.mt-8{margin-top:8px!important}.mt-14{margin-top:14px!important}.mt-24{margin-top:24px!important}.c-sky{color:var(--sky)!important}.m-0{margin:0!important}.mt-16{margin-top:16px!important}.mw-860{max-width:860px!important}.mw-1000{max-width:1000px!important}.mt-56{margin-top:56px!important}.mt-28{margin-top:28px!important}.mt-20{margin-top:20px!important}.mt-10{margin-top:10px!important}.mt-0{margin-top:0!important}.fs-quote{font-size:clamp(1.6rem,1.2rem + 1.4vw,2.4rem)!important}.c-white{color:#fff!important}.pt-0{padding-top:0!important}.mt-6{margin-top:6px!important}.mt-64{margin-top:64px!important}.h-logos{margin-top:56px!important;font:700 1.5rem/1.3 var(--display)!important}.mt-12{margin-top:12px!important}.h-card{font:700 1.5rem/1.25 var(--display)!important;color:var(--heading)!important;margin:0 0 12px!important}.kick-sky{font:500 12px/1.4 var(--mono)!important;color:var(--sky)!important}.kick-mono{font:500 12px/1.4 var(--mono)!important}.addr-dark{font-style:normal!important;margin-top:12px!important;color:var(--on-dark-2)!important}.fs-quote-lg{font-size:clamp(1.6rem,1.2rem + 1.6vw,2.6rem)!important}.fs-15{font-size:1.5rem!important}.fs-1063{font-size:1.0625rem!important}.c-heading{color:var(--heading)!important}.hero-lead{color:#ffffffdb!important;margin-top:20px!important;font-size:1.1875rem!important;line-height:1.6!important;max-width:34em!important}.avatar-120{border-radius:50%!important;width:120px!important;height:120px!important}";
// Carrier-facing consent wording is served by the live API; kept word for word (it says "Bold Text and Call").
const SMS_CONSENT = 'I agree to receive SMS messages from Bold Text and Call about my inquiry, requested demos, and related follow-up at the phone number provided, including messages sent using automated technology. Message frequency varies. Message and data rates may apply. Reply STOP to opt out or HELP for help. Consent is not a condition of purchase.';
const ver = crypto.createHash('sha1').update(css + js).digest('hex').slice(0, 8);
write('assets/site.css', css);
write('assets/site.js', js);

// ---------- small parts ----------
const arrow = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9"/></svg>';
const play = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="m10 8 6 4-6 4z" fill="currentColor"/></svg>';
const tick = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>';
const ext = (href, text, cls = '') => `<a${cls ? ` class="${cls}"` : ''} href="${esc(href)}" target="_blank" rel="noopener noreferrer">${text}<span class="sr-only"> (opens in a new tab)</span></a>`;
const book = (label = 'Book a Demo', cls = 'btn') => `<a class="${cls}" href="${BOOK}" target="_blank" rel="noopener noreferrer" data-book>${label} ${arrow}<span class="sr-only"> (opens the booking calendar)</span></a>`;
const media = f => `/media/${f}`;
const vtt = f => `/media/${f.replace(/\.mp4$/, '.vtt')}`;
const poster = f => `/product/${f.replace(/\.mp4$/, '')}-poster.webp`;
const watch = (title, file, posterFile, desc = '') => `<a class="watch" href="${media(file)}" data-video data-title="${esc(title)}" data-desc="${esc(desc)}" data-poster="${posterFile || poster(file)}" aria-label="Watch demo: ${esc(title)}">${play}Watch demo</a>`;
const demoCard = (title, desc, file, opts = {}) => `<article class="card"${opts.id ? ` id="${opts.id}"` : ''}><h3>${esc(title)}</h3><p>${esc(desc)}</p>${opts.extra || ''}${watch(title, file, opts.poster, desc)}</article>`;
const card = (title, body) => `<article class="card"><h3>${esc(title)}</h3>${body.startsWith('<') ? body : `<p>${esc(body)}</p>`}</article>`;

const MAIN_PRODUCTS = [
  ['Messaging + AI', 'SMS, MMS, RCS, WhatsApp, AI replies and AI messaging agents', '/#messaging'],
  ['360 Textolic', 'Business-number calling and messaging on your own iOS or Android phone', '/#textolic'],
  ['Calling + AI', 'Native calling, 360 CTI, call insights and AI voice agents', '/#calling'],
];
const MORE_PRODUCTS = [
  ['Mass Email', 'Personalized bulk email from Salesforce records', '/more-products#product-mass-email'],
  ['Phone & Email Verification', 'Cleaner contact data, checked from the record', '/more-products#product-verification'],
  ['TimeZone Finder', 'Reach people at a respectful local time', '/more-products#product-timezone'],
  ['File Sync', 'Salesforce files to Drive, SharePoint, OneDrive or S3', '/more-products#product-file-sync'],
  ['360DataCraft', 'New: Salesforce backups', '/more-products#product-datacraft'],
  ['AEO Score Report', 'AI visibility from 360 Degree Cloud', '/more-products#product-aeo'],
];
const NAV = [['Why Choose Us', '/#why-bold'], ['Messaging + AI', '/#messaging'], ['Calling + AI', '/#calling'], ['Industries', '/#industries'], ['Customers', '/#customers'], ['Pricing', '/pricing'], ['Contact Us', '/contact'], ['Our Team', '/about'], ['Blog', '/blog']];
const cur = (href, here) => (href === here || (href === '/blog' && here.startsWith('/blog'))) ? ' aria-current="page"' : '';
const prodLinks = l => l.map(([n, b, h]) => `<a href="${h}"><b>${esc(n)}</b><span>${esc(b)}</span></a>`).join('');



const social = [['Facebook', 'https://www.facebook.com/profile.php?id=61581738519421'], ['LinkedIn', 'https://www.linkedin.com/company/bold-text-call/'], ['WhatsApp', 'https://api.whatsapp.com/send?phone=19707174710&text=Can%20I%20get%20more%20info%20on%20Bold%20Text%20and%20Call%3F'], ['Instagram', 'https://www.instagram.com/boldtextandcall/']];


const dialogs = `<dialog id="video-dialog" aria-labelledby="vd-title"><div class="dh"><h2 id="vd-title">Product demo</h2><button class="x" type="button" aria-label="Close video">×</button></div><video controls playsinline preload="none" aria-describedby="vd-desc"></video><p class="vd-desc" id="vd-desc"></p><p class="dlink">Trouble loading? <a href="#" target="_blank" rel="noopener noreferrer">Open the video directly</a>.</p></dialog>
<dialog id="book-dialog" class="book" aria-labelledby="bd-title"><div class="dh"><h2 id="bd-title">Book a demo with Bold Text &amp; Call</h2><button class="x" type="button" aria-label="Close booking calendar">×</button></div><iframe data-src="${BOOK}" title="Booking calendar" loading="lazy"></iframe><p class="dlink">Calendar not loading? ${ext(BOOK, 'Open the booking page')}.</p></dialog>`;

// ---------- JSON-LD ----------
const ORG = {
  '@type': 'Organization', '@id': `${SITE}/#organization`, name: 'Bold Text & Call', alternateName: ['BTC'], url: `${SITE}/`,
  logo: { '@type': 'ImageObject', url: `${SITE}/brand/logo.png`, width: 800, height: 571 },
  email: 'sales@boldercrm.com', telephone: '+1-303-800-3258',
  address: { '@type': 'PostalAddress', streetAddress: '750 St. Andrews', addressLocality: 'Louisville', addressRegion: 'CO', addressCountry: 'US' },
  parentOrganization: { '@type': 'Organization', name: 'BolderCRM' },
  sameAs: social.filter(([n]) => n !== 'WhatsApp').map(([, h]) => h),
};
const WEBSITE = { '@type': 'WebSite', '@id': `${SITE}/#website`, url: `${SITE}/`, name: 'Bold Text & Call', inLanguage: 'en-US', publisher: { '@id': ORG['@id'] } };
const crumbs = list => ({ '@type': 'BreadcrumbList', itemListElement: list.map(([name, p], i) => ({ '@type': 'ListItem', position: i + 1, name, item: SITE + p })) });
const faqLd = qa => ({ '@type': 'FAQPage', mainEntity: qa.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) });
const ld = nodes => `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': nodes }).replace(/</g, '\\u003c')}</script>`;

// ---------- layout ----------
// Social cards from Phyllis (og/<page>.png, 1200x630) for the core pages; copied to site/og/.
const OG_DIR = path.join(ROOT, 'og');
const ogCard = url => { const n = url === '/' ? 'index' : url.slice(1); if (fs.existsSync(path.join(OG_DIR, n + '.png'))) return n; const v = 'v2/' + url.split('/').pop(); return fs.existsSync(path.join(OG_DIR, v + '.png')) ? v : null; };
for (const sub of ['', 'v2', 'v2/hero']) { const d = path.join(OG_DIR, sub); if (fs.existsSync(d)) for (const f of fs.readdirSync(d).filter(f => /\.(png|jpg)$/.test(f))) { fs.mkdirSync(path.join(OUT, 'og', sub), { recursive: true }); fs.copyFileSync(path.join(d, f), path.join(OUT, 'og', sub, f)); } }
function page({ url, file, title: t0, desc: d0, body, nodes = [], headExtra = '', rawHead = null, announce = false, ogImage = `${SITE}/brand/logo.png`, ogAlt = 'Bold Text & Call logo', ogType = 'website', noindex = false }) {
  const title = META[url]?.title || t0, desc = META[url]?.desc || d0;
  const card = rawHead ? null : ogCard(url);
  if (card) { ogImage = `${SITE}/og/${card}.png`; ogAlt = `${(META[url]?.h1 || title).replace(/\s*\|.*$/, '')}: Bold Text & Call`; }
  const canonical = SITE + (url === '/' ? '/' : url);
  const head = rawHead ?? `<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${canonical}">
<meta name="robots" content="${noindex ? 'noindex, follow' : 'index, follow, max-image-preview:large'}">
<meta property="og:type" content="${ogType}"><meta property="og:site_name" content="Bold Text &amp; Call"><meta property="og:locale" content="en_US"><meta property="og:url" content="${canonical}">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}">
<meta property="og:image" content="${ogImage}">${card ? '<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">' : ''}<meta property="og:image:alt" content="${esc(ogAlt)}">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${esc(title)}"><meta name="twitter:description" content="${esc(desc)}"><meta name="twitter:image" content="${ogImage}">
${nodes.length ? ld(nodes) : ''}`;
  const html = `<!DOCTYPE html>
<html lang="en-US">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="${CSP}">
<meta name="referrer" content="strict-origin-when-cross-origin">
${head}
<meta name="theme-color" content="#18A0DB">
<link rel="icon" href="/favicon-32.png" sizes="32x32" type="image/png"><link rel="icon" href="/brand/favicon.png" sizes="192x192" type="image/png"><link rel="apple-touch-icon" href="/apple-touch-icon.png"><link rel="manifest" href="/manifest.webmanifest">
<link rel="preload" href="/assets/fonts/dm-sans.woff2" as="font" type="font/woff2" crossorigin><link rel="preload" href="/assets/fonts/bricolage-grotesque.woff2" as="font" type="font/woff2" crossorigin>
${headExtra}<link rel="stylesheet" href="/assets/site.css?v=${ver}">
<script src="/assets/site.js?v=${ver}" defer></script>
</head>
<body${CHAT ? ` data-chat="${esc(CHAT)}"` : ''}>
<a class="skip" href="#main">Skip to content</a>
${header(url)}
${announce ? `<section class="announce" id="announce" aria-label="Announcement"><div class="wrap"><p>Plug and Play AI SMS and Voice bots in your Salesforce now <a href="/#agents">Learn more <span aria-hidden="true">›</span><span class="sr-only"> about AI agents</span></a></p><button type="button" aria-label="Close announcement" hidden>×</button></div></section>` : ''}
<main id="main">
${body}
</main>
${footer()}
${dialogs}
</body>
</html>
`;
  write(file, postProcess(html));
}
// Every off-site link gets rel=noopener; on-site absolute links become root-relative so the build works on any host.
function postProcess(html) {
  html = html.replace(/<([a-z0-9]+)\b([^>]*?)\sstyle="([^"]*)"([^>]*)>/g, (m, tag, a, st, b) => {
    const c = STYLE_CLASS[st]; if (!c) throw new Error('inline style without a class: ' + st);
    let attrs = a + b; attrs = /\sclass="/.test(attrs) ? attrs.replace(/\sclass="([^"]*)"/, (x, v) => ` class="${v} ${c}"`) : ` class="${c}"` + attrs;
    return `<${tag}${attrs}>`;
  });
  // Ids may not start with a digit (html-validate valid-id): blog section ids get an "s-" prefix; same-page links follow.
  html = html.replace(/\sid="(\d[^"]*)"/g, ' id="s-$1"').replace(/href="#(\d[^"]*)"/g, 'href="#s-$1"');
  // role="region" divs become <section> (prefer-native-element); a labelled section is the same landmark.
  html = html.replace(/<div class="(table[^"]*)"([^>]*?) role="region"([^>]*)>(<table[\s\S]*?<\/table>)<\/div>/g, '<section class="$1"$2$3>$4</section>');
  html = html.split(SMS_CONSENT).map(x => x.replace(/Bold Text and Call/g, 'Bold Text &amp; Call')).join(SMS_CONSENT);
  return html.replace(/<a\b([^>]*?)href="([^"]+)"([^>]*)>/g, (m, a, href, b) => {
    let attrs = a + b;
    if (href.startsWith(SITE + '/') && !href.startsWith(SITE + '/api/')) href = href.slice(SITE.length);
    if (/^https?:/.test(href) && !href.startsWith(SITE + '/api/') && !/\brel="/.test(attrs)) attrs += ' rel="noopener"';
    return `<a${a}href="${href}"${b}${attrs !== a + b ? attrs.slice((a + b).length) : ''}>`;
  });
}

const PAGES = [];
const add = p => { PAGES.push(p); page(p); };

// ---------- HOME ----------
const msgDemos = json('msgdemos.json');
const ind = json('industries.json');
// AEO QA (Holly, BTC-9): an unqualified compliance claim from the live text, qualified wherever it is shown.
for (const v of Object.values(ind)) v.paragraphs = v.paragraphs.map(x => x.replace('satisfying record-keeping obligations like FINRA Rule 4511 and the UK\'s FCA SYSC 10A', 'which can help support record-keeping obligations such as FINRA Rule 4511 and the UK\'s FCA SYSC 10A'));
const indShort = { 'Sales teams': 'Follow up the minute a lead raises a hand.', 'Healthcare and wellness': 'Appointment reminders and confirmations by text.', 'Real estate': 'Qualify buyers and book tours around the clock.', Education: 'Reach applicants on the channel they answer.', Legal: 'Keep client contact attached to the matter.', Insurance: 'Quote follow-ups and renewal nudges, logged.', 'Finance and mortgage': 'Document requests and rate calls on the record.' };
const indOrder = ['Sales teams', 'Healthcare and wellness', 'Real estate', 'Education', 'Legal', 'Insurance', 'Finance and mortgage'];
const CARDS = {};
{ const idx = fs.readFileSync(path.join(BLOG_SRC, 'index.html'), 'utf8'); for (const m of idx.matchAll(/<li><a href="\/blog\/([a-z0-9-]+)">(<img[^>]*>)<div><h3>([^<]*)<\/h3><p>([^<]*)<\/p><\/div><\/a><\/li>/g)) CARDS[m[1]] = { img: m[2], h: m[3], p: m[4] }; }
const INDUSTRIES = [['sales-teams', 'Sales teams'], ['healthcare-wellness', 'Healthcare and wellness'], ['real-estate', 'Real estate'], ['education', 'Education'], ['legal', 'Legal'], ['finance-mortgage', 'Finance and mortgage'], ['insurance', 'Insurance']];
const DOC_TYPES = [['whitepapers', 'Whitepapers'], ['guides', 'Guides'], ['ebooks', 'E-books']];
const TYPE_TAG = { whitepapers: 'Open whitepaper', guides: 'Open guide', ebooks: 'Open e-book' };
const BLOG_COUNT = fs.readdirSync(BLOG_SRC).filter(f => fs.existsSync(path.join(BLOG_SRC, f, 'index.html'))).length;
const readyDocs = t => Object.keys(META).filter(u => u.startsWith(`/resources/${t}/`) && V2[u] && V2[u].ready);
const RES_TYPES = [['Blogs', '/blog', BLOG_COUNT], ...DOC_TYPES.map(([t, n]) => [n, `/resources/${t}`, readyDocs(t).length])];
const countPill = n => n ? `<span class="count">${n}</span>` : '<span class="count soon">Soon</span>';
// Menu labels and one-line descriptors come from the site (industry lines are the home page's own).
const MENU = [
  ['Home', '/'],
  ['Solutions', 'solutions', [['Messaging + AI', '/solutions/messaging-ai', 'SMS, MMS, RCS, WhatsApp and AI agents'], ['Calling + AI', '/solutions/calling-ai', 'Click-to-call, calling lists, IVR and voice AI']],
    '<p class="dd-foot"><a href="/overview">Watch the 2:42 overview</a><a href="/pricing">See pricing</a></p>'],
  ['Industries', 'industries', INDUSTRIES.map(([sl, n]) => [n, `/industries/${sl}`, indShort[n]]),
    '<p class="dd-foot"><span>Every conversation logs to the Salesforce record.</span></p>'],
  ['Resources', 'resources', RES_TYPES.map(([n, h, c]) => [n, h, '', c]), ''],
  ['About Us', 'about', [['Customers', '/customers'], ['Our Team', '/our-team'], ['Contact Us', '/contact']],
    '<p class="dd-foot"><a href="/about">About Bold Text &amp; Call</a></p>'],
  ['Pricing', '/pricing'],
];
const MENU_LINKS = MENU.flatMap(([, , l]) => Array.isArray(l) ? l.map(([t, h]) => [t, h]) : []);
const inSection = (h, here) => h === here || (h !== '/' && here.startsWith(h + '/'));
const resFeature = () => { const f = Object.keys(META).find(u => /^\/resources\/[a-z]+\/./.test(u) && V2[u] && V2[u].ready);
  const [href, img, tag, title] = f ? [f, `/og/v2/${f.split('/').pop()}.png`, TYPE_TAG[f.split('/')[2]], META[f].h1] : ['/resources', '/og/v2/resources.png', 'Open library', 'Resources for Salesforce texting and calling'];
  return `<a class="dd-feature" href="${href}"><img ${thumb(img, '300px')} width="1200" height="630" alt="" loading="lazy" decoding="async"><span class="tag">${esc(tag)}</span><b>${esc(title)}</b><span>Free to read online. No form or email gate.</span></a>`; };
const ddItem = (here, [t, h, d, c]) => `<li><a href="${h}"${inSection(h, here) ? ' aria-current="page"' : ''}><b>${esc(t)}</b>${d ? `<span>${esc(d)}</span>` : ''}${c !== undefined ? countPill(c) : ''}</a></li>`;
const header = here => `<header class="site-header"><div class="in">
<a class="brand" href="/"><img src="/brand/logo-on-dark-124.webp" width="62" height="44" alt="Bold Text &amp; Call home"><span>Powered by 360SMS</span></a>
<nav class="nav" id="primary-nav" aria-label="Primary"><ul class="nav-list">${MENU.map(([n, k, l, foot]) => Array.isArray(l)
  ? `<li class="has-drop${l.some(([, h]) => inSection(h, here)) || (k === 'resources' && here.startsWith('/resources')) || (k === 'about' && here === '/about') ? ' current' : ''}"><button class="nav-btn" type="button" aria-expanded="false" aria-controls="drop-${k}">${esc(n)}</button><div class="drop drop-${k}" id="drop-${k}">${k === 'resources'
    ? `<div class="dd-cols"><div><p class="dd-kicker">Resource library</p><ul class="dd-list">${l.map(x => ddItem(here, x)).join('')}</ul><p class="dd-foot"><a href="/resources"${here === '/resources' ? ' aria-current="page"' : ''}>All resources</a></p></div>${resFeature()}</div>`
    : `<p class="dd-kicker">${esc(n)}</p><ul class="dd-list${l.length > 4 ? ' two' : ''}">${l.map(x => ddItem(here, x)).join('')}</ul>${foot.replace(/href="([^"]+)"/g, (m, h) => h === here ? m + ' aria-current="page"' : m)}`}</div></li>`
  : `<li><a href="${k}"${k === here ? ' aria-current="page"' : ''}>${esc(n)}</a></li>`).join('')}</ul></nav>
<div class="hdr-cta">${book()}<button class="nav-toggle" type="button" aria-expanded="false" aria-controls="primary-nav">Menu</button></div>
</div></header>`;
const TYPE = { whitepapers: ['Whitepaper', 'Whitepapers'], guides: ['Guide', 'Guides'], ebooks: ['E-book', 'E-books'] };
// R1: card and menu thumbnails, JPEG 480/640 px from og/v2/hero (made with sips); falls back to the PNG.
const thumb = (png, sizes = '(max-width: 640px) 100vw, (max-width: 1000px) 50vw, 380px') => { const n = png.split('/').pop().replace(/\.png$/, ''), h = f => fs.existsSync(path.join(OG_DIR, 'v2', 'hero', f));
  return h(n + '-480.jpg') && h(n + '-640.jpg') ? `src="/og/v2/hero/${n}-480.jpg" srcset="/og/v2/hero/${n}-480.jpg 480w, /og/v2/hero/${n}-640.jpg 640w" sizes="${sizes}"` : `src="${png}"`; };
const cover = url => { const n = url.split('/').pop(); return fs.existsSync(path.join(OG_DIR, 'v2', n + '.png')) ? `/og/v2/${n}.png` : null; };
const BLOG_TOPIC = s => /10dlc|personal-phones|pricing|implementation/.test(s) ? 'Setup and compliance' : /cti|dialer|voice/.test(s) ? 'Calling' : 'Messaging';
const blogCard = s => CARDS[s] ? `<li data-format="blog"><a href="/blog/${s}"><img src="/blog/images/${s}-0-card.webp" width="800" height="420" alt="" loading="lazy" decoding="async"><div><p class="fmt">Blog · ${BLOG_TOPIC(s)}</p><h3>${CARDS[s].h}</h3><p>${CARDS[s].p}</p></div></a></li>` : '';
const docCard = u => { const t = u.split('/')[2]; return `<li data-format="${t}"><a href="${u}">${V2[u] && V2[u].draft ? '<span class="draft-tag">Draft</span>' : ''}<img ${thumb(cover(u) || '/og/v2/resources.png')} width="1200" height="630" alt="" loading="lazy" decoding="async"><div><p class="fmt">${TYPE[t][0]} · Open page</p><h3>${esc(META[u].h1)}</h3><p>${esc(META[u].desc)}</p></div></a>${PDF && V2[u] && V2[u].ready && !V2[u].draft ? `<a class="card-pdf" href="${u}.pdf" download>Download PDF<span class="sr-only">: ${esc(META[u].h1)}</span></a>` : ''}</li>`; };

const footer = () => `<footer class="site-footer"><div class="wrap">
<div class="cols">
<div><a class="brand" href="/"><img src="/brand/logo-on-dark-124.webp" width="62" height="44" alt="Bold Text &amp; Call home" loading="lazy"><span>Powered by 360SMS</span></a>
<p class="tag">Salesforce messaging, SMS, calling, AI messaging agents and AI voice agents.</p>
<address>Bold Text &amp; Call is a BolderCRM company.<br>750 St. Andrews, Louisville, CO<br><a href="mailto:sales@boldercrm.com">sales@boldercrm.com</a><a href="tel:+13038003258">+1&nbsp;(303)&nbsp;800&#8209;3258</a></address></div>
${[['Solutions &amp; Products', [['Messaging + AI', '/solutions/messaging-ai'], ['Calling + AI', '/solutions/calling-ai'], ['360 Textolic', '/#textolic'], ['Salesforce texting, set up for you', '/salesforce-texting'], ['Product overview video', '/overview'], ...MORE_PRODUCTS.map(([n, , h]) => [n, h]), ['Pricing', '/pricing']]],
  ['Industries', INDUSTRIES.map(([s, n]) => [n, `/industries/${s}`])],
  ['Resources', [['All resources', '/resources'], ['Blogs', '/blog'], ...DOC_TYPES.map(([t, n]) => [n, `/resources/${t}`])]],
  ['Company', [['About Us', '/about'], ['Customers', '/customers'], ['Our Team', '/our-team'], ['Contact Us', '/contact'], ['Why choose us', '/#why-bold'], ['Compare your options', '/#compare'], ['Bold Text &amp; Call and 360SMS', '/#relationship'], ['Free trial &amp; Test Drive', APPX]]]]
  .map(([h, l]) => `<nav aria-label="Footer: ${h.replace('&amp;', 'and')}"><h2>${h}</h2><ul>${l.map(([n, u]) => `<li>${/^https?:/.test(u) ? ext(u, n) : `<a href="${u}">${n === esc(n) || /&amp;/.test(n) ? n : esc(n)}</a>`}</li>`).join('')}</ul></nav>`).join('\n')}
</div>
<nav class="connect" id="connect" aria-label="Connect with Bold Text and Call"><h2>Connect with Bold Text &amp; Call</h2>${social.map(([n, h]) => ext(h, n)).join('')}</nav>
<div class="legal"><nav aria-label="Legal policies" class="legal-links"><a href="/privacy">Privacy Policy</a><a href="/terms">Terms of Service</a><a href="/sms-terms">SMS Messaging Terms</a></nav><p>Salesforce is a trademark of Salesforce, Inc. Other platform names and logos belong to their owners. © Bold Text &amp; Call</p></div>
</div></footer>`;
const logos = [['Volkswagen', 150, 127], ['Deloitte', 150, 34], ['PwC', 150, 115], ['Chanel', 150, 148], ['Audi', 150, 92], ['OLX', 150, 87], ['Nasdaq', 150, 43], ['KPMG', 150, 62], ['Walgreens', 150, 158], ['HeroFinCorp', 150, 107]];
const compareRows = [
  ['Installation around your workflows', 'We install and configure the product in your Salesforce org and fit messaging, calling and automation to the way your team already works.', 'Implementation scope varies. Ask whether workflow configuration and ongoing changes are included or require a separate service.', 'Your team designs, integrates, tests and deploys, then owns every workflow change.'],
  ['One team for texting and calling', 'US-based account managers and support for messaging and calling. One team, one call.', 'Support coverage varies by vendor. Check whether messaging and calling share a support team or involve separate providers.', 'You staff account ownership, troubleshooting and user support yourself.'],
  ['Live calling alongside messaging', 'Inbound and outbound calling, click-to-call, calling lists, routing, IVR, transfers and monitoring, all inside Salesforce.', 'Some apps focus on texting; others include calling or integrate with a phone provider. Confirm the included features, contracts, and support.', 'You integrate telephony, build call controls and routing, and connect call activity to Salesforce.'],
  ['Breadth of channels and features', 'SMS, MMS, RCS, WhatsApp, LINE, WeChat, Kakao Talk, Viber and more, plus calling, AI assist and automation.', 'SMS first. WhatsApp, RCS and other channels often need a higher plan or a paid add-on.', 'Each channel adds provider integrations, consent handling, delivery tracking and upkeep.'],
  ['AI voice and messaging agents', 'Optional AI voice and messaging agents, suggested replies, and AI call transcripts, scoring, sentiment and summaries.', 'AI is often a paid add-on or limited to summaries. AI voice agents may need yet another vendor.', 'You design the agents, connect knowledge, build handoffs and maintain prompts.'],
  ['Mobile calling and messaging on a business number', "Textolic for iOS and Android puts business-number calls and texts on your team's own phones, synced to Salesforce.", 'Mobile texting may be included, but business-number calling usually stays on a separate phone system.', 'You build or buy mobile apps, then maintain device support and Salesforce sync.'],
  ['Flow automation that fits your process', 'We set up speed-to-lead, follow-ups, reminders and drip campaigns by extending your existing Flows.', 'Automation tools are included, but your team builds, tests and maintains the flows.', 'Your engineers build, monitor and update every workflow and integration.'],
  ['Ongoing maintenance', 'A maintained product backed by our account management and support, not a custom build your team owns alone.', 'Support for the app itself. Phone service, add-ons and custom work are supported separately, or not at all.', 'Your team owns API changes, security updates, failures and enhancement requests.'],
];
const HOME_FEATURED = [...DOC_TYPES.flatMap(([t]) => readyDocs(t)).slice(0, 3).map(docCard), ...['10dlc-registration-salesforce', 'send-sms-from-salesforce', 'speed-to-lead-salesforce'].map(blogCard)].slice(0, 3).join('');
const homeBody = `
<section class="hero home-hero" id="top" aria-labelledby="home-h1"><div class="wrap grid2">
<div><p class="kicker">All Conversations. Fully Connected. Inside Salesforce.</p>
<h1 id="home-h1"><span class="hw"><span>Text<i>.</i></span></span> <span class="hw"><span>Call<i>.</i></span></span> <span class="hw"><span>Close<i>.</i></span></span></h1>
<p class="lead" style="color:#ffffffdb;margin-top:20px;font-size:1.1875rem;line-height:1.6;max-width:34em">Texting and calling inside Salesforce, set up for you. Bold Text &amp; Call is powered by 360SMS: our small US-based team installs it, configures it around your workflows, and supports you after launch.</p>
<div class="row">${book()}<a class="btn line" href="${media('product-overview-v2.mp4')}" data-video data-title="Bold Text &amp; Call product overview (2:42)" data-desc="A walkthrough of messaging, calling and automation inside the CRM, 2 minutes 42 seconds." data-poster="/product/product-overview-v2-poster.webp">Watch 2:42 overview ${play}</a></div></div>
<figure class="hero-stage"><div class="stage-art"><div class="chips" aria-hidden="true"><span class="chip c1">SMS</span><span class="chip c2">WhatsApp</span><span class="chip c3">RCS</span><span class="chip c4">Calling</span><span class="chip c5">Email</span></div><div class="player"><picture><source type="image/avif" srcset="/product/hero-overview-v5-poster-640.avif 640w, /product/hero-overview-v5-poster.avif 1280w" sizes="(max-width: 1000px) 100vw, 640px"><img src="/product/hero-overview-v5-poster.webp" srcset="/product/hero-overview-v5-poster-640.webp 640w, /product/hero-overview-v5-poster.webp 1280w" sizes="(max-width: 1000px) 100vw, 640px" width="1280" height="720" fetchpriority="high" alt="Opening frame of the product animation: the words Every channel. Every silo. above separate channel labels such as SMS, WhatsApp, RCS, calling and email."></picture><a class="play" href="/product/hero-overview-v5.mp4" data-hero data-poster="/product/hero-overview-v5-poster.webp" data-label="Bold Text &amp; Call product overview animation, no sound"><span>${play} Play the animation<span class="sr-only"> (silent, about the product)</span></span></a></div></div>
<figcaption class="alt">Silent animation, no sound. The opening frame reads "Every channel. Every silo." and shows SMS, MMS, RCS, WhatsApp, WeChat, Viber, Kakao Talk, LinkedIn, Instagram, Facebook, web chat, email, calling and an AI voice bot as separate channels. For a narrated walkthrough, see the <a href="/overview" style="color:var(--sky)">product overview video</a>.</figcaption></figure>
</div></section>

<section class="trust" aria-label="At a glance"><div class="wrap"><ul><li>Native to Salesforce</li><li>Powered by 360SMS</li><li>US-based setup and support</li><li>Open, line-by-line pricing</li></ul></div></section>

<section class="sec white intent" aria-labelledby="start-h"><div class="wrap"><h2 id="start-h">Where do you want to start?</h2><ul class="intent-cards">
<li><a href="/solutions/messaging-ai"><b>Text and AI messaging</b><span>SMS, MMS, RCS, WhatsApp and Flow automation.</span><span class="go">Explore Messaging + AI</span></a></li>
<li><a href="/solutions/calling-ai"><b>Calling and AI voice</b><span>Click-to-call, calling lists, IVR and transcripts.</span><span class="go">Explore Calling + AI</span></a></li>
<li><a href="/pricing"><b>Pricing and setup</b><span>Licenses, numbers, credits and one-time setup, split out.</span><span class="go">See pricing</span></a></li></ul></div></section>

<section class="sec showcase" aria-labelledby="platform-h"><div class="wrap"><div class="sc-head"><h2 id="platform-h">One workspace inside Salesforce</h2><div class="tabs" role="tablist" aria-label="Platform" hidden><button type="button" role="tab" id="tab-messaging" aria-controls="messaging" aria-selected="true">Messaging + AI</button><button type="button" role="tab" id="tab-calling" aria-controls="calling" aria-selected="false" tabindex="-1">Calling + AI</button><button type="button" role="tab" id="tab-textolic" aria-controls="textolic" aria-selected="false" tabindex="-1">Textolic Mobile</button></div></div>
<section class="tabpanel" id="messaging" aria-labelledby="messaging-title"><div>
<p class="kicker">Messaging + AI</p><h2 id="messaging-title">Messaging + AI</h2>
<p class="lead"><strong>Your team replies. Automation starts the follow-up.</strong></p>
<p class="prose">Receive SMS, MMS, RCS, WhatsApp, LINE, WeChat, Kakao Talk, Viber and other messages inside Salesforce, and let your team respond personally. Automation handles speed to lead by triggering outreach when a new lead arrives. When you want more, AI suggests replies, summarizes conversations, or runs the conversation as a messaging agent that hands off to your team.</p>
<p class="note">Read more: <a href="/blog/send-sms-from-salesforce">How to send SMS from Salesforce</a> · <a href="/blog/whatsapp-salesforce-integration">WhatsApp integration options</a></p>
<nav class="subnav" aria-label="Messaging and AI topics" style="color:var(--heading)"><a href="#messaging-demos">Demos + AI features</a><a href="#messaging-capabilities">Capabilities</a></nav>
<div id="messaging-demos"><h3 class="sr-only">Messaging product demos</h3><div class="grid">
${msgDemos.map(m => demoCard(m.tab, m.description, m.src, m.id === 'automated-ai' ? { id: 'agents', extra: '<p>Read more: <a class="ext" href="/blog/ai-voice-agent-salesforce">AI voice agents for Salesforce</a></p>' } : {})).join('\n')}
</div></div>
<div id="messaging-capabilities" style="margin-top:56px"><h3 class="h2" style="font-size:clamp(1.6rem,1.2rem + 1.4vw,2.4rem)">Messaging capabilities</h3><div class="grid">
${demoCard('Team conversation inbox', 'Receive messages across channels and let a team member reply personally, from the right Salesforce record.', 'messaging-inbox-demo-v1.mp4')}
${demoCard('Bulk and group', 'Message from reports, campaigns and list views, or run group threads.', 'bulk-and-group-demo-v1.mp4')}
${demoCard('Automation for speed to lead', 'Trigger automated messaging and calling workflows when new leads arrive to reduce response delays. Extend Salesforce Flow with follow-ups, reminders and drip campaigns.', 'speed-to-lead-demo-v1.mp4')}
${card('Consent controls', 'Opt-out handling and compliance controls built into sending.')}
${card('Analytics', 'Delivery, response and campaign reporting in Salesforce.')}
${demoCard('Surveys and reminders', 'Collect answers and send event reminders that write back.', 'appointment-reminders-demo-v1.mp4')}
</div><p class="note">Read more: <a href="/blog/send-bulk-sms-from-salesforce">Sending bulk SMS from Salesforce</a></p></div>
</div></section>
<section class="tabpanel" id="calling" aria-labelledby="calling-title"><div>
<p class="kicker">Calling + AI</p><h2 id="calling-title">Calling + AI</h2>
<p class="lead"><strong>Your team makes the calls. Salesforce keeps the context.</strong></p>
<p class="prose">Give reps the tools to make outbound calls, answer inbound calls and work calling lists. Route callers to a team member, transfer when needed and keep every call tied to the right Salesforce record. AI voice agents are an option, not a requirement.</p>
<p class="prose">After the call, go beyond the recording with AI-driven call scoring, sentiment analysis, intent and topic detection, and a full call transcript. AI-generated meeting minutes, action items and call insights help your team review the conversation and plan the next step—all inside Salesforce.</p>
<p class="note">Read more: <a href="/blog/what-is-salesforce-cti">What is Salesforce CTI?</a></p>
<nav class="subnav" aria-label="Calling and AI topics"><a href="#calling-demos">Demos + AI features</a><a href="#calling-capabilities">Capabilities</a></nav>
<div id="calling-demos"><h3 class="sr-only">Calling demonstrations and call log details</h3><div class="grid">
${demoCard('Outbound calling from a record', 'Make an outbound call directly from a Salesforce record and keep the conversation connected to your customer context.', 'cti-outbound-demo-v5.mp4')}
${demoCard('Inbound Calling', 'Answer incoming calls inside Salesforce and keep the conversation connected to the right customer record.', 'cti-inbound-demo-v4.mp4')}
${demoCard('AI Voice Agents', 'Answer inbound calls at any hour, qualify callers, book meetings and hand off to your team, with outcomes logged to Salesforce.', 'ai-voice-agent-demo-v3.mp4', { id: 'voice', extra: '<ul class="checks2">' + ['Custom qualification questions and FAQ answers', 'Lead scoring and high-intent routing', 'Summary, answers and next steps written to the record', 'Works with or without Agentforce'].map(x => `<li>${x}</li>`).join('') + '</ul>' })}
${demoCard('Conversational Insights', 'Explore AI-powered insights from your calling conversations inside Salesforce.', 'cti-conversational-insights-v2.mp4')}
${demoCard('The complete call log', 'Watch recording playback and AI-powered call insights, summaries and analysis on a real Salesforce call log.', 'cti-call-insights-v2.mp4')}
</div>
<p class="note">Watch outbound and inbound calling in Salesforce, explore Conversational Insights, or select the complete call log for recording playback and AI-powered post-call analysis.</p></div>
<div id="calling-capabilities" style="margin-top:56px"><h3 class="h2" style="font-size:clamp(1.6rem,1.2rem + 1.4vw,2.4rem)">Calling capabilities</h3><div class="grid">
${card('Click-to-call', 'Dial from any record.')}
${card('Calling lists', 'Help reps work through calling lists with automated dialing and outcomes on the record.')}
${demoCard('Routing and IVR', 'Send callers to the right person.', 'ivr-call-routing-demo-v1.mp4')}
${card('Voice broadcast', 'Reach a list with a recorded message, or launch outbound calls with an AI voice agent or a team member.')}
${card('Monitor and transfer', 'In-call announcements, transfers, conferences and monitoring.')}
${card('Transcription and scoring', 'AI transcripts and scoring on calls, then automated follow-ups.')}
${card('Call metrics', 'Volume, talk time and outcomes by rep.')}
${card('Triggered outbound calling', 'Use Salesforce Flow to trigger outbound calling when a lead arrives or a record changes, configured around your team’s workflows.')}
</div><p class="note">Read more: <a href="/blog/salesforce-dialer">Built-in or third-party dialer</a></p></div>
</div></section>
<section class="tabpanel" id="textolic" aria-labelledby="textolic-title"><div>
<p class="kicker">Mobile App</p><h2 id="textolic-title">Your business number on any phone</h2>
<p class="lead">Call and message using your assigned business numbers rather than your personal number. Take Salesforce context and synced call activity with you on the go.</p>
<p class="note">Read more: <a href="/blog/reps-texting-from-personal-phones">Why reps should not text from personal phones</a></p>
<div class="grid two">
${demoCard('Business Calls. Any Device.', 'Make and receive calls on your business numbers from your own phone. Keep inbound, outbound and missed calls together in the Textolic Calls view.', 'textolic-demo-v4.mp4')}
<article class="card"><h3>Get 360 Textolic</h3><p>360 Textolic demonstration supplied by the BTC team. Screens and channel availability may vary by configuration.</p><p>Requires an active Salesforce account, configured 360 CTI and/or 360SMS, and the required licenses. Features depend on your configuration. The BTC team helps with setup.</p><div class="row" style="margin-top:8px">${ext('https://apps.apple.com/us/app/360-textolic/id6474128651', 'App Store (iOS)', 'btn solid')}${ext('https://play.google.com/store/apps/details?id=com.app360.callmanagement', 'Google Play (Android)', 'btn outline')}</div></article>
</div>
</div></section>
</div></section>

<section class="sec dark spot" id="why-bold" aria-labelledby="why-bold-title"><div class="wrap">
<h2 id="why-bold-title">Why choose Bold Text &amp; Call?</h2>
<div class="grid">
<article class="card feature"><h3>We install and set it up for you.</h3><p>The Bold Text &amp; Call team completes installation and setup in your Salesforce org. You get hands-on help instead of another tool to figure out and administer.</p><p>Native to Salesforce, with no middleware or extra login. Works across all Salesforce Clouds—including Sales Cloud, Service Cloud, Nonprofit Cloud and more—with outcomes logged to the records you already use.</p></article>
<article class="card"><p class="kicker">Credibility</p><h3>Powered by 360SMS</h3><p class="score">4.89/5</p><p>360SMS’s AppExchange rating shown on the provider’s listing, checked November 5, 2026. Ratings may change; see current reviews on the listing.</p><p>360SMS has been on AppExchange for 10+ years.</p>${ext(APPX + '&tab=r', 'Read reviews on AppExchange', 'ext')}</article>
${demoCard('People and AI, your call', 'Your team calls, answers and replies personally. Add optional AI messaging agents and AI voice agents where they help.', 'people-or-ai-agents-demo-v1.mp4')}
${demoCard('Choice of channels, one record', 'SMS, WhatsApp, RCS, chat and more share the same Salesforce record context, so history stays together.', 'choice-of-channels-demo-v1.mp4')}
${demoCard('Speed to lead with Flow', 'Trigger messaging and calling workflows the moment a lead arrives, and extend them with Salesforce Flow.', 'speed-to-lead-demo-v1.mp4')}
${demoCard('Flexible records and calling', 'Standard or custom objects and phone fields, calling lists, routing, IVR, transfer, monitoring and metrics.', 'flexible-records-demo-v1.mp4')}
${demoCard('Compatible with Marketing Cloud', 'Bring messaging into your marketing workflows with Salesforce Marketing Cloud compatibility.', 'marketing-cloud-demo-v1.mp4')}
${card('Works with Omni-Channel', 'Compatible with Salesforce Omni-Channel, supporting your team’s connected service workflows.')}
${demoCard('Free trial, no obligation', 'Try Bold Text & Call with no obligation to purchase. Explore the features that matter to your team and verify that the product fits your Salesforce workflows. Confirm trial duration, enabled features, and included usage allowances with our team before activation. Paid service is separate and subject to agreed terms.', 'free-trial-demo-v1.mp4')}
</div>
<p class="note">Read more: <a href="/blog/360sms-implementation-partner">Buy direct or with an implementation team</a></p>
<details class="compare" id="compare"><summary>Compare your options</summary><div class="inner">
<h2 id="compare-title">Bold Text and Call, competitors, or build your own.</h2>
<p class="lead">Our services are hands on. We handle installation and configuration around your Salesforce workflows and offer access to US-based Account Managers and support resources throughout the product lifecycle. Contact us by call, message, or email. Your implementation scope and support arrangements are confirmed in your agreement. Compare the approaches below; other vendors’ features and services vary by plan.</p>
<div class="table" style="margin-top:24px" role="region" aria-labelledby="compare-cap" tabindex="0"><table><caption id="compare-cap">Comparison of Bold Text and Call, typical texting apps and building your own</caption>
<thead><tr><th scope="col">Capability</th><th scope="col">Bold Text and Call</th><th scope="col">Typical texting apps</th><th scope="col">Build your own</th></tr></thead>
<tbody>${compareRows.map(([c, a, b, d]) => `<tr><th scope="row">${esc(c)}</th><td class="us">${tick}${esc(a)}</td><td>${esc(b)}</td><td>${esc(d)}</td></tr>`).join('')}</tbody></table></div>
<p class="note">Channel and feature availability depends on your license and region.</p>
<p class="note">Typical texting apps describes a category-level comparison, not every provider. Features, implementation services and support vary by vendor and plan.</p>
<p class="note">Read more: <a href="/blog/best-salesforce-sms-apps">SMS apps for Salesforce compared</a></p>
</div></details>
</div></section>

<section class="sec dark spot spot-end" id="relationship" aria-labelledby="relationship-title"><div class="wrap">
<p class="kicker">BTC and 360SMS</p><h2 id="relationship-title">Same technology. A team to work with.</h2>
<p class="lead">Bold Text &amp; Call is powered by 360SMS. Choosing BTC is not choosing a different platform. It means choosing the same Salesforce-native technology along with hands-on implementation from the BTC team.</p>
<div class="grid two">
${demoCard('360SMS supplies the technology', 'The underlying Salesforce-native communications technology comes from 360SMS.', '360sms-technology-demo-v1.mp4')}
${demoCard('BTC sets it up in your org', 'The BTC team completes installation and setup in your Salesforce org, built around your workflow requirements.', 'btc-setup-demo-v1.mp4', { extra: '<ul class="pills" aria-label="What the BTC team sets up"><li>Messaging</li><li>Calling</li><li>Salesforce Flow</li><li>Optional AI agents</li><li>Mobile</li></ul>' })}
</div>
<p class="note" style="font-size:1.0625rem"><strong style="color:#fff">Buying direct or going with BTC?</strong> Both start from the same technology. Choose BTC if you want a team to work with on installation and setup, shaped around how your own Salesforce workflows run.</p>
</div></section>

<section class="sec" id="industries" aria-labelledby="industries-title"><div class="wrap">
<p class="kicker">Industries</p><h2 id="industries-title">Built for teams that run on Salesforce.</h2>
<p class="lead">Pick yours. Compliance needs differ by industry, so configure consent and messaging rules to fit your own policies.</p>
<div class="ind">${indOrder.map((k, i) => { const v = ind[k]; return `<details id="industry-panel-${i}" name="industry"><summary><span class="t"><b>${esc(k)}</b><span>${esc(indShort[k])}</span></span></summary><div class="body"><h3 class="sr-only">${esc(v.name)}</h3><p>${esc(v.summary)}</p><ul class="pills" aria-label="${esc(v.name)} use cases">${v.tags.map(t => `<li>${esc(t)}</li>`).join('')}</ul><details class="more"><summary>Read more <span class="sr-only">about ${esc(v.name)}</span></summary>${v.paragraphs.map(p => `<p>${esc(p)}</p>`).join('')}</details><p class="more"><a href="/industries/${INDUSTRIES.find(([, n]) => n === k)[0]}">Read the ${esc(k.toLowerCase())} page</a></p></div></details>`; }).join('\n')}</div>
</div></section>

<section class="sec mist" id="customers" aria-labelledby="customers-title"><div class="wrap">
<p class="kicker">Customers</p><h2 id="customers-title">What customers say</h2>
<ul class="quotes">${[['Calling Lists alone increased our outbound call volume by 5X', 'Aaron McDaniel', 'Marketing Manager, RPOA Advisors']].map(([q, n, r]) => `<li><figure><blockquote><p>“${esc(q)}”</p></blockquote><figcaption><b>${esc(n)}</b>${esc(r)}${/5X/.test(q) ? '<span class="vary">One customer’s experience; results vary by team.</span>' : ''}</figcaption></figure></li>`).join('')}</ul>
<h3 class="logos-h">Trusted by companies worldwide</h3>
<p class="note">A selection of 360 Degree Cloud customers.</p>
<ul class="logos">${logos.map(([n, w, h], i) => `<li><img src="/brand/customers/customer-${String(i + 1).padStart(2, '0')}.webp" width="${w}" height="${h}" alt="${n} logo" loading="lazy" decoding="async"></li>`).join('')}</ul>
<p class="more"><a href="/customers">See customers</a></p></div></section>

<section class="sec" id="pricing" aria-labelledby="pricing-title"><div class="wrap">
<p class="kicker">Pricing</p><h2 id="pricing-title">Clear pricing for texting, calling and chat.</h2>
<p class="lead">Licenses, numbers, pay-as-you-go credits and one-time setup, split out so you only pay for what you use.</p>
<div class="grid">
${card('Texting', '<p class="price">From $15</p><p>per user / month, billed yearly. Team $20, plus pay-as-you-go credits.</p>')}
${card('Calling', '<p class="price">$44</p><p>per user / month, billed yearly. Unlimited US &amp; Canada calling, fair use 2,500 pooled minutes per user.</p>')}
${card('WhatsApp & chat', '<p class="price">$15</p><p>per user / month for WhatsApp Business. WebChat $500 / year.</p>')}
</div>
<div class="row"><a class="btn outline" href="/pricing">See full pricing and estimate your costs ${arrow}</a></div>
</div></section>

<section class="sec light trust-res" aria-labelledby="open-res-h"><div class="wrap grid-res">
<article class="card compliance"><p class="eyebrow">Consent controls</p><h2 class="h3">Opt-out handling built into sending</h2><p>Opt-out handling and compliance controls built into sending. Compliance needs differ by industry, so configure consent and messaging rules to fit your own policies.</p><p><a class="ext" href="/blog/10dlc-registration-salesforce">Read: 10DLC registration for Salesforce texting</a></p></article>
<div><div class="res-head"><h2 id="open-res-h" class="h3">Featured open resources</h2><a href="/resources">All resources</a></div><ul class="cards res three">${HOME_FEATURED}</ul></div>
</div></section>

<section class="sec deep end-cta" aria-labelledby="close-h"><div class="wrap"><div><h2 id="close-h">See it running in your Salesforce org</h2><p>Short walkthrough tailored to your team.</p></div><div class="row">${book()}<a class="btn line" href="/contact">Contact Us</a></div></div></section>`;
const SOFTWARE = { '@type': 'SoftwareApplication', '@id': `${SITE}/#software`, name: 'Bold Text & Call', applicationCategory: 'BusinessApplication', operatingSystem: 'Salesforce', description: 'Salesforce-native team messaging (SMS, MMS, RCS, WhatsApp), inbound and outbound calling, calling lists, extensible message automation, and optional AI messaging and voice agents. Powered by 360SMS; installed, configured and supported by Bold Text & Call.', url: `${SITE}/`, provider: { '@id': ORG['@id'] }, offers: { '@type': 'Offer', price: '15', priceCurrency: 'USD', description: 'Texting Starter: from $15 per user per month, billed yearly. Numbers, usage and setup are extra.', url: `${SITE}/pricing` } };
add({ url: '/', file: 'index.html', title: 'Salesforce Messaging, Calling, Automation & AI Agents | Bold Text & Call', desc: 'Make and answer calls, receive messages and reply as a team inside Salesforce. Improve speed to lead with messaging automation and optional AI agents.', body: homeBody, announce: true, nodes: [ORG, WEBSITE, SOFTWARE], headExtra: '<link rel="preload" as="image" type="image/avif" imagesrcset="/product/hero-overview-v5-poster-640.avif 640w, /product/hero-overview-v5-poster.avif 1280w" imagesizes="(max-width: 1000px) 100vw, 640px" fetchpriority="high">\n' });

// ---------- Web-to-Lead forms (shared parts) ----------
const w2lHidden = (leadSource) => `<input type="hidden" name="oid" value="${W2L.oid}"><input type="hidden" name="retURL" value="${W2L.retURL}"><input type="hidden" name="lead_source" value="${leadSource}">`;
const captcha = p => `<input type="hidden" name="captcha_settings" value="${esc(JSON.stringify({ keyname: W2L.recaptchaKeyName, fallback: 'true', orgId: W2L.oid, ts: '' }))}" data-captcha-settings>
<div class="g-recaptcha" id="${p}-captcha" data-sitekey="${W2L.recaptchaSiteKey}" hidden></div>`;
const honeypot = (p, label) => `<div class="hp" aria-hidden="true"><label for="${p}-fax">${label}</label><input id="${p}-fax" type="text" name="${W2L.honeypot}" tabindex="-1" autocomplete="off" data-v="hp"></div>`;
const nameFields = p => `<div class="two"><div class="field"><label for="${p}-first">First name<span class="req">Required</span></label><input id="${p}-first" type="text" name="first_name" autocomplete="given-name" maxlength="40" required aria-required="true" data-v="first"></div>
<div class="field"><label for="${p}-last">Last name<span class="req">Required</span></label><input id="${p}-last" type="text" name="last_name" autocomplete="family-name" maxlength="80" required aria-required="true" data-v="last"></div></div>`;
// ---------- contact form (shared) ----------
const contactForm = p => `<form class="form" action="${W2L.action}" method="POST" data-w2l aria-describedby="${p}-note">
${w2lHidden('Web')}<input type="hidden" name="${W2L.consentVersion}" value="${W2L.consentVersionValue}">
<p id="${p}-note" class="hint" style="margin:0">Fields marked Required must be filled in. Everything else is optional.</p>
${nameFields(p)}
<div class="two"><div class="field"><label for="${p}-email">Work email<span class="req">Required</span></label><input id="${p}-email" name="email" type="email" autocomplete="email" maxlength="80" required aria-required="true" data-v="email"></div>
<div class="field"><label for="${p}-company">Company<span class="req">Required</span></label><input id="${p}-company" type="text" name="company" autocomplete="organization" maxlength="40" required aria-required="true" data-v="company"></div></div>
<div class="field"><label for="${p}-phone">Phone<span class="opt">Optional</span></label><input id="${p}-phone" name="phone" type="tel" autocomplete="tel" maxlength="40" aria-describedby="${p}-phone-hint" data-v="phone"><p class="hint" id="${p}-phone-hint">Required only if you opt in to text messages below.</p></div>
<div class="field"><label for="${p}-message">Anything you'd like us to know?<span class="opt">Optional</span></label><textarea id="${p}-message" name="description" rows="6" maxlength="5000" placeholder="Your Salesforce setup, team size, channels you need..." aria-describedby="${p}-count"></textarea><p class="hint" id="${p}-count" data-count>0 / 5,000</p></div>
${honeypot(p, 'Company fax')}
<div class="consent field"><input id="${p}-sms" name="${W2L.consent}" type="checkbox" value="1" aria-describedby="${p}-sms-links" data-v="sms"><div><label for="${p}-sms"><b>Text messages <span class="opt">Optional</span></b>${SMS_CONSENT}</label><p id="${p}-sms-links" class="hint"><a href="/privacy">Privacy Policy</a> · <a href="/sms-terms">SMS Terms</a></p></div></div>
<p class="hint">We use the information you submit to respond to your inquiry. Submitting this form does not sign you up for marketing, and you will not receive text messages unless you check the optional box above.</p>
${captcha(p)}
<div class="status" role="status" tabindex="-1" hidden></div>
<div><button class="btn solid" type="submit">Send inquiry</button></div>
</form>`;

// ---------- SALESFORCE TEXTING ----------
const sftFaq = [
  ['Is this a separate app my team has to log into?', 'No. Texting and calling run inside Salesforce, on the records your team already uses. Messages and calls are logged in Salesforce.'],
  ['Who builds the setup?', 'We do. Bold Text & Call is a small US-based Salesforce implementation team. We install, configure and support the software, which is powered by 360SMS.'],
  ['What does it cost?', 'Texting starts from $15 per user per month, billed annually. Phone numbers, message and call usage, and one-time setup are priced separately. Plan conditions and availability are on our pricing page.'],
  ['Is there a free trial?', 'Yes, a free trial with no obligation. The trial length and what it includes are confirmed with our team when we set it up.'],
  ['Can I keep my existing phone number?', 'Number options depend on your current carrier and use case. We review what is possible with your team during scoping before you commit. Texting numbers need carrier registration, and carriers decide approval.'],
  ['What editions of Salesforce does it work with?', 'Tell us your edition and setup on the walkthrough or in the question form below, and we will confirm what applies to your org.'],
];
const faqHtml = qa => `<div class="faq2">${qa.map(([q, a]) => `<details><summary><h3>${esc(q)}</h3></summary><p>${esc(a)}</p></details>`).join('')}</div>`;
const team = [
  ['josh-rodgers', 'Josh Rodgers', 'CEO', 'Josh leads Bold Text & Call and still runs a lot of our product demos himself. A developer by training, he designs how our messaging and calling tools work inside Salesforce, so customers get features that fit real sales and service workflows.', "Outside work, you'll find him spending time with his family, on a disc golf course, skiing, or cheering on the Timbers and the Oregon Ducks."],
  ['daniel-howell', 'Daniel Howell', 'Account Manager', 'Daniel works with our customers after launch to make sure Salesforce messaging keeps delivering results. He leads our real estate investment customers and knows how investors use Salesforce to move deals faster.'],
  ['anu-chaudhary', 'Anu Chaudhary', 'Account Manager', "Anu is a Salesforce pro who helps customers get the most from their texting and calling tools, from onboarding through renewal. She's the go-to person when your team is ready to grow into new channels."],
  ['mckay-howell', 'McKay Howell', 'Senior Architect', 'McKay designs and builds the Salesforce setups behind our messaging and calling solutions. When a customer needs custom automation, flows, or integrations, McKay makes it work cleanly inside their org.'],
  ['rachel-reece', 'Rachel Reece', 'Support Manager', 'Rachel runs our US-based support team and knows Salesforce messaging from every angle. When something needs fixing, she gets you a real answer fast, so your team can get back to talking with customers.'],
];
const pic = (base, w, h, alt, attrs = '', sizes = '') => `<picture><source type="image/avif" srcset="${base}-720.avif 720w, ${base}.avif ${w}w"${sizes ? ` sizes="${sizes}"` : ''}><source type="image/webp" srcset="${base}-720.webp 720w, ${base}.webp ${w}w"${sizes ? ` sizes="${sizes}"` : ''}><img src="${base}.webp" width="${w}" height="${h}" alt="${esc(alt)}" ${attrs}></picture>`;
const sftBody = `
<section class="hero page-hero" aria-labelledby="sft-h1"><div class="wrap grid2">
<div><p class="kicker">Salesforce texting and calling</p>
<h1 id="sft-h1" class="h2">Text and call inside Salesforce. <em>We handle the setup.</em></h1>
<p class="lead">Your reps text and call from the records they already use, and every conversation is logged. Our small US-based team installs it, configures it around your workflows, and supports you after launch.</p>
<div class="row">${book('Book a personal walkthrough')}<a class="btn line" href="#ask">Ask about your workflow</a></div>
<ul class="checks2" style="margin-top:24px"><li>Texting from $15/user/month, annual</li><li>Free trial, no obligation</li><li>Runs inside Salesforce</li></ul>
<p class="byline"><img src="/team/josh-rodgers.webp" alt="" width="48" height="48"><span>Walkthroughs are often run by <b>Josh Rodgers</b>, our CEO.</span></p></div>
<figure>${pic('/product/record-messaging-v6-poster', 1280, 720, 'Opening frame of the record messaging demo: Every channel. Right inside Salesforce., with SMS, WhatsApp, RCS and AI replies', 'fetchpriority="high"', '(max-width: 1000px) 100vw, 600px')}
<p style="margin-top:14px"><a class="btn line" href="${media('record-messaging-v6.mp4')}" data-video data-title="Record messaging demo" data-desc="Send and receive SMS from a Salesforce record. Every message is logged on the record, with on-screen captions." data-poster="/product/record-messaging-v6-poster.webp">${play} Watch it in Salesforce</a></p>
<figcaption>Real product capture: texting from a Salesforce record. The demo has on-screen captions; use the player controls.</figcaption></figure>
</div></section>
<section class="sec mist" aria-labelledby="sft-proof"><div class="wrap">
<h2 id="sft-proof" class="kicker" style="font:500 12px/1.4 var(--mono)">From a customer</h2>
<figure style="margin-top:16px"><blockquote><p class="h2" style="font-size:clamp(1.6rem,1.2rem + 1.6vw,2.6rem)">"Calling Lists alone increased our outbound call volume by 5X."</p></blockquote><figcaption><b>Aaron McDaniel</b>, Marketing Manager, RPOA Advisors. One customer's experience; results vary by team.</figcaption></figure>
</div></section>
<section class="sec" aria-labelledby="sft-ben"><div class="wrap">
<p class="kicker">What your team gets</p><h2 id="sft-ben">Conversations where your data already lives.</h2>
<p class="lead">No copying numbers into a phone. No message history stuck in someone's pocket. Texts and calls sit on the Salesforce record, next to the deal.</p>
<div class="grid">${card('Text from any record', 'Send and receive SMS from Leads, Contacts, Opportunities or Cases. Every message is logged on the record, so the whole team sees the conversation.')}${card('Call without switching tabs', 'Click to call from Salesforce, with calls logged where your reps already work. Calling Lists help reps work through outbound queues.')}${card('Automate with Flow', 'Send the right text when something changes: a new Lead, a status update, a missed appointment. Built in your org with the tools your admin knows.')}${card('Bulk send from lists and reports', 'Message a list view, report or campaign at once, personalized from Salesforce fields and logged per record.')}</div>
<p class="note">Read more: <a href="/blog/salesforce-sms-integration">Salesforce SMS integration checklist</a> · <a href="/blog/send-sms-from-salesforce">How to send SMS from Salesforce</a></p>
</div></section>
<section class="sec mist" aria-labelledby="sft-how"><div class="wrap">
<p class="kicker">How implementation works</p><h2 id="sft-how">You talk to the people who build it.</h2>
<ol class="steps4">${[['Personal walkthrough', 'Show us how your team uses Salesforce today. We demo the product on real records and tell you plainly what fits.'], ['Scope your setup', 'Review users, numbers, channels, workflow requirements and pricing with our team before proceeding.'], ['We install and configure', 'Our team installs the package in your org, sets up numbers and permissions, and builds the Flows you agreed on.'], ['Plan your launch and support', 'Confirm the handover, training and ongoing support arrangements in your agreement, with a team you can contact after launch.']].map(([h, p]) => `<li><h3>${h}</h3><p style="margin-top:8px">${p}</p></li>`).join('')}</ol>
<p class="note">Texting numbers need carrier registration. We guide you through it, but approval is decided by the carriers. Read <a href="/blog/10dlc-registration-salesforce">what 10DLC registration involves</a>.</p>
</div></section>
<section class="sec" aria-labelledby="sft-team"><div class="wrap">
<p class="kicker">The team</p><h2 id="sft-team">Real names. Real Salesforce people.</h2>
<div class="prod" style="margin-top:28px"><div><img src="/team/josh-rodgers.webp" alt="Josh Rodgers, CEO of Bold Text &amp; Call" width="200" height="200" loading="lazy" style="border-radius:50%;width:120px;height:120px"><p style="margin-top:16px">${esc(team[0][3])}</p><p style="margin-top:8px"><b>Josh Rodgers</b>, CEO</p></div>
<ul class="mini-team" style="margin-top:0">${team.slice(1).map(([s, n, r]) => `<li><img src="/team/${s}.webp" alt="" width="52" height="52" loading="lazy"><span><b>${n}</b>${r}</span></li>`).join('')}</ul></div>
</div></section>
<section class="sec dark" aria-labelledby="sft-technology"><div class="wrap">
<h2 id="sft-technology" class="kicker" style="font:500 12px/1.4 var(--mono);color:var(--sky)">Technology and support</h2>
<div class="grid">${card('Powered by 360SMS', 'The software is 360SMS, a Salesforce-native messaging and calling product. We are the team that implements and supports it.')}${card('Listed on Salesforce AppExchange', `<p>Read the listing and its reviews, which are attributed to 360SMS. ${ext(APPX, 'View on AppExchange', 'ext')}</p>`)}${card('US-based support', 'Support is run by Rachel Reece, so questions go to someone who knows your setup.')}</div>
</div></section>
<section class="sec" id="pricing" aria-labelledby="sft-price"><div class="wrap prod">
<div><p class="kicker">Pricing and questions</p><h2 id="sft-price">The price, stated plainly.</h2>
<div class="card" style="margin-top:24px"><h3>Texting</h3><p class="price">$15<small>/user/month from, billed annually</small></p>
<ul class="checks2"><li>Free trial, no obligation. Length and allowances confirmed with our team.</li><li>Usage, phone numbers and one-time setup are extra.</li><li>Calling and additional channels are licensed separately.</li><li>Quoted in writing after your walkthrough.</li></ul>
<a class="ext" href="/pricing">Plan conditions and availability</a></div></div>
<div>${faqHtml(sftFaq)}</div>
</div></section>
<section class="sec mist" id="ask" aria-labelledby="sft-ask"><div class="wrap contact-grid">
<div><p class="kicker">Next step</p><h2>See it on a real Salesforce record.</h2><p class="lead">Pick a time on our calendar for a personal walkthrough with our team. Bring your questions and how your team works today.</p><div class="row">${book('Book a personal walkthrough', 'btn solid')}</div></div>
<div class="card"><h2 id="sft-ask" style="font:700 1.5rem/1.25 var(--display);color:var(--heading);margin:0 0 12px">Not ready to book? Ask about your workflow.</h2>${contactForm('ask')}</div>
</div></section>`;
add({ url: '/salesforce-texting', file: 'salesforce-texting.html', title: 'Salesforce texting, set up for you | Bold Text and Call', desc: 'Text from Salesforce records, send personalized bulk messages and automate follow-ups. Get hands-on setup and US-based support from Bold Text and Call.', body: sftBody, nodes: [ORG, { '@type': 'WebPage', '@id': `${SITE}/salesforce-texting#webpage`, url: `${SITE}/salesforce-texting`, name: META['/salesforce-texting']?.title, isPartOf: { '@id': WEBSITE['@id'] }, publisher: { '@id': ORG['@id'] }, inLanguage: 'en-US' }, { '@type': 'Service', '@id': `${SITE}/salesforce-texting#service`, name: 'Salesforce texting and calling, set up for you', serviceType: 'Salesforce texting and calling implementation and support', provider: { '@id': ORG['@id'] }, areaServed: 'US', description: 'Bold Text & Call installs, configures and supports 360SMS, a Salesforce-native messaging and calling product, around your workflows.', offers: { '@type': 'Offer', price: '15', priceCurrency: 'USD', description: 'Texting from $15 per user per month, billed annually. Usage, phone numbers and one-time setup are extra.' } }, crumbs([['Home', '/'], ['Salesforce texting', '/salesforce-texting']]), faqLd(sftFaq)], headExtra: '<link rel="preload" as="image" type="image/avif" imagesrcset="/product/record-messaging-v6-poster-720.avif 720w, /product/record-messaging-v6-poster.avif 1280w" imagesizes="(max-width: 1000px) 100vw, 600px" fetchpriority="high">\n' });

// ---------- PRICING ----------
const pricingFaq = [
  ['Does texting work on custom objects?', 'Yes. Messaging and calling work from standard or custom Salesforce objects and their phone fields, with the history kept on the record you are working in.'],
  ['Why is my quote split into different parts?', 'Every quote has up to four parts: licenses (who can use it, yearly), phone numbers (yearly), texting credits (pay as you go), and setup (one time). Splitting them out means you only pay for what you use.'],
  ["What's a texting credit?", 'One credit sends one standard text up to 160 characters. Longer texts use 2 or more credits. Picture messages (MMS) cost $0.04 to send and $0.02 to receive.'],
  ['Do replies cost anything?', 'No. Incoming text replies are free. Outgoing texts use credits at $0.02 each, and picture messages (MMS) cost $0.04 to send and $0.02 to receive.'],
  ['What happens if I run out of credits?', 'Credits top up automatically, so your texts never stop in the middle of a campaign.'],
  ['What is 10DLC FastTrack?', 'US carriers require businesses to register before texting from a local number. FastTrack is our one-time service where we handle that registration for you, so your texts get delivered.'],
  ['Is this really inside Salesforce?', 'Yes. Bold Text & Call is Salesforce-native. Texts, calls, and chats live on your Salesforce records and work with Flow, reports, and dashboards.'],
  ['Which channels need a setup fee?', 'WhatsApp, WhatsSync, RCS, Messenger and Instagram each have a $2,500 one-time setup. WebChat setup is free. 10DLC FastTrack registration for texting is a one-time $299.'],
  ['Is there a free trial?', 'Yes, a free trial with no obligation. The trial length and what it includes are confirmed with our team when we set it up.'],
  ['Do you offer volume or custom pricing?', 'Yes. If you send a lot of texts or have a large team, talk to us about volume pricing on credits and licenses.'],
];
const plan = (p) => `<article class="plan${p.pop ? ' pop' : ''}">${p.pop ? '<p class="badge">Most popular</p>' : ''}<h3>${esc(p.name)}</h3><p class="who">${esc(p.who)}</p>
<p class="price"${p.monthly ? ` data-monthly="${p.monthly}" data-annual="${p.price}"` : ''}><span class="amt">${p.price}</span>${p.unit ? `<small> ${p.unit}</small>` : ''}</p>${p.note ? `<p class="who"${p.billedMonthly ? ` data-billed="${esc(p.note)}" data-billed-monthly="${esc(p.billedMonthly)}"` : ''}>${esc(p.note)}</p>` : ''}${p.sub ? `<p>${p.sub}</p>` : ''}
<ul class="checks2">${p.features.map(f => `<li>${esc(f)}</li>`).join('')}</ul>${book(p.cta || 'Book a demo', p.pop ? 'btn solid' : 'btn outline')}</article>`;
const plansT = [
  { name: 'Starter', who: 'Sales and service teams texting from Salesforce', price: '$15', monthly: '$25', unit: '/ user / month', note: 'Billed yearly', billedMonthly: 'Billed monthly', sub: '$180 per user, billed annually, before applicable extras.', features: ['Two-way SMS & MMS on any Salesforce record', 'Shared SMS inbox and group chat', 'Email-to-SMS and fast-send speed boost', 'Opt-out compliance and quiet hours built in', '1,000 texting credits to start'] },
  { name: 'Team', who: 'Teams running campaigns and follow-ups', price: '$20', monthly: '$20', unit: '/ user / month', note: 'Billed yearly · Minimum 5 users', billedMonthly: 'Billed monthly · Minimum 5 users', pop: true, sub: '$240 per user, billed annually, before applicable extras.<br>+ $2,000/yr automation pack', features: ['Everything in Starter', 'Drip campaigns and automated follow-ups', 'Link click tracking', 'Bulk texts from list views and reports', 'Automate texts with Salesforce Flow'] },
  { name: 'Enterprise', who: 'Large teams and high-volume senders', price: 'Ask us', unit: '', cta: 'Talk to us', features: ['Everything in Team', 'Unlimited-user options', 'Unlimited-usage options', 'AI-powered texting (iText)', 'Open API and short codes', 'Volume pricing on credits'] },
];
const plansC = [
  { name: 'Unlimited', who: 'Reps who live on the phone', price: '$44', unit: '/ user / month', note: 'Billed yearly · Minimum 3 users', pop: true, features: ['Unlimited US & Canada calling*', 'Click-to-call from any Salesforce record', 'Calls logged to Salesforce automatically', 'Calling lists for speed to lead', '1 phone number included, shared by your team'] },
  { name: 'Unlimited monthly', who: 'Want to stay flexible', price: '$54', unit: '/ user / month', note: 'Billed monthly · Minimum 3 users', features: ['Unlimited US & Canada calling*', 'Everything in Unlimited', 'No yearly commitment', 'Add or drop users as you grow'] },
  { name: 'Whole org', who: 'Call centers and large teams', price: '$27,400', unit: '/ year', note: 'Or $2,750/month', cta: 'Talk to us', features: ['Unlimited users across your org', '1 phone number included', 'Calls billed by usage', 'AI call summaries included'] },
];
const plansW = [
  { name: 'WhatsApp Business', who: 'Reach customers on WhatsApp', price: '$15', unit: '/ user / month', note: 'Just $5/user/mo when added to texting', pop: true, features: ['Official WhatsApp Business messaging', 'Conversations saved in Salesforce', 'Templates and media', '$2,500 one-time setup'] },
  { name: 'WhatsSync', who: 'Reps using personal WhatsApp', price: '$20', unit: '/ user / month', note: 'Billed yearly', features: ['Sync personal WhatsApp chats to Salesforce', 'No new number needed', 'Keep every conversation on record', '$2,500 one-time setup'] },
  { name: 'WebChat', who: 'Chat with website visitors', price: '$500', unit: '/ year', note: 'No setup fee', features: ['Chat widget for your website', 'Chats land in Salesforce', 'One inbox with your texts'] },
];
const tables = [
  ['Phone numbers', 'Paid yearly', [['US local number', '$216/yr'], ['Toll-free number', '$240/yr'], ['Vanity number', '$360/yr'], ['Calling number (US/CA)', '$108/yr'], ['Short code (US)', '$20,500/yr']]],
  ['Setup', 'One time only', [['10DLC FastTrack registration', '$299'], ['WhatsApp or WhatsSync setup', '$2,500'], ['RCS, Messenger or Instagram setup', '$2,500'], ['WebChat setup', 'Free'], ['Consulting', '$200/hr']]],
  ['Add-ons', 'Paid yearly, per org', [['Drip campaigns', '$990/yr'], ['Link click tracking', '$490/yr'], ['Custom-domain links', '$1,000/yr'], ['iText AI texting', '$1,500/yr'], ['Ringless voicemail (100 users)', '$1,500/yr'], ['RCS (whole org)', '$1,500/yr'], ['Messenger or Instagram', '$1,500/yr'], ['Open API', '$5,999/yr']]],
  ['Usage', 'Pay as you go', [['Text credit (outgoing SMS)', '$0.02 each'], ['Picture message sent (MMS)', '$0.04 each'], ['Picture message received', '$0.02 each'], ['Text replies received', 'Free'], ['Prepaid credit bucket', '$100']]],
];
const segBtns = (opts, def) => opts.map(([v, d]) => `<button type="button" data-v="${v}" aria-pressed="${v === def}">${v}<small>${d}</small></button>`).join('');
const pricingBody = `
<section class="hero page-hero" aria-labelledby="pr-h1"><div class="wrap"><p class="kicker">Pricing</p><h1 id="pr-h1" class="h2">Simple pricing for texting and calling in Salesforce</h1><p class="lead">Pick a plan for your team, add the numbers you need, and estimate your usage. Confirm the full cost with a written quote before you purchase.</p></div></section>
<section class="sec" id="how-pricing-works" aria-labelledby="hpw"><div class="wrap"><h2 id="hpw" class="sr-only">How pricing works</h2>
<ol class="steps4" style="margin-top:0">${[['Licenses', 'Who can use it. Paid yearly.'], ['Numbers', 'Your phone numbers or channels. Paid yearly.'], ['Credits', 'Pay as you go for outgoing texts.'], ['Setup', 'One time only, if you need it.']].map(([h, p]) => `<li><h3>${h}</h3><p style="margin-top:8px">${p}</p></li>`).join('')}</ol></div></section>
<section class="sec" id="plans" aria-labelledby="plans-h" style="padding-top:0"><div class="wrap">
<h2 id="plans-h">Plans</h2>
<div class="tabs" role="tablist" aria-label="Product pricing" data-tabs hidden>
<button id="tab-texting" type="button" role="tab" data-tab="Texting" aria-controls="panel-texting" aria-selected="true">Texting</button><button id="tab-calling" type="button" role="tab" data-tab="Calling" aria-controls="panel-calling" aria-selected="false" tabindex="-1">Calling</button><button id="tab-whatsapp-chat" type="button" role="tab" data-tab="WhatsApp & chat" aria-controls="panel-whatsapp-chat" aria-selected="false" tabindex="-1">WhatsApp &amp; chat</button>
</div>
<div id="panel-texting" role="tabpanel" aria-labelledby="tab-texting" tabindex="0"><h3 class="panel-h tabbed">Texting</h3>
<div class="seg" role="group" aria-label="Billing period" data-billing hidden><button type="button" data-period="monthly" aria-pressed="false">Monthly</button><button type="button" data-period="annual" aria-pressed="true">Yearly</button><span class="save">Save 40% on Starter yearly</span></div>
<div class="plans">${plansT.map(plan).join('')}</div><p class="fine">Plus pay-as-you-go texting credits. Use the calculator below to estimate yours. Monthly billing: Starter $25, Team $20 per user per month.</p></div>
<div id="panel-calling" role="tabpanel" aria-labelledby="tab-calling" tabindex="0"><h3 class="panel-h tabbed">Calling</h3><div class="plans">${plansC.map(plan).join('')}</div>
<p class="fine"><strong>*"Unlimited" is subject to fair use:</strong> 2,500 minutes per user per month, pooled across your whole team. Minutes past the pool are billed at standard per-minute rates, which are not listed on this page; ask us for them.<br>Add AI call summaries for $9/user/mo. Extra US or Canada numbers $9/mo.</p></div>
<div id="panel-whatsapp-chat" role="tabpanel" aria-labelledby="tab-whatsapp-chat" tabindex="0"><h3 class="panel-h tabbed">WhatsApp &amp; chat</h3><div class="plans">${plansW.map(plan).join('')}</div><p class="fine">Also available: RCS, Facebook Messenger, Instagram, LINE and LinkedIn. See add-ons below. </p></div>
<p class="fine"><strong>All prices are in USD.</strong> Annual per-user rates are monthly equivalents billed yearly. Salesforce licenses are separate. Minimum users, number rental, one-time setup, usage, carrier or platform fees, taxes, and optional add-ons may increase your total; see the tables below and request a written quote for your configuration.</p>
<p class="fine">Confirm contract length, renewal, cancellation, refund terms, and any unlisted per-minute rates before purchase. Free-trial duration, included features, and usage allowances are confirmed before activation; there is no obligation to buy. AppExchange Test Drive availability is shown on the listing. See our <a href="/terms">Terms of Service</a>.</p>
</div></section>
<section class="sec mist" id="estimate" aria-labelledby="est-h"><div class="wrap">
<h2 id="est-h">Estimate your texting costs</h2><p class="lead">Most customers ask this first. Move the slider to get a ballpark. Estimates only, not a quote.</p>
<div class="est" id="est-texting"><div><label for="est-t-users">Users texting: <span>5</span></label><input id="est-t-users" type="range" min="1" max="100" value="5" aria-valuetext="5 users texting" disabled>
<fieldset disabled><legend>How much does each person text?</legend><div class="seg">${segBtns([['Low', '10/day'], ['Expected', '25/day'], ['High', '50/day']], 'Expected')}</div></fieldset>
<p class="fine">Assumes 21 working days a month and 1.3 credits per text (longer texts use more). This estimates outbound texting only. Incoming MMS and applicable carrier or platform fees can add costs; confirm inbound rates in your quote.</p></div>
<div class="out" aria-live="polite"><p>Estimated texting credits</p><p class="big"><span data-o="credits">3,413</span> / month</p><p>Estimated usage cost</p><p class="big"><span data-o="cost">$68.26</span> / month</p><p class="fine">Estimate covers outgoing text credits only, at $0.02 per credit. It excludes licenses, numbers and setup. Your first 1,000 credits are on us as a one-time starting balance, not a monthly allowance, and are not deducted above. Sending big campaigns? Volume pricing is available.</p></div></div>
<h2 style="margin-top:64px">Estimate your calling costs</h2>
<div class="est" id="est-calling"><div><label for="est-c-users">Reps calling: <span>5</span></label><input id="est-c-users" type="range" min="3" max="100" value="5" aria-valuetext="5 reps calling" disabled>
<fieldset disabled><legend>How much is each rep on the phone?</legend><div class="seg">${segBtns([['Light', '30 min/day'], ['Typical', '60 min/day'], ['Heavy', '120 min/day']], 'Typical')}</div></fieldset>
<p class="fine">Assumes 21 working days a month. Minimum 3 users.</p></div>
<div class="out" aria-live="polite"><p>Your estimated monthly license cost</p><p class="big"><span data-o="annual">$220</span> / month</p><p>billed yearly, or <span data-o="monthly">$270</span> month to month</p><p style="margin-top:14px">Estimated minutes</p><p class="big" style="font-size:1.5rem"><span data-o="minutes">6,300</span> of <span data-o="pool">12,500</span> pooled minutes</p><p data-o="within" class="within">You're within your team's fair-use calling pool. No extra charges for these minutes.</p></div></div>
<p class="note">Read more: <a href="/blog/salesforce-sms-pricing">Salesforce SMS pricing, line by line</a> · <a href="/blog/best-salesforce-sms-apps">SMS apps for Salesforce compared</a>. Compare with <a href="/salesforce-texting">Salesforce texting set up for you</a> or <a href="/overview">watch the product overview</a>.</p>
</div></section>
<section class="sec" id="add-ons" aria-labelledby="addons-h"><div class="wrap">
<h2 id="addons-h">Numbers, setup, and add-ons</h2>
<div class="dl">${tables.map(([t, n, rows]) => { const id = 't-' + t.toLowerCase().replace(/[^a-z]+/g, '-'); return `<section aria-labelledby="${id}"><h3 id="${id}">${t}</h3><p class="n">${n}</p><table aria-labelledby="${id}"><thead><tr><th scope="col">Item</th><th scope="col">Price (USD)</th></tr></thead><tbody>${rows.map(([k, v]) => `<tr><th scope="row">${esc(k)}</th><td>${v}</td></tr>`).join('')}</tbody></table></section>`; }).join('')}</div>
<p class="fine"><strong>Included free with every texting plan:</strong> opt-out compliance, quiet hours, group chat, email-to-SMS, SMS inbox, and speed boosting.</p>
</div></section>
<section class="sec mist" id="pricing-faq" aria-labelledby="pfaq-h"><div class="wrap" style="max-width:860px"><h2 id="pfaq-h">Pricing questions</h2><div style="margin-top:24px">${faqHtml(pricingFaq)}</div></div></section>
<section class="sec" id="pricing-quote" aria-labelledby="pq-h"><div class="wrap" style="max-width:860px"><div class="band"><div><h2 id="pq-h">Not sure what you need?</h2><p>Tell us how your team texts and calls. We'll build a quote that fits, and walk you through it in 15 minutes.</p></div>${book('Book a quick call')}</div></div></section>`;
add({ url: '/pricing', file: 'pricing.html', title: 'Pricing: texting, calling and WhatsApp in Salesforce | Bold Text & Call', desc: 'Bold Text & Call pricing for Salesforce texting, unlimited calling, WhatsApp and WebChat. Licenses, numbers, pay-as-you-go credits and one-time setup, with cost estimators.', body: pricingBody, nodes: [ORG, { '@type': 'WebPage', '@id': `${SITE}/pricing#webpage`, url: `${SITE}/pricing`, name: META['/pricing']?.title, isPartOf: { '@id': WEBSITE['@id'] }, publisher: { '@id': ORG['@id'] }, inLanguage: 'en-US', mainEntity: { '@type': 'OfferCatalog', name: 'Bold Text & Call plans (USD)', itemListElement: [['Texting Starter', '15', 'per user per month, billed yearly'], ['Texting Team', '20', 'per user per month, billed yearly, minimum 5 users, plus $2,000 per year automation pack'], ['Calling Unlimited', '44', 'per user per month, billed yearly, minimum 3 users'], ['Calling Unlimited monthly', '54', 'per user per month, billed monthly, minimum 3 users'], ['WhatsApp Business', '15', 'per user per month'], ['WhatsSync', '20', 'per user per month, billed yearly'], ['WebChat', '500', 'per year']].map(([name, price, d]) => ({ '@type': 'Offer', name, price, priceCurrency: 'USD', description: d, seller: { '@id': ORG['@id'] } })) } }, crumbs([['Home', '/'], ['Pricing', '/pricing']]), faqLd(pricingFaq)] });

// ---------- MORE PRODUCTS ----------
const prodSec = (id, kicker, h2, lead, checks, aside, mist) => `<section class="sec${mist ? ' mist' : ''}" id="${id}" aria-labelledby="${id}-h"><div class="wrap prod"><div><p class="kicker">${kicker}</p><h2 id="${id}-h">${h2}</h2><p class="lead">${lead}</p><ul class="checks2">${checks.map(c => `<li>${c}</li>`).join('')}</ul></div><div class="aside">${aside}</div></div></section>`;
const aeoForm = `<form class="form" action="${W2L.action}" method="POST" data-w2l aria-label="Request your AEO score report">
${w2lHidden('AEO Audit')}
<p class="hint" style="margin:0">Request your AEO score report. Your details will be sent to the Bold Text and Call team so we can follow up. This is not an instant score, and no AI ranking is guaranteed.</p>
${nameFields('aeo')}
<div class="field"><label for="aeo-phone">Phone number<span class="req">Required</span></label><input id="aeo-phone" name="phone" type="tel" autocomplete="tel" maxlength="40" required aria-required="true" data-v="phone"></div>
<div class="field"><label for="aeo-website">Company website (optional)</label><input id="aeo-website" type="text" name="URL" autocomplete="url" maxlength="80" placeholder="yourcompany.com"></div>
<div class="field"><label for="aeo-email">Work email<span class="req">Required</span></label><input id="aeo-email" name="email" type="email" autocomplete="email" maxlength="80" placeholder="you@company.com" required aria-required="true" data-v="email"></div>
${honeypot('aeo', 'Leave this field empty')}
<div class="consent field"><input id="aeo-privacy" name="${W2L.privacy}" type="checkbox" value="1" required aria-required="true" data-v="privacy"><label for="aeo-privacy">I agree that Bold Text and Call may use my details to respond to this request and follow up about my AEO score report. This does not sign me up for SMS marketing.</label></div>
${captcha('aeo')}
<div class="status" role="status" tabindex="-1" hidden></div>
<div><button class="btn solid" type="submit">Get your AEO score report</button></div></form>`;
const moreBody = `
<section class="hero page-hero" id="products" aria-labelledby="mp-h1"><div class="wrap"><p class="kicker">Beyond messaging and calling</p><h1 id="mp-h1" class="h2">Explore our products and services.</h1><p class="lead">Alongside messaging and calling, explore bulk email, contact verification, local-time outreach, file storage, Salesforce backups and AEO reporting. Find the products and services that fit your team's needs.</p>
<nav class="subnav" aria-label="Products on this page">${MORE_PRODUCTS.map(([n, , h]) => `<a href="${h.replace('/more-products', '')}">${esc(n)}</a>`).join('')}</nav></div></section>
${prodSec('product-mass-email', 'Mass Email / 360 Mass Mailer', 'Personalized bulk email, sent from the record.', 'Build an audience from Salesforce records and send email that reads like it was written for each person, then see how it performed without leaving your CRM.', ['Personalization pulled from Salesforce fields', 'Reusable templates for repeat campaigns', 'Follow-up automation after the first send', 'Performance tracking on opens and engagement'], '<h3>Email beside your texts and calls</h3><p>Use email where it fits and messaging where it gets faster replies, all against the same contacts, leads and campaigns.</p><ul class="pills" style="margin-top:14px"><li>Templates</li><li>Follow-ups</li><li>Tracking</li></ul>')}
${prodSec('product-verification', 'Phone &amp; Email Verification', 'Know a contact is reachable before you reach out.', 'Check phone numbers and email addresses in real time, in bulk, or automatically as records arrive, so campaigns start from better data.', ['Real-time, bulk and automated verification', 'Phone carrier and line type detection', 'Run verification from Salesforce records', 'Improve data quality and reduce bounces'], '<h3>Three ways to verify</h3><p>Verify one record while you work it, clean a whole list before a campaign, or let automation check new contacts as they are created.</p><ul class="pills" style="margin-top:14px"><li>Real time</li><li>Bulk</li><li>Automated</li></ul><p class="note">Read more: <a href="/blog/send-bulk-sms-from-salesforce">Clean numbers before a bulk send</a></p>', true)}
${prodSec('product-timezone', 'TimeZone Finder', 'Call at lunchtime, not at 6 a.m.', 'TimeZone Finder works out where your contact is on the clock from phone area codes or addresses, so your outreach respects their local time.', ['Timezone from phone area code or address fields', 'Works with standard or custom fields on any object', 'Dark-hours enforcement for respectful outreach', 'Choose whether phone or address takes priority'], '<h3>You choose which source leads</h3><ol aria-label="Timezone source options"><li><strong>Phone first:</strong> Work out local time from the phone number’s area code.</li><li><strong>Address first:</strong> Use the address on the record, in standard or custom fields on any object.</li></ol><p>Pair it with dark-hours enforcement so outreach lands in the daytime where your contact is, not where your rep is.</p>')}
${prodSec('product-file-sync', 'File Sync / 360 File Sync', 'Move Salesforce files where they belong.', 'Sync documents out of Salesforce to the storage your company already uses, with rules by object, and take pressure off Salesforce file storage.', ['Destinations: Google Drive, SharePoint, OneDrive or AWS S3', 'Folder rules set per Salesforce object', 'Real-time or scheduled sync', 'Optionally delete from Salesforce after sync to free storage', 'Call recordings and voicemails stay accessible within Salesforce'], '<h3>One-way archive and sync</h3><p>File Sync copies documents from Salesforce to your chosen destination. It is a document archive and sync tool, not a backup of your whole Salesforce database.</p><ul class="pills" style="margin-top:14px"><li>Google Drive</li><li>SharePoint</li><li>OneDrive</li><li>AWS S3</li></ul>', true)}
${prodSec('product-datacraft', 'New / 360DataCraft', 'Salesforce backups, from the team behind your CRM tools.', '360DataCraft is the new Salesforce backup product from 360. It is built to help teams protect their Salesforce data.', ['Backups for Salesforce', 'Helps teams protect the data their business runs on', 'Talk with us about what your team needs from backups'], `<h3>Different job from File Sync</h3><p>File Sync moves documents into the storage you choose. 360DataCraft is about Salesforce backups.</p><p style="margin-top:10px">Book a time to explore 360DataCraft and discuss what your team needs to protect.</p><div class="row" style="margin-top:16px">${book('Book a Demo', 'btn solid')}</div>`)}
${prodSec('product-aeo', 'AEO by 360 Degree Cloud', 'See how AI answers describe your company.', 'Buyers now ask ChatGPT, Claude and Perplexity who to trust. Answer Engine Optimization is the work of showing up in those answers, and it starts with knowing where you stand.', ['A human consultant measures your company visibility across ChatGPT, Claude and Perplexity', 'Uses real buyer questions in your market', 'Compares you with competitors and the sources AI cites', 'You receive a report with gap recommendations'], `<h3>Your AEO score report</h3><p>Start with 360 Degree Cloud's free AI Visibility Audit. A consultant reviews your company's presence in AI answers and prepares your report with opportunities to improve.</p><p class="note">AEO is a marketing service from 360 Degree Cloud, not a Salesforce app. The audit gives you a visibility baseline, not an instant automated score.</p><div style="margin-top:18px">${aeoForm}</div>`, true)}`;
add({ url: '/more-products', file: 'more-products.html', title: 'More products: Mass Email, Verification, File Sync and more | Bold Text & Call', desc: 'Explore Mass Email, Phone & Email Verification, TimeZone Finder, File Sync, 360DataCraft Salesforce backups and the AEO Score Report from Bold Text & Call.', body: moreBody, nodes: [ORG, { '@type': 'CollectionPage', '@id': `${SITE}/more-products#webpage`, url: `${SITE}/more-products`, name: META['/more-products']?.title, isPartOf: { '@id': WEBSITE['@id'] }, mainEntity: { '@type': 'ItemList', itemListElement: [['360 Mass Mailer', 'product-mass-email'], ['Phone & Email Verification', 'product-verification'], ['TimeZone Finder', 'product-timezone'], ['360 File Sync', 'product-file-sync'], ['360DataCraft', 'product-datacraft'], ['AEO Score Report (360 Degree Cloud)', 'product-aeo']].map(([name, id], i) => ({ '@type': 'ListItem', position: i + 1, name, url: `${SITE}/more-products#${id}` })) } }, crumbs([['Home', '/'], ['More products', '/more-products']])] });

// ---------- OVERVIEW ----------
const ovBody = `
<section class="hero page-hero" id="top" aria-labelledby="ov-h1"><div class="wrap" style="max-width:1000px">
<a class="back" href="/" style="color:var(--sky)">← Back to home</a>
<h1 id="ov-h1" class="h2">See it working in Salesforce.</h1>
<p class="lead">A walkthrough of messaging, calling and automation inside the CRM, 2 minutes 42 seconds. Bold Text &amp; Call is powered by 360SMS: our team installs, configures and supports it in your Salesforce org.</p>
<div class="player" style="margin-top:28px"><video controls playsinline preload="none" width="1280" height="720" poster="/product/product-overview-v2-poster.webp" aria-label="Bold Text &amp; Call product overview video, 2 minutes 42 seconds" aria-describedby="ov-desc"><source src="${media('product-overview-v2.mp4')}" type="video/mp4"><track kind="captions" src="${vtt('product-overview-v2.mp4')}" srclang="en" label="English"></video></div>
<p class="note" id="ov-desc">A 2 minute 42 second narrated walkthrough of messaging, calling and automation inside Salesforce. English captions are available from the player. Trouble loading? ${ext(media('product-overview-v2.mp4'), 'Open the video directly')}.</p>
</div></section>
<section class="sec" aria-labelledby="ov-cta"><div class="wrap" style="max-width:1000px"><div class="band"><div><h2 id="ov-cta">Want this in your org?</h2><p>We will walk through it with your own Salesforce use case.</p></div>${book()}</div>
<p class="note">Next: <a href="/salesforce-texting">Salesforce texting setup</a> · <a href="/pricing">Salesforce texting and calling pricing</a> · <a href="/contact">talk to the team</a></p></div></section>`;
const VIDEO = { '@type': 'VideoObject', name: 'Bold Text & Call product overview', description: 'A walkthrough of messaging, calling and automation inside the CRM, 2 minutes 42 seconds.', thumbnailUrl: `${SITE}/product/product-overview-v2-poster.webp`, contentUrl: media('product-overview-v2.mp4'), duration: 'PT2M42S', uploadDate: '[VERIFY]' };
delete VIDEO.uploadDate; // upload date is not published on the live site
add({ url: '/overview', file: 'overview.html', title: 'Product overview video | Bold Text & Call', desc: 'Watch the Bold Text & Call product overview: Salesforce messaging, SMS, calling and AI agents working inside your CRM.', body: ovBody, nodes: [ORG, { '@type': 'WebPage', '@id': `${SITE}/overview#webpage`, url: `${SITE}/overview`, name: META['/overview']?.title, isPartOf: { '@id': WEBSITE['@id'] }, publisher: { '@id': ORG['@id'] }, inLanguage: 'en-US', video: { '@id': `${SITE}/overview#video` } }, crumbs([['Home', '/'], ['Product overview', '/overview']]), { ...VIDEO, '@id': `${SITE}/overview#video` }], headExtra: '<link rel="preload" as="image" href="/product/product-overview-v2-poster.webp" fetchpriority="high">\n' });

// ---------- ABOUT ----------
const aboutBody = `
<section class="hero page-hero" aria-labelledby="about-heading"><div class="wrap"><p class="kicker">About Us</p>
<h1 id="about-heading" class="h2">${esc(META['/about'].h1)}</h1>
<p class="lead">We're a small, US-based team that lives inside Salesforce. We help businesses text, call, and message customers without ever leaving their CRM, and we pick up the phone when you need us.</p>
<p class="lead" style="margin-top:12px">Bold Text &amp; Call is a BolderCRM company. Our team uses @boldercrm.com email addresses for sales and support.</p>
<address style="font-style:normal;margin-top:12px;color:var(--on-dark-2)">750 St. Andrews, Louisville, CO</address>
<ul class="pills" style="margin-top:20px"><li>Powered by 360SMS</li><li>100% Salesforce-native</li><li>US-based support</li><li>SMS · WhatsApp · RCS · Calling</li></ul></div></section>
<section class="sec" aria-labelledby="team-heading"><div class="wrap"><h2 id="team-heading">Meet the team</h2><p class="lead">The people behind your setup, your support, and your success.</p>
<ul class="team-mini">${team.map(([s, n, r]) => `<li><img src="/team/${s}.webp" alt="" width="200" height="200" loading="lazy" decoding="async"><b>${n}</b><span>${r}</span></li>`).join('')}</ul><p class="mt-24"><a class="btn outline" href="/our-team">Meet the team</a></p></div></section>
<section class="sec mist" aria-labelledby="about-cta"><div class="wrap"><div class="band"><div><h2 id="about-cta">Let's talk about your Salesforce</h2><p>See how texting and calling work inside your org. Book a quick demo with our team.</p></div>${book()}</div></div></section>`;
add({ url: '/about', file: 'about.html', title: 'About Bold Text & Call | US-based Salesforce messaging and calling team', desc: 'Meet Bold Text & Call: a small, US-based team of Salesforce experts helping businesses text, call, and message customers inside their CRM, with real people who pick up the phone.', body: aboutBody, nodes: [ORG, crumbs([['Home', '/'], ['About', '/about']]), { '@type': 'AboutPage', url: `${SITE}/about`, about: { '@id': ORG['@id'] } }] });

// ---------- CONTACT ----------
const contactBody = `
<section class="hero page-hero" aria-labelledby="ct-h1"><div class="wrap"><h1 id="ct-h1" class="h2">${esc(META['/contact'].h1)}</h1><p class="lead">Tell us how your team works. We install and configure texting, calling and messaging in Salesforce around your real workflows. Share a few details and someone from our sales team will get back to you.</p></div></section>
<section class="sec" aria-label="Contact form"><div class="wrap contact-grid">
<div class="card"><h2 class="sr-only">Send an inquiry</h2>${contactForm('contact')}</div>
<aside><h2>Prefer email?</h2><p>Write to us directly and we will pick it up from there.</p><p><a href="mailto:sales@boldercrm.com">sales@boldercrm.com</a></p>
<h2>What happens next</h2><ol><li>We read your note and look at how your team uses Salesforce.</li><li>We reply by email to set up a short call.</li><li>We scope numbers, channels and setup for your workflows.</li></ol>
<p class="note">Texting numbers need carrier registration. We guide you through it, but approval is decided by the carriers.</p>
<h2>Rather pick a time?</h2><div class="row" style="margin-top:10px">${book('Book a Demo', 'btn solid')}</div></aside>
</div></section>`;
add({ url: '/contact', file: 'contact.html', title: 'Contact us | Bold Text & Call', desc: 'Talk to the Bold Text & Call team about Salesforce texting, calling and messaging set up around your workflows.', body: contactBody, nodes: [ORG, crumbs([['Home', '/'], ['Contact', '/contact']]), { '@type': 'ContactPage', url: `${SITE}/contact`, about: { '@id': ORG['@id'] } }] });

// ---------- LEGAL ----------
const legal = [['privacy', 'Privacy Policy | Bold Text and Call', 'How Bold Text and Call handles website contact requests and SMS consent.', 'Privacy Policy'], ['terms', 'Terms of Service | Bold Text and Call', 'Website terms, pricing and trial disclosures, third-party services, and contact information for Bold Text and Call.', 'Terms of Service'], ['sms-terms', 'SMS Messaging Terms | Bold Text and Call', 'SMS consent, message frequency, opt-out and support information for Bold Text and Call inquiries.', 'SMS Messaging Terms']];
for (const [slug, title, desc, name] of legal) {
  let c = fs.readFileSync(path.join(SRC, 'content', slug + '.html'), 'utf8').replace(/<!-- -->/g, '');
  c = c.replace(/>\+1 \(303\) 800-3258</g, '>+1&nbsp;(303)&nbsp;800&#8209;3258<').replace(/^<a href="([^"]+)">([^<]+)<\/a>/, '<a class="back" href="$1">← $2</a>');
  add({ url: '/' + slug, file: slug + '.html', title, desc, body: `<article class="wrap legal-page">\n${c}\n</article>`, nodes: [ORG, { '@type': 'WebPage', url: `${SITE}/${slug}`, name: META['/' + slug]?.title, isPartOf: { '@id': WEBSITE['@id'] }, inLanguage: 'en-US' }, crumbs([['Home', '/'], [name, '/' + slug]])] });
}

// ---------- BLOG ----------
const slugs = fs.readdirSync(BLOG_SRC).filter(f => fs.existsSync(path.join(BLOG_SRC, f, 'index.html')));
const fixBody = h => h
  .replace(/\/blog\/assets\/(favicon|logo|logo-on-dark)\.png/g, '/brand/$1.png')
  .replace(/href="https:\/\/boldtextcall\.com\//g, 'href="/')
  .replace(/<th scope="col"><\/th>/g, '<td></td>') // empty corner cells: axe empty-table-header
  .replace(/<aside class="/g, '<div role="note" class="').replace(/<\/aside>/g, '</div>')
  .replace('<nav class="toc small" aria-label="On this page">', '<nav class="toc small" aria-label="On this page, compact list">')
  .replace(/<img((?:(?!fetchpriority)[^>])*?)>/g, (m, a) => /loading=|fetchpriority=/.test(a) ? m : `<img${a} loading="lazy" decoding="async">`);
const splitPage = f => {
  const h = fs.readFileSync(f, 'utf8');
  const head = h.slice(h.indexOf('<title>'), h.indexOf('</head>'))
    .replace(/<meta name="theme-color"[^>]*>\n?/, '').replace(/<link rel="(icon|stylesheet)"[^>]*>\n?/g, '');
  const main = h.slice(h.indexOf('<main id="main">') + 16, h.indexOf('</main>'));
  const title = (h.match(/<title>([^<]*)<\/title>/) || [])[1];
  return { head, main, title };
};
const CLUSTERS = [
  ['send-sms-from-salesforce', 'send-bulk-sms-from-salesforce', 'whatsapp-salesforce-integration', 'speed-to-lead-salesforce'],
  ['salesforce-sms-pricing', 'best-salesforce-sms-apps', '360sms-implementation-partner', 'salesforce-sms-integration'],
  ['what-is-salesforce-cti', 'salesforce-dialer', 'ai-voice-agent-salesforce', '+speed-to-lead-salesforce'],
  ['10dlc-registration-salesforce', 'reps-texting-from-personal-phones', '+salesforce-sms-integration'],
];
const related = s => { const c = CLUSTERS.find(c => c.includes(s)); return c.filter(x => x !== s).map(x => x.replace('+', '')); };
const relatedHtml = s => `<section class="related" aria-labelledby="rel"><div class="wrap"><h2 id="rel">Related posts</h2><ul class="cards">${related(s).map(x => `<li><a href="/blog/${x}">${CARDS[x].img.replace(/ alt="[^"]*"/, ' alt=""')}<div><h3>${CARDS[x].h}</h3><p>${CARDS[x].p}</p></div></a></li>`).join('')}</ul></div></section>`;
const posts = [];
const EDIT_LOG = [], FIX_LOG = [];
for (const s of slugs) {
  const { head, main, title } = splitPage(path.join(BLOG_SRC, s, 'index.html'));
  const lastmod = (head.match(/article:modified_time" content="([^"]+)"/) || [])[1] || TODAY;
  posts.push({ s, lastmod });
  const headFixed = head.replace('<meta property="og:type" content="article">', '<meta property="og:type" content="article"><meta property="og:locale" content="en_US">')
    .replace(/"@type": "Article"/g, '"@type": "BlogPosting"').replace(/<!--[\s\S]*?-->/g, '');
  let body = fixBody(main).replace(/<!--[\s\S]*?-->/g, '');
  let headOut = headFixed;
  ({ head: headOut, body } = applyBlogEdits(s, headFixed, body, EDIT_LOG));
  body = applyTextFixes(s, body, FIX_LOG);
  headOut = fixCrumbs(headOut, `${SITE}/blog/${s}`);
  const rel = body.match(/<section class="related"[\s\S]*?<\/section>/);
  body = rel ? body.replace(rel[0], relatedHtml(s)) : body + relatedHtml(s);
  const p = { url: `/blog/${s}`, file: `blog/${s}.html`, title, rawHead: headOut, body, lastmod };
  PAGES.push(p); page(p);
}
{
  const { head, main, title } = splitPage(path.join(BLOG_SRC, 'index.html'));
  const m = META['/blog'];
  const body = fixBody(main).replace(/(<img[^>]*?) loading="lazy"/, '$1 loading="eager"').replace(/<h1>[\s\S]*?<\/h1>/, `<h1>${esc(m.h1).replace(': ', ': <em>')}</em></h1>`);
  const rawHead = head.replace(/"@type": "Article"/g, '"@type": "BlogPosting"').replace(/<title>[^<]*<\/title>/, `<title>${esc(m.title)}</title>`).replace(/(<meta (?:name|property)="(?:description|og:description|twitter:description)" content=")[^"]*"/g, `$1${esc(m.desc)}"`).replace(/(<meta (?:property|name)="(?:og:title|twitter:title)" content=")[^"]*"/g, `$1${esc(m.title)}"`);
  const blogCard = ogCard('/blog') ? `${SITE}/og/blog.png` : null;
  // Only the og:/twitter: meta tags change; JSON-LD keeps the post images.
  const rawHead2 = blogCard ? rawHead.replace(/(<meta (?:property|name)="(?:og|twitter):image" content=")[^"]*"/g, `$1${blogCard}"`).replace(/(<meta (?:property|name)="(?:og|twitter):image:alt" content=")[^"]*"/g, '$1Bold Text &amp; Call blog: Salesforce texting and calling guides"') : rawHead;
  const p = { url: '/blog', file: 'blog.html', title: m.title, rawHead: fixCrumbs(rawHead2, `${SITE}/blog`), body, lastmod: posts.map(x => x.lastmod).sort().pop() };
  PAGES.push(p); page(p);
}

if (EDIT_LOG.length !== LINK_EDITS.length + FAQ_EDITS.length) throw new Error(`blog edits: ${EDIT_LOG.length} applied, expected ${LINK_EDITS.length + FAQ_EDITS.length}`);
console.log(EDIT_LOG.map(e => e.join(' | ')).join('\n'));
if (FIX_LOG.length !== TEXT_FIXES.length) throw new Error(`text fixes: ${FIX_LOG.length} of ${TEXT_FIXES.length}`);
// ---------- V2 PAGES (BTC-9): templates from research/THEME-RESEARCH.md + wireframes ----------
const V2_LOG = [];
const routeLabel = r => r === '/pricing' ? 'the pricing page' : r === '/contact' ? 'our contact page' : r.startsWith('/blog/') && CARDS[r.slice(6)] ? CARDS[r.slice(6)].h.replace(/&amp;/g, '&') : null;
const linkRoutes = md => md.replace(/(^|[\s"“])(\/(?:pricing|contact|blog\/[a-z0-9-]+))(?=[\s.,;:)!?"”]|$)/gm, (m, pre, r) => { const l = routeLabel(r); return l ? `${pre}[${l}](${r})` : m; });
const VERIFY_RE = /\[(CLIENT )?VERIFY(?::?\s*([^\]]*))?\]/gi;
const verifyText = (c, t) => `${c ? 'Client verify' : 'Verify'}${t ? ': ' + t.trim() : ''}`;
const markVerify = html => html.replace(VERIFY_RE, (m, c, t) => `<mark class="verify">${verifyText(c, t)}</mark>`);
// JSON-LD in a draft carries the same words as the visible marker (AEO pass 2 #11).
const ldVerify = o => typeof o === 'string' ? o.replace(VERIFY_RE, (m, c, t) => verifyText(c, t)) : Array.isArray(o) ? o.map(ldVerify) : o && typeof o === 'object' ? Object.fromEntries(Object.entries(o).map(([k, v]) => [k, ldVerify(v)])) : o;
const draftBanner = e => e && e.draft ? `<p class="draft-banner" role="note"><b>Draft: not yet approved.</b> ${esc(e.why)}. Preview only: not indexed, not in the sitemap.</p>` : '';
const publish = (e, p) => e && e.draft ? page({ ...p, noindex: true, body: draftBanner(e) + markVerify(p.body), nodes: ldVerify(p.nodes) }) : add(p);
const longDate = d => new Date(d + 'T12:00:00Z').toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' });
const crumbList = url => { const m = META[url]; const parts = [['Home', '/']];
  if (url.startsWith('/resources')) { parts.push(['Resources', '/resources']); const t = url.split('/')[2]; if (t && TYPE[t]) parts.push([TYPE[t][1], `/resources/${t}`]); }
  else if (url.startsWith('/industries/')) parts.push(['Industries', '/#industries']);
  else if (url.startsWith('/solutions/')) parts.push(['Solutions', url === '/solutions/calling-ai' ? '/#calling' : '/#messaging']);
  else parts.push(['About Us', '/about']);
  const label = MENU_LINKS.find(([, h]) => h === url);
  if (parts[parts.length - 1][1] !== url) parts.push([label ? label[0] : m.h1.replace(/:.*$/, ''), url]);
  return parts; };
const crumbHtml = parts => `<nav class="crumbs" aria-label="Breadcrumb"><ol>${parts.map(([n, h], i) => i === parts.length - 1 ? `<li aria-current="page">${esc(n)}</li>` : `<li><a href="${h}">${esc(n)}</a></li>`).join('')}</ol></nav>`;
const v2Faq = faq => faq.length ? `<div class="faq">${faq.map(([q, a], i) => `<details${i ? '' : ' open'}><summary><h3>${mdInline(q)}</h3></summary><div class="a">${a}</div></details>`).join('\n')}</div>` : '';
const kindOf = url => url.startsWith('/industries/') ? 'industry' : url.startsWith('/solutions/') ? 'solution' : /^\/resources\/[a-z]+\/./.test(url) ? 'doc' : url.startsWith('/resources') ? 'hub' : 'page';
const EYEBROW = { industry: 'Industry playbook', solution: 'Solution', hub: '100% open web pages · No email gate', page: 'About Us' };
const pageLd = (url, type = 'WebPage') => ({ '@type': type, '@id': `${SITE}${url}#webpage`, url: `${SITE}${url}`, name: META[url].title, description: META[url].desc, isPartOf: { '@id': WEBSITE['@id'] }, publisher: { '@id': ORG['@id'] }, inLanguage: 'en-US' });
const faqLdNode = faq => faq.length ? [{ '@type': 'FAQPage', mainEntity: faq.map(([q, a]) => ({ '@type': 'Question', name: plainText(mdInline(q)), acceptedAnswer: { '@type': 'Answer', text: plainText(a) } })) }] : [];
// Split hero (dark): breadcrumb, eyebrow, H1, lead, actions, cover art on the right (Phyllis's og/v2 cards).
// F3: hero covers as JPEG at 640/1200 px (og/v2/hero, made with sips) with srcset; PNG stays for social cards.
const heroImg = img => { const n = img.split('/').pop().replace(/\.png$/, ''); const h = f => fs.existsSync(path.join(OG_DIR, 'v2', 'hero', f));
  return h(n + '-640.jpg') && h(n + '-1200.jpg') ? `<img src="/og/v2/hero/${n}-1200.jpg" srcset="/og/v2/hero/${n}-640.jpg 640w, /og/v2/hero/${n}-1200.jpg 1200w" sizes="(max-width: 1023px) 100vw, 560px" width="1200" height="630" alt="" fetchpriority="high">` : `<img src="${img}" width="1200" height="630" alt="" fetchpriority="high">`; };
const splitHero = (url, dek, { eyebrow, actions = '', meta = '' } = {}) => { const img = cover(url);
  return `<section class="hero split" aria-labelledby="v2-h1"><div class="wrap"><div>${crumbHtml(crumbList(url))}${eyebrow ? `<p class="eyebrow">${esc(eyebrow)}</p>` : ''}<h1 id="v2-h1">${esc(META[url].h1)}</h1>${dek ? `<p class="dek">${dek}</p>` : ''}${meta}${actions}</div>${img ? `<figure class="cover">${heroImg(img)}</figure>` : ''}</div></section>`; };
const heroActions = `<div class="row">${book('Book a Demo', 'btn')}<a class="btn line" href="/pricing">See pricing</a></div>`;
const endCta = (h, p) => `<section class="sec deep end-cta" aria-labelledby="end-h"><div class="wrap"><div><h2 id="end-h">${h}</h2>${p ? `<p>${p}</p>` : ''}</div><div class="row">${book('Book a Demo', 'btn')}<a class="btn line" href="/contact">Contact Us</a></div></div></section>`;
// Body bands: every H2 section becomes its own band, alternating light / mist. A closing "see it / ready" section
// becomes the dark end band; FAQ and Sources keep the narrow reading column.
function bands(html, { wide = false } = {}) {
  const parts = html.split(/(?=<h2 id=")/); const intro = parts[0].trim() ? parts.shift() : '';
  let end = null; const last = parts[parts.length - 1] || '';
  const lastSrc = /<h2 id="sources"/.test(last) ? parts.pop() : null;
  const cand = parts[parts.length - 1] || '';
  if (/<h2 id="[^"]*">(Ready|See |Book|Get started|Talk|Start|Want)/i.test(cand)) { const p = parts.pop(); const h = (p.match(/<h2 id="[^"]*">([\s\S]*?)<a class="anchor"|<h2 id="[^"]*">([\s\S]*?)<\/h2>/) || []); end = { h: (h[1] || h[2] || '').trim(), body: p.replace(/<h2[\s\S]*?<\/h2>/, '').replace(/<p>(<a [^>]*>[^<]*<\/a>(\s*[·|]\s*)?)+<\/p>/g, '').trim() }; }
  const out = [];
  if (intro) out.push(`<section class="vband light"><div class="wrap ${wide ? '' : 'narrow '}post prose-v2">${intro}</div></section>`);
  parts.forEach((p, i) => { const id = (p.match(/<h2 id="([^"]+)"/) || [])[1]; const narrow = !wide || id === 'faq';
    out.push(`<section class="vband ${(i + (intro ? 1 : 0)) % 2 ? 'light' : 'mist'}" aria-labelledby="${id}"><div class="wrap ${narrow ? 'narrow ' : ''}post prose-v2">${p}</div></section>`); });
  if (lastSrc) out.push(`<section class="vband sources" aria-labelledby="sources"><div class="wrap narrow post prose-v2">${lastSrc}</div></section>`);
  return { html: out.join('\n'), end };
}
const RELATED = {
  'sales-teams': ['speed-to-lead-salesforce', 'salesforce-dialer', 'send-bulk-sms-from-salesforce'], 'real-estate': ['speed-to-lead-salesforce', 'reps-texting-from-personal-phones', 'send-sms-from-salesforce'],
  'healthcare-wellness': ['10dlc-registration-salesforce', 'send-sms-from-salesforce', 'whatsapp-salesforce-integration'], education: ['whatsapp-salesforce-integration', 'send-bulk-sms-from-salesforce', 'speed-to-lead-salesforce'],
  legal: ['reps-texting-from-personal-phones', '10dlc-registration-salesforce', 'what-is-salesforce-cti'], 'finance-mortgage': ['10dlc-registration-salesforce', 'salesforce-dialer', 'reps-texting-from-personal-phones'],
  insurance: ['speed-to-lead-salesforce', 'ai-voice-agent-salesforce', '10dlc-registration-salesforce'],
  'messaging-ai': ['send-sms-from-salesforce', 'whatsapp-salesforce-integration', 'send-bulk-sms-from-salesforce'], 'calling-ai': ['what-is-salesforce-cti', 'salesforce-dialer', 'ai-voice-agent-salesforce'],
};
const relatedStrip = slug => { const l = (RELATED[slug] || []).map(blogCard).join(''); return l ? `<section class="vband mist" aria-labelledby="rel-h"><div class="wrap"><h2 id="rel-h">Related open resources</h2><ul class="cards res">${l}</ul><p class="more"><a href="/resources">Explore all resources</a></p></div></section>` : ''; };
const otherIndustries = slug => `<section class="vband white pills-band" aria-label="Other industries"><div class="wrap"><p class="eyebrow">Other industries</p><ul class="pill-links">${INDUSTRIES.filter(([s]) => s !== slug).map(([s, n]) => `<li><a href="/industries/${s}">${esc(n)}</a></li>`).join('')}</ul></div></section>`;

// Solution, industry and About pages: split hero + bands (+ related resources, sibling industries, end CTA).
function v2Page(url, { extraBefore = '', extraAfter = '' } = {}) {
  const e = V2[url], m = META[url], kind = kindOf(url), slug = url.split('/').pop();
  if (kind === 'doc') return v2Doc(url);
  let { html, faq } = mdRender(linkRoutes(e.body));
  if (url.startsWith('/resources')) html = liveStatus(html);
  const dek = (html.match(/^<p>([\s\S]*?)<\/p>/) || [])[1]; if (dek) html = html.replace(/^<p>[\s\S]*?<\/p>\n?/, '');
  html = html.replace('<!--FAQ-->', v2Faq(faq));
  if (extraBefore) { const i = html.search(/<h2 id="faq"/); html = i < 0 ? html + extraBefore : html.slice(0, i) + extraBefore + html.slice(i); }
  const b = bands(html, { wide: kind === 'hub' });
  const eyebrow = kind === 'industry' ? `Industry · ${INDUSTRIES.find(([s]) => s === slug)[1]}` : EYEBROW[kind];
  const body = `${splitHero(url, dek, { eyebrow, actions: kind === 'industry' || kind === 'solution' ? heroActions : '' })}
${extraAfter}${b.html}
${kind === 'industry' || kind === 'solution' ? relatedStrip(slug) : ''}${kind === 'industry' ? otherIndustries(slug) : ''}
${endCta(b.end ? b.end.h : 'See it running in your Salesforce org', b.end ? (b.end.body.match(/<p>([\s\S]*?)<\/p>/) || [])[1] : 'Short walkthrough tailored to your team.')}`;
  const updated = String(e.data.updated || e.data.date || TODAY).slice(0, 10);
  publish(e, { url, file: url.slice(1) + '.html', title: m.title, desc: m.desc, body, lastmod: updated, nodes: [ORG, pageLd(url, kind === 'hub' ? 'CollectionPage' : 'WebPage'), crumbs(crumbList(url)), ...faqLdNode(faq)] });
  V2_LOG.push([url, e.draft ? 'DRAFT preview (noindex, not in sitemap)' : 'published', e.file]);
}
// Counsel-review documents carry a visible "not legal advice" note near the top (god, BTC-resources).
const COUNSEL = new Set(['texting-compliance-salesforce', 'conversation-data-governance-salesforce', 'regulated-industries-messaging-handbook', 'student-recruiting-by-text-and-whatsapp']);
// Phyllis's figures: content-v2/figures/<slug>/FIGURES.md, one block per image:
//   ## <file name>   then lines   after: <H2 text>   alt: <text>   caption: <text>
// (a table | file | after | alt | caption | also works). Each goes in right after the named H2, copied to /figures/<slug>/.
const FIG_DIR = path.join(V2_DIR, 'figures'), FIG_LOG = [];
function imgSize(f) {
  const b = fs.readFileSync(f);
  if (/\.svg$/i.test(f)) { const t = b.toString('utf8', 0, 4000), w = t.match(/<svg[^>]*\swidth="([\d.]+)/), h = t.match(/<svg[^>]*\sheight="([\d.]+)/), vb = t.match(/viewBox="[\d.\s-]*?([\d.]+)[\s,]+([\d.]+)"/); return w && h ? [+w[1], +h[1]] : vb ? [+vb[1], +vb[2]] : null; }
  if (b.readUInt32BE(0) === 0x89504e47) return [b.readUInt32BE(16), b.readUInt32BE(20)];
  if (b.toString('ascii', 0, 4) === 'RIFF' && b.toString('ascii', 8, 12) === 'WEBP') { const k = b.toString('ascii', 12, 16); if (k === 'VP8X') return [1 + b.readUIntLE(24, 3), 1 + b.readUIntLE(27, 3)]; if (k === 'VP8 ') return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff]; if (k === 'VP8L') { const n = b.readUInt32LE(21); return [1 + (n & 0x3fff), 1 + ((n >> 14) & 0x3fff)]; } }
  if (b[0] === 0xff && b[1] === 0xd8) for (let i = 2; i < b.length - 8;) { if (b[i] !== 0xff) { i++; continue; } const m = b[i + 1], len = b.readUInt16BE(i + 2); if (m >= 0xc0 && m <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(m)) return [b.readUInt16BE(i + 7), b.readUInt16BE(i + 5)]; i += 2 + len; }
  return null;
}
function figureSpecs(slug) {
  const d = path.join(FIG_DIR, slug), fm = path.join(d, 'FIGURES.md'); if (!fs.existsSync(fm)) return [];
  const txt = fs.readFileSync(fm, 'utf8'), out = [];
  for (const row of txt.split('\n').filter(l => /^\|/.test(l) && !/^\|\s*-/.test(l))) { const c = row.split('|').slice(1, -1).map(x => x.trim().replace(/^`|`$/g, '')); if (c.length >= 4 && /\.(svg|png|webp|jpe?g)$/i.test(c[0])) out.push({ file: c[0], after: c[1], alt: c[2], caption: c[3] }); }
  for (const blk of txt.split(/^#{2,3}\s+/m).slice(1)) { const file = (blk.split('\n')[0].match(/[\w.-]+\.(?:svg|png|webp|jpe?g)/i) || [])[0]; if (!file || out.some(o => o.file === file)) continue;
    const g = k => ((blk.match(new RegExp(`^[-*\\s]*\\**\\s*(?:${k})[^:\\n]*:\\**\\s*(.+)$`, 'im')) || [])[1] || '').trim().replace(/^[`"“]+|[`"”]+$/g, '').trim(); out.push({ file, after: g('insert after|place after|after|heading'), alt: g('alt'), caption: g('caption') }); }
  return out.map(o => ({ ...o, path: path.join(d, o.file) }));
}
const normH = x => String(x).replace(/<a class="anchor"[\s\S]*?<\/a>/g, "").replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").replace(/^(?:Chapter\s+)?\d+[.:)]\s*/i, '').replace(/[“”"']/g, '').replace(/\s+/g, ' ').trim().toLowerCase();
// SVG figures go inline so their text uses the page's web fonts (an SVG in <img> cannot). Ids get a per-figure prefix;
// the accessible name is a <title> holding the alt text (role=img), and the drawing's own title/desc are dropped.
function inlineSvg(src, alt, pre) {
  let s = src.replace(/<\?xml[\s\S]*?\?>|<!DOCTYPE[\s\S]*?>|<!--[\s\S]*?-->/g, '').trim();
  s = s.replace(/<title\b[\s\S]*?<\/title>|<desc\b[\s\S]*?<\/desc>/g, '');
  s = s.replace(/\sid="([^"]+)"/g, ` id="${pre}-$1"`).replace(/url\(#([^)]+)\)/g, `url(#${pre}-$1)`).replace(/(xlink:)?href="#([^"]+)"/g, (m, x, id) => `${x || ''}href="#${pre}-${id}"`);
  return s.replace(/<svg\b([^>]*)>/, (m, a) => `<svg${a.replace(/\s(role|aria-labelledby|aria-describedby|aria-label)="[^"]*"/g, '')} role="img" aria-labelledby="${pre}-title" focusable="false"><title id="${pre}-title">${esc(alt)}</title>`);
}
// Resource hub tables written before launch say "Draft ..." in a Status cell: show Live with the real count once published.
function liveStatus(html) {
  return html.replace(/<tr>[\s\S]*?<\/tr>/g, row => { const href = (row.match(/href="(\/resources\/[^"#]+)"/) || [])[1]; if (!href || !/<td>(?:<strong>)?Draft\b/.test(row)) return row;
    const [, , t, slug] = href.split('/'); const n = TYPE[t] ? readyDocs(t).length : 0;
    const live = slug ? (V2[href] && V2[href].ready && !V2[href].draft) : n > 0; if (!live) return row;
    return row.replace(/<td>(?:<strong>)?Draft\b[^<]*(?:<\/strong>)?<\/td>/, `<td><strong>${slug ? 'Live' : `Live (${n} ${TYPE[t][1].toLowerCase()})`}</strong></td>`); });
}
function placeFigures(url, html) {
  const slug = url.split('/').pop();
  for (const f of figureSpecs(slug)) {
    const size = fs.existsSync(f.path) && imgSize(f.path);
    if (!size || !f.alt || !f.after) { FIG_LOG.push([url, f.file, !size ? 'image missing or unreadable' : 'no alt or heading']); continue; }
    const hit = [...html.matchAll(/<h2\b[^>]*>([\s\S]*?)<\/h2>/g)].find(m => normH(m[1]) === normH(f.after));
    if (!hit) { FIG_LOG.push([url, f.file, `heading not found: ${f.after}`]); continue; }
    fs.mkdirSync(path.join(OUT, 'figures', slug), { recursive: true }); fs.copyFileSync(f.path, path.join(OUT, 'figures', slug, f.file));
    const fig = `\n<figure class="doc-fig">${/\.svg$/i.test(f.file) ? inlineSvg(fs.readFileSync(f.path, 'utf8'), f.alt, `${slug}-${f.file.replace(/\W+/g, '-')}`) : `<img src="/figures/${slug}/${f.file}" width="${Math.round(size[0])}" height="${Math.round(size[1])}" alt="${esc(f.alt)}" loading="lazy" decoding="async">`}${f.caption ? `<figcaption>${mdInline(f.caption)}</figcaption>` : ''}</figure>`;
    const at = hit.index + hit[0].length; html = html.slice(0, at) + fig + html.slice(at);
  }
  return html;
}
// PDFs: one per published resource, printed by src/pdf.mjs after the build (production only; NOPDF=1 skips).
const hasPdf = url => PDF && V2[url] && V2[url].ready && !V2[url].draft;
// Long-form (whitepaper, guide, e-book): split hero with format pill and print button, sticky chapter TOC, related strip.
function v2Doc(url) {
  const e = V2[url], m = META[url], t = url.split('/')[2];
  let { html, headings, faq } = mdRender(linkRoutes(e.body));
  const legalLead = (html.match(/^<p>((?:General information, )?not legal advice[\s\S]*?)<\/p>\n?/i) || []); if (legalLead[0]) html = html.slice(legalLead[0].length);
  const dek = (html.match(/^<p>([\s\S]*?)<\/p>/) || [])[1]; if (dek) html = html.replace(/^<p>[\s\S]*?<\/p>\n?/, '');
  html = html.replace('<!--FAQ-->', v2Faq(faq));
  html = placeFigures(url, html);
  if (legalLead[1] || COUNSEL.has(url.split('/').pop())) html = `<p class="legal-note" role="note">${legalLead[1] ? legalLead[1].replace(/^(General information, not legal advice\.?)/i, '<b>$1</b>') : '<b>General information, not legal advice.</b>'}</p>\n` + html;
  const date = String(e.data.date || TODAY).slice(0, 10), updated = String(e.data.updated || date).slice(0, 10);
  const words = plainText(html).split(' ').length, mins = Math.max(1, Math.round(words / 220));
  const h2s = headings.filter(h => h.level === 2 && !/^(table of )?contents$/i.test(h.text.trim())), n2 = i => String(i + 1).padStart(2, '0');
  const tocList = `<ol>${h2s.map((h, i) => `<li><a href="#${h.id}"><span class="num">${n2(i)}</span> ${esc(h.text.replace(/^Chapter \d+\.\s*/, ''))}</a></li>`).join('')}</ol>`;
  const toc = `<nav class="toc big" aria-label="Chapters"><details open><summary>Contents</summary>${tocList}</details><p class="back"><a href="/resources/${t}">All ${TYPE[t][1]}</a></p></nav>
<nav class="toc small" aria-label="Chapters, compact list"><details><summary>Contents</summary>${tocList}</details></nav>`;
  const meta = `<p class="doc-meta"><span>By ${esc(e.data.author || 'Bold Text & Call team')}</span><span>Updated <time datetime="${updated}">${longDate(updated)}</time></span><span>${mins} min read</span></p><p class="print-row"><button class="btn line print-btn" type="button" hidden>Print / Save PDF</button>${hasPdf(url) ? ` <a class="btn line" href="${url}.pdf" download>Download PDF</a>` : ''}</p>`;
  const others = readyDocs(t).filter(u => u !== url).slice(0, 2).map(docCard).join('');
  const blogs = (RELATED[{ whitepapers: 'legal', guides: 'messaging-ai', ebooks: 'sales-teams' }[t]] || []).slice(0, others ? 1 : 3).map(blogCard).join('');
  const body = `<div class="progress" aria-hidden="true"><span></span></div><article class="longform">${splitHero(url, dek, { eyebrow: `${TYPE[t][0]} · Open web page`, meta })}
<div class="wrap layout">${toc}<div class="post">
${html}
</div></div></article>
<section class="vband mist related" aria-labelledby="rel-h"><div class="wrap"><h2 id="rel-h">Keep reading</h2><ul class="cards res">${others}${blogs}</ul><p class="more"><a href="/resources/${t}">All ${TYPE[t][1]}</a> · <a href="/contact">Questions? Contact us</a></p></div></section>
${endCta('See it running in your Salesforce org', 'Short walkthrough tailored to your team.')}
<p class="print-url">Online version: ${SITE}${url}</p>`;
  const art = { '@type': 'Article', '@id': `${SITE}${url}#article`, headline: m.h1, description: m.desc, datePublished: date, dateModified: updated, inLanguage: 'en-US', author: { '@type': 'Organization', name: e.data.author || 'Bold Text & Call team', url: `${SITE}/our-team` }, publisher: { '@id': ORG['@id'] }, mainEntityOfPage: `${SITE}${url}`, articleSection: TYPE[t][0], wordCount: words, ...(cover(url) ? { image: SITE + cover(url) } : {}) };
  publish(e, { url, file: url.slice(1) + '.html', title: m.title, desc: m.desc, body, lastmod: updated, nodes: [ORG, art, crumbs(crumbList(url)), ...faqLdNode(faq)] });
  V2_LOG.push([url, e.draft ? 'DRAFT preview (noindex, not in sitemap)' : 'published', e.file]);
}
// Resource hubs: format cards with counts, format filter (site.js; without JS every card shows), card grid, then the writer's copy.
function v2Hub(url) {
  const t = url.split('/')[2], docs = t ? readyDocs(t) : DOC_TYPES.flatMap(([x]) => readyDocs(x));
  const items = (t ? docs.map(docCard) : [...docs.map(docCard), ...Object.keys(CARDS).map(blogCard)]).join('');
  const formats = `<ul class="fmt-cards">${RES_TYPES.map(([n, h, c]) => `<li><a href="${h}"${h === url ? ' aria-current="page"' : ''}><b>${n}</b>${countPill(c)}<span class="path">${h}</span></a></li>`).join('')}</ul>`;
  const filters = t ? '' : `<div class="filters" role="group" aria-label="Filter by format" hidden><span class="eyebrow">Format</span>${[['all', `All (${docs.length + Object.keys(CARDS).length})`], ['blog', `Blogs (${BLOG_COUNT})`], ...DOC_TYPES.map(([x, n]) => [x, `${n} (${readyDocs(x).length})`])].map(([k, l], i) => `<button type="button" data-filter="${k}" aria-pressed="${i ? 'false' : 'true'}">${l}</button>`).join('')}</div>`;
  const grid = items ? `<section class="vband light lib" aria-labelledby="lib-h"><div class="wrap"><h2 id="lib-h" class="sr-only">${t ? TYPE[t][1] + ' library' : 'All resources library'}</h2>${filters}<ul class="cards res" id="lib">${items}</ul><p class="filter-status sr-only" aria-live="polite"></p></div></section>` : '';
  v2Page(url, { extraAfter: `<section class="vband white fmt" aria-label="Resource formats"><div class="wrap">${formats}</div></section>${grid}` });
}
function v2Placeholder(url, why) {
  const m = META[url];
  const body = `${splitHero(url, esc(m.desc), { eyebrow: kindOf(url) === 'doc' ? `${TYPE[url.split('/')[2]][0]} · In progress` : 'In progress' })}
<section class="vband light"><div class="wrap narrow"><p class="lead">This page is being written and will be published here.</p><div class="row mt-24"><a class="btn solid" href="/resources">Browse resources</a><a class="btn outline" href="/blog">Read the blog</a></div></div></section>`;
  page({ url, file: url.slice(1) + '.html', title: m.title, desc: m.desc, noindex: true, body, nodes: [ORG, crumbs(crumbList(url))] });
  V2_LOG.push([url, 'placeholder (noindex, not in sitemap)', why]);
}
// Industry pages whose markdown is not ready: the live site's industry text (industries.json) in the same template.
function industryFallback(url, name) {
  const v = ind[name], slug = url.split('/').pop();
  const body = `${splitHero(url, esc(v.summary), { eyebrow: `Industry · ${name}`, actions: heroActions })}
<section class="vband light" aria-label="${esc(name)} use cases"><div class="wrap narrow post prose-v2"><ul class="pills" aria-label="${esc(name)} use cases">${v.tags.map(x => `<li>${esc(x)}</li>`).join('')}</ul>${v.paragraphs.map(x => `<p>${esc(x)}</p>`).join('')}<p class="note legal-note">General information, not legal advice. Messaging rules vary by industry and location: confirm requirements with your compliance officer and legal counsel.</p></div></section>
${relatedStrip(slug)}${otherIndustries(slug)}
${endCta('See it running in your Salesforce org', 'Short walkthrough tailored to your team.')}`;
  add({ url, file: url.slice(1) + '.html', title: META[url].title, desc: META[url].desc, body, nodes: [ORG, pageLd(url), crumbs(crumbList(url))] });
  V2_LOG.push([url, 'published from industries.json (live site text)', V2[url] ? V2[url].file + ' not ready: ' + V2[url].why : 'no markdown yet']);
}
const ready = url => V2[url] && V2[url].ready;
const teamPhotos = html => team.reduce((h, [s, n]) => h.replace(new RegExp(`(<h3 id="[^"]*">)(${n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b)`), `<img class="avatar-120 team-photo" src="/team/${s}.webp" alt="Portrait of ${n}" width="200" height="200" loading="lazy" decoding="async">$1$2`), html);
const logoGrid = `<h2 id="logo-grid">Trusted by companies worldwide</h2><p class="note">A selection of 360 Degree Cloud customers.</p><ul class="logos">${logos.map(([n, w, h], i) => `<li><img src="/brand/customers/customer-${String(i + 1).padStart(2, '0')}.webp" width="${w}" height="${h}" alt="${n} logo" loading="lazy" decoding="async"></li>`).join('')}</ul>`;

for (const url of Object.keys(META).filter(u => META[u].status && /^new/.test(META[u].status))) {
  const ind1 = INDUSTRIES.find(([sl]) => url === `/industries/${sl}`);
  if (ind1) { if (ready(url)) v2Page(url); else industryFallback(url, ind1[1]); continue; }
  if (!ready(url)) { v2Placeholder(url, V2[url] ? `${V2[url].file}: ${V2[url].why}` : 'no markdown yet'); continue; }
  if (url === '/our-team') { v2Page(url); const f = path.join(OUT, 'our-team.html'); fs.writeFileSync(f, teamPhotos(fs.readFileSync(f, 'utf8'))); continue; }
  if (url === '/customers') { v2Page(url, { extraBefore: logoGrid }); continue; }
  if (kindOf(url) === 'hub') { v2Hub(url); continue; }
  v2Page(url);
}
console.log(V2_LOG.map(x => x.join(' | ')).join('\n'));
if (FIG_LOG.length) console.warn('FIGURES not placed:\n' + FIG_LOG.map(x => x.join(' | ')).join('\n'));

// ---------- demo videos (BTC-2/BTC-9): media-out/*.mp4 + *.vtt -> site/media/ ----------
if (fs.existsSync(MEDIA_SRC)) { fs.mkdirSync(path.join(OUT, 'media'), { recursive: true });
  for (const f of fs.readdirSync(MEDIA_SRC).filter(f => /\.(mp4|vtt)$|-poster\.(webp|jpg)$/.test(f))) { const a = path.join(MEDIA_SRC, f), b = path.join(OUT, 'media', f); if (!fs.existsSync(b) || fs.statSync(b).size !== fs.statSync(a).size) fs.copyFileSync(a, b); } }

// ---------- 404, robots, sitemap, manifest, server configs ----------
page({ url: '/404', file: '404.html', title: 'Page not found | Bold Text & Call', desc: 'The page you asked for is not here.', noindex: true, body: `<section class="hero page-hero" aria-labelledby="nf-h1"><div class="wrap"><p class="kicker">Error 404</p><h1 id="nf-h1" class="h2">We can't find that page.</h1><p class="lead">The address may be mistyped, or the page has moved.</p><div class="row"><a class="btn" href="/">Go to the home page</a><a class="btn line" href="/blog">Read the blog</a><a class="btn line" href="/contact">Contact us</a></div></div></section>
<section class="sec"><div class="wrap"><h2>Popular pages</h2><ul class="checks2" style="margin-top:20px"><li><a href="/pricing">Pricing</a></li><li><a href="/salesforce-texting">Salesforce texting, set up for you</a></li><li><a href="/overview">Product overview video</a></li><li><a href="/more-products">More products</a></li><li><a href="/about">About us</a></li></ul></div></section>` });
write('robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`);
const sm = PAGES.map(p => `  <url><loc>${SITE}${p.url === '/' ? '/' : p.url}</loc><lastmod>${p.lastmod || TODAY}</lastmod></url>`).join('\n');
write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sm}\n</urlset>\n`);
write('manifest.webmanifest', JSON.stringify({ name: 'Bold Text & Call', short_name: 'Bold Text & Call', description: 'Salesforce messaging, calling, automation and AI agents, set up for you.', start_url: '/', scope: '/', display: 'browser', background_color: '#f8fbfc', theme_color: '#18A0DB', icons: [{ src: '/icon-192.png', sizes: '192x192', type: 'image/png' }, { src: '/icon-512.png', sizes: '512x512', type: 'image/png' }] }, null, 1));
// GitHub Pages: no _redirects or _headers (Pages ignores them). Flat foo.html files are served at /foo.
write('CNAME', 'boldtextcall.com\n');
write('.nojekyll', '');
for (const f of ['_redirects', '_headers']) fs.rmSync(path.join(OUT, f), { force: true });
// Redirect pages: meta refresh + canonical, noindex, not in the sitemap. Old URLs that moved get one each.
const redirectPage = (file, to) => write(file, `<!DOCTYPE html>
<html lang="en-US">
<head>
<meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="${CSP}">
<meta name="referrer" content="strict-origin-when-cross-origin">
<title>Redirecting | Bold Text &amp; Call</title>
<meta name="robots" content="noindex">
<link rel="canonical" href="${to}">
<meta http-equiv="refresh" content="0; url=${to}">
</head>
<body>
<main id="main"><p>This page has moved. <a href="${to}" rel="noopener">Continue to the new address</a>.</p></main>
</body>
</html>
`);
// Thank-you page: Web-to-Lead retURL. noindex, not in the sitemap or menus. Salesforce sends people here even if a lead is rejected, so it does not say "confirmed".
page({ url: '/thank-you', file: 'thank-you.html', title: 'Thank you | Bold Text & Call', desc: 'Thanks for contacting Bold Text & Call.', noindex: true, body: `<section class="hero page-hero" aria-labelledby="ty-h1"><div class="wrap"><p class="kicker">Thank you</p><h1 id="ty-h1" class="h2">Thanks for getting in touch.</h1><p class="lead">Your details have been sent to the Bold Text &amp; Call team. We will be in touch by email. If you do not hear from us, write to <a href="mailto:sales@boldercrm.com">sales@boldercrm.com</a>.</p><div class="row"><a class="btn" href="/">Go to the home page</a><a class="btn line" href="/blog">Read the blog</a></div></div></section>` });
console.log(`built ${PAGES.length + 2} pages (css ${css.length} B, js ${js.length} B, v=${ver})`);
// PDFs from the print stylesheet with headless Chrome (puppeteer in qa/tools). Needs Chrome to launch, so run the build outside the sandbox.
if (PDF) { const list = Object.keys(V2).filter(u => u.startsWith('/resources/') && u.split('/').length === 4 && V2[u].ready && !V2[u].draft);
  const r = (await import('node:child_process')).spawnSync(process.execPath, [path.join(ROOT, 'src', 'pdf.mjs'), OUT, ...list], { stdio: 'inherit' });
  if (r.status !== 0) { console.error('PDF step failed: linked PDFs are missing. Re-run outside the sandbox, or NOPDF=1 to build without them.'); process.exitCode = 1; } }
