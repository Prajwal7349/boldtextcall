# Internal link plan: BTC blog (13 posts) and site pages

_Owner: Ryan. Written 2026-12-24 for BTC-1. Files only; nothing published._

## Sources
- Link targets and anchor text: `/Users/admin/boldtextcall/research/site-audit.md`, "Internal link targets for new posts". The upload guide has no link table of its own, only the slug table.
- What each post must link to: the 13 briefs in `/Users/admin/boldtextcall/briefs/` ("Internal links").
- What the posts link to now: the `<article>` of each `publish/blog/<slug>/index.html`, checked 2026-12-24.

## Conventions (keep them as they are)
- Post to post: relative `/blog/<slug>`, no slash at the end.
- Post to site: absolute `https://boldtextcall.com/<path>`, non-www, no slash at the end.
- One link per target per post. Put it on the first natural mention, in body text, not in a heading.
- Anchor text says what the reader gets. Never "click here", and do not use the exact anchor "Salesforce texting" for anything but `/salesforce-texting` (the audit says that page owns the term).
- A new link may sit only in a sentence the post already has, or a short added sentence that makes **no new claim**. Do not put a new link in a sentence that is still an open item in the upload guide (Open CTI, automation pack, drip add-on, Flow in Starter).

## 1. Status today
Every link the briefs ask for is in the posts: 13 of 13 briefs checked. The gap is between posts. Five posts are linked from only one other post:

| Post | Links out to posts | Links in from posts |
|---|---|---|
| 10dlc-registration-salesforce | 2 | 7 |
| send-sms-from-salesforce | 5 | 5 |
| salesforce-sms-integration | 4 | 5 |
| salesforce-dialer | 2 | 4 |
| salesforce-sms-pricing | 2 | 4 |
| send-bulk-sms-from-salesforce | 4 | 3 |
| ai-voice-agent-salesforce | 2 | 2 |
| speed-to-lead-salesforce | 3 | 2 |
| **best-salesforce-sms-apps** (listicle) | 4 | **1** |
| **360sms-implementation-partner** | 2 | **1** |
| **reps-texting-from-personal-phones** | 2 | **1** |
| **what-is-salesforce-cti** | 2 | **1** |
| **whatsapp-salesforce-integration** | 3 | **1** |

Target: every post gets at least 3 links in from other posts. No post links to more than 7 other posts.

## 2. Links to add between posts (18)
Section = the `id` of the H2/H3 section in the source post where the link goes.

| # | From | Section | To | Anchor text |
|---|---|---|---|---|
| 1 | salesforce-sms-pricing | `#comparing-two-quotes-fairly` | best-salesforce-sms-apps | SMS apps for Salesforce compared |
| 2 | salesforce-sms-integration | `#7-do-it-yourself-or-get-help` | best-salesforce-sms-apps | best SMS apps for Salesforce |
| 3 | reps-texting-from-personal-phones | `#choosing-a-business-number-app` | best-salesforce-sms-apps | comparison of Salesforce SMS apps |
| 4 | whatsapp-salesforce-integration | `#option-2-an-appexchange-app` | best-salesforce-sms-apps | AppExchange texting apps compared |
| 5 | salesforce-sms-integration | `#7-do-it-yourself-or-get-help` | 360sms-implementation-partner | buy the app direct or use an implementation team |
| 6 | salesforce-sms-pricing | `#what-bold-text-call-charges` | 360sms-implementation-partner | buying 360 SMS direct vs through Bold Text & Call |
| 7 | send-sms-from-salesforce | `#route-1-an-sms-app-with-a-flow-action` | 360sms-implementation-partner | having a team set up the app |
| 8 | speed-to-lead-salesforce | `#mistakes-that-hide-slow-follow-up` | reps-texting-from-personal-phones | texts sent from personal phones |
| 9 | 10dlc-registration-salesforce | `#keep-evidence-of-consent` | reps-texting-from-personal-phones | reps texting from personal phones |
| 10 | best-salesforce-sms-apps | `#match-the-app-to-the-job` | reps-texting-from-personal-phones | moving reps off personal phones |
| 11 | ai-voice-agent-salesforce | `#three-ways-to-get-an-ai-voice-agent-for-salesforce` | what-is-salesforce-cti | what Salesforce CTI is |
| 12 | speed-to-lead-salesforce | `#calling-and-texting-together` | what-is-salesforce-cti | calling from the record with CTI |
| 13 | best-salesforce-sms-apps | `#match-the-app-to-the-job` | whatsapp-salesforce-integration | WhatsApp in Salesforce options |
| 14 | salesforce-sms-integration | `#1-decide-use-cases-and-owners` | whatsapp-salesforce-integration | adding WhatsApp alongside SMS |
| 15 | reps-texting-from-personal-phones | `#what-goes-missing` | whatsapp-salesforce-integration | WhatsApp conversations logged in Salesforce |
| 16 | speed-to-lead-salesforce | `#who-should-answer-first` | ai-voice-agent-salesforce | AI voice agent for first calls |
| 17 | salesforce-dialer | `#matching-the-dialer-to-the-team` | speed-to-lead-salesforce | speed to lead |
| 18 | what-is-salesforce-cti | `#do-you-need-cti` | speed-to-lead-salesforce | how fast new leads get a call |

