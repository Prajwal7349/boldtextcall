# Resources plan: 15 topics (BTC-7)

_Oscar, 2026-12-24. Plan only; nothing published._

## Method and limits
- Semrush is not live on the broker (no integrations), and the paid-tool rule applies, so **no volumes or difficulty scores are included. All are [VERIFY]**. Run the keyword set through Semrush once god approves (one US pull).
- Competitor view from public search on 2026-12-24 (SMS templates, TCPA compliance, RCS for Salesforce, build vs buy, appointment reminders). Results are mostly vendor blogs (Twilio, Sinch, Infobip, Telnyx, Vonage, Curogram, Zocdoc); their statistics are not reused.
- Distinct from the 13 blogs: each topic goes deeper, or covers a gap the first research listed (SMS templates, SMS vs email, RCS, industries) or an unserved feature (Calling Lists, AI messaging, measurement, governance).
- Rules: no form or gate on any page; claims only from boldtextcall.com or a cited source; BTC installs and supports 360SMS, it did not build it; no legal advice; no invented figures.

## Decision (BTC-8, from the human)
All 15 resources are full, open web pages: no form, no email gate. An optional print/PDF copy is allowed; the HTML page stays the indexable canonical. URLs: `/resources/whitepapers/<slug>`, `/resources/guides/<slug>`, `/resources/ebooks/<slug>`; indexes at those three paths, hub at `/resources`. Blogs stay at `/blog` (existing URLs unchanged).

## Open items for god
1. Production format: HTML first; a PDF needs a print template from Ryan.
2. Counsel review for W1, W4, E4, E5 before publication. Open pages make this more important: the full text is public.

## Summary table
| ID | Format | Title | URL | Primary keyword | Stage | Words |
|---|---|---|---|---|---|---|
| W1 | Whitepaper | Texting Compliance in Salesforce: A Whitepaper | /resources/whitepapers/texting-compliance-salesforce | tcpa compliance text messages | MOFU (evaluation: "can we text safely?") | 3,000-3,800 |
| W2 | Whitepaper | Build vs Buy Salesforce Messaging: A Whitepaper | /resources/whitepapers/build-vs-buy-salesforce-messaging | build vs buy salesforce sms | MOFU to BOFU | 3,000-3,800 |
| W3 | Whitepaper | Measuring Texting and Calling in Salesforce | /resources/whitepapers/measuring-messaging-and-calling-in-salesforce | salesforce sms reporting | MOFU | 2,800-3,600 |
| W4 | Whitepaper | Customer Conversation Data in Salesforce | /resources/whitepapers/conversation-data-governance-salesforce | sms data retention crm | TOFU to MOFU | 2,800-3,600 |
| W5 | Whitepaper | AI Messaging Agents for Salesforce: Whitepaper | /resources/whitepapers/ai-messaging-agents-salesforce | ai messaging agent salesforce | MOFU | 2,800-3,600 |
| G1 | Guide | SMS Templates for Salesforce Teams | /resources/guides/sms-templates-for-salesforce-teams | sms templates for business | TOFU | 1,800-2,500 |
| G2 | Guide | Calling Lists in Salesforce: A Practical Guide | /resources/guides/calling-lists-salesforce | salesforce call list | MOFU | 1,600-2,300 |
| G3 | Guide | RCS Business Messaging for Salesforce Teams | /resources/guides/rcs-business-messaging-salesforce | rcs business messaging | TOFU | 1,500-2,200 |
| G4 | Guide | SMS vs Email vs WhatsApp: Which to Use | /resources/guides/sms-vs-email-vs-whatsapp | sms vs email | TOFU to MOFU | 1,600-2,300 |
| G5 | Guide | Appointment Reminder Texts From Salesforce | /resources/guides/appointment-reminder-texts-salesforce | appointment reminder text message | MOFU | 1,600-2,300 |
| E1 | E-book | The Salesforce Admin's Texting Rollout Guide | /resources/ebooks/salesforce-admin-texting-rollout | salesforce sms implementation | BOFU (pre-purchase and post-purchase) | 4,500-5,500 |
| E2 | E-book | Sales Team Texting and Calling Playbook | /resources/ebooks/sales-team-texting-and-calling-playbook | sales texting cadence | MOFU | 4,500-5,800 |
| E3 | E-book | Real Estate Texting Playbook for Salesforce | /resources/ebooks/real-estate-texting-playbook | real estate texting | MOFU | 4,200-5,500 |
| E4 | E-book | Student Recruiting by Text and WhatsApp | /resources/ebooks/student-recruiting-by-text-and-whatsapp | student recruitment text messaging | MOFU | 4,200-5,500 |
| E5 | E-book | Messaging Handbook for Regulated Industries | /resources/ebooks/regulated-industries-messaging-handbook | texting for regulated industries | MOFU | 4,500-6,000 |

