# Build notes: boldtextcall.com static rebuild

Built 2026-12-24 by Ryan-build (temp). Files only: nothing deployed, pushed or sent.

## How to use
- Build: `node src/build.mjs` (no dependencies). Writes `site/`.
- Check: `node src/check.mjs` (titles/descriptions/H1 against `seo/page-meta.csv`, canonicals, JSON-LD, FAQ parity, links and anchors, images, sitemap). Result on the final build: **all checks pass**.
- Preview: `node src/serve.mjs 8080`, then open http://localhost:8080. Clean URLs like the target hosts. Demo videos are redirected to the live site; the two form endpoints do not exist locally.
- Images: `src/optimize-images.mjs` made the WebP/AVIF/icon files once (needs the free `sharp` package via `NODE_PATH`). Not needed for a normal build.
- Sources: live site crawled 2026-12-24 (server HTML plus the data in its JS bundle: demo list, industry texts, pricing tables, form fields); blog pages from `/Users/admin/boldtextcall/publish/blog` (approved build); metadata from `seo/page-meta.csv`; link plan from `seo/link-plan.md`.

## File layout (important for hosting and QA scripts)
Pages are flat `.html` files: `site/pricing.html` is served at `/pricing`, `site/blog/<slug>.html` at `/blog/<slug>`, `site/blog.html` at `/blog`. Cloudflare Pages and Netlify serve these without a trailing slash by default. A folder `index.html` layout would make those hosts redirect to `/pricing/`, which breaks the no-trailing-slash rule. **QA scripts that glob `**/index.html` (for example the one in `qa/AEO-CHECKS.md` section 5) must glob `**/*.html` instead.** nginx equivalent: `try_files $uri $uri.html =404;`.

## Page list: old URL -> new URL (final URL set)
All old URLs keep the same address and every section id.

| Old URL | New file | New URL | Notes |
|---|---|---|---|
| `/` | `index.html` | `/` | Section ids kept: `top, why-bold, compare, relationship, messaging, messaging-demos, agents, messaging-capabilities, calling, calling-demos, voice, calling-capabilities, textolic, industries, industry-panel-0..6, customers, pricing, connect` |
| `/salesforce-texting` | `salesforce-texting.html` | same | ids `sft-h1, sft-proof, sft-ben, sft-how, sft-team, sft-technology, pricing, sft-price, ask, sft-ask` |
| `/pricing` | `pricing.html` | same | ids `how-pricing-works, plans, tab-texting, tab-calling, tab-whatsapp-chat, estimate, add-ons, pricing-faq, pricing-quote` (tab panels now `panel-texting`, `panel-calling`, `panel-whatsapp-chat`; the live single `panel-plans` id is gone) |
| `/more-products` | `more-products.html` | same | ids `products, product-mass-email, product-verification, product-timezone, product-file-sync, product-datacraft, product-aeo` |
| `/overview` | `overview.html` | same | |
| `/about` | `about.html` | same | ids `about-heading, team-heading, about-cta` |
| `/contact` | `contact.html` | same | |
| `/privacy`, `/terms`, `/sms-terms` | `privacy.html`, `terms.html`, `sms-terms.html` | same | Text copied word for word, except brand spelling (see below) |
| (new) | `blog.html` | `/blog` | Index of 13 posts |
| (new) | `blog/<slug>.html` x 13 | `/blog/<slug>` | 10dlc-registration-salesforce, 360sms-implementation-partner, ai-voice-agent-salesforce, best-salesforce-sms-apps, reps-texting-from-personal-phones, salesforce-dialer, salesforce-sms-integration, salesforce-sms-pricing, send-bulk-sms-from-salesforce, send-sms-from-salesforce, speed-to-lead-salesforce, what-is-salesforce-cti, whatsapp-salesforce-integration |
| (new) | `404.html` | any unknown path | `noindex` |
| `/btchub` | `_redirects` | 302 to `https://claude.ai/artifact/J8QE8zEcgyX4vpzQL5hmHa` | Same as live today; keep or drop is open (GO-LIVE.md item 5). Still `Disallow` in robots.txt |
| `https://www.boldtextcall.com/*` | `_redirects` | 301 to `https://boldtextcall.com/:splat` | Needs both hostnames on the host |
| `/index.html`, `/blog/`, `/blog/index.html` | `_redirects` | 301 to clean URL | Other trailing-slash forms: the hosts strip them |

