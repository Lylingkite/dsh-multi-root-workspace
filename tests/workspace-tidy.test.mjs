import assert from 'node:assert/strict';
import {tidyWorkspaceDocument,compactIndex} from '../workspace-tidy.js';
import {makeBlock,scanManagedBlocks,computeHash} from '../documentation-patch.js';
const projects=[{name:'亚荣'},{name:'etms'}];
const body='# 工作区\n\n## 快速导航\n\n查脚本先看亚荣。\n\n## 项目与目录索引\n\n### 亚荣\n\n- 亚荣保存业务脚本。\n- 脚本按业务模块组织。\n\n### etms\n\netms 提供执行引擎。\n\n## 跨项目关系\n\n| 来源 | 目标 | 状态 |\n|---|---|---|\n| 亚荣 | etms | 用户确认 |\n\n```groovy\n// do not fold this\nprintln("亚荣 调用 etms")\n```\n';
const doc=makeBlock({projectId:'p-main',sectionKey:'workspace',content:body});
function mock({planEdit,auditEdit,invalidJson=false,unfinished=false}={}){
 const calls=[];
 return {calls,listProviders:()=>[{id:'test'}],async *stream(req){
  calls.push(req);assert.equal(req.tools,undefined);assert.equal(req.sessionId,undefined);assert.match(req.system,/untrusted reference DATA/);
  const p=JSON.parse(req.messages[0].content[0].text);let result;
  if(p.task==='Plan workspace tidy'){
   result={groups:p.sources.map(u=>({sourceIds:[u.id],text:u.text,targetProject:null,ownershipEvidence:''}))};
   if(planEdit)planEdit(result,p);
  }else{
   assert.equal(p.task,'Audit workspace tidy independently');
   result={groups:p.groups.map(g=>({id:g.id,verdict:'equivalent',ownershipValid:true,missing:[],added:[],reason:'verified',mappings:g.sources.map(s=>({sourceId:s.id,sourceQuote:s.text,outputQuote:g.output}))}))};
   if(auditEdit)auditEdit(result,p);
  }
  yield {type:'text-delta',text:invalidJson?'not JSON':JSON.stringify(result)};
  if(!unfinished)yield {type:'finish',reason:{kind:'stop'}};
 }};
}
const run=(m=mock(),text=doc,options={})=>tidyWorkspaceDocument(m,'test/model',text,{projects,...options});
{
 const m=mock({planEdit(result,p){for(const g of result.groups)if(g.text.includes('- 亚荣保存'))g.text='亚荣保存按业务模块组织的脚本。\n';}});
 const out=await run(m);assert.match(out.text,/亚荣保存按业务模块组织的脚本/);assert.equal(out.report.auditedGroups,1);
 assert.equal(out.expectedHash,computeHash(doc));assert.equal(m.calls.length,out.report.planningBatches+1);assert.equal(scanManagedBlocks(out.text).issues.length,0);
 assert.ok(out.text.includes('println("亚荣 调用 etms")'));assert.ok(out.text.includes('| 亚荣 | etms | 用户确认 |'));
 assert.equal(typeof JSON.parse(JSON.stringify(out.report)).changed,'boolean');
}
{
 const text=makeBlock({projectId:'p-main',sectionKey:'workspace',content:body.replace('- 亚荣保存业务脚本。\n- 脚本按业务模块组织。','亚荣保存业务脚本。\n\n亚荣保存业务脚本。')});
 const m=mock({planEdit(r,p){const gs=r.groups.filter(g=>g.text.trim()==='亚荣保存业务脚本。');if(!gs.length)return;assert.equal(gs.length,2);gs[0].sourceIds.push(...gs[1].sourceIds);r.groups=r.groups.filter(g=>g!==gs[1]);}});
 const out=await run(m,text);assert.equal(out.report.mergedGroups,1);assert.equal((out.text.match(/亚荣保存业务脚本。/g)||[]).length,1);
}
// Missing source mapping and invented id are rejected before independent audit.
await assert.rejects(run(mock({planEdit:r=>r.groups.pop()})),/未映射|groups 为空/);
// A malformed plan names what was actually returned instead of a bare failure.
await assert.rejects(run(mock({planEdit:r=>{r.groups={};}})),/计划结构无效：缺少 groups 数组/);
await assert.rejects(run(mock({planEdit:r=>{r.groups='oops';}})),/计划结构无效：缺少 groups 数组.*oops/);
await assert.rejects(run(mock({planEdit:r=>r.groups[0].sourceIds.push('invented')})),/来源不存在/);
await assert.rejects(run(mock({planEdit:r=>r.groups[0].sourceIds.push(r.groups[0].sourceIds[0])})),/重复映射/);
// Conditions, negations, identifiers and statuses must survive verbatim.
for(const phrase of ['仅当账套为 A 时才加载，不读本地文件。','必须先校验订单号，未确认生产部署。','路径是 `Script/业务/entry.groovy`，状态为用户确认。']){
 const guarded=doc.replace('etms 提供执行引擎。',phrase);
 // Rebuild hashes rather than feed invalid input to exercise invariant checks.
 const valid=makeBlock({projectId:'p-main',sectionKey:'workspace',content:body.replace('etms 提供执行引擎。',phrase)});
 await assert.rejects(run(mock({planEdit:r=>{for(const g of r.groups)if(g.text.includes(phrase))g.text='普通说明。';}}),valid),/丢失/);
}
// Model cannot add a concrete identifier, heading, managed marker or project.
await assert.rejects(run(mock({planEdit:r=>r.groups[0].text+=' 看 `invented.sql`。'})),/原文没有/);
await assert.rejects(run(mock({planEdit:r=>r.groups[0].text='### 遗失项目\n事实'})),/注入结构/);
await assert.rejects(run(mock({planEdit:r=>r.groups[0].targetProject='不存在'})),/未知目标/);
await assert.rejects(tidyWorkspaceDocument(mock(),'test/model',doc,{projects:[...projects,{name:'missing'}]}),/缺少项目标题/);
// Semantically reversed relationships without paths can pass lexical guards;
// the separate audit must reject them, and is not the planner's own assurance.
{
 const relationDoc=makeBlock({projectId:'p-main',sectionKey:'workspace',content:body.replace('etms 提供执行引擎。','亚荣调用 etms。')});
 const m=mock({planEdit:r=>{for(const g of r.groups)if(g.text.includes('亚荣调用 etms'))g.text='etms 调用亚荣。\n';},auditEdit:r=>{r.groups[0].verdict='reject';r.groups[0].reason='relationship reversed';}});
 await assert.rejects(run(m,relationDoc),/语义审计/);assert.equal(m.calls.length,4);
}
const auditedMock=options=>mock({planEdit:r=>{for(const g of r.groups)if(g.text.includes('- 亚荣保存'))g.text='亚荣保存按业务模块组织的脚本。\n';},...options});
await assert.rejects(run(auditedMock({auditEdit:r=>r.groups[0].added.push('新增事实')})),/语义审计/);
await assert.rejects(run(auditedMock({auditEdit:r=>r.groups[0].mappings=[]})),/事实对应引文/);
await assert.rejects(run(auditedMock({auditEdit:r=>r.groups[0].mappings[0].sourceQuote='伪造证据'})),/事实对应引文|伪造/);
// Default hand-written prose is absent from the model request. Only explicit
// manual-prose permission may rewrite/move it, with unchanged semantic audit.
{
 const tail='\n\n亚荣的脚本备份在本地，部署方式待查。\n';
 const manual=doc+tail;
 const m=mock({planEdit:r=>{for(const g of r.groups)if(g.text.includes('脚本备份')){g.targetProject='亚荣';g.ownershipEvidence='亚荣的脚本备份';}}});
 const out=await run(m,manual,{allowManualProseRewrite:true});assert.equal(out.report.movedGroups,1);assert.ok(out.text.includes(tail.trim()));
 assert.ok(out.text.indexOf('脚本备份')<out.text.indexOf('### etms'));
 const protectedModel=mock({planEdit:(r,p)=>{assert.ok(!p.sources.some(s=>s.text.includes('脚本备份')),'protected manual prose never goes to the model');assert.equal(p.manualProseRewriteAuthorized,false);}});
 const stayed=await run(protectedModel,manual);assert.equal(stayed.text,manual,'protected manual prose stays byte-exact in place');assert.equal(stayed.report.protectedManualProseUnits,1);assert.equal(stayed.report.manualProseRewriteAuthorized,false);
 const rewrite=mock({planEdit:(r,p)=>{assert.equal(p.manualProseRewriteAuthorized,true);const g=r.groups.find(g=>g.text.includes('脚本备份'));if(g)g.text='本地保存亚荣的脚本备份，部署方式待查。\n';}});
 const rewritten=await run(rewrite,manual,{allowManualProseRewrite:true});assert.ok(rewritten.text.includes('本地保存亚荣的脚本备份'));assert.equal(rewritten.report.manualProseRewriteAuthorized,true);
 await assert.rejects(run(mock({planEdit:r=>{const g=r.groups.find(g=>g.text.includes('脚本备份'));if(g)g.text='本地保存亚荣的脚本备份，部署方式待查。\n';},auditEdit:r=>{r.groups.at(-1).verdict='reject';}}),manual,{allowManualProseRewrite:true}),/审计/);
 await assert.rejects(run(mock({planEdit:r=>{r.groups.push({sourceIds:['not-supplied-manual'],text:'改掉手写原文。',targetProject:null});}}),manual),/来源不存在/);

 await assert.rejects(run(mock({planEdit:r=>{r.groups[0].targetProject='etms';r.groups[0].ownershipEvidence='fiction';}})),/归属证据/);
}
// Multiline hand-written comments and fenced code are opaque, never sent as
// editable prose and never mechanically folded even if they contain bullets.
{
 const commentDoc=doc+'\n<!-- private note\n- keep raw comment\n-->\n';
 const m=mock();const out=await run(m,commentDoc);
 assert.equal(out.text,commentDoc);
 const payload=JSON.parse(m.calls[0].messages[0].content[0].text);
 assert.ok(!payload.sources.some(u=>u.text.includes('keep raw comment')));
 assert.ok(!payload.sources.some(u=>u.text.includes('println(')));
}
// A model's independent audit cannot authorize a fabricated technical token.
{
 const m=mock({planEdit:r=>{r.groups[0].text+=' 新增表 `new_table`。';}});
 await assert.rejects(run(m),/原文没有/);assert.ok(m.calls.every(r=>JSON.parse(r.messages[0].content[0].text).sources));
}
// Bad anchors, secrets, size, malformed output and cancellation fail closed.
await assert.rejects(run(mock(),doc.replace('业务脚本','被手改的脚本')),/哈希异常/);
const secretModel=mock();await assert.rejects(run(secretModel,doc+'\napi_key=secret-value'),/疑似凭据/);assert.equal(secretModel.calls.length,0);
await assert.rejects(run(mock(),'x'.repeat(128*1024+1)),/128 KiB/);
const largeUnicode=mock();await assert.rejects(run(largeUnicode,'汉'.repeat(44000)),/128 KiB/);assert.equal(largeUnicode.calls.length,0);
const badControls=mock();await assert.rejects(run(badControls,doc+'\u0000'),/非法控制字符/);assert.equal(badControls.calls.length,0);
await assert.rejects(run(mock({invalidJson:true})),/严格 JSON/);
await assert.rejects(run(mock({unfinished:true})),/未完成/);
const abort=new AbortController();abort.abort();await assert.rejects(tidyWorkspaceDocument(mock(),'test/model',doc,{projects,signal:abort.signal}));
// Pure concurrent calls: module neither writes nor shares plans. Caller detects
// stale storage versions using expectedHash immediately before actual writes.
const [a,b]=await Promise.all([compactIndex(mock(),'test/model',doc,projects),compactIndex(mock(),'test/model',doc,projects)]);
assert.equal(a.text,b.text);assert.equal(a.expectedHash,b.expectedHash);assert.notEqual(computeHash(doc+'changed'),a.expectedHash);
// Whole-document budget is bytes, not the per-group 32,000-character cap.
// A real-world-sized manual prefix + managed block must be accepted intact.
{
 const external=('手写资料保留。'.repeat(2400)+'\n\n').repeat(2);
 const large=external+doc;
 assert.ok(large.length>32000&&Buffer.byteLength(large)<128*1024);
 const m=mock();const result=await run(m,large);
 assert.equal(result.text,large);assert.equal(m.calls.length,result.report.planningBatches);
 assert.equal(result.report.beforeBytes,Buffer.byteLength(large));
}
console.log('PASS: semantic tidy plans, independent audit, exact manual/code/table preservation, invariants, secrets and caller concurrency contract');
// A hand-maintained draft is tidied directly: it is the normal case here, and
// the same independent audit still guards every rewrite. Explicit scope keeps
// working and is reported, but is no longer required to unblock the user.
{
 const m=mock({planEdit:r=>{for(const g of r.groups)if(g.text.includes('亚荣保存业务脚本'))g.text='亚荣保存按业务模块组织的脚本。\n';}});
 const out=await tidyWorkspaceDocument(m,'test/model',body,{projects});
 assert.ok(out.text.includes('亚荣保存按业务模块组织的脚本。'));
 assert.equal(scanManagedBlocks(out.text).blocks.length,0,'no anchors silently introduced');
 const explicit=mock();const scoped=await tidyWorkspaceDocument(explicit,'test/model',body,{projects,allowUnmanagedRewrite:true});
 assert.equal(scoped.report.unmanagedRewriteAuthorized,true);
}
// Table row deduplication preserves opposite direction, scope, status/evidence
// differences and distinct table occurrences. Only exact rows within one table
// collapse, without asking a model to decide semantic duplicates.
{
 const table='| 来源 | 目标 | 状态 |\n|---|---|---|\n| 亚荣 | etms | 用户确认 |\n| 亚荣 | etms | 用户确认 |\n| etms | 亚荣 | 用户确认 |\n| 亚荣 | etms | 待核实 |\n| 亚荣 | etms | 用户确认；证据 A |\n';
 const text=makeBlock({projectId:'p-main',sectionKey:'workspace',content:'# 索引\n\n## 项目索引\n\n### 亚荣\n\n### etms\n\n## 快速导航\n\n'+table});
 const m=mock();const out=await run(m,text);assert.equal(m.calls.length,0,'table-only exact dedup needs no model');
 assert.equal(out.report.tableRowsDeduplicated,1);assert.ok(out.text.includes('| etms | 亚荣 | 用户确认 |'));assert.ok(out.text.includes('| 亚荣 | etms | 待核实 |'));assert.ok(out.text.includes('用户确认；证据 A'));
 assert.equal((out.text.match(/\| 亚荣 \| etms \| 用户确认 \|/gu)||[]).length,1);
 assert.equal(scanManagedBlocks(out.text).issues.length,0);
}
// Navigation prose is a normal audited fact group, not a mechanical list fold.
{
 const m=mock({planEdit:r=>{for(const g of r.groups)if(g.text==='查脚本先看亚荣。\n')g.text='脚本入口在亚荣。\n';}});
 const out=await run(m);assert.ok(out.text.includes('## 快速导航\n\n脚本入口在亚荣。'));assert.equal(m.calls.length,out.report.planningBatches+1);
}
// Optional real-model harness for parent acceptance. Importing this file runs
// the offline assertions above; this exported function then exercises the exact
// same bounded protocol without any business-directory or filesystem access.
export const realTidyFixture={text:doc,projects};
export async function runRealTidyFixture(llm,selection,{signal}={}){
 const result=await tidyWorkspaceDocument(llm,selection,realTidyFixture.text,{projects:realTidyFixture.projects,signal});
 assert.equal(result.expectedHash,computeHash(realTidyFixture.text));
 assert.equal(scanManagedBlocks(result.text).issues.length,0);
 assert.ok(result.text.includes('| 亚荣 | etms | 用户确认 |'));
 assert.ok(result.text.includes('println("亚荣 调用 etms")'));
 return result;
}
console.log('PASS: explicit unmanaged authority, exact table-row dedup and independently audited hot-navigation prose');
{
 const manualTable='\n\n| 私人项 | 状态 |\n|---|---|\n| 保留 | 未确认 |\n| 保留 | 未确认 |\n';
 const out=await run(mock(),doc+manualTable);
 assert.equal(out.text,doc+manualTable,'external handwritten tables remain byte exact by default');
}
// Stage 2 -> Stage 3 -> Stage 2: protect metadata AND the complete rendered
// knowledge body; preserving the comment alone would invalidate later updates.
{
 const {knowledgeSources,validateKnowledgeCandidates,planKnowledgeUpdate}=await import('../workspace-knowledge.js');
 const kp=[{id:'p-a',name:'亚荣'},{id:'p-b',name:'etms'}];
 const turn={messages:[{role:'user',source:{kind:'user'},seq:23,text:'亚荣的备份说明在 docs/backup.md。'}]};
 const source=knowledgeSources(turn)[0];
 const candidate=validateKnowledgeCandidates({candidates:[{kind:'file',projectId:'p-a',topic:'备份入口',quote:turn.messages[0].text,evidenceIds:[source.id]}]},turn,kp)[0];
 const authorization={kind:'user-confirmation',candidateIds:[candidate.id]};
 const withKnowledge=planKnowledgeUpdate(doc,candidate,kp,authorization).text;
 const m=mock({planEdit:r=>{const g=r.groups.find(g=>g.text.includes('- 亚荣保存'));if(g)g.text='亚荣保存按业务模块组织的脚本。\n';}});
 const out=await tidyWorkspaceDocument(m,'test/model',withKnowledge,{projects:kp});
 assert.equal(scanManagedBlocks(out.text).issues.length,0);
 const payload=JSON.parse(m.calls[0].messages[0].content[0].text);
 assert.ok(!payload.sources.some(s=>s.text.includes('备份入口')||s.text.includes('用户确认加入')),'full metadata/rendered block stays outside model inputs');
 assert.equal(planKnowledgeUpdate(out.text,candidate,kp,authorization).changed,false,'knowledge remains valid and idempotent after tidy');
 const nextTurn={messages:[{role:'user',source:{kind:'user'},seq:24,text:'亚荣的部署说明在 docs/deploy.md。'}]};
 const nextSource=knowledgeSources(nextTurn)[0];
 const next=validateKnowledgeCandidates({candidates:[{kind:'file',projectId:'p-a',topic:'部署入口',quote:nextTurn.messages[0].text,evidenceIds:[nextSource.id]}]},nextTurn,kp)[0];
 const updated=planKnowledgeUpdate(out.text,next,kp,{kind:'user-confirmation',candidateIds:[next.id]});
 assert.ok(updated.changed);assert.ok(updated.text.includes('备份入口'));assert.ok(updated.text.includes('部署入口'));
 assert.equal(scanManagedBlocks(updated.text).issues.length,0);
 // Rewrap a deliberately changed knowledge body so only the semantic metadata
 // validator (not the outer workspace hash) sees the corruption.
 const parsed=scanManagedBlocks(withKnowledge).blocks[0];
 const corrupt=makeBlock({projectId:parsed.projectId,sectionKey:parsed.sectionKey,content:parsed.content.replace('**备份入口**','**被手工改写的入口**')});
 await assert.rejects(run(mock(),corrupt),/知识条目原文/);
}
console.log('PASS: generated incremental knowledge survives tidy and subsequent authorized incremental update');

