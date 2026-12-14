// Executable end-to-end fixture through real plugin commands/events/context.
// Model responses are deterministic mocks, not claims of real-model acceptance.
import assert from 'node:assert/strict';
import {apply,Config} from '../index.js';
import {scanManagedBlocks} from '../documentation-patch.js';
const primary='/work/main',extra='/work/api',doc=primary+'/DSH-WORKSPACE.md',legacyBackup=primary+'/.DSH-WORKSPACE.md.bak';
const folders=new Map([[primary,['package.json','README.md']],[extra,['package.json']]]);
const files=new Map([[primary+'/README.md',{text:'# 订单接入\n接收订单请求。',version:'1'}],[primary+'/package.json',{text:'{"name":"main"}',version:'1'}],[extra+'/package.json',{text:'{"name":"api"}',version:'1'}]]);
const untouchedBackup={text:'# pre-existing backup is not managed',version:'old-backup'};files.set(legacyBackup,untouchedBackup);
let truncateTidyRead=false;
let policy={mode:'workspace-write',workspaceRoot:primary},version=1,failWrite=false,rejectAudit=false,editDuringTidy=false,calls=0,editDuringNote=false;
const noteRequests=[];
const changes=[];
const fs={sandboxMode:'workspace-write',resolve:async p=>p,processPath:p=>p,contains:(a,b)=>a===b||b.startsWith(a+'/'),
 stat:async p=>folders.has(p)?{type:'directory'}:files.has(p)?{type:'file',size:Buffer.byteLength(files.get(p).text),version:files.get(p).version}:undefined,
 lstat:async p=>folders.has(p)?{type:'directory'}:files.has(p)?{type:'file',version:files.get(p).version}:undefined,
 listDir:async p=>(folders.get(p)??[]).map(name=>({name,type:'file',target:p+'/'+name})),
 readText:async p=>files.get(p)?.text,
 readBytes:async p=>{const b=Buffer.from(files.get(p).text);return truncateTidyRead?b.subarray(0,64):b;},
 readByteRange:async(p,{offset,length})=>Buffer.from(files.get(p).text).subarray(offset,offset+length),
 writeText:async(p,text,intent,_signal,actualPolicy)=>{
  assert.equal(actualPolicy,policy);assert.ok(p.startsWith(primary+'/'),'writes stay in primary');
  assert.equal(p,doc,'no backup, history or other sidecar writes');
  if(failWrite)throw new Error('正文写入失败');
  if(intent.kind==='createIfAbsent')assert.ok(!files.has(p));else {assert.equal(intent.kind,'replaceIfVersion');assert.equal(intent.version,files.get(p)?.version);}
  if(!files.has(p))folders.get(primary).push(p.slice(primary.length+1));
  files.set(p,{text,version:String(++version)});changes.push(p);
 }};
