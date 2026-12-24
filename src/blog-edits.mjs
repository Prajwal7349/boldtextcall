// Mirrors Angela's late edits in /Users/admin/boldtextcall/blogs/*.md (18 body links, 7 FAQ answers)
// into the approved publish/blog HTML at build time. Only the listed paragraphs and FAQs are touched.
// Log: seo/links-applied.md. Each edit throws if it cannot be placed, so nothing is dropped silently.
import fs from 'fs';
import path from 'path';

const MD_ROOT = '/Users/admin/boldtextcall/blogs';
export const LINK_EDITS = [
  ['salesforce-sms-pricing', 'best-salesforce-sms-apps', 'SMS apps for Salesforce compared'],
  ['salesforce-sms-integration', 'best-salesforce-sms-apps', 'best SMS apps for Salesforce'],
  ['reps-texting-from-personal-phones', 'best-salesforce-sms-apps', 'comparison of Salesforce SMS apps'],
  ['whatsapp-salesforce-integration', 'best-salesforce-sms-apps', 'AppExchange texting apps compared'],
  ['salesforce-sms-integration', '360sms-implementation-partner', 'buy the app direct or use an implementation team'],
  ['salesforce-sms-pricing', '360sms-implementation-partner', 'buying 360 SMS direct vs through Bold Text & Call'],
  ['send-sms-from-salesforce', '360sms-implementation-partner', 'having a team set up the app'],
  ['speed-to-lead-salesforce', 'reps-texting-from-personal-phones', 'texts sent from personal phones'],
  ['10dlc-registration-salesforce', 'reps-texting-from-personal-phones', 'reps texting from personal phones'],
  ['best-salesforce-sms-apps', 'reps-texting-from-personal-phones', 'moving reps off personal phones'],
  ['ai-voice-agent-salesforce', 'what-is-salesforce-cti', 'what Salesforce CTI is'],
  ['speed-to-lead-salesforce', 'what-is-salesforce-cti', 'calling from the record with CTI'],
  ['best-salesforce-sms-apps', 'whatsapp-salesforce-integration', 'WhatsApp in Salesforce options'],
  ['salesforce-sms-integration', 'whatsapp-salesforce-integration', 'adding WhatsApp alongside SMS'],
  ['reps-texting-from-personal-phones', 'whatsapp-salesforce-integration', 'WhatsApp conversations logged in Salesforce'],
  ['speed-to-lead-salesforce', 'ai-voice-agent-salesforce', 'AI voice agent for first calls'],
  ['salesforce-dialer', 'speed-to-lead-salesforce', 'speed to lead'],
  ['what-is-salesforce-cti', 'speed-to-lead-salesforce', 'how fast new leads get a call'],
];
export const FAQ_EDITS = [
  ['what-is-salesforce-cti', 'What does CTI stand for?'],
  ['send-bulk-sms-from-salesforce', 'Can I automate follow-ups?'],
  ['salesforce-sms-integration', 'What does it cost?'],
  ['salesforce-sms-pricing', 'Are Salesforce licenses included?'],
  ['speed-to-lead-salesforce', 'Can Salesforce text a new lead automatically?'],
  ['whatsapp-salesforce-integration', 'Can you send WhatsApp from Salesforce?'],
  ['salesforce-dialer', 'What does unlimited calling include?'],
];

