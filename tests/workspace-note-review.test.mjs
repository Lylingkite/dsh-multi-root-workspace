import assert from 'node:assert/strict';
import {knowledgeSources,validateKnowledgeCandidates,reviewKnowledgeCandidates,extractCandidates,planKnowledgeUpdate} from '../workspace-knowledge.js';
import {wrapManagedBlock,scanManagedBlocks} from '../documentation-patch.js';
const projects=[{id:'p-etms',name:'etms'},{id:'p-gateway',name:'etmsGateway'}];
const definite='etms 对弃审有后置处理。',question='etms 是否在弃审后通知下游？',passive='etms 被 etmsGateway 调用。';
const turn={turn:7,messages:[{role:'user',source:{kind:'user'},seq:70,text:definite+question+passive}]};
const source=knowledgeSources(turn)[0];
const fact={kind:'business',projectId:'p-etms',topic:'弃审后置处理',quote:definite,evidenceIds:[source.id]};
const uncertain={...fact,topic:'弃审下游通知',quote:question};
const bad={...fact,topic:'编造后置',quote:'etms 已自动删除全部订单。'};
const relationship={...fact,kind:'relationship',relatedId:'p-gateway',topic:'接口调用',quote:passive};
assert.throws(()=>validateKnowledgeCandidates({candidates:[fact,uncertain]},turn,projects),/疑问/,'reproduces the old batch abort');
const rows=reviewKnowledgeCandidates({candidates:[fact,uncertain,bad,relationship]},turn,projects);
assert.equal(rows.length,3);assert.deepEqual(rows.map(r=>r.kind),['business','pending','pending']);
assert.equal(rows[0].text,definite);assert.equal(rows[1].text,question);assert.equal(rows[2].text,passive);
assert.equal(rows[2].relatedId,null,'do not retain or invent a directed relationship on downgrade');
assert.deepEqual(rows.warnings.map(w=>[w.index,w.action]),[[2,'downgraded'],[3,'skipped'],[4,'downgraded']]);
assert.equal(rows[1].evidence[0].turn,7);assert.equal(rows[1].evidence[0].quote,question);assert.equal(rows[1].status,'待核实');assert.match(rows[1].reviewReason,/疑问/);
const forged=reviewKnowledgeCandidates({candidates:[{...uncertain,evidenceIds:['fake-source']},fact]},turn,projects);
assert.equal(forged.length,1);assert.equal(forged[0].kind,'business');assert.equal(forged.warnings[0].action,'skipped');assert.match(forged.warnings[0].reason,/真实来源/);
const missingQuote=reviewKnowledgeCandidates({candidates:[{...uncertain,quote:'etms 是否已经把虚构功能上线？'}]},turn,projects);assert.equal(missingQuote.length,0);assert.match(missingQuote.warnings[0].reason,/原文/);
const unrelated=reviewKnowledgeCandidates({candidates:[{...fact,projectId:'outside'},fact]},turn,projects);assert.equal(unrelated.length,1);assert.match(unrelated.warnings[0].reason,/未知项目/);
const unknownOwner=reviewKnowledgeCandidates({candidates:[{...uncertain,projectId:'outside'}]},turn,projects);assert.equal(unknownOwner.length,1);assert.equal(unknownOwner[0].projectId,null);assert.equal(unknownOwner[0].kind,'pending');
assert.throws(()=>reviewKnowledgeCandidates({candidates:Array(9).fill(fact)},turn,projects),/格式/);
assert.throws(()=>reviewKnowledgeCandidates({candidates:'invalid'},turn,projects),/格式/);
const doc=wrapManagedBlock('workspace','workspace','# 工作区\n\n## 快速导航\n先看 etms。\n\n## 项目与目录索引\n\n### etms\n\n已有原文。\n\n### etmsGateway\n\n网关原文。\n\n## 跨项目关系\n\n## 待核实索引\n');
assert.equal(planKnowledgeUpdate(doc,rows,projects).changed,false,'downgrade does not grant write consent');
const plan=planKnowledgeUpdate(doc,rows,projects,{kind:'user-confirmation',candidateIds:rows.map(r=>r.id)});
assert.equal(plan.changed,true);assert.ok(plan.text.indexOf(definite)<plan.text.indexOf('### etmsGateway'));
// Leads stay reviewable in the UI but are never persisted into the document.
assert.equal(plan.text.includes(question),false,'a question is not written as a permanent entry');
assert.equal(plan.text.includes(passive),false,'an ambiguous relationship is not written');
assert.ok(!plan.text.includes(bad.quote));assert.equal(scanManagedBlocks(plan.text).issues.length,0);
const llm={listProviders:()=>[{id:'r'}],async *stream(){yield {type:'text-delta',text:JSON.stringify({candidates:[uncertain,bad,fact]})};yield {type:'finish',reason:{kind:'stop'}};}};
const extracted=await extractCandidates(llm,'r/m',projects,turn,doc);assert.equal(extracted.length,2);assert.equal(extracted.warnings.length,2);assert.equal(extracted.find(r=>r.kind==='business').text,definite);
console.log('PASS: one uncertain candidate no longer aborts the batch; questions and passive relations stay reviewable as leads but are never persisted, fabricated rows skip with diagnostics and confirmation stays mandatory');

// Still only called from the command. Even a misbehaving planner cannot
// present these common task/log/plan snippets as confirmed functionality.
{
 const texts=['etms 已新增销售运单导出入口。','请帮我检查 etms 的导出入口。','方案草案：etms 支持一键对账。','待核实：etms 对账时调用 etmsGateway。','etms 改为在主表更新前执行弃审后置处理。'];
 const window={turn:8,messages:texts.map((text,i)=>({role:'user',source:{kind:'user'},seq:i+1,text})),evidence:[{kind:'tool',success:true,seq:20,path:'logs/etms.log',text:'etms 导出完成。'}]};
 const src=knowledgeSources(window),candidate=(i,quote=src[i].text)=>({...fact,topic:'候选'+i,quote,evidenceIds:[src[i].id]});
 const checked=reviewKnowledgeCandidates({candidates:[candidate(0),candidate(1),candidate(2),candidate(2,'etms 支持一键对账。'),candidate(3),candidate(4),candidate(5)]},window,projects);
 assert.deepEqual(checked.map(c=>[c.kind,c.text]),[['business',texts[0]],['pending',texts[2]],['pending',texts[3]],['business',texts[4]]]);
 assert.deepEqual(checked.warnings.filter(w=>w.action==='skipped').map(w=>w.index),[2,4,7]);
 // Leads remain reviewable but only settled facts reach the pending-write list.
 assert.deepEqual(planKnowledgeUpdate(doc,checked,projects).needsConfirmation.map(c=>c.id),checked.filter(c=>c.kind!=='pending').map(c=>c.id));
}
console.log('PASS: durable new features and changed behavior reviewable; log/task noise and stripped proposal qualifiers skipped; explicit uncertain leads never accepted as implemented');