## Topics

### W1 Texting compliance in Salesforce: consent, records and carrier rules
- **Format / audience / stage:** Whitepaper / Compliance owners, sales and service leaders, Salesforce admins at US teams / MOFU (evaluation: "can we text safely?")
- **Keywords:** primary **tcpa compliance text messages**; secondary sms compliance; text message consent requirements; ctia messaging principles; sms opt-out requirements; sms consent records (all volumes [VERIFY])
- **Why it wins:** Vendor results (Twilio, Infobip, Telnyx, PossibleNOW, Bloomreach) are generic and not tied to a CRM record. Sources disagree on record retention (4 vs 5 vs 10 years), so the paper must show the disagreement and send readers to counsel, not pick a number.
- **Outline:** Executive summary (one page) | Who regulates business texting: TCPA (47 CFR 64.1200), CTIA Messaging Principles, carrier registration (links to the 10DLC post) | Consent types: express, express written, transactional vs marketing; why adding an offer can change a message type | What a consent record needs: date, time, method, wording, number, version of the wording; where it lives on the Lead/Contact record | Opt-out handling: keywords, timing, suppression across Flows and bulk sends | Quiet hours and time zones (TimeZone Finder as one option) | Record retention: what sources say, where they disagree, questions to ask counsel | Audit checklist (one page, table) | What BTC sets up and what it does not (consent field, opt-out controls, 10DLC FastTrack; no legal advice, no approval guarantee) | Sources and limits
- **Sources:** eCFR 47 CFR 64.1200 (already cited in the posts); CTIA Messaging Principles and Best Practices (PDF, cited in the posts); FCC small entity compliance guide on unlawful text messages (DA 24-910) [VERIFY current link]; Twilio guide to US SMS compliance; Infobip TCPA guide; PossibleNOW and Telnyx on retention (vendor sources; label as such); boldtextcall.com/sms-terms and /pricing (10DLC FastTrack $299, one-time)
- **Length:** 3,000-3,800 words
- **Brief:** briefs-v2/W1-texting-compliance-salesforce.md

### W2 Build, buy or implement: three ways to add texting and calling to Salesforce
- **Format / audience / stage:** Whitepaper / Salesforce admins, architects and RevOps leads choosing an approach / MOFU to BOFU
- **Keywords:** primary **build vs buy salesforce sms**; secondary salesforce sms integration options; salesforce twilio integration; custom sms integration salesforce; salesforce messaging architecture; 360sms vs twilio (all volumes [VERIFY])
- **Why it wins:** Search found no independent head-to-head; results are vendor-written (Twilio, Customer.io, Textus, a competing vendor on 360SMS vs Twilio). The paper gives a neutral decision framework and states BTC sells the third route.
- **Outline:** Executive summary | The decision in one table: build / self-install an app / app plus implementation partner | Route 1, build on an API (Apex, Flow, webhooks): what you own, what you must build (opt-out, retries, delivery status, inbox, reporting) | Route 2, install a managed package yourself: time to first text, hidden prerequisites (numbers, registration, permissions) | Route 3, implementation partner: what changes, who is accountable (BTC installs, configures and supports 360SMS) | Cost model template: licenses, numbers, usage, setup, admin hours (worked example uses the published BTC prices, labelled as BTC prices) | Risk register: compliance, data model limits, maintenance, vendor lock-in | Decision checklist and questions to ask any vendor | Appendix: native Salesforce messaging vs AppExchange (links to the pricing and WhatsApp posts)
- **Sources:** Twilio blog "SMS marketing: build or buy"; Twilio architecture post on CRM-native messaging for Salesforce (vendor); Customer.io build vs buy (vendor); boldtextcall.com/pricing and home #compare and #relationship for BTC facts; Salesforce digital engagement pricing page (cited in the pricing post)
- **Length:** 3,000-3,800 words
- **Brief:** briefs-v2/W2-build-vs-buy-salesforce-messaging.md

