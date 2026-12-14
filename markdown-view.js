// A deliberately small Markdown reader that returns a plain block tree.
// The client renders that tree with React elements: no HTML string is ever
// built, so document text can never become markup or script.
const FENCE = /^\s*(`{3,}|~{3,})\s*([\w+-]*)\s*$/;

const inline = text => {
  const out = [];
  const pattern = /(`[^`\n]+`)|(\*\*[^*\n]+\*\*)|(\[[^\]\n]+\]\([^)\s]+\))/g;
  let last = 0;
  for (const match of String(text).matchAll(pattern)) {
    if (match.index > last) out.push({ type: 'text', text: text.slice(last, match.index) });
    const raw = match[0];
    if (match[1]) out.push({ type: 'code', text: raw.slice(1, -1) });
    else if (match[2]) out.push({ type: 'strong', text: raw.slice(2, -2) });
    else {
      const link = /\[([^\]]+)\]\(([^)\s]+)\)/.exec(raw);
      out.push({ type: 'link', text: link[1], href: link[2] });
    }
    last = match.index + raw.length;
  }
  if (last < text.length) out.push({ type: 'text', text: text.slice(last) });
  return out;
};

const cells = line => line.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map(cell => cell.trim());

export function parseMarkdown(source) {
  const raw = String(source ?? '');
  const eol = raw.includes('\r\n') ? '\r\n' : '\n';
  const lines = raw.replace(/\r\n?/g, '\n').split('\n');
  const blocks = [];
  let index = 0;
  const push = (block, from, to) => { block.start = from; block.end = to; blocks.push(block); };
  while (index < lines.length) {
    const line = lines[index];
    if (!line.trim()) { index += 1; continue; }
    const fence = FENCE.exec(line);
    if (fence) {
      const start = index;
      const body = [];
      index += 1;
      while (index < lines.length && !new RegExp('^\\s*' + fence[1][0] + '{' + fence[1].length + ',}\\s*$').test(lines[index])) {
        body.push(lines[index]); index += 1;
      }
      index += 1;
      push({ type: 'code', lang: fence[2] || '', text: body.join('\n') }, start, index);
      continue;
    }
    const heading = /^(#{1,6})\s+(.+?)\s*$/.exec(line);
    if (heading) {
      push({ type: 'heading', level: heading[1].length, inline: inline(heading[2]) }, index, index + 1);
      index += 1; continue;
    }
    // A table needs a header row, a separator row and at least one body row.
    if (/^\s*\|/.test(line) && /^\s*\|?[\s:|-]+\|[\s:|-]*$/.test(lines[index + 1] ?? '')) {
      const start = index;
      const head = cells(line);
      index += 2;
      const rows = [];
      while (index < lines.length && /^\s*\|/.test(lines[index])) { rows.push(cells(lines[index])); index += 1; }
      push({ type: 'table', head: head.map(inline), rows: rows.map(row => row.map(inline)) }, start, index);
      continue;
    }
    if (/^\s*[-*+]\s+/.test(line)) {
      const start = index;
      const items = [];
      while (index < lines.length && /^\s*[-*+]\s+/.test(lines[index])) {
        items.push(inline(lines[index].replace(/^\s*[-*+]\s+/, '')));
        index += 1;
      }
      push({ type: 'list', ordered: false, items }, start, index);
      continue;
    }
    if (/^\s*\d+[.)]\s+/.test(line)) {
      const start = index;
      const items = [];
      while (index < lines.length && /^\s*\d+[.)]\s+/.test(lines[index])) {
        items.push(inline(lines[index].replace(/^\s*\d+[.)]\s+/, '')));
        index += 1;
      }
      push({ type: 'list', ordered: true, items }, start, index);
      continue;
    }
    if (/^\s*<!--/.test(line)) {
      const start = index;
      const body = [];
      while (index < lines.length) { body.push(lines[index]); if (lines[index].includes('-->')) { index += 1; break; } index += 1; }
      push({ type: 'comment', text: body.join('\n') }, start, index);
      continue;
    }
    const start = index;
    const body = [];
    while (index < lines.length && lines[index].trim() && !FENCE.test(lines[index]) && !/^#{1,6}\s/.test(lines[index])
      && !/^\s*\|/.test(lines[index]) && !/^\s*[-*+]\s+/.test(lines[index]) && !/^\s*\d+[.)]\s+/.test(lines[index]) && !/^\s*<!--/.test(lines[index])) {
      body.push(lines[index].trim()); index += 1;
    }
    // A line that opens a construct but fails its full test (for example a lone
    // "| text" without a separator row) must still consume input, or the loop
    // spins forever.
    if (!body.length) { body.push(line.trim()); index += 1; }
    push({ type: 'paragraph', inline: inline(body.join(' ')) }, start, index);
  }
  return blocks;
}

// Replace one block's source lines and keep every other byte of the document.
export function replaceBlockLines(source, block, replacement) {
  const raw = String(source ?? '');
  const eol = raw.includes('\r\n') ? '\r\n' : '\n';
  const lines = raw.replace(/\r\n?/g, '\n').split('\n');
  const next = String(replacement ?? '').replace(/\r\n?/g, '\n').split('\n');
  lines.splice(block.start, Math.max(0, block.end - block.start), ...next);
  return lines.join(eol);
}

export const safeHref = href => /^(?:https?:\/\/|mailto:|#|\/)/i.test(String(href ?? '')) ? String(href) : null;

const plain = parts => (parts || []).map(part => {
  if (part.type === 'code') return '`' + part.text + '`';
  if (part.type === 'strong') return '**' + part.text + '**';
  if (part.type === 'link') return '[' + part.text + '](' + part.href + ')';
  return part.text;
}).join('');

// Turn one parsed block back into Markdown. Only the block the user edited is
// regenerated; untouched blocks keep their original bytes.
export function serializeBlock(block) {
  if (!block) return '';
  if (block.type === 'heading') return '#'.repeat(Math.min(6, Math.max(1, block.level))) + ' ' + plain(block.inline);
  if (block.type === 'code') return '```' + (block.lang || '') + '\n' + block.text + '\n```';
  if (block.type === 'comment') return block.text;
  if (block.type === 'list') return block.items.map((item, index) => (block.ordered ? (index + 1) + '. ' : '- ') + plain(item)).join('\n');
  if (block.type === 'table') {
    const row = cells => '| ' + cells.map(plain).join(' | ') + ' |';
    return [row(block.head), '| ' + block.head.map(() => '---').join(' | ') + ' |', ...block.rows.map(row)].join('\n');
  }
  return plain(block.inline);
}
