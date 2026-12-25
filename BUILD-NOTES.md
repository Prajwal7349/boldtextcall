# Build notes: boldtextcall.com static rebuild

Built 2026-12-24 by Ryan-build (temp). Files only: nothing deployed, pushed or sent.

## How to use
- Build: `node src/build.mjs` (no dependencies). Writes `site/`.
- Check: `node src/check.mjs` (titles/descriptions/H1 against `seo/page-meta.csv`, canonicals, JSON-LD, FAQ parity, links and anchors, images, sitemap). Result on the final build: **all checks pass**.
- Preview: `node src/serve.mjs 8080`, then open http://localhost:8080. Clean URLs like the target hosts. Demo videos are redirected to the live site; the two form endpoints do not exist locally.
- Images: `src/optimize-images.mjs` made the WebP/AVIF/icon files once (needs the free `sharp` package via `NODE_PATH`). Not needed for a normal build.
- Sources: live site crawled 2026-12-24 (server HTML plus the data in its JS bundle: demo list, industry texts, pricing tables, form fields); blog pages from `/Users/admin/boldtextcall/publish/blog` (approved build); metadata from `seo/page-meta.csv`; link plan from `seo/link-plan.md`.

## GitHub Pages (BTC-6, 2026-12-24)
- `site/` is the published folder: flat `page.html` files, `CNAME` = `boldtextcall.com`, `.nojekyll` (so Pages serves files as they are, no Jekyll build). `_redirects` and `_headers` are gone.
- **Security headers:** Pages cannot send custom headers. The CSP is now a `<meta http-equiv="Content-Security-Policy">` on every page, plus `<meta name="referrer" content="strict-origin-when-cross-origin">`. Lost with the headers file: `frame-ancestors` and `X-Frame-Options` (not allowed in a meta tag, so other sites can frame the pages), `X-Content-Type-Options` (Pages sends `nosniff` itself [VERIFY]), HSTS (Pages sends its own once "Enforce HTTPS" is on), and the long cache rules (Pages uses its own `max-age=600`). If those matter, put Cloudflare in front later.
- CSP changes for the forms: `script-src` and `frame-src` add `https://www.google.com https://www.gstatic.com` (reCAPTCHA); `form-action` adds `https://webto.salesforce.com`.
- **Redirects:** no server redirects on Pages, so moved URLs get a redirect page (meta refresh + canonical + `noindex`). No URL needs one now: `/btchub` was removed (BTC-compromised-audit, Ads policy on redirects to other sites) and returns the 404 page; every other old URL keeps its address.
- **GitHub settings, not files (client or with their access):** Settings → Pages → Custom domain `boldtextcall.com`; tick **Enforce HTTPS** once the certificate is issued (this gives http→https). **www→apex:** add a `www` CNAME record to `<user>.github.io`; with the apex as the custom domain, Pages redirects `www` to the apex. DNS records are in GO-LIVE.md section 4. Publish from a clean repo or an Actions build of `site/` only (GO-LIVE 9.5).
- QA scripts must glob `**/*.html`, not `**/index.html`, and skip `thank-you.html` (`noindex`). `src/check.mjs` now checks both, plus CNAME, `.nojekyll`, no `_redirects`/`_headers`, CSP meta on every page, and that every form is a Web-to-Lead form returning to `/thank-you`.