### W3 How to measure texting and calling in Salesforce: metrics, reports and a baseline
- **Format / audience / stage:** Whitepaper / Sales operations, RevOps, sales and service managers / MOFU
- **Keywords:** primary **salesforce sms reporting**; secondary salesforce activity reporting calls and texts; lead response time salesforce report; salesforce call logging reports; messaging analytics salesforce; sales engagement metrics salesforce (all volumes [VERIFY])
- **Why it wins:** Vendor pages promise "analytics" but show no method. Extends the speed-to-lead post from one metric to a full measurement model. No outcome figures may be invented.
- **Outline:** Executive summary | Why measure before you change tools (baseline week) | The metric set: first response time, reply rate, call connect rate, touches per lead, opt-out rate, delivery failures | Data model: where messages and calls sit on the record (Lead, Contact, Task or message object) [VERIFY with 360SMS docs] | Report recipes: five Salesforce reports/dashboards described in words and filters | Reading the numbers: segments, time of day, channel mix; what not to conclude from small samples | From metric to action: routing, Flow, calling lists | 90-day review template | What BTC provides: analytics, call metrics, transcripts and scoring (as listed on the site) and what you must build yourself
- **Sources:** boldtextcall.com home #messaging-capabilities and #calling-capabilities; /overview; Salesforce Help on reports and dashboards [VERIFY exact articles]; Existing post: speed-to-lead-salesforce (method, sources)
- **Length:** 2,800-3,600 words
- **Brief:** briefs-v2/W3-measuring-messaging-and-calling-in-salesforce.md

### W4 Where customer texts and calls should live: governance for Salesforce teams
- **Format / audience / stage:** Whitepaper / IT and security leads, admins, operations and compliance managers / TOFU to MOFU
- **Keywords:** primary **sms data retention crm**; secondary business texting on personal phones risk; text message archiving; crm conversation history; salesforce data governance messaging; employee texting policy (all volumes [VERIFY])
- **Why it wins:** Extends the personal-phones post into policy: access rules, offboarding, retention. Retention periods vary by source; show the disagreement.
- **Outline:** Executive summary | The problem: conversations that leave with the employee | What belongs on the record: content, timestamps, consent, who sent it | Access: profiles, permission sets, field and record visibility, shared inbox | Retention and deletion: what to decide with counsel, how long, who can delete | Offboarding checklist: numbers, ownership, open threads | Personal phones, BYOD and the 360 Textolic mobile app (business number on a personal phone) | Audit and evidence: what a regulator or customer request needs | Policy template (one page) | What BTC sets up vs what the customer owns
- **Sources:** boldtextcall.com home #textolic; /salesforce-texting; CTIA principles; 47 CFR 64.1200 for consent evidence; HHS HIPAA for-professionals page (cited in the personal-phones post) for the healthcare note only; Vendor retention sources (PossibleNOW, Telnyx) labelled as conflicting
- **Length:** 2,800-3,600 words
- **Brief:** briefs-v2/W4-conversation-data-governance-salesforce.md

