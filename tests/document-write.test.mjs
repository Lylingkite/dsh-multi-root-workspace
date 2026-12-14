import assert from 'node:assert/strict';
import {createDocumentWriter} from '../document-write.js';
const root='/primary',main='DSH-WORKSPACE.md',legacyBackup='.DSH-WORKSPACE.md.bak';
const files=new Map([[legacyBackup,{text:'# existing backup — do not touch',version:'legacy'}]]);
let version=0,deny=false,failWrite=false,afterRead,readCount=0,backendRace=false;
const operations=[];
const read=async(r,name)=>{
  assert.equal(r,root);assert.equal(name,main,'writer reads only the main document');
  operations.push(['read',name]);const value=files.get(name)??null;
  readCount++;afterRead?.(readCount);return value;
};
const write=async(r,name,text,expected)=>{
  assert.equal(r,root);assert.equal(name,main,'writer writes only the main document');
  operations.push(['write',name]);
  if(failWrite)throw new Error('write refused');
  if(backendRace)files.set(main,{text:'# backend race',version:String(++version),path:root+'/'+main});
  if(files.get(name)?.version!==expected?.version)throw new Error('backend stale version');
  files.set(name,{text,version:String(++version),path:root+'/'+name});return root+'/'+name;
};
const writer=createDocumentWriter({filename:main,read,write,preflight:async(r,n)=>{
  assert.equal(r,root);assert.equal(n,main);operations.push(['preflight',n]);
  if(deny)throw new Error('policy denied');
}});
assert.deepEqual(Object.keys(writer),['writeVersioned'],'no restore API');
const run=(text,expected,signal)=>writer.writeVersioned({root,text,expected,signal});
await run('# first',null);const first=files.get(main);
assert.deepEqual([...files.keys()].sort(),[legacyBackup,main].sort(),'create generates no sidecar files');
await run('# second',first);const second=files.get(main);
assert.equal(files.get(legacyBackup).text,'# existing backup — do not touch');
await assert.rejects(run('# stale',first),/已被修改/);assert.equal(files.get(main),second);
// The original text is checked, not just the storage version.
await assert.rejects(run('# bad calculation',{...second,text:'# not the original'}),/已被修改/);
await assert.rejects(run('# bad version',{...second,version:'wrong'}),/已被修改/);
const beforeUnchanged=operations.length;
assert.equal((await run(second.text,second)).unchanged,true);
assert.ok(!operations.slice(beforeUnchanged).some(([kind])=>kind==='write'));
deny=true;const deniedAt=operations.length;
await assert.rejects(run('# no policy',second),/policy denied/);
assert.deepEqual(operations.slice(deniedAt),[['preflight',main]],'denied policy stops before read/write');deny=false;
failWrite=true;await assert.rejects(run('# refused',second),/write refused/);assert.equal(files.get(main),second);failWrite=false;
// A human edit between the initial and final reads is refused, including an
// unexpected same-version text edit; backend version fencing is still applied.
readCount=0;afterRead=n=>{if(n===1)files.set(main,{...second,text:'# human edit'});};
await assert.rejects(run('# overwrite',second),/写入前被修改/);afterRead=undefined;
assert.equal(files.get(main).text,'# human edit');
const current=files.get(main);backendRace=true;
await assert.rejects(run('# too late',current),/backend stale/);backendRace=false;
assert.equal(files.get(main).text,'# backend race');
// Same-root writes serialize; a rejected calculation cannot poison the queue.
const same=files.get(main);
const concurrent=await Promise.allSettled([run('# winner',same),run('# loser',same)]);
assert.deepEqual(concurrent.map(r=>r.status),['fulfilled','rejected']);assert.equal(files.get(main).text,'# winner');
await run('# next',files.get(main));assert.equal(files.get(main).text,'# next');
const cancelled=new AbortController();cancelled.abort(new Error('cancelled'));
const beforeCancel=operations.length;await assert.rejects(run('# abort',files.get(main),cancelled.signal),/cancelled/);
assert.equal(operations.length,beforeCancel,'cancelled update does not access storage');
assert.ok(operations.every(([,name])=>name===main));
assert.deepEqual(files.get(legacyBackup),{text:'# existing backup — do not touch',version:'legacy'});
assert.deepEqual([...files.keys()].sort(),[legacyBackup,main].sort(),'no history/backup replacement created');
console.log('PASS: main-only serialized writes, policy checks, original/version double checks, backend stale fences and no backup/history or restore');