const workspace={id:'w',path:primary,sessionIds:['chat']};
const session={header:{cwd:primary}},agent={id:'chat',session,ctx:{fs,sandboxPolicy:{resolve:()=>policy}}};
const commands=new Map();
let command,preStep,onEvent,context,config=Config['~standard'].validate({documentModel:'r/m',noteTurnCount:1,workspaces:{w:{primary,roots:[extra]}}}).value;
const llm={listProviders:()=>[{id:'r'}],async *stream(request){
 calls++;const p=JSON.parse(request.messages[0].content[0].text);let out;
 if(p.task==='Write DSH-WORKSPACE.md'){
  assert.equal(p.projects.length,2);assert.ok(p.projects.every(p=>p.facts.coverage.reads>=1),'read evidence is summarized as a count, not a path list');assert.ok(p.projects.every(p=>p.facts.coverage.readPaths===undefined),'the model no longer receives full read-path lists');
  out='# 工作区\n\n## 快速导航\n查订单先看 main。\n\n## 项目与目录索引\n\n### main\n\n- 主项目有入口清单。\n- 入口清单可以辅助定位。\n\n### api\n\n附加项目的业务职责待核实。\n\n## 文件与主题索引\n| 主题 | 项目 | 入口 |\n|---|---|---|\n| 包清单 | main | `package.json` |\n\n## 跨项目关系\n无静态证明。\n\n## 待核实索引\n部署关系待查。\n';
 } else if(p.sources&&p.existingIndex!==undefined){
  noteRequests.push(p);
  const source=p.sources.find(s=>s.kind==='user')??p.sources.find(s=>s.kind==='tool');const text=source?.text??'';
  if(editDuringNote){const prior=files.get(doc);files.set(doc,{...prior,text:prior.text+'\n人工并发修改\n',version:String(++version)});}
  const owner=p.projects.find(p=>p.name==='main'),peer=p.projects.find(p=>p.name==='api');
  let candidate;
  if(text.includes('main 负责订单接入'))candidate={kind:'role',projectId:owner.id,topic:'职责',quote:'main 负责订单接入。',evidenceIds:[source.id]};
  else if(text.includes('main 负责财务'))candidate={kind:'role',projectId:owner.id,topic:'职责',quote:'main 负责财务。',evidenceIds:[source.id]};
  else if(text.includes('api 调用 main'))candidate={kind:'relationship',projectId:peer.id,relatedId:owner.id,topic:'订单查询',quote:'api 调用 main 的订单接口。',evidenceIds:[source.id]};
  out={candidates:candidate?[candidate]:[]};
 } else if(p.task==='Plan workspace tidy'){
  out={groups:p.sources.map(s=>({sourceIds:[s.id],text:s.text,targetProject:null,ownershipEvidence:''}))};
  const group=out.groups.find(g=>g.text.includes('- 主项目有入口清单。'));
  if(group)group.text='主项目有入口清单，可以辅助定位。\n';
  else {const compact=out.groups.find(g=>g.text.includes('主项目有入口清单，可以辅助定位'));if(compact)compact.text='主项目有入口清单，便于定位。\n';}
  if(editDuringTidy){const old=files.get(doc);files.set(doc,{text:old.text+'\n并发人工编辑\n',version:String(++version)});}
 } else if(p.task==='Audit workspace tidy independently'){
  out={groups:p.groups.map(g=>({id:g.id,verdict:rejectAudit?'reject':'equivalent',ownershipValid:true,missing:[],added:[],reason:rejectAudit?'含义无法确认':'fixture equivalent',mappings:g.sources.map(s=>({sourceId:s.id,sourceQuote:s.text,outputQuote:g.output}))}))};
 } else throw new Error('Unexpected model request');
 yield {type:'text-delta',text:typeof out==='string'?out:JSON.stringify(out)};
 yield {type:'finish',reason:{kind:'stop'}};
 }};
const ctx={fiber:{entry:{}},fs,subprocess:{},workingDirectory:{get:()=>primary},agentPresets:{presetForSession:()=> 'standard'},get:n=>n==='llm'?llm:undefined,
 workspaceRegistry:{get:()=>workspace,list:()=>[workspace]},configEditor:{edit:async(_,fn)=>{config=fn(config)}},systemPrompt:{getSectionOrder:()=>0,section(){},context(v){if(v.name!=='multi-root:workspace-relationships')context=v;}},
 commands:{register(v){commands.set(v.name,v);if(v.name==='workspace-folders')command=v;}},tools:{register(){}},effect:fn=>fn(),provide(){},on(name,fn){if(name==='agent/pre-step')preStep=fn;if(name==='session/event')onEvent=fn;}};
