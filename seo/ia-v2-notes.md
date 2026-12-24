# IA v2 notes (BTC-7)
## Menu
Home | Solutions: Messaging + AI, Calling + AI | Industries: Sales teams, Healthcare and wellness, Real estate, Education, Legal, Finance and mortgage, Insurance | Resources: Blogs, Whitepapers, Guides, E-books | About Us: Customers, Our Team, Contact Us | Pricing | Book a Demo.
`/salesforce-texting`, `/overview`, `/more-products` stay live and move to the footer (Products); `/salesforce-texting` keeps the term "salesforce texting".
## URLs
- 24 existing URLs keep their address; **no redirect pages needed**. Dropdown parents (Solutions, Industries, Resources, About Us) are menu labels only, not pages, so no `/solutions`, `/industries` or `/about-us` URL exists. Option: give `/industries` an index page later.
- 30 new URLs: /customers, /our-team, /solutions/{messaging-ai,calling-ai}, /industries/{7}, /resources (hub), /resources/whitepapers, /resources/guides, /resources/ebooks (indexes) and 15 open resource pages at /resources/<type>/<slug>. Flat files as built: `site/industries/<slug>.html` etc., no folder index files, no trailing slash.
- Home anchors kept as-is: #top, #why-bold, #compare, #relationship, #messaging, #agents, #messaging-capabilities, #calling, #calling-capabilities, #textolic, #industries, #customers, #pricing, #connect, plus ids used by posts (#why-bold, #compare, #messaging, #calling...). Do not delete home sections when new pages are added; copy, do not move.
- /about#team-heading and #about-cta: keep a short team teaser on /about so the old ids still resolve.
## SEO rules
- One keyword per page; no two rows share a title, H1 or primary keyword. `salesforce texting` stays with /salesforce-texting; `salesforce sms pricing` with the blog post; `/pricing` with its current keyword.
- /customers: logos are 360 Degree Cloud customers, never BTC customers (site-audit proof rules). Only the attributed RPOA Advisors quote is safe; two quotes need [VERIFY].
- Industry pages reuse industries.json text; avoid copying it word for word onto both home and page: home keeps the summary, page expands.
- Titles <=60, meta <=160 (checked by script). Sitemap, breadcrumbs, JSON-LD (Article per resource) and per-page social image to be added at build. Re-run my page-meta check against ia-v2.csv after build.
- Volumes for all new keywords [VERIFY] (Semrush not live).

## Open resource pages (BTC-8)
- No forms or gates; optional print/PDF copy, HTML page is canonical. Files: `site/resources.html`, `site/resources/whitepapers.html`, `site/resources/whitepapers/<slug>.html`, same for guides and ebooks. No folder index files. Existing sibling file/folder `resources` as both a file and a folder is fine on Pages (same pattern as `blog.html` + `blog/`).
- Schema per resource: Article + BreadcrumbList (Home > Resources > type > title) + Organization author/publisher as on the posts. Indexes: CollectionPage or none; ItemList optional.
- Internal links: hub links to all 3 indexes and /blog; each index links to its 5 pages; each resource links to its index, 2 related resources, 2-4 existing posts (in each brief) and /contact. Posts may link to resources: suggested adds are W1 and G1 from the 10DLC and bulk SMS posts, G2 from the dialer post, G3 and G4 from the WhatsApp post, W2 from the best-apps and integration posts, E1 from the integration post. Add only in sentences with no new claim.
- Sitemap: add 19 URLs with lastmod. Add Resources items to header menu; footer lists the three indexes.
- Long-page SEO: table of contents with anchors; one H1; e-book chapters as H2 with ids; word counts per plan (3,000-5,800 words on one page is fine if headings and anchors are clean).
- Duplicate-content rule: the optional PDF must not be the only version and must carry the page URL.
