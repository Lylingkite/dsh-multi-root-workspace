import { readFile, writeFile } from 'node:fs/promises';
const file=new URL('../client.js',import.meta.url);
const editor=await readFile(new URL('../markdown-editor.js',import.meta.url),'utf8');
if(/^\s*import\s/m.test(editor))throw new Error('The browser editor must be dependency-free at runtime');
const body=editor.trimEnd().replace(/^export /gm,'').split('\n').map(line=>line?'    '+line:line).join('\n');
const start='    // BEGIN INLINE MARKDOWN EDITOR\n', end='    // END INLINE MARKDOWN EDITOR';
const source=await readFile(file,'utf8');
const left=source.indexOf(start), right=source.indexOf(end,left+start.length);
if(left<0||right<0)throw new Error('Missing inline editor boundaries');
const output=source.slice(0,left+start.length)+body+'\n'+source.slice(right);
if (process.argv.includes('--check')) {
  if(output!==source)throw new Error('The browser editor is out of sync; run npm run sync:client');
} else if(output!==source)await writeFile(file,output);
