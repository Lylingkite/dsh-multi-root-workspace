import assert from 'node:assert/strict';
import { parseMarkdown, safeHref } from '../markdown-view.js';
// Every block the index actually uses must survive parsing.
const source = ['# 标题', '', '段落 **粗体** 与 `代码`。', '', '- 一', '- 二', '', '1. 甲', '2. 乙', '',
  '| 名 | 值 |', '| --- | --- |', '| a | b |', '', '```js', 'const x = 1;', '```', '',
  '<!-- dsh-managed:begin -->', ''].join('\n');
const blocks = parseMarkdown(source);
assert.deepEqual(blocks.map(block => block.type), ['heading', 'paragraph', 'list', 'list', 'table', 'code', 'comment']);
assert.equal(blocks[0].level, 1);
assert.deepEqual(blocks[1].inline.map(part => part.type), ['text', 'strong', 'text', 'code', 'text']);
assert.deepEqual(blocks[2].items.length, 2);
assert.equal(blocks[3].ordered, true);
assert.deepEqual(blocks[4].head.length, 2);
assert.equal(blocks[4].rows.length, 1);
assert.equal(blocks[5].lang, 'js');
assert.equal(blocks[5].text, 'const x = 1;');
// Nothing is lost: unclosed fences and odd input must not throw.
assert.equal(parseMarkdown('```\nunclosed').at(-1).type, 'code');
assert.deepEqual(parseMarkdown(''), []);
assert.deepEqual(parseMarkdown(null), []);
// Regression: a line that opens a construct but fails its test must still be
// consumed. Before this guard the parser spun until the heap was exhausted.
assert.deepEqual(parseMarkdown('| lone |').map(block => block.type), ['paragraph']);
assert.deepEqual(parseMarkdown('| a |\nnot a table').map(block => block.type), ['paragraph', 'paragraph']);
assert.deepEqual(parseMarkdown('| a | b |\n| --- |\n| 1 | 2 |').map(block => block.type), ['table']);
// A realistic index parses in bounded time.
const big = Array.from({ length: 400 }, (_, i) => `| r${i} | v |\n| --- | --- |\n| a | b |`).join('\n\n');
const started = Date.now();
assert.ok(parseMarkdown(big).length >= 400);
assert.ok(Date.now() - started < 5000, 'parsing stays linear');
// The parser returns data only; a document can never inject markup or a script.
const hostile = parseMarkdown('<script>alert(1)</script>\n\n<img src=x onerror=alert(1)>');
assert.ok(!JSON.stringify(hostile).includes('"type":"html"'));
assert.equal(hostile[0].inline[0].text, '<script>alert(1)</script>');
// Links are limited to inert or explicit schemes.
assert.equal(safeHref('https://example.com'), 'https://example.com');
assert.equal(safeHref('/local/path'), '/local/path');
assert.equal(safeHref('#anchor'), '#anchor');
assert.equal(safeHref('javascript:alert(1)'), null);
assert.equal(safeHref('data:text/html,<script>'), null);
console.log('PASS: markdown blocks parse fully, hostile text stays text and link schemes are limited');
