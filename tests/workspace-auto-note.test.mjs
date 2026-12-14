// Auto incremental capture: opt-in, prefiltered, and still version-guarded.
import assert from 'node:assert/strict';
import { apply, Config } from '../index.js';
import { scanManagedBlocks } from '../documentation-patch.js';
import { documentationProjectId } from '../documentation-proposals.js';

import {mkdtemp,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {limits} from '../note-queue.js';
process.env.LOCALAPPDATA=await mkdtemp(join(tmpdir(),'mr-auto-'));
limits.idle=30;
const primary='/w/亚荣',doc=primary+'/DSH-WORKSPACE.md';
let text='# 工作区\n\n## 快速导航\n查脚本先看 亚荣。\n\n## 项目与目录索引\n\n### 亚荣\n亚荣保存业务脚本。\n\n## 跨项目关系\n\n## 待核实索引\n';
let version=1,calls=0,writes=0;
const files=new Map([[doc,{text,version:'1'}]]);
const fs={sandboxMode:'workspace-write',resolve:async p=>p,processPath:p=>p,contains:(a,b)=>a===b||b.startsWith(a+'/'),
 stat:async p=>p===primary?{type:'directory'}:files.has(p)?{type:'file',size:Buffer.byteLength(files.get(p).text),version:files.get(p).version}:undefined,
 lstat:async p=>p===primary?{type:'directory'}:files.has(p)?{type:'file',version:files.get(p).version}:undefined,
 listDir:async p=>p===primary?[{name:'DSH-WORKSPACE.md',type:'file',target:doc}]:[],
 readText:async p=>files.get(p)?.text,
 readBytes:async p=>Buffer.from(files.get(p).text),
 readByteRange:async(p,{offset,length})=>Buffer.from(files.get(p).text).subarray(offset,offset+length),
 writeText:async(p,t,intent,_s,_policy)=>{assert.equal(p,doc);writes++;files.set(p,{text:t,version:String(++version)});text=t;}};
const workspace={id:'w',path:primary,sessionIds:['chat']};
const session={header:{cwd:primary}};
const agent={id:'chat',session,ctx:{fs,sandboxPolicy:{resolve:()=>({mode:'workspace-write',workspaceRoot:primary})}}};
const llm={listProviders:()=>[{id:'r'}],async *stream(req){calls++;const p=JSON.parse(req.messages[0].content[0].text);
 const src=p.sources.find(s=>s.kind==='user'&&s.text.includes('调用'));
 const out=src?{candidates:[{kind:'relationship',projectId:documentationProjectId(primary),relatedId:documentationProjectId('/w/etms'),topic:'订单同步',quote:'亚荣调用 etms 的订单接口。',evidenceIds:[src.id]}]}:{candidates:[]};
  yield {type:'text-delta',text:JSON.stringify(out)};yield {type:'finish',reason:{kind:'stop'}};}};
let command,onEvent,preStep,config;
const build=(auto)=>{calls=0;writes=0;files.set(doc,{text,version:String(++version)});config=Config['~standard'].validate({documentModel:'r/m',autoNote:auto,noteTurnCount:3,workspaces:{w:{primary,roots:['/w/etms']}}}).value;
 apply({fiber:{entry:{}},fs,subprocess:{},workingDirectory:{get:()=>primary},agentPresets:{presetForSession:()=> 'standard'},
  workspaceRegistry:{get:()=>workspace,list:()=>[workspace,{id:'w2',path:'/w/etms',sessionIds:[]}],create:async()=>{}},configEditor:{edit:async()=>{}},
  get:()=>llm,systemPrompt:{section(){},context(){},getSectionOrder:()=>0},
  commands:{register(c){if(c.name==='workspace-folders')command=c;}},tools:{register(){}},effect:f=>f(),provide(){},on(e,fn){if(e==='session/event')onEvent=fn;if(e==='agent/pre-step')preStep=fn;}},config);};

// Disabled by default: a qualifying turn never calls the model.
build(false);
// volatile() settings stay accessors; the effective value is read via the plugin.
assert.equal(typeof config.autoNote,'object','autoNote is a volatile setting');
const status=async()=>JSON.parse((await command.handler({agent,rawInput:JSON.stringify({action:'documents',workspaceId:'w'})})).text);
let seq=1;
const turnEvents=(n,text)=>{const s=session;
 onEvent(s,{type:'turn/start',data:{turn:n}});
 onEvent(s,{seq:seq++,type:'user/message',data:{turn:n,role:'user',source:{kind:'user'},content:[{type:'text',text}]}});
 onEvent(s,{type:'turn/end',data:{turn:n,reason:{kind:'completed'}}});};
turnEvents(1,'亚荣调用 etms 的订单接口。');
await new Promise(r=>setTimeout(r,60));
assert.equal(calls,0,'auto capture is off unless enabled');
assert.equal(writes,0);

// Enabled: a qualifying turn is captured without a manual command.
build(true);
await preStep({agent,signal:undefined,messages:[],turn:2},()=>{});
turnEvents(2,'亚荣调用 etms 的订单接口。');
await new Promise(r=>setTimeout(r,180));
assert.equal(writes,1,'settled relationship is written automatically');
assert.ok(text.includes('订单同步'));assert.equal((await status()).autoNoteStatus.state,'updated');assert.equal((await status()).autoNoteEnabled,true);
assert.equal(scanManagedBlocks(text).issues.length,0);

// A turn that mentions no project and no relationship verb is never sent.
const before=calls;
turnEvents(3,'今天天气不错，我们随便聊聊。');
await new Promise(r=>setTimeout(r,180));
assert.equal(calls,before,'unrelated chatter does not cost a model call');assert.equal((await status()).autoNoteStatus.state,'updated');
// Automatic capture writes only responsibilities and relationships. A settled
// file/directory/rule fact still requires manual review.
build(true);
const beforeKind=writes;
await preStep({agent,signal:undefined,messages:[],turn:4},()=>{});
const onlyFile={candidates:[{kind:'file',projectId:documentationProjectId(primary),topic:'脚本入口',quote:'亚荣的脚本入口在 Script/etms_standard/。',evidenceIds:[]}]};
llm.stream=async function*(req){calls++;const p=JSON.parse(req.messages[0].content[0].text);onlyFile.candidates[0].evidenceIds=[p.sources[0].id];
 yield {type:'text-delta',text:JSON.stringify(onlyFile)};yield {type:'finish',reason:{kind:'stop'}};};
const s4=session;
onEvent(s4,{type:'turn/start',data:{turn:4}});
onEvent(s4,{seq:seq++,type:'user/message',data:{turn:4,role:'user',source:{kind:'user'},content:[{type:'text',text:'亚荣的脚本入口在 Script/etms_standard/。'}]}});
onEvent(s4,{type:'turn/end',data:{turn:4,reason:{kind:'completed'}}});
await new Promise(r=>setTimeout(r,180));
assert.equal(writes,beforeKind,'a file fact is not written automatically');
llm.stream=async function*(){throw new Error('private backend response');};
turnEvents(5,'亚荣负责订单接口。');await new Promise(r=>setTimeout(r,180));
const failure=(await status()).autoNoteStatus;assert.equal(failure.state,'failed');assert.doesNotMatch(failure.message,/private backend response/);assert.equal(writes,0);
console.log('PASS: automatic incremental capture is opt-in, prefiltered, writes only settled responsibilities and relationships, skips other kinds and unrelated turns');

await rm(process.env.LOCALAPPDATA,{recursive:true,force:true});