### W5 AI messaging agents in Salesforce: where they help, where humans stay in charge
- **Format / audience / stage:** Whitepaper / Sales and service leaders, admins, innovation leads / MOFU
- **Keywords:** primary **ai messaging agent salesforce**; secondary ai sms agent; ai suggested replies sales; salesforce agentforce messaging; ai chatbot salesforce whatsapp; ai conversation summary salesforce (all volumes [VERIFY])
- **Why it wins:** The AI voice post covers calls. Messaging agents, suggested replies and summaries have no BTC content. Salesforce and other vendors publish promotional material; give a neutral control framework.
- **Outline:** Executive summary | Three levels: suggested replies, automated replies, autonomous agents | Where each fits: after-hours, qualification, reminders, FAQs | Controls: scope, tone, guardrails, human handoff, logging every AI message to the record | Consent and disclosure for AI-sent messages [VERIFY legal view with counsel] | Pilot plan: one use case, success measures, review cadence | Failure modes and how to test them | Vendor questions checklist | What BTC offers (optional AI: messaging agents, suggested replies, summaries; iText AI texting add-on $1,500/org/year per /pricing) and what is the customer's responsibility
- **Sources:** boldtextcall.com home #agents and #messaging; /pricing add-ons; Salesforce admin blog on Agentforce Voice (cited in the AI voice post) for context only; FCC/FTC statements on AI voice in robocalls are for calls; cite only if relevant [VERIFY]
- **Length:** 2,800-3,600 words
- **Brief:** briefs-v2/W5-ai-messaging-agents-salesforce.md

### G1 SMS templates for Salesforce teams: 25 examples by scenario
- **Format / audience / stage:** Guide / Reps, marketing ops and admins who write the messages / TOFU
- **Keywords:** primary **sms templates for business**; secondary text message templates for business; sales text message templates; appointment reminder text template; follow up text message examples; sms merge fields salesforce (all volumes [VERIFY])
- **Why it wins:** Top results (Twilio, Sinch, TextMagic, Quo, Podium) give generic lists. None ties templates to Salesforce fields, Flow triggers and a consent check. Listed as a gap in the first keyword research.
- **Outline:** Answer first: what makes a template work (short, named sender, one ask, opt-out) | Rules before you write: consent, quiet hours, length (160 characters per segment [VERIFY carriers]), pre-approval under 10DLC | Templates by scenario: new-lead reply, missed call, meeting confirmation, reminder, quote follow-up, document request, payment, renewal, survey | Each template: text, Salesforce merge fields (e.g. {!Lead.FirstName}) [VERIFY field syntax in 360SMS], trigger, channel note | Marketing vs transactional: how wording changes the category | Opt-out lines that work | Testing and versioning templates | Where to store them in Salesforce
- **Sources:** Twilio and Sinch template lists (what competitors cover); 47 CFR 64.1200; CTIA principles; boldtextcall.com home #messaging-capabilities (templates, drip, Flow as listed)
- **Length:** 1,800-2,500 words
- **Brief:** briefs-v2/G1-sms-templates-for-salesforce-teams.md

### G2 Calling lists in Salesforce: build one, work it, measure it
- **Format / audience / stage:** Guide / Sales managers, sales reps, inside-sales ops / MOFU
- **Keywords:** primary **salesforce call list**; secondary salesforce calling list; call list salesforce dialer; salesforce outbound call list; salesforce power dialer list; sales call cadence salesforce (all volumes [VERIFY])
- **Why it wins:** Calling Lists is a named BTC feature with a customer quote (RPOA Advisors) but no explainer. Competitor dialer pages are product tours. The dialer and CTI posts do not teach list design.
- **Outline:** Answer first: what a calling list is and when to use one | Building the list: source (list view, report, campaign), size, priority | Call rules: attempts, spacing, time zone, voicemail, text follow-up | Working the list: reps' daily flow, logging outcomes on the record | Pairing calls with texts (sequence example) | Measuring: attempts, connects, outcomes, list hygiene | Common mistakes | What to ask a dialer vendor
- **Sources:** boldtextcall.com home #calling-capabilities (calling lists, routing, IVR, call metrics) and the RPOA Advisors quote with attribution and "results vary by team"; Existing posts: salesforce-dialer, what-is-salesforce-cti; Salesforce Help: voice and dialer (cited in the dialer post)
- **Length:** 1,600-2,300 words
- **Brief:** briefs-v2/G2-calling-lists-salesforce.md

