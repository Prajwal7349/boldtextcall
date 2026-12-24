# Links applied (BTC-1, 2026-12-24)

18 of 18 body links added to the source posts in `/Users/admin/boldtextcall/blogs/`. None skipped. Each is a short added sentence in the planned section; no new claims. Every post now has 3 or more links in from other posts (lowest: AI voice, CTI and bulk SMS at 3).

| # | Post | Anchor | Target | Status |
|---|---|---|---|---|
| 1 | salesforce-sms-pricing | SMS apps for Salesforce compared | best-salesforce-sms-apps | done |
| 2 | salesforce-sms-integration | best SMS apps for Salesforce | best-salesforce-sms-apps | done |
| 3 | reps-texting-from-personal-phones | comparison of Salesforce SMS apps | best-salesforce-sms-apps | done |
| 4 | whatsapp-salesforce-integration | AppExchange texting apps compared | best-salesforce-sms-apps | done |
| 5 | salesforce-sms-integration | buy the app direct or use an implementation team | 360sms-implementation-partner | done |
| 6 | salesforce-sms-pricing | buying 360 SMS direct vs through Bold Text & Call | 360sms-implementation-partner | done |
| 7 | send-sms-from-salesforce | having a team set up the app | 360sms-implementation-partner | done |
| 8 | speed-to-lead-salesforce | texts sent from personal phones | reps-texting-from-personal-phones | done |
| 9 | 10dlc-registration-salesforce | reps texting from personal phones | reps-texting-from-personal-phones | done |
| 10 | best-salesforce-sms-apps | moving reps off personal phones | reps-texting-from-personal-phones | done |
| 11 | ai-voice-agent-salesforce | what Salesforce CTI is | what-is-salesforce-cti | done |
| 12 | speed-to-lead-salesforce | calling from the record with CTI | what-is-salesforce-cti | done |
| 13 | best-salesforce-sms-apps | WhatsApp in Salesforce options | whatsapp-salesforce-integration | done |
| 14 | salesforce-sms-integration | adding WhatsApp alongside SMS | whatsapp-salesforce-integration | done |
| 15 | reps-texting-from-personal-phones | WhatsApp conversations logged in Salesforce | whatsapp-salesforce-integration | done |
| 16 | speed-to-lead-salesforce | AI voice agent for first calls | ai-voice-agent-salesforce | done |
| 17 | salesforce-dialer | speed to lead | speed-to-lead-salesforce | done |
| 18 | what-is-salesforce-cti | how fast new leads get a call | speed-to-lead-salesforce | done |

## Notes for Ryan (mirroring)
- Row 2 and 5 sit in the H3 "Do I need a Salesforce admin or consultant?" under section 7, not in an H2 sentence of their own. Row 5 reads "Not sure how to buy? Compare whether to [buy the app direct…]".
- Row 7: placed before the existing `<!-- VERIFY -->` comment; row 12 is a new line after the numbered list (not inside it); rows 8, 11, 14, 15 are short new paragraphs.
- Row 12 sentence: "For more on calling from the record with CTI, see our CTI guide."
- Section ids unchanged; no headings edited.

## FAQ fixes (BTC-1, same pass)
Each answer now opens with a direct answer and runs 25 to 50 words. Facts come from the same post; no `<!-- VERIFY -->` comments touched.

| Holly's ref | Post | FAQ | Change |
|---|---|---|---|
| T4 #1 | what-is-salesforce-cti | What does CTI stand for? | 3 words to about 35: expansion plus what CTI does (calls from the record, logging) |
| M2 #4 | send-bulk-sms-from-salesforce | Can I automate follow-ups? | Added consent and opt-out check, and drip as included or add-on (pricing in the post lists drip as an add-on) |
| B3 #3 | salesforce-sms-integration | What does it cost? | Added cost parts (licenses, numbers, credits, setup, add-ons), link kept |
| B1 #3 | salesforce-sms-pricing | Are Salesforce licenses included? | Added that the app is priced separately per user per month, billed yearly |
| T1 #2 | speed-to-lead-salesforce | Can Salesforce text a new lead automatically? | Added Flow trigger on lead creation plus consent and opt-out check |
| M3 #1 | whatsapp-salesforce-integration | Can you send WhatsApp from Salesforce? | Added that the three routes differ in setup, cost and templates |
| (extra) | salesforce-dialer | What does unlimited calling include? | Spelled out Bold Text & Call and added that numbers are priced separately (the post's own cost example adds a $108 number) |

Label check: god's message called B3 the dialer and B2 the integration checklist. In Holly's table B3 is salesforce-sms-integration (FAQ #3 "What does it cost?", 8 words) and B2 is 360sms-implementation-partner. I followed Holly's table. The dialer's FAQ #3 was 14 words, not thin; I expanded it anyway so either reading is covered.

## Naming check
- salesforce-sms-integration (Holly's B3): no "BTC" anywhere; "Bold Text & Call" is spelled out in body. No change.
- 360sms-implementation-partner (Holly's B2): first "BTC" is in "Bold Text & Call (BTC)", line 29. No change.
- salesforce-dialer: "Bold Text & Call" in the table and H2 before the first "BTC" in the body. No change.

## Mirrored into site/ (BTC-6, Ryan, 2026-12-24)
Angela's markdown in `/Users/admin/boldtextcall/blogs/` is the source. `src/blog-edits.mjs` copies the listed paragraphs and FAQ answers into the approved `publish/blog` HTML at build time. The build stops if any edit cannot be placed, so none can be dropped without the build failing.

- **18 of 18 links** are in `site/blog/*.html`. Placed as 11 sentences added to existing paragraphs, 5 new paragraphs, and rows 2 and 5 together (they share one paragraph in salesforce-sms-integration, so the second shows as "already present" in the build log).
- **7 of 7 FAQ answers** are replaced in the visible FAQ and in the FAQPage JSON-LD (plain text of the same answer). `src/check.mjs` FAQ parity check passes.
- A diff against the committed build shows only these paragraphs and answers changed in the 12 affected posts. JSON-LD otherwise has the same content; only the whitespace changed in the 7 posts whose FAQ was updated.
- No `<!-- VERIFY -->` comment reaches the HTML (row 7's comment is stripped; check.mjs confirms no comments in pages).
- Every post now has at least 3 links in from other posts in the body, plus the related-posts block.

## QA sync (BTC-2, matches Ryan's commit b6e1a49)
- salesforce-dialer: removed the DialSheet feature-list sentence and the DialSheet entry in Sources. The sentence "Sales Dialer is Salesforce's add-on for calling from Lightning Experience." stays.
- 360sms-implementation-partner: heading "What BTC does" is now "What Bold Text & Call does". The section id becomes `what-bold-text-call-does`; no post links to the old id.
