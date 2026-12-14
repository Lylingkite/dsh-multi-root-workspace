import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const client=await readFile(new URL('../client.js',import.meta.url),'utf8');
assert.doesNotMatch(client,/onClick:(openDigest|openMerge|previewIndexRepair)|genButton\('docRegenerate'\)|data-digest-hint/);
assert.match(client,/genButton\('generate'\)/);
console.log('PASS: obsolete maintenance entries removed, initial generation retained');