const mdFile = slug => { for (const d of fs.readdirSync(MD_ROOT)) { const f = path.join(MD_ROOT, d, slug + '.md'); if (fs.existsSync(f)) return f; } throw new Error('no markdown for ' + slug); };
const dec = s => s.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&nbsp;/g, ' ');
const plainHtml = h => dec(h.replace(/<[^>]+>/g, '')).replace(/\s+/g, ' ').trim();
const plainMd = m => m.replace(/<!--[\s\S]*?-->/g, '').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/\*\*|__|`/g, '').replace(/(^|\W)\*(\S[^*]*)\*/g, '$1$2').replace(/^\s*(?:[-*]|\d+\.)\s+/gm, '').replace(/\|/g, ' ').replace(/\s+/g, ' ').trim();
const escH = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const inline = m => escH(m.replace(/<!--[\s\S]*?-->/g, '').trim())
  .replace(/\[([^\]]+)\]\(([^)]+)\)/g, (x, t, u) => `<a href="${u.replace(/&amp;/g, '&amp;')}">${t}</a>`)
  .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>').replace(/(^|\W)\*(\S[^*]*)\*/g, '$1<em>$2</em>').replace(/`([^`]+)`/g, '<code>$1</code>');
// Blocks split on blank lines; a heading line is always its own block.
const blocks = md => md.replace(/^---[\s\S]*?\n---\n/, '').split(/\n\s*\n/).flatMap(b => b.trim().split(/\n(?=#)|(?<=^#[^\n]*)\n/)).map(b => b.trim()).filter(Boolean);

export function applyBlogEdits(slug, head, body, log) {
  const md = fs.readFileSync(mdFile(slug), 'utf8'), bl = blocks(md);
  for (const [s, target, anchor] of LINK_EDITS.filter(e => e[0] === slug)) {
    const i = bl.findIndex(b => b.includes(`[${anchor}](/blog/${target})`));
    if (i < 0) throw new Error(`${slug}: link "${anchor}" not in markdown`);
    const para = bl[i], want = plainMd(para), html = inline(para);
    if (body.includes(`href="/blog/${target}">${escH(anchor)}</a>`)) { log.push([slug, anchor, target, 'already present']); continue; }
    const ps = [...body.matchAll(/<p>([\s\S]*?)<\/p>/g)];
    // Existing paragraph = the markdown text with only the added sentence(s) missing: common prefix + common suffix cover it.
    const covers = t => { let a = 0, z = 0; while (a < t.length && t[a] === want[a]) a++; while (z < t.length - a && t[t.length - 1 - z] === want[want.length - 1 - z]) z++; return a + z >= t.length && a > 20; };
    const hit = ps.find(m => { const t = plainHtml(m[1]); return t.length > 30 && covers(t); });
    if (hit) { body = body.replace(hit[0], `<p>${html}</p>`); log.push([slug, anchor, target, 'sentence added to existing paragraph']); continue; }
    // New paragraph: insert after the HTML line holding the end of the previous markdown block.
    const prev = plainMd(bl[i - 1]), snip = prev.slice(-40);
    const lines = body.split('\n'), at = lines.findIndex(l => plainHtml(l).replace(/\s/g, '').includes(snip.replace(/\s/g, '')));
    if (at < 0) throw new Error(`${slug}: cannot place new paragraph for "${anchor}"`);
    lines.splice(at + 1, 0, `<p>${html}</p>`); body = lines.join('\n');
    log.push([slug, anchor, target, 'new paragraph']);
  }
  for (const [s, q] of FAQ_EDITS.filter(e => e[0] === slug)) {
    const qi = bl.indexOf(`### ${q}`);
    if (qi < 0) throw new Error(`${slug}: FAQ "${q}" not in markdown`);
    const ans = bl[qi + 1];
    const re = new RegExp(`(<summary><h3>${q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}</h3></summary><div class="a">)[\\s\\S]*?(</div></details>)`);
    if (!re.test(body)) throw new Error(`${slug}: FAQ "${q}" not in HTML`);
    body = body.replace(re, `$1<p>${inline(ans)}</p>$2`);
    let done = false;
    head = head.replace(/(<script type="application\/ld\+json">)([\s\S]*?)(<\/script>)/g, (m, a, j, c) => {
      const o = JSON.parse(j);
      for (const n of o['@graph'] || [o]) if (n['@type'] === 'FAQPage') for (const e of n.mainEntity) if (e.name === q) { e.acceptedAnswer.text = plainMd(ans); done = true; }
      return a + JSON.stringify(o, null, 2).replace(/</g, '\\u003c') + c;
    });
    if (!done) throw new Error(`${slug}: FAQ "${q}" not in JSON-LD`);
    log.push([slug, q, 'FAQ', 'answer and FAQPage JSON-LD updated']);
  }
  return { head, body };
}

// QA fixes on the approved post HTML (BTC-2, Holly's AEO report section 1). [slug, from, to, expected count]
export const TEXT_FIXES = [
  // #1: spell out the brand before the first "BTC" (id kept so links still work)
  ['360sms-implementation-partner', '>What BTC does</a>', '>What Bold Text &amp; Call does</a>', 2],
  ['360sms-implementation-partner', '>What BTC does</h2>', '>What Bold Text &amp; Call does</h2>', 1],
  // #6: DialSheet was a secondary source; Salesforce Help confirms only the retirement, so the feature list is dropped
  ['salesforce-dialer', ' <a href="https://www.dialsheet.io/resources/salesforce-dialer-options">DialSheet</a> lists click-to-dial, automatic logging, call lists, voicemail drop and local presence.', '', 1],
  ['salesforce-dialer', '<li><a href="https://www.dialsheet.io/resources/salesforce-dialer-options">DialSheet: Salesforce dialer options</a></li>', '', 1],
];
export function applyTextFixes(slug, body, log) {
  for (const [s, from, to, n] of TEXT_FIXES.filter(f => f[0] === slug)) {
    const c = body.split(from).length - 1;
    if (c !== n) throw new Error(`${slug}: text fix expected ${n}, found ${c}: ${from.slice(0, 60)}`);
    body = body.split(from).join(to); log.push([slug, from.slice(0, 50), '->', to.slice(0, 50) || '(removed)']);
  }
  return body;
}
// #7: final BreadcrumbList item gets its canonical URL, as on the core pages.
export function fixCrumbs(head, canonical) {
  return head.replace(/(<script type="application\/ld\+json">)([\s\S]*?)(<\/script>)/g, (m, a, j, c) => {
    const o = JSON.parse(j); let hit = false;
    for (const n of o['@graph'] || [o]) if (n['@type'] === 'BreadcrumbList') { const last = n.itemListElement[n.itemListElement.length - 1]; if (!last.item) { last.item = canonical; hit = true; } }
    return hit ? a + JSON.stringify(o, null, 2).replace(/</g, '\\u003c') + c : m;
  });
}
