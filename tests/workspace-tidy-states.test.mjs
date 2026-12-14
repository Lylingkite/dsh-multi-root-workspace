import assert from 'node:assert/strict';
import {invariantTokens,tidyWorkspaceDocument} from '../workspace-tidy.js';
import {makeBlock,scanManagedBlocks} from '../documentation-patch.js';
const states=s=>invariantTokens(s).filter(t=>t.startsWith('[状态·')).sort();
assert.deepEqual(states('运行日志（未读、未核实）。'),states('运行日志：尚未核实，内容未读取。'));
assert.deepEqual(states('内容已读、未核实。'),states('内容已经读取，待核实。'));
assert.deepEqual(states('未确认内容。'),states('有待确认的内容。'));
assert.deepEqual(states('未验证内容。'),states('尚待验证的内容。'));
assert.notDeepEqual(states('未核实。'),states('未验证。'),'do not assume different verification concepts are synonyms');
for(const s of ['不能视为已核实的运行行为。','没有已核实的内容。','并非已经确认。','仅当已确认时才执行。','未见已核实记录。']){
 assert.equal(states(s).length,0,'a negated or hypothetical positive is not affirmative: '+s);
 assert.ok(invariantTokens(s).some(t=>!t.startsWith('[状态·')),'the original whole constraint stays protected');
}
assert.ok(invariantTokens('未读，且仅当已确认时才执行。').includes('仅当已确认时才执行'));
assert.ok(states('用户已经确认。').includes('[状态·确认来源=用户]'));
assert.ok(!states('已经确认。').includes('[状态·确认来源=用户]'));
const projects=[{name:'亚荣'}];
const document=source=>makeBlock({projectId:'p-main',sectionKey:'workspace',content:'# 工作区\n\n## 项目与目录索引\n\n### 亚荣\n\n'+source+'\n'});
function model(output,{rejectBindings=false}={}){
 const calls=[];
 return {calls,listProviders:()=>[{id:'test'}],async*stream(req){
  const p=JSON.parse(req.messages[0].content[0].text);calls.push(p);
  const result=p.sources?{groups:p.sources.map(s=>({sourceIds:[s.id],text:output+'\n',targetProject:null}))}:{groups:p.groups.map(g=>({id:g.id,verdict:rejectBindings?'reject':'equivalent',ownershipValid:true,missing:[],added:[],reason:rejectBindings?'unread state attached to wrong file':'same exact subject and state',mappings:g.sources.map(s=>({sourceId:s.id,sourceQuote:s.text,outputQuote:g.output}))}))};
  if(!p.sources){assert.match(req.system,/SAME file\/entity/);assert.match(req.system,/matching bag of words is NOT enough/);}
  yield {type:'text-delta',text:JSON.stringify(result)};yield {type:'finish',reason:{kind:'stop'}};
 }};
}
const run=(m,source)=>tidyWorkspaceDocument(m,'test/model',document(source),{projects});
const log='`logs/etms_log_20261121-0.log`';
for(const [source,output]of[
 [log+'：运行日志（未读、未核实）。',log+' 是运行日志，尚未核实，内容未读取。'],
 [log+'：运行日志（未读、未核实）。','运行日志位于 '+log+'，内容尚未读取、待核实。'],
 [log+' 内容已读、未核实。',log+' 内容已读取，待核实。'],
 [log+' 来源已确认。',log+' 来源已经确认。'],
 ['用户确认 '+log+' 为运行日志。',log+' 为运行日志，已由用户确认。'],
]){const m=model(output),out=await run(m,source);assert.ok(out.text.includes(output));assert.equal(m.calls.length,2);assert.equal(out.report.auditedGroups,1);assert.equal(scanManagedBlocks(out.text).issues.length,0);}
for(const [source,output]of[
 [log+' 未读、未核实。',log+' 已读取、已核实。'],
 [log+' 未读、未核实。',log+' 待核实。'],
 [log+' 未读、未核实。',log+' 未读。'],
 [log+' 已核实。',log+' 待核实。'],
 ['用户确认 '+log+' 为运行日志。',log+' 来源已确认。'],
 [log+' 不能视为已核实。',log+' 已核实。'],
 ['仅当已确认时才读取 '+log+'。','可以读取 '+log+'。'],
]){const m=model(output);await assert.rejects(run(m,source),/丢失|原文没有/);assert.equal(m.calls.length,1,'real state/qualification changes are blocked before audit or write');}
// Same states and same paths are not enough: all rewrites must still undergo
// the independent subject/scope audit. A swapped binding is never auto-kept.
const original='`A.log` 已读；`B.log` 未读。',swapped='`A.log` 未读；`B.log` 已读。';
assert.deepEqual(states(original),states(swapped));
const wrong=model(swapped,{rejectBindings:true});await assert.rejects(run(wrong,original),/独立语义审计未通过/);assert.equal(wrong.calls.length,2);
console.log('PASS: explicit state aliases tolerate parentheses/order and equivalent wording, retain user provenance/conditions, reject real promotions/omissions, and independently audit file-to-state binding');