## Web-to-Lead forms (BTC-6)
- Both forms (`/contact` and `/salesforce-texting` use the contact form; `/more-products#product-aeo` has the AEO form) `POST` to `https://webto.salesforce.com/servlet/servlet.WebToLead?encoding=UTF-8`. No fetch, no server, no token.
- Hidden: `oid` = `TODO-ORG-ID`, `retURL` = `https://boldtextcall.com/thank-you`, `lead_source` = `Web` (contact; a value in Salesforce's default picklist) or `AEO Audit` (AEO form, as god asked). GO-LIVE 9.2 suggested `Website - Contact` / `Website - AEO Audit`; the admin must make the values match the picklist. All placeholders are in the `W2L` object at the top of `src/build.mjs`.
- Standard fields: `first_name`, `last_name` (the one Name box is now two; Last Name is required on a Lead), `email`, `company`, `phone`, `description` (message), `URL` (AEO website).
- Custom fields (IDs from the admin): SMS consent checkbox `TODO-CONSENT-FIELD-ID` (value `1`, unticked by default, live consent text word for word beside it), consent text version `TODO-CONSENT-VERSION-FIELD-ID` = `sms-consent-2026-12`, AEO privacy checkbox `TODO-PRIVACY-FIELD-ID`, honeypot `TODO-HONEYPOT-FIELD-ID` (hidden field kept; a Lead validation rule should reject filled values).
- reCAPTCHA placeholder: a hidden `captcha_settings` field (key name `TODO-RECAPTCHA-KEY-NAME`, org ID, timestamp) and a `g-recaptcha` box with `TODO-RECAPTCHA-SITE-KEY`. `site.js` loads Google's script and refreshes the timestamp every 0.5 s only once a real site key is set; until then the box stays hidden.
- `site.js` adds friendlier error messages, makes Phone required when SMS consent is ticked, drops honeypot-filled posts, and asks for the reCAPTCHA tick. Without JavaScript the browser's own required-field checks apply and the form still posts; the phone-with-consent rule then does not run.
- Not added: `debug=1` / `debugEmail` test fields for the github.io preview (GO-LIVE 9.2). Add them only for the test and remove before go-live.
- Tested locally with the Salesforce request intercepted (nothing sent): empty submit and consent-without-phone are blocked with messages; a valid submit posts `oid, retURL, lead_source, first_name, last_name, email, company, phone, description`, the custom fields and `captcha_settings`.

## Site v2 theme (BTC-9, 2026-12-24): "Precision Navy Editorial"
- **Spec:** research/THEME-RESEARCH.md for the header, mobile drawer, templates and print rules; research/wireframes/*.png win on layout (10-band home). Styles are in `src/theme-v2.css`, loaded after pages.css. Brand tokens, fonts and logo are unchanged.
- **Header:** sticky 80px navy bar: Home, Solutions, Industries, Resources, About Us, Pricing, and a sky Book a Demo pill. Dropdown panels are white cards. Solutions is a compact list with a footer strip (overview video, pricing). Industries has 2 columns using the home page's own one-line descriptions. Resources has 2 columns: the 4 types with live counts ("Soon" when nothing is published) and a featured card using Phyllis's cover. About Us is compact. At 1279px and below there is a 72px bar, and Menu/Close opens a full-height navy drawer with accordion groups. Without JavaScript the lists show in full.
- **Footer:** 5 columns (brand and contact, Solutions & Products, Industries, Resources, Company), then the #connect social links and a legal bar.
- **Home (10 bands, existing copy reused):** hero #top, trust strip, 3-card intent router, platform showcase, dark spotlight (#why-bold, #compare, #relationship), industries, customers, pricing, consent card plus 3 featured open resources, and a closing CTA.
  - The showcase is a 3-tab panel (Messaging + AI / Calling + AI / Textolic Mobile) holding #messaging, #agents, #messaging-capabilities, #calling, #voice, #calling-capabilities and #textolic. Arrow keys switch tabs, and a link to any id inside a panel opens that tab. Without JavaScript the panels stack.
  - Industries has pill buttons over the #industry-panel-0..6 `<details>`, each with a link to its /industries page.
  - Customers is on mist and shows the attributed RPOA quote only, plus logos captioned as 360 Degree Cloud customers. The two other quotes were dropped, per the wireframe.
  - The featured resources show published documents first and fall back to blog posts.
  - All 15 checked ids are still present.
- **Templates:**
  - Solution, industry and About pages: split dark hero (breadcrumb, eyebrow, H1, lead, Book a Demo + See pricing, cover from `og/v2/`). Each H2 of the writer's markdown becomes its own light or mist band. A closing "See it / Ready" section becomes the dark end CTA. Industry and solution pages add a related-resources strip; industry pages also add a strip of the other 6 industries.
  - Resource hubs: format cards with counts, a format filter (site.js; without JavaScript all cards show) and a card grid (blog cards plus published documents), then the writer's copy.
  - Long-form: format eyebrow, author, date, reading time, "Print / Save PDF", sticky Contents with chapter numbers and the current chapter highlighted, a reading-progress bar, "All <type>" back link, related strip and end CTA. Print hides navigation, the TOC, CTAs and the cover, and prints the canonical URL.
- **Social cards:** og:image for every new URL comes from `og/v2/<last URL segment>.png`, copied to `site/og/v2/`.
- **Not done:** the wireframe's compliance callout and example-conversation mockups on industry pages would need new copy. They appear only where the writers' markdown has them.
- **Checks:** check.mjs passes; html-validate 0; axe 0 on all 56 pages and on preview builds of long-form drafts. Tested in a browser: keyboard dropdowns, drawer, tabs and hash links, industry pills, resource filter, and print-to-PDF.

## Home hero (live-site layout)
- At the human's request the hero copies the live boldtextcall.com layout, keeping the v2 fonts and colours. Copy sits on the left (kicker, then "Text. Call. Close." on three lines, then How it works and Book a Demo). The animation sits on the right, bleeding to the edge (grid 29/71 from 900 px; stacked below that). The lead paragraph and the text below the video were removed, as on the live site.
- The video (/product/hero-overview-v5.mp4, 2.4 MB, silent) is started by site.js as soon as it runs: muted, looping, preload="auto". It has a Pause/Play button (WCAG 2.2.2) and stays paused with reduced motion. There is no autoplay attribute because html-validate's no-autoplay rule rejects it. The poster webp is preloaded and is the LCP.
- The headline lines slide in on load, as on the live site (transform and opacity, static with reduced motion). The earlier chip and parallax motion (9e0449b) is removed.

## Resources go live (BTC-resources)
- Publishing rule: a resource is published when its `status:` is absent or `published` and it has no visible [VERIFY] / [CLIENT VERIFY]. Everything else still gets the placeholder, or the draft view in DRAFTS mode.
- Figures: `content-v2/figures/<slug>/FIGURES.md`, one `## \`file\`` block per image with `Insert after H2:`, `Alt text:` and `Caption:` lines (a table also works). Each image goes in right after the named H2 as `<figure class="doc-fig"><img width height alt loading=lazy><figcaption>`, and is copied to `/figures/<slug>/`. SVG figures are inlined so they use the page web fonts: ids get a per-figure prefix, and role="img" has a <title> from the alt text. Missing images, alt text or headings are listed under "FIGURES not placed" in the build output.
- PDFs: the production build runs `src/pdf.mjs` to print each published resource from the print stylesheet with puppeteer (qa/tools) to `/resources/<type>/<slug>.pdf`, with a page footer showing the URL and page number. Chrome comes from `$CHROME`, puppeteer's own download, or the Playwright cache. Chrome cannot launch inside the sandbox, so run `node src/build.mjs` outside it. `NOPDF=1` builds without PDFs and without the links to them. Each long-form page has "Download PDF" next to Print, and each hub card has a Download PDF link. check.mjs fails if a linked PDF is missing or not a PDF.
- The 4 counsel-review documents (texting-compliance, conversation-data-governance, regulated-industries handbook, student-recruiting) show "General information, not legal advice." at the top of the text. The list is `COUNSEL` in build.mjs.

## QA v2 fixes (Darryl, qa/QA-REPORT-v2.md)
- F1/F2: opening the mobile drawer moves focus to its first item; Tab cycles between the drawer and the Close button; Escape closes it from anywhere, the Menu button included, and returns focus to the button (src/site.js).
- F3: split-hero covers use JPEG copies at 640 and 1200 px from og/v2/hero (legal 22 KB / 51 KB instead of the 169 KB PNG) with srcset and fetchpriority="high". The PNGs stay for social cards. The copies were made with macOS sips, which cannot write WebP or AVIF. To remake them: `for f in og/v2/*.png; do n=$(basename $f .png); sips -s format jpeg -s formatOptions 78 $f --out og/v2/hero/$n-1200.jpg; sips -s format jpeg -s formatOptions 75 -Z 640 $f --out og/v2/hero/$n-640.jpg; done`. Lighthouse not re-run here.
- F4: the chat widget script is loaded without crossOrigin, since the widget host sends no CORS header. (No longer a go-live item: the widget is off until a production key, see below.)
- F5: the dark .count badge style is now limited to the mobile drawer; "Soon" badges on light backgrounds use #3d5560 (above 4.5:1 on white).
- F6: the only inline video (/overview) already has its caption track. The other 37 counted videos are the shared pop-up player, which adds the track when it opens. None are default.

## QA pass 2 fixes (BTC-9, Oscar SEO-SIGNOFF-v2 + Holly AEO-REPORT-v2)
- /sms-terms: og:image is now `og/v2/sms-terms.png`. Any page without `og/<page>.png` falls back to `og/v2/<last segment>.png` if it exists.
- Breadcrumbs: /solutions/calling-ai's "Solutions" item now points to `/#calling`. Solutions and Industries have no index page, so they stay home anchors (Oscar's option B). Resources uses the `/resources` hub. No visible breadcrumbs added to the top pages (optional, skipped).
- Writer prose: plain route strings (`/pricing`, `/contact`, `/blog/<slug>`) become links with descriptive text ("the pricing page", "our contact page", the post title). This is done in the markdown before rendering, so the FAQPage JSON-LD stays word for word the same. Code-formatted `/pricing` in a heading and a table header is left for the writers.
- Industry fallback (the 3 held pages in production): a "General information, not legal advice ..." line was added. The FINRA 4511 / FCA SYSC 10A sentence from industries.json now reads "which can help support record-keeping obligations", wherever it shows (also on the home industries panel). In the DRAFTS preview these pages render from content-v2/pages/industries-*.md.
- /pricing: new FAQ "Does texting work on custom objects?" (fact from the home page), visible and in FAQPage.
- Not done, needs the client: VideoObject uploadDate (#5), the SMS consent wording "Bold Text and Call" (#9). Optional llms.txt (#10) skipped. The "most buyers move on within minutes" line in the real-estate fallback is live-site text and unchanged.
- Captions: Andy regenerated the .vtt files with "360 CTI" (human decision); site/media has 0 "360CTI", and the [VERIFY] spelling note is removed from media-out/MANIFEST.md.

## Draft preview mode (BTC-9 stage 2)
- **Production** (`node src/build.mjs` -> `site/`, committed): unchanged rule. A file with a `status:` line, or with a visible `[VERIFY` / `[CLIENT VERIFY` marker (the client marker is now counted too), gets a noindex placeholder outside the sitemap.
- **Local review** (`node src/preview.mjs [port]` = `DRAFTS=1` build into `preview/`, git-ignored, then served): every draft renders in full. Each has a sticky "Draft: not yet approved" banner giving the reason, `noindex`, no sitemap entry, and `[VERIFY: ...]` / `[CLIENT VERIFY: ...]` shown as small highlighted `<mark class="verify">` markers. The hubs, menu counts and Resources featured card include drafts, tagged "Draft". The 3 held industry pages (real estate, legal, finance and mortgage) render from their markdown the same way. Static assets are copied from `site/`.
- Checks: `node src/check.mjs preview` checks the preview; it skips only the marker checks, and only on pages with the draft banner.

## Site v2 stage 1 (BTC-9, 2026-12-24)
- **Metadata source is now `seo/ia-v2.csv`** (Oscar's IA; same columns as `page-meta.csv` plus parent menu and status). Build and `check.mjs` both read it. Only `/about` and `/contact` change for existing pages (new title, description, H1). All existing URLs and the protected home ids are kept; `/about` keeps `about-heading`, `team-heading`, `about-cta`.
- **Navigation:** About Us (About Bold Text & Call, Customers, Contact Us, Our Team), Solutions (Messaging + AI, Calling + AI), Industries (7), Resources (All resources, Blogs, Whitepapers, Guides, E-books), Pricing, Book a Demo. Each dropdown is a `<button aria-expanded aria-controls>`. Click, Enter or Space toggles it, ArrowDown moves into the list, arrows, Home and End move within it, and Escape closes it and returns focus. A click or focus outside closes it, and it works without hover. Below 1280 px a "Menu" button opens the list and the dropdowns become an accordion. Without JavaScript the lists open on hover or focus on desktop, and show in full on mobile. Tested in a browser (keyboard, mouse, 390 px, no-JS). `check.mjs` checks the nav on every page.
- **Content pipeline:** `content-v2/{pages,whitepapers,guides,ebooks}/*.md` follow the writers' format: front matter `url`, `meta_description`, `date`, optional `updated`, `author`, `status`; `# H1`; body; `## FAQ` with `### Question` or `**Question**` lines. The page is placed at its `url` and must be listed in `ia-v2.csv`. Title, description and H1 come from the CSV (so check.mjs stays in sync). The first paragraph becomes the lead, and `<a id="x"></a>` before a heading keeps the writer's anchor. Converter: `src/md.mjs` (no dependencies).
- **Publishing rule:** a file is published only if it has **no `status:` line and no visible `[VERIFY]`** (HTML comments are dropped). Otherwise the URL gets a placeholder: CSV H1 and description, one line saying it is being written, `noindex`, and left out of the sitemap. Industry pages whose markdown is not ready fall back to the live site's industry text (`industries.json`) instead of a placeholder. The build log lists every v2 URL and why it is published or held. Drafts are reviewed with `node src/preview.mjs` (see "Draft preview mode").
- **Templates:** pages and hubs use a hero (breadcrumb, H1, lead) plus body. Hubs add a "Read now" list once documents in their type are published. Whitepapers, guides and e-books get the long-form template: a chapter TOC (desktop sidebar, mobile disclosure), `#` anchor links on each chapter heading, author, updated date and reading time, and a "Print or save as PDF" button. Print CSS hides the header, footer and TOC, prints link URLs, avoids breaks inside tables and figures, and opens every FAQ before printing. A print-to-PDF of a 10-chapter e-book (preview build) rendered correctly.
- **Schema:** long-form gets Article (headline, dates, author, publisher, section, wordCount); other pages get WebPage, and hubs CollectionPage. All get BreadcrumbList, plus FAQPage when there is a FAQ, built from the visible text.
- **Status at commit:** 15 published (customers, our-team, 2 solutions, 7 industries of which 3 use the live industry text, 4 resource hubs); 15 placeholders (5 whitepapers, 5 guides, 5 e-books, all drafts with `status:` or `[VERIFY]`, and one e-book has no file yet). `/our-team` adds the team photos from the existing site data; `/customers` adds the logo grid labelled "A selection of 360 Degree Cloud customers."
- **Checks:** `check.mjs` all pass (57 HTML files, 39 sitemap URLs); html-validate 0; axe 0 on all 56 pages (plus long-form drafts in preview).
- **Not done yet:** Phyllis's visual theme (waiting for `research/THEME-RESEARCH.md`); Andy's videos (`media-out/` still empty).

## QA batch 2 (Darryl's report, BTC-2, 2026-12-24)
- **html-validate: 0 problems** with `html-validate:recommended` on all 27 HTML files. Inline `style=` attributes became named utility classes (`STYLE_CLASS` map in `src/build.mjs`; `!important` keeps the old inline precedence). The build stops if a new inline style has no class. `<!DOCTYPE html>` is uppercase. `role="region"` table wrappers and the announcement bar are now `<section>`s with the same labels.
- **Section ids starting with a digit** get an `s-` prefix in the posts (14 ids, e.g. `#s-10dlc-registration-checklist`, `#s-7-do-it-yourself-or-get-help`), and the on-page contents links follow. No other page links to these ids. The 10 protected home/product section ids are unchanged.
- **/terms description:** "Website terms for Bold Text & Call: pricing and written quotes, free trials and Test Drive, third-party providers, responsible use of AI, and how to contact us." (160 characters, from the page's own headings; updated in `seo/page-meta.csv`).
- **Demo videos (WCAG 1.2.2), replaced 2026-12-24:** Andy measured the sources (`media-out/MANIFEST.md`): all 26 demos are **narrated**, not silent. The earlier "no sound" lines are removed from the site and from these notes.
  - Files: `media-out/*.mp4`, `*.vtt` and `*-poster.webp/.jpg` are copied to `site/media/`. `media()` points every demo at `/media/<name>.mp4`, and nothing loads `/api/product-media/` any more. check.mjs fails if a linked video or its `.vtt` is missing, or if an old URL is left.
  - Player: `<video controls playsinline preload="none">`, not muted and not autoplay. The poster is the hand-picked `/product/<name>-poster.webp` card image, with `/media/<name>-poster.webp` as the fallback.
  - Captions: `<track kind="captions" srclang="en" label="English">`, off by default (god's decision, following Andy: the picture already has burned-in captions); viewers can switch them on. The dialog adds it per clip (only for `/media/` clips) and `/overview` has it in the markup. The captions are machine-made and reviewed by reading, not yet checked by ear [VERIFY].
  - The visible description lines stay (card description + "Narrated demo. English captions are available from the player.").
  - Hero animation (`/product/hero-overview-v5.mp4`): not in Andy's set and has no audio track (checked: no sound handler in the file), so its "Silent animation" text is accurate and stays.
- **Social cards:** Phyllis's 1200x630 cards in `og/` are copied to `site/og/` and used as `og:image`/`twitter:image` (with width, height and alt) on `/`, `/pricing`, `/salesforce-texting`, `/more-products`, `/overview`, `/about`, `/contact`, `/privacy`, `/terms` and `/blog`. `/sms-terms` keeps the logo (no card). `check.mjs` now checks that local og images exist.
- **Not yet wired:** Andy's re-encoded videos. `media-out/` was empty at commit time. When `media-out/MANIFEST.md` lands, copy the files to `site/media/` and point `MEDIA`/`media()` at `/media/`.
- Re-run results: `node src/check.mjs` all pass; axe 0 violations on all 26 pages; html-validate 0.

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
| `/btchub` | removed | Not generated; robots.txt Disallow dropped; requests get the 404 page (Google Ads compromised-site risk, qa/LIVE-COMPROMISED-AUDIT.md) |
| `https://www.boldtextcall.com/*` | GitHub setting | 301 to apex | Done by GitHub Pages once the custom domain is `boldtextcall.com` and a `www` CNAME record points at `<user>.github.io` (see GitHub Pages section) |
| `/index.html`, `/blog/`, other trailing-slash forms | none / `site.js` | `/index.html` is a real file (serves the home page; canonical says `/`). Trailing-slash forms get the 404 page, and `site.js` sends them on to the clean URL | No `blog/index.html` on purpose: a folder index could make Pages redirect `/blog` to `/blog/` [VERIFY on the github.io preview] |

Also in `site/`: `robots.txt` (Allow all, `Disallow: /btchub`, sitemap; no AI crawler is blocked), `sitemap.xml` (24 URLs, each with `lastmod`; posts use their `dateModified`), `manifest.webmanifest`, `favicon.ico` (PNG data), `favicon-32.png`, `apple-touch-icon.png`, `icon-192.png`, `icon-512.png`, `CNAME` (`boldtextcall.com`), `.nojekyll`, `thank-you.html` (Web-to-Lead return page, `noindex`, not in sitemap or menus), `btchub.html` (redirect page). No `_headers` or `_redirects`: GitHub Pages ignores them.

## Assets to copy to the new host (not in `site/`)
The demo videos stay on the live server and are referenced by path, `/api/product-media/<file>` (184 MB in total). Copy them to the new host at the same path, or change `MEDIA` in `src/build.mjs` and rebuild:
`product-overview-v2.mp4, people-or-ai-agents-demo-v1.mp4, choice-of-channels-demo-v1.mp4, speed-to-lead-demo-v1.mp4, flexible-records-demo-v1.mp4, marketing-cloud-demo-v1.mp4, free-trial-demo-v1.mp4, 360sms-technology-demo-v1.mp4, btc-setup-demo-v1.mp4, record-messaging-v6.mp4, bulk-send-demo-v4.mp4, ai-automated-replies-v2.mp4, ai-suggested-replies-v2.mp4, ai-conversation-analysis-v2.mp4, flow-automation-v1.mp4, ai-messaging-real-estate-demo-v3.mp4, messaging-inbox-demo-v1.mp4, bulk-and-group-demo-v1.mp4, appointment-reminders-demo-v1.mp4, cti-outbound-demo-v5.mp4, cti-inbound-demo-v4.mp4, ai-voice-agent-demo-v3.mp4, cti-conversational-insights-v2.mp4, cti-call-insights-v2.mp4, ivr-call-routing-demo-v1.mp4, textolic-demo-v4.mp4`.
All posters (`/product/*-poster.webp`), team photos, customer logos, logos and the 2.4 MB hero animation (`/product/hero-overview-v5.mp4`) are in `site/`.

## What could not be copied, or changed on purpose
- **Contact form and AEO report form**: now plain Salesforce Web-to-Lead forms (BTC-6, GO-LIVE.md section 9). See the Web-to-Lead section below.
- **Booking calendar** ("Book a Demo"): the live React dialog is replaced by a native `<dialog>` with the same Revenue Grid iframe. Without JavaScript the button opens the booking page in a new tab.
- **Live chat widget** (360 webchat): **widget off until production key.** The current key (WebChatDev3) is a dev key, so the build leaves out the loader in site.js, the `data-chat` attribute and webchat.360degreeapps.com in the CSP (BTC-compromised-audit). To turn it back on once the vendor confirms a production key: `WEBCHAT_KEY=<key> node src/build.mjs`. The widget then loads only after the first scroll, tap or key press.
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
- **Blog body links (18) and FAQ edits (7)** from Angela's markdown are mirrored into the posts at build time by `src/blog-edits.mjs` (log: `seo/links-applied.md`); FAQPage JSON-LD is updated from the same text. The related-posts block (link plan section 3) and site-to-post links (section 4) are applied.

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

**Re-run 2026-12-24 for BTC-6 (after the Pages, form and blog-edit changes):** `node src/check.mjs`: all checks pass (27 HTML files). axe-core (WCAG 2.0/2.1/2.2 A and AA plus best-practice): **0 violations on all 26 pages** (the 13 posts included; one older `empty-table-header` hit on the WhatsApp post, which the earlier 15-page run did not cover, was fixed by making empty corner cells `<td>`). html-validate 11.30 with `html-validate:recommended`: **0 errors outside the same 4 style rules as before** (`doctype-style`, `no-inline-style`, `prefer-native-element`, `valid-id`). The rule counts match the committed build exactly, except that the 2 new pages use the same shared template.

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
| No inline secrets | PASS | No keys or tokens in the build; no inline scripts (JSON-LD data blocks only), so the CSP meta tag needs no `unsafe-inline` for scripts. Web-to-Lead values are `TODO-` placeholders and public by design |
| External links rel=noopener | PASS | All 31 external links; 25 return 200; 6 refuse automated checks (403/429: admin.salesforce.com, hhs.gov, sinch.com, help.dialpad.com, bandwidth.com, apps.apple.com), check by hand |
| 404 page | PASS | `404.html`, noindex |
| Favicon and web manifest | PASS | |

## Sizes
`site/` is 9.3 MB, 162 files: blog images 5.2 MB (PNG og:images are most of it), hero video 2.4 MB (loads only on click). A first mobile visit to a page transfers about 140-215 KB (fonts included).