(Row 18 is optional if `#do-you-need-cti` has no natural spot.)

Result after the change (links in from posts): listicle 5, 360sms 4, reps 4, CTI 3, WhatsApp 4, AI voice 3, speed to lead 4; the rest unchanged. Most links out: salesforce-sms-integration with 7, speed-to-lead-salesforce with 6.

## 3. Related posts block (template, all 13 pages)
Add three "Related posts" cards above the call to action, by cluster. This keeps the posts connected even if body links are edited later.

| Cluster | Posts | Related posts shown |
|---|---|---|
| Texting how-to | send-sms-from-salesforce, send-bulk-sms-from-salesforce, whatsapp-salesforce-integration, speed-to-lead-salesforce | the other three in the cluster |
| Buying and setup | salesforce-sms-pricing, best-salesforce-sms-apps, 360sms-implementation-partner, salesforce-sms-integration | the other three in the cluster |
| Calling | what-is-salesforce-cti, salesforce-dialer, ai-voice-agent-salesforce | the other two + speed-to-lead-salesforce |
| Compliance | 10dlc-registration-salesforce, reps-texting-from-personal-phones | each other + salesforce-sms-integration |

Card = the post's `-0-card.webp`, title from the slug table in the upload guide, `/blog/<slug>`.

## 4. Site pages to posts (home and product sections)
Today the site does not link to any post. Add a short "Read more" link in each section below, on the rebuilt site. The anchor text is the post's title, shortened.

| Site page or section | Link to | Anchor text |
|---|---|---|
| Menu and footer (every page) | `/blog` | Blog |
| `/#messaging` | send-sms-from-salesforce | How to send SMS from Salesforce |
| `/#messaging-capabilities` | send-bulk-sms-from-salesforce | Sending bulk SMS from Salesforce |
| `/#messaging` (WhatsApp mention) | whatsapp-salesforce-integration | WhatsApp integration options |
| `/#calling` | what-is-salesforce-cti | What is Salesforce CTI? |
| `/#calling-capabilities` | salesforce-dialer | Built-in or third-party dialer |
| `/#agents` | ai-voice-agent-salesforce | AI voice agents for Salesforce |
| `/#compare` | best-salesforce-sms-apps | SMS apps for Salesforce compared |
| `/#why-bold` | 360sms-implementation-partner | Buy direct or with an implementation team |
| `/#textolic` | reps-texting-from-personal-phones | Why reps should not text from personal phones |
| `/pricing` (FAQ or below the plans) | salesforce-sms-pricing | Salesforce SMS pricing, line by line |
| `/salesforce-texting` | salesforce-sms-integration | Salesforce SMS integration checklist |
| `/more-products#product-verification` | send-bulk-sms-from-salesforce | Clean numbers before a bulk send |
| `/sms-terms` | none | Legal page; no blog link |

Speed to lead and 10DLC get no site link: they are reached from the posts and the blog index.

## 5. Section ids the rebuild must keep
The published posts link to these. If the rebuilt site renames one, 13 posts break. Check them in `site/` after the build temp reports done:

`/#messaging`, `/#messaging-capabilities`, `/#calling`, `/#calling-capabilities`, `/#agents`, `/#compare`, `/#why-bold`, `/#textolic`, `/more-products#product-verification`, `/more-products#product-timezone`

Pages: `/pricing`, `/salesforce-texting`, `/overview`, `/about`, `/contact`, `/sms-terms`, `/more-products`.

Seen in `src/data` so far: only `messaging` (in `msgdemos.json`). The other ids are not yet confirmed in the rebuild: [VERIFY] after the build.

## 6. Site targets not yet used (optional)
- `/more-products#product-timezone` (TimeZone Finder): only in send-sms-from-salesforce. Fits salesforce-dialer at `#consent-and-calling-rules` ("calling hours by time zone") and speed-to-lead-salesforce at `#setting-a-response-rule`.
- `/more-products#product-mass-email`: fits whatsapp-salesforce-integration at `#whatsapp-or-sms` only if the post discusses email; otherwise skip.
- `/#industries`, File Sync, DataCraft: no post is on topic. Skip.

## 7. How to apply
1. Body links (section 2) change post HTML, so they go to the content owner for the source copy in `/Users/admin/boldtextcall` (read only for me); I mirror them into `site/blog/` when I take over `site/`.
2. Sections 3 to 5 are front-end work in `site/`, after the build temp hands off.
3. After applying: re-run the link graph check (every post at least 3 links in, no broken `/blog/` or `#id` links).