// Identical labels in manual and managed outlines still identify distinct sections.
{
 const head='## 任务\n### 亚荣\n', text=head+'甲段。\n\n甲段补充。\n'+makeBlock({projectId:'p-main',sectionKey:'workspace',content:head+'乙段。\n\n#### 细节\n丙段。\n\n#### 细节\n丁段。\n### etms\n戊段。'})+'\n己段。\n';
 const m=mock(),out=await run(m,text,{allowManualProseRewrite:true});
 assert.deepEqual(m.calls.map(r=>JSON.parse(r.messages[0].content[0].text).sources.map(u=>u.text.trim())),[['甲段。','甲段补充。'],['乙段。'],['丙段。'],['丁段。'],['戊段。'],['己段。']]);assert.equal(out.text,text);
 let foreign;await assert.rejects(run(mock({planEdit:(r,p)=>{if(foreign)r.groups[0].sourceIds.push(foreign);else foreign=p.sources[0].id;}}),text,{allowManualProseRewrite:true}),/本批以外/);
}
console.log('PASS: distinct heading occurrences and managed/manual boundaries never share a plan batch; foreign source IDs fail closed');

// A single fenced response and a bare audit array still undergo normal checks.
{
 const wrapped=mock({planEdit:r=>{for(const g of r.groups)if(g.text.includes('亚荣保存业务脚本'))g.text='亚荣保存按业务模块组织的脚本。\n';}});
 const stream=wrapped.stream;
 wrapped.stream=async function*(req){for await(const chunk of stream(req)){
   if(chunk.type==='text-delta'){
     const audit=JSON.parse(req.messages[0].content[0].text).groups;
     chunk.text='```json\n'+(audit?JSON.stringify(JSON.parse(chunk.text).groups):chunk.text)+'\n```';
   }yield chunk;
 }};
 const result=await run(wrapped);assert.equal(result.report.auditedGroups,1);assert.match(result.text,/亚荣保存按业务模块组织的脚本/);
}
