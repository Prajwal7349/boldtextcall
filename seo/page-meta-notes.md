# page-meta notes (Oscar, 2026-12-24)
- 24 rows: 10 live pages, /blog, 13 posts. All titles <=60 chars, descriptions <=160. /btchub excluded (blocked, redirects out).
- Posts: title, description, primary keyword reused unchanged from publish/cms/*/head.html and research/keyword-map.csv; H1 from post.md. Internal links = boldtextcall.com hrefs in body.html (`;` separated, anchors kept).
- Live pages: titles shortened from 71-78 chars (audit issue 9); brand written "Bold Text & Call" everywhere.
- Home H1 "Text. Call. Close." carries no keyword; kept as brand H1. Keyword sits in title and description. Revisit only if the client agrees.
- Cannibalisation guard: "salesforce texting" owned by /salesforce-texting; "salesforce sms pricing" owned by post B1, so /pricing targets "salesforce texting and calling pricing". Posts link to both.
- Live-page keywords have no volume data in keyword-map.csv [VERIFY].
- /pricing description uses "from $15 per user per month billed yearly" (site-stated, Texting Starter). Team plan automation pack unclear [VERIFY], not mentioned.
- Legal pages: indexable today; recommend keeping them out of internal-link emphasis. Noindex is a client decision.
- Build checks for BTC-2: canonical = non-www, no trailing slash; og:image per post (posts already have 1200x630); add /blog and 13 posts to sitemap with lastmod; JSON-LD per post exists in head.html; fix www to non-www 301.
