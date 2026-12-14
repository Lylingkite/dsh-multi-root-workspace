import assert from 'node:assert/strict';
import {mkdtemp,rm} from 'node:fs/promises';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {createNoteQueue,collectClues,queueStore} from '../note-queue.js';
import {knowledgeSources} from '../workspace-knowledge.js';
const projects=[{name:'亚荣'},{name:'etms'}];
const clue=(n,text=`亚荣负责模块${n}。`)=>collectClues({turn:n,messages:[{role:'user',seq:77,source:{kind:'user'},text}],answerHint:'亚荣调用 etms。'},projects);
for(const text of ['亚荣应该会调用 etms。','亚荣的作用是什么？','今天改了样式','亚荣负责登录，password=abcd','帮我检查亚荣调用 etms。'])assert.equal(clue(1,text),null);
let clock=0,enabled=true,fail=false,hold,release,controller;
const timers=new Set(),runs=[],agent={},events=[];
const dir=await mkdtemp(join(tmpdir(),'mr-queue-')),store=queueStore(dir);
function boot(){
 controller?.abort();controller=new AbortController();
 return createNoteQueue({store,signal:controller.signal,enabled:()=>enabled,report:(...r)=>events.push(r),now:()=>clock,
 schedule:(fn,ms)=>{const t={fn,at:clock+ms};timers.add(t);return t;},cancel:t=>timers.delete(t),
 processBatch:async(id,a,turns)=>{assert.equal(a,agent);runs.push(knowledgeSources({turns}));if(fail)throw Error('private');if(hold)await new Promise(r=>release=r);return {state:'updated',message:'ok'};}});
}
let q=boot();const add=n=>q.attach('a','key',agent,n?clue(n):null);
async function tick(ms){clock+=ms;for(const t of [...timers])if(t.at<=clock){timers.delete(t);await t.fn();await add();}}
try{
 await add(1);await tick(119999);assert.equal(runs.length,0);
 q.activity('a',agent,true);await tick(120000);assert.equal(runs.length,0);
 q.activity('a',agent,false);await tick(119999);assert.equal(runs.length,0);await tick(1);assert.equal(runs.length,1);assert.equal(runs[0][0].seq,77);
 await add(1);await tick(120000);assert.equal(runs.length,1);
 q.activity('a',agent,true);for(let i=2;i<=6;i++)await add(i);await tick(0);assert.equal(runs.at(-1).length,5);assert.equal(new Set(runs.at(-1).map(s=>s.id)).size,5);
 await add(7);await tick(899999);assert.equal(runs.length,2);await tick(1);assert.equal(runs.length,3);
 await add(8);q=boot();await add();await tick(120000);assert.equal(runs.at(-1)[0].turn,8);
 fail=true;await add(9);await tick(120000);assert.equal(events.at(-1)[1],'failed');assert.equal((await store.load('key')).pending.length,1);
 fail=false;await tick(60000);assert.equal((await store.load('key')).pending.length,0);
 hold=true;await add(10);await tick(120000);await add(11);assert.equal((await store.load('key')).pending.length,2);release();hold=false;await new Promise(r=>setImmediate(r));await add();assert.equal((await store.load('key')).pending.length,1);
 enabled=false;await tick(120000);assert.equal((await store.load('key')).pending.length,1);enabled=true;await add();await tick(0);assert.equal(runs.at(-1)[0].turn,11);
 const count=runs.length;
 await q.attach('a','key',agent,clue(12,Array.from({length:8},(_,i)=>`亚荣负责${i}${'甲'.repeat(405)}。`).join('')));await tick(0);assert.equal(runs.length,count+1);assert.ok(runs.at(-1).length<8);
 await tick(120000);assert.equal((await store.load('key')).pending.length,0);
 for(let i=100;i<200;i++){await add(i);await tick(0);}
 assert.equal(runs.flat().filter(r=>r.turn>=100).length,100);
 console.log('PASS: persistent queue, idle pause, 5 turns, oldest age, size split, 100 turns, restart, retry, in-flight arrival and dedup');
}finally{controller.abort();await rm(dir,{recursive:true,force:true});}