### G3 RCS business messaging for Salesforce teams: what it is and when to use it
- **Format / audience / stage:** Guide / Marketing and messaging owners, admins / TOFU
- **Keywords:** primary **rcs business messaging**; secondary rcs messaging salesforce; rcs vs sms; what is rcs messaging; rcs for business; rcs fallback to sms (all volumes [VERIFY])
- **Why it wins:** RCS is in the site's meta keywords and sold ($1,500 add-on, $2,500 one-time setup per /pricing) but has no page. Salesforce, Sinch, Vonage and YakChat publish RCS pages; none gives a neutral decision view.
- **Outline:** Answer first: what RCS is | RCS vs SMS vs MMS table | What it needs: registered sender, supported devices and carriers [VERIFY current iOS/Android support], fallback | Use cases: rich cards, buttons, appointment flows | Compliance and consent still apply | Setup steps in outline | Costs to expect (BTC: RCS add-on and setup from /pricing) | When SMS is enough
- **Sources:** Google RCS Business Messaging developer overview; Salesforce blog: RCS messaging on Salesforce, a practitioner guide; Sinch and Vonage RCS pages (vendor); boldtextcall.com /pricing
- **Length:** 1,500-2,200 words
- **Brief:** briefs-v2/G3-rcs-business-messaging-salesforce.md

### G4 SMS, email or WhatsApp: choosing the right channel for each message
- **Format / audience / stage:** Guide / Marketing and sales leaders, admins / TOFU to MOFU
- **Keywords:** primary **sms vs email**; secondary sms vs email marketing; whatsapp vs sms for business; best channel for customer follow up; multichannel messaging salesforce; when to text vs call (all volumes [VERIFY])
- **Why it wins:** Competitors push their own channel. BTC sells SMS, MMS, RCS, WhatsApp, calling and mass email (More Products), so it can give a balanced view.
- **Outline:** Answer first: decision table by message type | Channel strengths and limits: reach, consent, cost, rich media, reply behavior | Region factors: US texting vs WhatsApp abroad | Sequencing: text then call then email | Cost view using BTC list prices (SMS $0.02/credit, WhatsApp $15/user/month) labelled as BTC prices | Mistakes to avoid | Setting up channel preferences on the record
- **Sources:** boldtextcall.com /pricing and /more-products#product-mass-email; Meta WhatsApp Business pricing and policy (cited in the WhatsApp post); CTIA / TCPA for SMS consent
- **Length:** 1,600-2,300 words
- **Brief:** briefs-v2/G4-sms-vs-email-vs-whatsapp.md

### G5 Appointment reminder texts from Salesforce: timing, wording and automation
- **Format / audience / stage:** Guide / Practice managers, admissions, advisors, service teams on Salesforce / MOFU
- **Keywords:** primary **appointment reminder text message**; secondary appointment reminder sms; text appointment reminders salesforce; reduce no shows text messages; confirm appointment by text; salesforce appointment reminder flow (all volumes [VERIFY])
- **Why it wins:** Vendor results (Curogram, Zocdoc, Sinch, Text Request) are healthcare-vendor blogs. None shows the Salesforce Flow and record side. Evidence quality varies; cite only primary sources for effect claims.
- **Outline:** Answer first: a two-reminder baseline (3-7 days and about 24 hours before, per one vendor source; sources differ) | Message anatomy: who, when, where, reply to confirm | What to keep out of the message (health details) and why | Reply handling: confirm, reschedule, STOP | Automation: record-triggered Flow, time zones, reminders for changes and cancellations | Measuring no-show rate honestly (baseline first) | Industry notes: healthcare, education, legal, finance | Template set
- **Sources:** Sinch patient text reminders (vendor; cites a pediatric randomized trial, verify original); Zocdoc and Curogram reminder guides (vendor); HHS HIPAA for-professionals page; boldtextcall.com home #messaging-capabilities (appointment reminders, surveys, Flow); industries.json texts
- **Length:** 1,600-2,300 words
- **Brief:** briefs-v2/G5-appointment-reminder-texts-salesforce.md