Also in `site/`: `robots.txt` (Allow all, `Disallow: /btchub`, sitemap; no AI crawler is blocked), `sitemap.xml` (24 URLs, each with `lastmod`; posts use their `dateModified`), `manifest.webmanifest`, `favicon.ico` (PNG data), `favicon-32.png`, `apple-touch-icon.png`, `icon-192.png`, `icon-512.png`, `_headers` (the live site's security headers and CSP, plus cache rules), `_redirects`.

## Assets to copy to the new host (not in `site/`)
The demo videos stay on the live server and are referenced by path, `/api/product-media/<file>` (184 MB in total). Copy them to the new host at the same path, or change `MEDIA` in `src/build.mjs` and rebuild:
`product-overview-v2.mp4, people-or-ai-agents-demo-v1.mp4, choice-of-channels-demo-v1.mp4, speed-to-lead-demo-v1.mp4, flexible-records-demo-v1.mp4, marketing-cloud-demo-v1.mp4, free-trial-demo-v1.mp4, 360sms-technology-demo-v1.mp4, btc-setup-demo-v1.mp4, record-messaging-v6.mp4, bulk-send-demo-v4.mp4, ai-automated-replies-v2.mp4, ai-suggested-replies-v2.mp4, ai-conversation-analysis-v2.mp4, flow-automation-v1.mp4, ai-messaging-real-estate-demo-v3.mp4, messaging-inbox-demo-v1.mp4, bulk-and-group-demo-v1.mp4, appointment-reminders-demo-v1.mp4, cti-outbound-demo-v5.mp4, cti-inbound-demo-v4.mp4, ai-voice-agent-demo-v3.mp4, cti-conversational-insights-v2.mp4, cti-call-insights-v2.mp4, ivr-call-routing-demo-v1.mp4, textolic-demo-v4.mp4`.
All posters (`/product/*-poster.webp`), team photos, customer logos, logos and the 2.4 MB hero animation (`/product/hero-overview-v5.mp4`) are in `site/`.

## What could not be copied, or changed on purpose
- **Contact form and AEO report form**: markup, labels, validation messages, SMS consent text and honeypot copied. They post JSON with a one-time token to `/api/contact` and `/api/aeo-audit` (the live Node endpoints), set as `CONTACT_ENDPOINT` / `AEO_ENDPOINT` in `src/build.mjs`, marked **TODO(go-live)** for the Pages Function. On a static host without them the form shows the live site's fallback ("email us at sales@boldercrm.com"). Without JavaScript the forms show that email address.
- **Booking calendar** ("Book a Demo"): the live React dialog is replaced by a native `<dialog>` with the same Revenue Grid iframe. Without JavaScript the button opens the booking page in a new tab.
- **Live chat widget** (360 webchat): kept, but loaded only after the first scroll, tap or key press, to keep it out of the first load. The widget key is a public key already in the live page source, not a secret.
- **Hero animation**: the live page autoplays a 2.4 MB video (the main cause of its 4.1-4.5 s mobile LCP). Now a preloaded AVIF/WebP poster (fetchpriority high) is shown, and the video loads only when the visitor clicks "Play the animation". The video has no sound track (checked in the file), so a visible text description replaces captions.
- **`/salesforce-texting` image**: the live `salesforce-texting-preview.webp` shows a personal email address and phone number (brand profile, AEO check A6). Replaced with the record messaging demo poster, which is on the live site.
- **Demo cards** open a video dialog; without JavaScript they link to the MP4.
- **Testimonial carousel and logo marquee**: shown as a static list and grid (no motion, no pause control needed). Attributions copied from the live JS: Aaron McDaniel (RPOA Advisors), Gio (Page Group), Felipe G (Home Inc.). Logos keep the live caption "A selection of 360 Degree Cloud customers."
- **Industries**: live accordion and "Read more" dialogs became `<details>` with the full text from the live site.
- **"Our Team" menu button**: the live dialog is now a link to `/about`, which has the same content.
- **Pricing tabs and billing toggle**: work with JavaScript; without it all three plan groups are listed with headings. Monthly prices (Starter $25, Team $20, Calling $54) come from the live JS data; the texting panel also states them in text.
- **Calling estimator**: the live page shows it only on the Calling tab; here both estimators are always on the page.
- **Brand spelling**: "Bold Text and Call" changed to "Bold Text & Call" everywhere (titles, headings, legal pages, JSON-LD) per AEO check A5, **except the SMS consent sentence**, which is the carrier-facing text served by the live API and is kept word for word. [VERIFY] whether the client wants that sentence changed too.
- **Titles and descriptions** follow `seo/page-meta.csv` (shorter than live). H1s match the CSV; the blog index H1 is the CSV's.
- **Home hero** gets one added sentence built from site copy, so the first prose block says what Bold Text & Call is (AEO A1): "Texting and calling inside Salesforce, set up for you. Bold Text & Call is powered by 360SMS: our small US-based team installs it, configures it around your workflows, and supports you after launch."
- **Videos without captions**: the 26 demo videos and the overview video have no caption files on the live site. The record messaging demo has burned-in captions; the others are unknown. [VERIFY] client to supply WebVTT captions or transcripts (WCAG 1.2.2).
- **VideoObject on /overview** has no `uploadDate`; the live site does not publish one. [VERIFY]
- **Blog body links (18) and FAQ edits** being added to the markdown sources by Angela are **not** in this build; it uses the approved `publish/blog` HTML. Ryan mirrors them after hand-off. The related-posts block (link plan section 3) and site-to-post links (section 4) are applied.

## Open client items (from publish/UPLOAD-GUIDE.md, still open, still in the post text)
- [VERIFY] salesforce-dialer: Open CTI position ("Native to Salesforce.").
- [VERIFY] salesforce-sms-pricing: how the $2,000/yr automation pack relates to the drip ($990) and link tracking ($490) add-ons; the worked total.
- [VERIFY] send-bulk-sms-from-salesforce: add-on and automation pack terms.
- [VERIFY] send-sms-from-salesforce: real screenshots of the 360SMS Flow actions (posts use labeled drawings).
- [VERIFY] Flow automation not in Starter (listicle, send-sms, speed-to-lead, pricing post). The pricing page shows it under Team, as on the live site.
- [VERIFY] Publish date: posts say December 18, 2026 in text, JSON-LD and `article:` tags. Change to the real day.
- [VERIFY] Named author: posts use "Bold Text & Call team".
None of these notes appear in the HTML or JSON-LD (checked: no `VERIFY` and no HTML comments in `site/`).

## Standards checklist (final build)
Measured locally: Chrome headless via Playwright; mobile = 390x844, 1.6 Mbps, 150 ms latency, 4x CPU slowdown; axe-core 4.x with WCAG 2.0/2.1/2.2 A and AA plus best-practice rules; html-validate (recommended rules). Not a field (real-user) measurement and not Lighthouse; Darryl's Lighthouse run on a deployed preview is still needed.

| Item | Result | Evidence |
|---|---|---|
| Semantic HTML5 (header, nav, main, footer, section, article, details, dialog) | PASS | All pages |
| One H1 per page | PASS | `src/check.mjs` (25 pages) |
| Valid HTML | PASS | html-validate: 0 errors. Remaining best-practice notes: `role="region"`/`role="note"` on a few divs; ids starting with a digit in posts (valid HTML5, kept because posts link to them) |
| WCAG 2.2 AA contrast | PASS | axe: 0 contrast violations on 15 pages after fixes; palette pairs computed, lowest 4.56:1 (muted text on mist) |
| Alt text | PASS | Every `<img>` has alt; decorative ones `alt=""` |
| Keyboard | PASS | Native links, buttons, `<details>`, `<dialog>` (Esc closes, focus returns); tabs support arrow, Home, End |
| Visible focus | PASS | 3px outline on all focusable elements |
| Skip link | PASS | First tab stop on every page |
| Landmarks | PASS | header, nav (labeled), main, footer on every page; axe 0 violations |
| No motion without control | PASS | Nothing autoplays; no carousels |
| Responsive, mobile-first | PASS | Checked 390 px and 1440 px; no horizontal overflow (a footer overflow bug was found and fixed) |
| LCP < 2.5 s | PASS (lab) | Mobile throttled: 1.1-1.5 s on 15 pages; desktop under 0.5 s |
| CLS < 0.1 | PASS (lab) | 0 on all measured pages; all images have width and height |
| INP < 200 ms | PASS (expected, not field-measured) | 11 KB of first-party JS, deferred, no framework; chat widget loads only after first interaction |
| Compressed images (WebP/AVIF) with width/height | PASS | AVIF + WebP with srcset for LCP images; WebP for the rest; PNG kept only for og:image and icons |
| Lazy loading below the fold | PASS | `loading="lazy"` on below-fold images; LCP images eager with fetchpriority high and preload |
| Self-hosted fonts, font-display swap | PASS | 3 WOFF2 files in `/assets/fonts`, `font-display:swap`, 2 preloaded; no Google Fonts requests (the live site uses Google Fonts) |
| Minimal JS | PASS | One 11 KB script; every page works without it |
| Unique title and meta description | PASS | Match `seo/page-meta.csv` on all 24 indexable pages |
| Canonical (non-www, no trailing slash) | PASS | `src/check.mjs` |
| Open Graph and Twitter tags | PASS | All pages; posts use their own 1200x630 image; other pages the logo (as live) |
| JSON-LD home: Organization, WebSite, SoftwareApplication | PASS | No aggregateRating (the 4.89 rating belongs to 360SMS) |
| JSON-LD posts: BlogPosting, BreadcrumbList, FAQPage | PASS | All 13; FAQ text matches visible text word for word; listicle also ItemList |
| JSON-LD other pages | PASS | Service (/salesforce-texting), WebPage + OfferCatalog + FAQPage (/pricing), CollectionPage + ItemList (/more-products), VideoObject (/overview, no uploadDate), AboutPage, ContactPage, WebPage (legal), Blog (/blog), BreadcrumbList on all |
| Internal links between posts and to product sections | PASS | Related posts by the 4 clusters on all 13 posts; 12 posts linked from site sections per link plan section 4 (+10DLC from /salesforce-texting per the CSV); all `#anchors` resolve; 0 broken internal links |
| sitemap.xml with /blog and 13 posts, lastmod | PASS | 24 URLs |
| robots.txt | PASS | `Disallow: /btchub` kept; no AI crawler blocked |
| No inline secrets | PASS | No keys or tokens in the build; no inline scripts (JSON-LD data blocks only), so the live CSP works unchanged |
| External links rel=noopener | PASS | All 31 external links; 25 return 200; 6 refuse automated checks (403/429: admin.salesforce.com, hhs.gov, sinch.com, help.dialpad.com, bandwidth.com, apps.apple.com), check by hand |
| 404 page | PASS | `404.html`, noindex |
| Favicon and web manifest | PASS | |

## Sizes
`site/` is 9.3 MB, 162 files: blog images 5.2 MB (PNG og:images are most of it), hero video 2.4 MB (loads only on click). A first mobile visit to a page transfers about 140-215 KB (fonts included).