apply(ctx,config);
const run=(action,args={})=>command.handler({agent,rawInput:JSON.stringify({action,workspaceId:'w',...args})});
const ok=async(action,args={})=>{const result=await run(action,args);assert.equal(result.kind,'success',result.text);return JSON.parse(result.text);};
const emit=(type,data,seq,target=session,surfaceOp)=>onEvent(target,{type,data,seq,...surfaceOp?{surfaceOp}: {}});
const begin=(turn,text,target=session)=>{emit('turn/start',{turn},turn*10,target);emit('user/message',{role:'user',source:{kind:'user'},content:[{type:'text',text}]},turn*10+1,target);};
const finish=(turn,kind='completed',target=session)=>emit('turn/end',{turn,reason:{kind}},turn*10+9,target);
const note=(rawInput='',who=agent)=>commands.get('workspace-note').handler({agent:who,rawInput});
const noteOk=async(...args)=>{const result=await note(...args);assert.equal(result.kind,'success',result.text);return result;};
const state=()=>files.get(doc).text;
assert.ok(commands.has('workspace-note'),'visible native slash command registered');
assert.equal(commands.get('workspace-note').input,undefined,'command is no-argument, not a hidden JSON action');
await preStep({agent},()=>{});assert.equal(calls,0);assert.ok(!files.has(doc),'no automatic first scan');
assert.match((await note()).text,/尚无可用的已完成对话/);assert.equal(calls,0);
// A completed discussion is merely captured. Command preconditions fail before
// any model call until a main index and write policy are available.
begin(1,'main 负责订单接入。');await preStep({agent},()=>{});finish(1);
assert.equal(calls,0,'ordinary pre-step and completed turn never extract knowledge');
assert.match((await note()).text,/先对主目录生成/);assert.equal(calls,0);
assert.match((await note('main 负责订单接入。')).text,/不接收内容参数/);assert.equal(calls,0);
await ok('generate-document',{path:primary});
assert.ok(state().includes('## 扫描覆盖范围'));assert.ok(!files.has(extra+'/DSH-PROJECT.md'));
assert.equal(scanManagedBlocks(state()).issues.length,0);
const scanned=calls;await preStep({agent},()=>{});assert.equal(calls,scanned,'existing index never rescans');
assert.match(context.text({agent}),/查订单先看 main/);assert.doesNotMatch(context.text({agent}),/入口清单可以辅助定位/,'detail prose not injected');
// The slash command performs exactly one extraction and exposes readable pending
// summaries, sources and source turn, but it NEVER writes the main document.
const initial=state(),initialWrites=changes.length;
let result=await noteOk();assert.equal(calls,scanned+1);assert.equal(noteRequests.length,1);
assert.match(result.text,/第 1 轮/);assert.match(result.text,/main.*职责/);assert.match(result.text,/尚未写入/);assert.match(result.text,/用户消息/);
let items=(await ok('document-proposals')).items;assert.equal(items.length,1);assert.equal(items[0].sourceTurn,1);
assert.equal(state(),initial);assert.equal(changes.length,initialWrites);
await preStep({agent},()=>{});assert.equal(calls,scanned+1,'offering proposals does not cause next-step extraction');
assert.match(context.text({agent}),/pending, not saved/);
await noteOk();assert.equal((await ok('document-proposals')).items.length,1,'repeating a command deduplicates its pending candidates');assert.equal(state(),initial);
const added=await ok('apply-knowledge-proposal',{proposalId:items[0].id});assert.equal(added.applied,true);
assert.ok(state().includes('用户确认加入'));assert.equal(files.get(legacyBackup),untouchedBackup);
assert.ok(state().indexOf('main 负责订单接入')<state().indexOf('### api'),'role filed under main');
assert.equal((await ok('document-proposals')).items.length,0);
const afterRole=state();result=await noteOk();assert.match(result.text,/已有这些信息/);assert.equal(state(),afterRole);
assert.equal((await ok('document-proposals')).items.length,0,'confirmed duplicate is not requeued');
// A new completed turn supersedes the old snapshot; contradictions remain pending.
const beforeTurn=calls;begin(2,'main 负责财务。');await preStep({agent},()=>{});finish(2);
assert.equal(calls,beforeTurn);assert.equal(state(),afterRole);
result=await noteOk();assert.match(result.text,/第 2 轮/);items=(await ok('document-proposals')).items;
assert.equal(items.length,1);assert.ok(items[0].conflicts.length);
const conflict=await ok('apply-knowledge-proposal',{proposalId:items[0].id});assert.equal(conflict.applied,false);assert.equal(state(),afterRole);
await ok('dismiss-document-proposal',{proposalId:items[0].id});
// Even "record this" in the prior chat is not consent: all command candidates
// still require the existing UI confirmation before local mutation.
const beforeImperative=calls;begin(3,'记入说明文档：api 调用 main 的订单接口。');await preStep({agent},()=>{});finish(3);
assert.equal(calls,beforeImperative);assert.equal(state(),afterRole);
result=await noteOk();assert.match(result.text,/第 3 轮/);assert.equal(state(),afterRole);
items=(await ok('document-proposals')).items;assert.equal(items.length,1);assert.equal(items[0].kind,'relationship');
await ok('apply-knowledge-proposal',{proposalId:items[0].id});assert.match(state(),/api 调用 main/);
const afterRelation=state();
// Failed, incomplete, source-free and slash-command-only turns do not replace
// the most recent useful completed discussion. No automatic model calls occur.
let unchangedCalls=calls;
begin(4,'main 负责财务。');await preStep({agent},()=>{});assert.equal(calls,unchangedCalls);
result=await noteOk();assert.match(result.text,/第 3 轮/);assert.equal(state(),afterRelation);
finish(4,'error');unchangedCalls=calls;await preStep({agent},()=>{});assert.equal(calls,unchangedCalls);
begin(5,'/workspace-note');finish(5);
emit('turn/start',{turn:6},60);emit('user/message',{role:'user',source:{kind:'goal'},content:[{type:'text',text:'main 负责财务。'}]},61);finish(6);
assert.equal(calls,unchangedCalls);
result=await noteOk();assert.match(result.text,/第 3 轮/);assert.equal(state(),afterRelation);
// Session-local provenance: a fresh chat, a child and an attached-directory chat
// cannot reuse this chat's sources or gain writes/model calls.
const freshSession={header:{cwd:primary}},fresh={id:'fresh',session:freshSession,ctx:agent.ctx};
unchangedCalls=calls;assert.match((await note('',fresh)).text,/尚无可用的已完成对话/);assert.equal(calls,unchangedCalls);
const childSession={header:{cwd:primary,origin:'subagent'}},child={id:'child',session:childSession,ctx:agent.ctx};
begin(90,'main 负责财务。',childSession);finish(90,'completed',childSession);
assert.match((await note('',child)).text,/主会话/);assert.equal(calls,unchangedCalls);
const attached={id:'other',session:{header:{cwd:extra}},ctx:agent.ctx};assert.equal((await note('',attached)).kind,'error');assert.equal(calls,unchangedCalls);
// Actual v4 log-only read call + append successful result can provide sources.
// Assistant self-claims and failed reads cannot replace a completed source turn.
emit('turn/start',{turn:7},70);emit('tool/call',{turn:7,step:1,callId:'read-7',name:'read',arguments:JSON.stringify({path:primary+'/README.md'})},71);
emit('tool/result',{turn:7,step:1,message:{id:'result-7',role:'tool',toolCallId:'read-7',source:{kind:'tool',callId:'read-7'},content:[{type:'text',text:'main 负责财务。'}]}},72,session,'append');finish(7);
assert.equal(calls,unchangedCalls);result=await noteOk();assert.match(result.text,/第 7 轮/);assert.match(result.text,/读取 \/work\/main\/README.md/);
assert.equal(noteRequests.at(-1).sources[0].kind,'tool');assert.equal(state(),afterRelation);
items=(await ok('document-proposals')).items;assert.equal(items.length,1);await ok('dismiss-document-proposal',{proposalId:items[0].id});
emit('turn/start',{turn:8},80);emit('assistant/message',{message:{role:'assistant',content:[{type:'text',text:'main 负责订单接入。'}]}},81);
emit('tool/call',{turn:8,step:1,callId:'failed-8',name:'read',arguments:JSON.stringify({path:doc})},82);
emit('tool/result',{turn:8,step:1,message:{id:'failed-result',role:'tool',toolCallId:'failed-8',source:{kind:'tool',callId:'failed-8'},isError:true,content:[{type:'text',text:'main 负责订单接入。'}]}},83,session,'append');finish(8);
unchangedCalls=calls;await preStep({agent},()=>{});assert.equal(calls,unchangedCalls);result=await noteOk();assert.match(result.text,/第 7 轮/);
items=(await ok('document-proposals')).items;await ok('dismiss-document-proposal',{proposalId:items[0].id});
// Command write-permission and stale-file checks run before extraction/write.
policy={mode:'read-only',workspaceRoot:primary};unchangedCalls=calls;
assert.equal((await note()).kind,'error');assert.equal(calls,unchangedCalls);assert.equal(state(),afterRelation);
policy={mode:'workspace-write',workspaceRoot:primary};
editDuringNote=true;const changedNote=await note();assert.equal(changedNote.kind,'error');assert.match(changedNote.text,/提取期间已变化/);assert.match(state(),/人工并发修改/);editDuringNote=false;
assert.equal((await ok('document-proposals')).items.length,0);
// Manually-triggered tidy still reports after its separate plan/audit stages.
const awaitTidy=async()=>{
 for(let i=0;i<150;i++) {const s=await ok('documents');if(s.maintenance?.state!=='running')return s;await new Promise(r=>setImmediate(r));}
 throw new Error('tidy fixture did not finish');
};
await ok('compact-workspace',{allowUnmanagedRewrite:true});let status=await awaitTidy();
assert.equal(status.maintenance.state,'completed',JSON.stringify(status.maintenance));assert.ok(status.maintenance.report);
assert.ok(state().includes('主项目有入口清单，可以辅助定位'));assert.equal(files.get(legacyBackup),untouchedBackup);assert.equal(scanManagedBlocks(state()).issues.length,0);
assert.equal('backupAvailable' in status,false);assert.equal('documentVersion' in status,false);
// Knowledge metadata must remain usable after tidy; only a later command extracts.
begin(9,'main 负责财务。');finish(9);unchangedCalls=calls;await preStep({agent},()=>{});assert.equal(calls,unchangedCalls);
await noteOk();items=(await ok('document-proposals')).items;assert.ok(items[0].conflicts.length);
await ok('dismiss-document-proposal',{proposalId:items[0].id});
// The removed restore operation and all backup/history alternatives stay absent.
const current=state();const removedRestore=await run('restore-workspace-backup',{expectedVersion:'outdated'});
assert.equal(removedRestore.kind,'error');assert.match(removedRestore.text,/未知工作区操作/);assert.equal(state(),current);
rejectAudit=true;const original=state();await ok('compact-workspace',{allowUnmanagedRewrite:true});status=await awaitTidy();assert.equal(status.maintenance.state,'failed');assert.equal(state(),original);rejectAudit=false;
failWrite=true;await ok('compact-workspace',{allowUnmanagedRewrite:true});status=await awaitTidy();assert.equal(status.maintenance.state,'failed');assert.match(status.maintenance.reason,/正文写入失败/);assert.equal(state(),original);failWrite=false;
editDuringTidy=true;await ok('compact-workspace',{allowUnmanagedRewrite:true});status=await awaitTidy();assert.equal(status.maintenance.state,'failed');assert.match(state(),/并发人工编辑/);editDuringTidy=false;
// A bounded read must never be mistaken for the complete file during tidy.
const completeBefore=files.get(doc),callsBeforeSize=calls,writesBeforeSize=changes.length;
truncateTidyRead=true;await ok('compact-workspace',{allowUnmanagedRewrite:true});status=await awaitTidy();assert.equal(status.maintenance.state,'failed');assert.match(status.maintenance.reason,/完整读取|读取期间|哈希/);assert.equal(calls,callsBeforeSize);assert.equal(changes.length,writesBeforeSize);truncateTidyRead=false;
files.set(doc,{text:'x'.repeat(128*1024+1),version:String(++version)});
await ok('compact-workspace',{allowUnmanagedRewrite:true});status=await awaitTidy();assert.equal(status.maintenance.state,'failed');assert.match(status.maintenance.reason,/128 KiB|读取上限|完整读取/);assert.equal(calls,callsBeforeSize);assert.equal(changes.length,writesBeforeSize);
files.set(doc,{...completeBefore,version:String(++version)});
assert.ok(changes.every(p=>p===doc));assert.equal(files.get(legacyBackup),untouchedBackup);
assert.deepEqual([...files.keys()].sort(),[primary+'/README.md',primary+'/package.json',extra+'/package.json',doc,legacyBackup].sort(),'no backup or historical sidecar created');
policy={mode:'read-only',workspaceRoot:primary};await preStep({agent},()=>{});assert.match(context.text({agent}),/快速导航/);
assert.equal((await run('generate-document',{path:primary})).kind,'error');
console.log('PASS: command-only completed-turn extraction, session isolation, pending-before-confirmation, local update/conflict, audited tidy and no backup/history');
