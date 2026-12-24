// Small markdown converter for content-v2 (no dependencies). Format: content-v2/README.md.
// Supports front matter, headings with ids, paragraphs, lists, tables, blockquotes, code, images, hr, FAQ section.

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
export const slugify = s => { const x = String(s).toLowerCase().replace(/<[^>]+>/g, '').replace(/&[a-z]+;/g, '').replace(/['’]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); return /^\d/.test(x) ? 's-' + x : x || 'section'; };

// Front matter: `key: value`, quoted values, and `key:` followed by `- item` lines (lists).
export function frontMatter(src) {
  const m = src.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
  if (!m) return { data: {}, body: src };
  const data = {}; let listKey = null;
  for (const line of m[1].split(/\r?\n/)) {
    if (!line.trim() || line.trim().startsWith('#')) continue;
    const li = line.match(/^\s+-\s+(.*)$/);
    if (li && listKey) { data[listKey].push(unq(li[1])); continue; }
    const kv = line.match(/^([A-Za-z0-9_-]+):\s*(.*)$/);
    if (!kv) continue;
    if (kv[2] === '') { listKey = kv[1]; data[listKey] = []; } else { listKey = null; data[kv[1]] = unq(kv[2]); }
  }
  return { data, body: src.slice(m[0].length) };
}
const unq = v => { v = v.trim(); return /^(["']).*\1$/.test(v) ? v.slice(1, -1) : v; };

export function inline(s) {
  const codes = [];
  s = s.replace(/`([^`]+)`/g, (m, c) => `\u0000${codes.push(esc(c)) - 1}\u0000`);
  s = esc(s)
    .replace(/!\[([^\]]*)\]\(([^)\s]+)(?:\s+=(\d+)x(\d+))?\)/g, (m, alt, src, w, h) => `<img src="${src}" alt="${alt}"${w ? ` width="${w}" height="${h}"` : ''} loading="lazy" decoding="async">`)
    .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (m, t, u) => /^https?:/.test(u) && !/^https:\/\/boldtextcall\.com/.test(u) ? `<a href="${u}" rel="noopener">${t}</a>` : `<a href="${u}">${t}</a>`)
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>').replace(/(^|[^\w*])\*([^*\s][^*]*)\*/g, '$1<em>$2</em>');
  return s.replace(/\u0000(\d+)\u0000/g, (m, i) => `<code>${codes[i]}</code>`);
}
export const plain = html => html.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/\s+/g, ' ').trim();

// Returns { html, headings: [{level, text, id}], faq: [[q, answerHtml]] }.
export function markdown(body) {
  const usedLabels = new Set();
  body = body.replace(/<!--[\s\S]*?-->/g, '');
  const lines = body.split(/\r?\n/), out = [], headings = [], ids = new Set(), faq = [];
  const uid = t => { let id = slugify(t), n = 2; while (ids.has(id)) id = slugify(t) + '-' + n++; ids.add(id); return id; };
  let i = 0, inFaq = false, faqQ = null, faqA = [];
  const emit = h => { if (inFaq && faqQ) faqA.push(h); else out.push(h); };
  const flushQ = () => { if (faqQ) { faq.push([faqQ, faqA.join('\n')]); faqQ = null; faqA = []; } };
  while (i < lines.length) {
    const l = lines[i];
    if (!l.trim()) { i++; continue; }
    if (/^#\s/.test(l)) { i++; continue; } // the H1 comes from front matter
    let m;
    if ((m = l.match(/^(#{2,6})\s+(.*?)\s*#*$/))) {
      const level = m[1].length; let text = m[2], given = null;
      const am = text.match(/^<a id="([^"]+)"><\/a>\s*/); if (am) { given = am[1]; text = text.slice(am[0].length); }
      if (level === 2) { flushQ(); inFaq = /^(faq|frequently asked questions)$/i.test(text.trim()); }
      if (inFaq && level === 3) { flushQ(); faqQ = text; i++; continue; }
      const id = given && !ids.has(given) ? (ids.add(given), given) : uid(text); headings.push({ level, text: plain(inline(text)), id });
      const anchor = level === 2 ? ` <a class="anchor" href="#${id}"><span aria-hidden="true">#</span><span class="sr-only">Link to ${esc(plain(inline(text)))}</span></a>` : '';
      out.push(`<h${level} id="${id}">${inline(text)}${anchor}</h${level}>`); if (inFaq) out.push('<!--FAQ-->'); i++; continue;
    }
    if (inFaq && (m = l.match(/^\*\*(.+?)\*\*\s*$/))) { flushQ(); faqQ = m[1]; i++; continue; }
    if (/^```/.test(l)) { const buf = []; i++; while (i < lines.length && !/^```/.test(lines[i])) buf.push(lines[i++]); i++; emit(`<pre><code>${esc(buf.join('\n'))}</code></pre>`); continue; }
    if (/^(-{3,}|\*{3,})\s*$/.test(l)) { emit('<hr>'); i++; continue; }
    if (/^\|/.test(l)) {
      const rows = []; while (i < lines.length && /^\|/.test(lines[i])) rows.push(lines[i++]);
      const cells = r => r.replace(/^\||\|\s*$/g, '').split('|').map(c => c.trim());
      const head = cells(rows[0]), bodyRows = rows.slice(/^\|[\s:|-]+\|?\s*$/.test(rows[1] || '') ? 2 : 1).map(cells);
      // Table label: nearest heading; when that repeats (e.g. "What fits" in every chapter), prefix the chapter (h2).
      const near = headings.length ? headings[headings.length - 1] : null, h2 = [...headings].reverse().find(h => h.level === 2);
      let label = near ? near.text : head.join(', ');
      if (near && h2 && near !== h2) label = `${h2.text}: ${near.text}`;
      for (let n = 2; usedLabels.has(label); n++) label = label.replace(/ \(\d+\)$/, '') + ` (${n})`;
      usedLabels.add(label);
      emit(`<section class="table" tabindex="0" aria-label="${esc(label)}"><table><thead><tr>${head.map(c => c.trim() ? `<th scope="col">${inline(c)}</th>` : '<td></td>').join('')}</tr></thead><tbody>${bodyRows.map(r => `<tr>${r.map((c, j) => j === 0 ? `<th scope="row">${inline(c)}</th>` : `<td>${inline(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></section>`);
      continue;
    }
    if (/^>\s?/.test(l)) { const buf = []; while (i < lines.length && /^>\s?/.test(lines[i])) buf.push(lines[i++].replace(/^>\s?/, '')); emit(`<blockquote><p>${inline(buf.join(' '))}</p></blockquote>`); continue; }
    if ((m = l.match(/^(\s*)([-*]|\d+[.)])\s+/))) {
      const ordered = /\d/.test(m[2]), items = [];
      while (i < lines.length && (m = lines[i].match(/^\s*([-*]|\d+[.)])\s+(.*)$/)) && /\d/.test(m[1]) === ordered) {
        let t = m[2]; i++;
        while (i < lines.length && /^\s{2,}\S/.test(lines[i]) && !/^\s*([-*]|\d+[.)])\s+/.test(lines[i])) t += ' ' + lines[i++].trim();
        items.push(`<li>${inline(t)}</li>`);
      }
      emit(`<${ordered ? 'ol' : 'ul'}>${items.join('')}</${ordered ? 'ol' : 'ul'}>`); continue;
    }
    if ((m = l.match(/^!\[([^\]]*)\]\(([^)\s]+)(?:\s+=(\d+)x(\d+))?\)\s*$/))) { emit(`<figure>${inline(l.trim())}</figure>`); i++; continue; }
    const buf = []; while (i < lines.length && lines[i].trim() && !/^(#{2,6}\s|```|\||>|\s*([-*]|\d+[.)])\s)/.test(lines[i])) buf.push(lines[i++].trim());
    emit(`<p>${inline(buf.join(' '))}</p>`);
  }
  flushQ();
  return { html: out.join('\n'), headings, faq };
}