### E1 The Salesforce admin's guide to rolling out texting and calling
- **Format / audience / stage:** E-book / Salesforce admins and RevOps who must make it work / BOFU (pre-purchase and post-purchase)
- **Keywords:** primary **salesforce sms implementation**; secondary salesforce texting rollout; salesforce sms setup guide; salesforce sms admin guide; salesforce texting permissions; salesforce sms training (all volumes [VERIFY])
- **Why it wins:** Expands the integration checklist post into a full project plan. Implementation help is BTC's differentiator.
- **Outline:** Ch1 Why rollouts stall | Ch2 Scope: users, numbers, channels, calling | Ch3 Before install: consent, 10DLC, numbers | Ch4 Install and permissions | Ch5 Flows and automation | Ch6 Templates, shared inbox, routing | Ch7 Testing and go-live | Ch8 Training reps | Ch9 Measuring and tuning | Ch10 Who does what (BTC setup and support vs your team); checklist appendix
- **Sources:** Existing posts salesforce-sms-integration, 10dlc, pricing; boldtextcall.com /salesforce-texting and /about; Twilio docs for Salesforce install (cited in posts) for the DIY contrast
- **Length:** 4,500-5,500 words
- **Brief:** briefs-v2/E1-salesforce-admin-texting-rollout.md

### E2 The sales team playbook for texting and calling inside Salesforce
- **Format / audience / stage:** E-book / Sales managers and reps (Sales teams industry) / MOFU
- **Keywords:** primary **sales texting cadence**; secondary sales follow up cadence; text and call sequence for sales; sales text message scripts; speed to lead playbook; inside sales texting best practices (all volumes [VERIFY])
- **Why it wins:** Competitor playbooks are tool-led. This is Salesforce-record-led, builds on the speed-to-lead and dialer posts, avoids unsourced stats.
- **Outline:** Ch1 The first five minutes (method, no stats) | Ch2 Text, call, email: pick the first touch | Ch3 Cadence designs for inbound, outbound, re-engagement | Ch4 Scripts and templates | Ch5 Handling replies and objections | Ch6 Calling lists and power-dial blocks | Ch7 Handoffs and ownership | Ch8 Manager reports | Ch9 Compliance basics for reps | Ch10 30-day plan
- **Sources:** Existing posts: speed-to-lead-salesforce, salesforce-dialer, reps-texting-from-personal-phones; boldtextcall.com /industries sales text (industries.json) and RPOA quote with caveat; 47 CFR 64.1200
- **Length:** 4,500-5,800 words
- **Brief:** briefs-v2/E2-sales-team-texting-and-calling-playbook.md

### E3 The real estate texting playbook: from inquiry to closing in Salesforce
- **Format / audience / stage:** E-book / Brokerage owners, team leads, agents and their ops people / MOFU
- **Keywords:** primary **real estate texting**; secondary real estate text message templates; text leads real estate; real estate crm texting; real estate lead follow up; mms listings text (all volumes [VERIFY])
- **Why it wins:** Real estate CRMs dominate results; Salesforce-based brokerages are underserved. The site already states instant lead response, MMS listings and tours, showing reminders and bulk listing updates.
- **Outline:** Ch1 Why the first reply matters in real estate (site claim, attributed) | Ch2 Lead sources into Salesforce | Ch3 First text and call | Ch4 Listings and tours by MMS | Ch5 Showing reminders and confirmations | Ch6 Buyer and seller nurture | Ch7 Bulk listing updates and consent | Ch8 Team routing and handoff | Ch9 Measuring | Ch10 Templates
- **Sources:** industries.json: Real Estate text; boldtextcall.com home #industries; ai-messaging-real-estate demo (/overview); NAR or state guidance on texting [VERIFY]
- **Length:** 4,200-5,500 words
- **Brief:** briefs-v2/E3-real-estate-texting-playbook.md

