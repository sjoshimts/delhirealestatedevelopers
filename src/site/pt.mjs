// Portable Text <-> the generator's block format.
// Blocks: ['p', html] | ['h2', text] | ['ul', [html...]] | ['table', cols, rows] | ['note', html]
// Inline HTML supported: <a href>, <strong>, <em>, <code>.
import { esc } from './lib/html.mjs';

let k = 0;
const key = () => 'k' + (++k).toString(36);
const unesc = (s) => s.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'");
const MARK_TAGS = { strong: 'strong', b: 'strong', em: 'em', i: 'em', code: 'code' };

export function htmlToSpans(html) {
  const children = [], markDefs = [], stack = [];
  const re = /<(\/?)([a-z]+)([^>]*)>|([^<]+)/gi;
  let m;
  while ((m = re.exec(html))) {
    if (m[4] !== undefined) { children.push({ _type: 'span', _key: key(), text: unesc(m[4]), marks: [...stack] }); continue; }
    const [, close, tag, attrs] = m;
    const t = tag.toLowerCase();
    if (close) { stack.pop(); continue; }
    if (t === 'a') {
      const href = (attrs.match(/href="([^"]*)"/) || [])[1] || '';
      const d = { _type: 'link', _key: key(), href: unesc(href) };
      markDefs.push(d); stack.push(d._key);
    } else if (MARK_TAGS[t]) stack.push(MARK_TAGS[t]);
  }
  if (!children.length) children.push({ _type: 'span', _key: key(), text: '', marks: [] });
  return { children, markDefs };
}

const block = (style, html, extra = {}) => ({ _type: 'block', _key: key(), style, ...extra, ...htmlToSpans(html) });

export function blocksToPT(blocks) {
  const out = [];
  for (const b of blocks) {
    if (b[0] === 'p') out.push(block('normal', b[1]));
    else if (b[0] === 'h2') out.push(block('h2', esc(b[1])));
    else if (b[0] === 'ul') for (const li of b[1]) out.push(block('normal', li, { listItem: 'bullet', level: 1 }));
    else if (b[0] === 'note') out.push(block('blockquote', b[1]));
    else if (b[0] === 'table') out.push({ _type: 'table', _key: key(), columns: b[1], rows: b[2].map((r) => ({ _key: key(), cells: r })) });
  }
  return out;
}

export function spansToHtml(b) {
  const defs = Object.fromEntries((b.markDefs || []).map((d) => [d._key, d]));
  return (b.children || []).map((s) => {
    let h = esc(s.text || '');
    for (const mk of [...(s.marks || [])].reverse()) {
      if (defs[mk]?._type === 'link') h = `<a href="${esc(defs[mk].href)}">${h}</a>`;
      else if (['strong', 'em', 'code'].includes(mk)) h = `<${mk}>${h}</${mk}>`;
    }
    return h;
  }).join('');
}

export function ptToBlocks(pt = []) {
  const out = [];
  for (const b of pt || []) {
    if (b._type === 'table') { out.push(['table', b.columns || [], (b.rows || []).map((r) => r.cells || [])]); continue; }
    if (b._type !== 'block') continue;
    const html = spansToHtml(b);
    if (b.listItem) {
      const last = out[out.length - 1];
      if (last && last[0] === 'ul') last[1].push(html); else out.push(['ul', [html]]);
    } else if (/^h[1-6]$/.test(b.style)) out.push(['h2', (b.children || []).map((s) => s.text).join('')]);
    else if (b.style === 'blockquote') out.push(['note', html]);
    else out.push(['p', html]);
  }
  return out;
}
