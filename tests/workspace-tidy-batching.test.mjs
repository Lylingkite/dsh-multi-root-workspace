import assert from 'node:assert/strict';
import {tidyWorkspaceDocument} from '../workspace-tidy.js';
import {apply} from '../index.js';
import {makeBlock,scanManagedBlocks} from '../documentation-patch.js';
const projects=[{name:'主项目'}];
const paragraphs=Array.from({length:18},(_,i)=>'职责是定位入口。\n本节用于定位入口。'+('说明该入口的职责。'.repeat(45))+' `entry_'+i+'`  \r\n');
const doc='\uFEFF人工前言。  \r\n'+makeBlock({projectId:'p-main',sectionKey:'workspace',eol:'\r\n',content:'# 工作区\r\n\r\n## 项目与目录索引\r\n\r\n### 主项目\r\n\r\n'+paragraphs.join('\r\n')})+'\r\n人工尾注。  \r\n';
const abortWait=signal=>new Promise((resolve,reject)=>{const timer=setTimeout(()=>reject(Error('abort signal ignored')),100);const abort=()=>{clearTimeout(timer);reject(signal.reason)};if(signal.aborted)abort();else signal.addEventListener('abort',abort,{once:true})});
function model({rewrite=false,timeoutPhase,providerTimeoutAt=0,badAudit=0,badPlan,controller}={}){
 const calls=[],auditIds=[];let auditCalls=0;
 return {calls,auditIds,listProviders:()=>[{id:'test'}],async *stream(req){
  const p=JSON.parse(req.messages[0].content[0].text);calls.push({p,req});assert.equal(req.tools,undefined);assert.equal(req.sessionId,undefined);
  if(controller){controller.abort(new DOMException('user cancel','AbortError'));throw controller.signal.reason;}
  if(providerTimeoutAt===calls.length)throw new DOMException('The operation was aborted due to timeout','TimeoutError');
  if(timeoutPhase===p.task){await abortWait(req.signal);return;}
  let out;
  if(p.task==='Plan workspace tidy'){
   assert.ok(p.sources.length<=12);assert.ok(p.sources.reduce((n,s)=>n+s.text.length,0)<=3600);
   out={groups:p.sources.map(s=>rewrite?{sourceIds:[s.id],text:s.text.replace('职责是定位入口。\r\n本节用于定位入口。','本节职责是定位入口。'),targetProject:null}:{sourceIds:[s.id],action:'keep',targetProject:null})};
   badPlan?.(out,p,calls.length);
  }else{
   auditCalls++;assert.match(req.system,/SHORT verbatim receipts/);assert.ok(p.groups.reduce((n,g)=>n+g.output.length+g.sources.reduce((v,s)=>v+s.text.length,0),0)<=8000);
   out={groups:p.groups.map(g=>{auditIds.push(g.id);return {id:g.id,verdict:'equivalent',ownershipValid:true,missing:[],added:[],reason:'full source reviewed',mappings:g.sources.map(s=>({sourceId:s.id,sourceQuote:s.text.slice(0,80),outputQuote:g.output.slice(0,80)}))}})};
   if(badAudit===auditCalls)out.groups[0].verdict='reject';
  }
  yield {type:'text-delta',text:JSON.stringify(out)};yield {type:'finish',reason:{kind:'stop'}};
 }};
}
const run=(m,options={})=>tidyWorkspaceDocument(m,'test/model',doc,{projects,...options});
{
 const m=model(),progress=[];const out=await run(m,{onProgress:p=>progress.push(p)});
 assert.equal(out.text,doc,'keep must preserve every original byte, BOM, CRLF and trailing spaces');assert.equal(out.report.auditedGroups,0);assert.equal(out.report.unchangedGroupsVerified,18);assert.equal(out.report.auditingBatches,0);
 assert.ok(out.report.planningBatches>=2);assert.equal(m.calls.length,out.report.planningBatches);assert.ok(m.calls.every(c=>c.p.task==='Plan workspace tidy'));assert.equal(progress.at(-1).phase,'validating');
}
{
 const m=model({rewrite:true}),progress=[];const out=await run(m,{onProgress:p=>progress.push(p)});
 assert.equal(out.report.auditedGroups,18);assert.equal(new Set(m.auditIds).size,18);assert.ok(out.report.auditingBatches>=2);assert.equal(scanManagedBlocks(out.text).issues.length,0);assert.ok(out.text.includes('本节职责是定位入口。'));assert.ok(out.text.startsWith('\uFEFF人工前言。  \r\n'));assert.ok(out.text.endsWith('人工尾注。  \r\n'));
 assert.equal(progress.filter(p=>p.phase==='planning').length,out.report.planningBatches);assert.equal(progress.filter(p=>p.phase==='auditing').length,out.report.auditingBatches);
}
await assert.rejects(run(model({rewrite:true,badAudit:2})),/独立语义审计/);
await assert.rejects(run(model({badPlan:r=>{r.groups[0].text='cannot override keep'}})),/原样保留指令/);
await assert.rejects(run(model({badPlan:r=>r.groups.pop()})),/未映射/);
await assert.rejects(run(model({badPlan:(r,p,n)=>{if(n>1)r.groups[0].sourceIds=['u0']}})),/本批以外/);
for(const [timeoutPhase,phase] of [['Plan workspace tidy','整理计划'],['Audit workspace tidy independently','独立审计']]){
 const m=model({rewrite:true,timeoutPhase});await assert.rejects(run(m,{timeoutMs:5}),e=>e.message.includes(phase)&&e.message.includes('第 1/')&&e.message.includes('超时')&&e.message.includes('test/model'));
}
const controller=new AbortController();await assert.rejects(run(model({controller}),{signal:controller.signal}),e=>e.name==='AbortError'&&!e.message.includes('超时'));
const large=makeBlock({projectId:'p-main',sectionKey:'workspace',content:'# W\n## 项目与目录索引\n### 主项目\n'+('长'.repeat(3601))+'\n'});const noCalls=model();await assert.rejects(tidyWorkspaceDocument(noCalls,'test/model',large,{projects}),/分批上限/);assert.equal(noCalls.calls.length,0);
// Real command queue: a provider timeout after a successful planning batch must
// retain the whole original file. There are no intermediate per-batch writes.
let writes=0,command,text=doc;const fs={listDir:async()=>[],sandboxMode:'workspace-write',resolve:async p=>p,processPath:p=>p,contains:(a,b)=>a===b||b.startsWith(a+'/'),lstat:async p=>p==='/work/main'?{type:'directory'}:p==='/work/main/DSH-WORKSPACE.md'?{type:'file'}:undefined,stat:async p=>p==='/work/main'?{type:'directory'}:p==='/work/main/DSH-WORKSPACE.md'?{type:'file',size:Buffer.byteLength(text),version:'v1'}:undefined,readBytes:async()=>Buffer.from(text),writeText:async()=>{writes++;}};
const llm=model({providerTimeoutAt:2}),agent={id:'main',session:{header:{cwd:'/work/main'}},ctx:{fs,sandboxPolicy:{resolve:()=>({mode:'workspace-write',workspaceRoot:'/work/main'})}}},workspace={id:'w',path:'/work/main',sessionIds:['main']};
// The host project heading is the actual root basename for this fixture.
text=doc.replace('### 主项目','### main');const fixed=scanManagedBlocks(text).blocks[0];text='\uFEFF人工前言。  \r\n'+makeBlock({projectId:fixed.projectId,sectionKey:fixed.sectionKey,content:fixed.content,eol:'\r\n'})+'\r\n人工尾注。  \r\n';const original=text;
apply({fiber:{entry:{}},fs,subprocess:{},workingDirectory:{get:()=>'/work/main'},agentPresets:{presetForSession:()=> 'standard'},workspaceRegistry:{get:()=>workspace,list:()=>[workspace]},configEditor:{},get:n=>n==='llm'?llm:undefined,systemPrompt:{section(){},context(){},getSectionOrder:()=>0},commands:{register:c=>{if(c.name==='workspace-folders')command=c}},tools:{register(){}},effect:f=>f(),on(){},provide(){}},{workspaces:{w:{primary:'/work/main',roots:[]}},documentModel:'test/model'});
const call=async action=>{const r=await command.handler({agent,rawInput:JSON.stringify({action,workspaceId:'w'})});assert.equal(r.kind,'success',r.text);return JSON.parse(r.text)};
await call('compact-workspace');let status;for(let i=0;i<30;i++){status=await call('document-operation-status');if(status.maintenance?.state!=='running')break;await new Promise(resolve=>setImmediate(resolve));}
assert.equal(status.maintenance.state,'failed');assert.match(status.maintenance.reason,/整理计划 第 2\//);assert.equal(status.maintenance.progress.phase,'planning');assert.equal(status.maintenance.progress.batch,2);assert.equal(writes,0);assert.equal(text,original);assert.equal(llm.calls.length,2,'do not automatically retry');
console.log('PASS: bounded tidy batches, compact keep instructions with byte-exact retention, complete independent audit of every rewrite, phase-specific timeout/cancel, progress and zero partial writes/retries');