### E4 Student recruiting by text and WhatsApp: an admissions playbook for Salesforce
- **Format / audience / stage:** E-book / Admissions, enrollment and student-success teams on Salesforce / MOFU
- **Keywords:** primary **student recruitment text messaging**; secondary admissions texting; higher education sms; whatsapp student recruitment; salesforce education cloud texting; enrollment text message campaigns (all volumes [VERIFY])
- **Why it wins:** Higher-ed texting vendors dominate; few cover WhatsApp for international recruiting inside Salesforce. Site lists instant inquiry replies, application nudges, WhatsApp recruiting and a 24/7 chatbot.
- **Outline:** Ch1 How students communicate | Ch2 Consent for under-18s and FERPA notes [VERIFY with counsel] | Ch3 Inquiry to application journey | Ch4 Deadline and document nudges | Ch5 WhatsApp for international recruiting (rules, templates, cost) | Ch6 Chatbot after hours | Ch7 Events and campus visit reminders | Ch8 Staff roles and shared inbox | Ch9 Measuring yield | Ch10 Templates
- **Sources:** industries.json: Education text; Meta WhatsApp Business policy/pricing (cited in WhatsApp post); U.S. Department of Education FERPA pages [VERIFY]
- **Length:** 4,200-5,500 words
- **Brief:** briefs-v2/E4-student-recruiting-by-text-and-whatsapp.md

### E5 A messaging handbook for healthcare, legal, finance and insurance teams on Salesforce
- **Format / audience / stage:** E-book / Practice, firm, branch and agency leaders; compliance officers / MOFU
- **Keywords:** primary **texting for regulated industries**; secondary hipaa compliant texting; law firm texting; mortgage texting compliance; insurance renewal text reminders; financial services sms compliance (all volumes [VERIFY])
- **Why it wins:** Specialist vendors cover one vertical each. A single Salesforce-record-based view with per-industry chapters is rare. All legal statements must be sourced or sent to counsel.
- **Outline:** Ch1 Why regulated teams text carefully | Ch2 Shared rules: consent, records, opt-out, minimum necessary | Ch3 Healthcare and wellness: reminders, intake links, what to leave out | Ch4 Legal: confirmations, deadlines, privileged content boundaries | Ch5 Finance and mortgage: consent-gated messaging, milestones, document follow-ups | Ch6 Insurance: renewals, quotes, claims status | Ch7 Policy and training | Ch8 Audit checklist | Ch9 Vendor questions | Ch10 Pilot plan
- **Sources:** industries.json texts for Healthcare, Legal, Finance, Insurance; HHS HIPAA for-professionals; 47 CFR 64.1200; CTIA principles; State bar or regulator guidance [VERIFY per vertical]
- **Length:** 4,500-6,000 words
- **Brief:** briefs-v2/E5-regulated-industries-messaging-handbook.md

## Coverage check
- Distinct from the 13 posts: overlaps are limited to supporting links (W1 vs 10DLC post, W5 vs AI voice post, G2 vs dialer/CTI posts, G5 vs send-sms post). Each brief links to the related post rather than repeating it.
- Industries covered: sales (E2, G2), real estate (E3), education (E4, G5), healthcare, legal, finance, insurance (E5, G5, W1).
- Funnel: TOFU G1, G3; TOFU-MOFU G4, W4; MOFU W1, W3, W5, G2, G5, E2-E5; MOFU-BOFU W2; BOFU E1.
