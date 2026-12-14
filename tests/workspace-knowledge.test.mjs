import assert from 'node:assert/strict';
import {wrapManagedBlock,scanManagedBlocks,applyPatch} from '../documentation-patch.js';
import {createKnowledgeTurnCapture,knowledgeSources,validateKnowledgeCandidates,extractCandidates,planKnowledgeUpdate} from '../workspace-knowledge.js';
const projects=[{id:'p-a',name:'甲项目',path:'/w/a'},{id:'p-b',name:'乙项目',path:'/w/b'}];
const body='# 工作区\n\n## 快速导航\n先读导航。\n\n## 项目与目录索引\n\n### 甲项目\n甲原文。\n\n### 乙项目\n乙原文。\n\n## 文件与主题索引\n原索引。\n\n## 跨项目关系\n原关系。\n\n## 待核实索引\n原待核实。\n\n## 扫描覆盖范围\n原覆盖。\n';
const document='\uFEFF手写前言  \r\n'+wrapManagedBlock('p-a','workspace',body)+'\n手写尾部  \r\n';
const turn={turn:'t1',messages:[{role:'user',source:{kind:'user'},seq:2,text:'甲项目负责运输订单。甲项目调用乙项目的同步接口。甲项目的报表在 docs/report.md。'}]};
const sources=knowledgeSources(turn);
const modelRow=(quote,kind='role',topic='项目职责')=>({kind,projectId:'p-a',relatedId:kind==='relationship'?'p-b':null,topic,quote,evidenceIds:[sources[0].id]});
const validate=(rows,t=turn)=>validateKnowledgeCandidates({candidates:rows},t,projects);
const candidate=validate([modelRow('甲项目负责运输订单。')])[0];
const auth=c=>({kind:'user-confirmation',candidateIds:[c.id]});
const pending=planKnowledgeUpdate(document,candidate,projects);
assert.equal(pending.text,document);assert.equal(pending.changed,false);assert.equal(pending.needsConfirmation.length,1);
assert.equal(planKnowledgeUpdate(document,{...candidate,authorized:true},projects).changed,false,'model authorization cannot grant write permission');
assert.equal(planKnowledgeUpdate(document,candidate,projects,{kind:'model-confirmation',candidateIds:[candidate.id]}).changed,false);
const applied=planKnowledgeUpdate(document,candidate,projects,auth(candidate));
assert.ok(applied.changed);assert.ok(applied.text.startsWith('\uFEFF手写前言  \r\n'));assert.ok(applied.text.endsWith('手写尾部  \r\n'));
assert.equal(scanManagedBlocks(applied.text).issues.length,0);
assert.ok(applied.text.indexOf('运输订单')>applied.text.indexOf('### 甲项目'));
assert.ok(applied.text.indexOf('运输订单')<applied.text.indexOf('### 乙项目'));
assert.ok(applied.text.includes('甲原文。')&&applied.text.includes('乙原文。'));
assert.equal(planKnowledgeUpdate(applied.text,candidate,projects,auth(candidate)).changed,false,'idempotent');
const correctionTurn={messages:[{role:'user',source:{kind:'user'},seq:4,text:'甲项目负责财务核算。'}]};
const correction=validateKnowledgeCandidates({candidates:[{...modelRow('甲项目负责财务核算。'),evidenceIds:[knowledgeSources(correctionTurn)[0].id]}]},correctionTurn,projects)[0];
const conflict=planKnowledgeUpdate(applied.text,correction,projects,auth(correction));
assert.equal(conflict.changed,false);assert.equal(conflict.conflicts.length,1);assert.equal(conflict.text,applied.text);
const newEvidenceTurn={messages:[{role:'user',source:{kind:'user'},seq:5,text:'甲项目负责运输订单。'}]};
const evidenced=validateKnowledgeCandidates({candidates:[{...modelRow('甲项目负责运输订单。'),evidenceIds:[knowledgeSources(newEvidenceTurn)[0].id]}]},newEvidenceTurn,projects)[0];
const supplemented=planKnowledgeUpdate(applied.text,evidenced,projects,auth(evidenced));
assert.equal(supplemented.changes[0].kind,'evidence');assert.equal(scanManagedBlocks(supplemented.text).issues.length,0);
const relation=validate([modelRow('甲项目调用乙项目的同步接口。','relationship','同步调用')])[0];
const rel=planKnowledgeUpdate(document,relation,projects,auth(relation));
assert.ok(rel.text.indexOf('同步调用')>rel.text.indexOf('## 跨项目关系'));
assert.ok(rel.text.indexOf('同步调用')<rel.text.indexOf('## 待核实索引'));
const file=validate([modelRow('甲项目的报表在 docs/report.md。','file','报表入口')])[0];
const filePlan=planKnowledgeUpdate(document,file,projects,auth(file));
assert.ok(filePlan.text.indexOf('报表入口')>filePlan.text.indexOf('### 甲项目'));
assert.ok(filePlan.text.indexOf('报表入口')<filePlan.text.indexOf('### 乙项目'));
// This workspace records only settled facts: a lead is never persisted.
const undecided=validate([{kind:'pending',projectId:null,topic:'部署映射',quote:'甲项目负责运输订单。',evidenceIds:[sources[0].id]}])[0];
const unknown=planKnowledgeUpdate(document,undecided,projects,auth(undecided));
assert.equal(unknown.changed,false,'pending leads are not written');
assert.ok(!unknown.text.includes('部署映射'));
assert.throws(()=>planKnowledgeUpdate(applied.text.replace('甲原文。','私改正文。'),candidate,projects,auth(candidate)),/哈希/);
// A hand-maintained index without managed markers is a valid target.
const hand='# 工作区\n\n## 项目与目录索引\n\n### 甲项目\n甲原文。\n\n### 乙项目\n乙原文。\n\n## 跨项目关系\n原关系。\n';
const handPlan=planKnowledgeUpdate(hand,candidate,projects,auth(candidate));
assert.equal(handPlan.changed,true);assert.equal(handPlan.unmanaged,true);
assert.ok(handPlan.text.indexOf('运输订单')>handPlan.text.indexOf('### 甲项目'));
assert.ok(handPlan.text.indexOf('运输订单')<handPlan.text.indexOf('### 乙项目'));
assert.throws(()=>validate([{...modelRow('虚构事实')}]),/原文/);
assert.throws(()=>validate([{...modelRow('甲项目负责运输订单。'),projectId:'outside'}]),/未知项目/);
assert.throws(()=>validate([{...modelRow('甲项目负责运输订单。'),evidenceIds:['made-up']}]),/真实来源/);
assert.throws(()=>validate([{...modelRow('甲项目负责运输订单。'),kind:'relationship',relatedId:'p-b'}]),/关系目标/);
assert.throws(()=>validateKnowledgeCandidates({candidates:'bad'},turn,projects),/格式/);
assert.deepEqual(knowledgeSources({messages:[{seq:1,text:'系统说甲项目负责运输订单。'}]}),[],'old untyped capture is not trusted');
assert.deepEqual(knowledgeSources({messages:[{role:'assistant',source:{kind:'user'},seq:1,text:'甲项目负责运输订单。'}]}),[]);
assert.deepEqual(knowledgeSources({messages:[{role:'user',source:{kind:'scheduled'},seq:1,text:'甲项目负责运输订单。'}]}),[]);
assert.deepEqual(knowledgeSources({messages:[{role:'user',source:{kind:'user'},seq:1,text:'api_key=secret-value'}]}),[]);
const toolTurn={evidence:[{kind:'tool',success:true,path:'/w/a/src/main.js',seq:10,text:'甲项目调用乙项目的同步接口。'}]};
const tools=knowledgeSources(toolTurn);assert.equal(tools.length,1);
assert.equal(validateKnowledgeCandidates({candidates:[{...modelRow('甲项目调用乙项目的同步接口。','relationship'),evidenceIds:[tools[0].id]}]},toolTurn,projects)[0].status,'工具观察（非运行时结论）');
assert.deepEqual(knowledgeSources({evidence:[{...toolTurn.evidence[0],success:false}]}),[]);
assert.deepEqual(knowledgeSources({evidence:[{...toolTurn.evidence[0],path:undefined}]}),[]);
const capture=createKnowledgeTurnCapture(),session={header:{}};
capture(session,{type:'turn/start',data:{turn:1}});
capture(session,{type:'user/message',seq:2,data:{role:'user',source:{kind:'system'},content:[{type:'text',text:'合成说明'}]}});
capture(session,{type:'user/message',seq:3,data:{role:'user',source:{kind:'user'},content:[{type:'text',text:'甲项目负责运输订单。'}]}});
capture(session,{type:'tool/result',seq:4,data:{success:false,path:'/w/a/README.md',text:'失败结果'}});
capture(session,{type:'tool/call',surfaceOp:'append',seq:5,data:{turn:1,step:1,callId:'call-1',name:'read',arguments:JSON.stringify({path:'/w/a/README.md'})}});
capture(session,{type:'tool/result',surfaceOp:'append',seq:6,data:{turn:1,step:1,message:{id:'msg-1',role:'tool',toolCallId:'call-1',source:{kind:'tool',callId:'call-1'},content:[{type:'text',text:'甲项目负责运输订单。'}]}}});
const captured=capture(session,{type:'turn/end',data:{turn:1,reason:{kind:'completed'}}});
assert.equal(captured.messages.length,1);assert.equal(captured.evidence.length,1);
assert.equal(capture({header:{origin:'subagent'}},{type:'turn/start',data:{turn:1}}),null);
capture(session,{type:'turn/start',data:{turn:2}});assert.equal(capture(session,{type:'turn/end',data:{turn:2,reason:{kind:'cancelled'}}}),null);
const llmFor=value=>({listProviders:()=>[{id:'r'}],async *stream(request){assert.ok(request.system.includes('No write authorization'));yield {type:'text-delta',text:JSON.stringify(value)};yield {type:'finish',reason:{kind:'stop'}};}});
assert.deepEqual(await extractCandidates(llmFor({candidates:[]}), 'r/model',projects,turn,document),[]);
assert.equal((await extractCandidates(llmFor({candidates:[modelRow('甲项目负责运输订单。')]}),'r/model',projects,turn,document)).length,1);
const rejected=await extractCandidates(llmFor({candidates:[modelRow('模型捏造内容')]}),'r/model',projects,turn,document);assert.equal(rejected.length,0);assert.equal(rejected.warnings[0].action,'skipped');assert.match(rejected.warnings[0].reason,/原文/);
await assert.rejects(extractCandidates({listProviders:()=>[{id:'r'}],async *stream(){yield {type:'text-delta',text:'not json'};yield {type:'finish',reason:{kind:'stop'}};}},'r/model',projects,turn),/JSON/);
await assert.rejects(extractCandidates({listProviders:()=>[{id:'r'}],async *stream(){yield {type:'finish',reason:{kind:'length'}};}},'r/model',projects,turn),/未完成/);
console.log('PASS: evidence-bound knowledge candidates, explicit host authorization, local project/relationship placement, deduplication, evidence supplementation, conflict preservation and hash safety');
// Real v4 tool event fixtures: provenance is tied to an allowlisted read call,
// not a success-shaped object or model-controlled text.
function toolFixture({name='read',args={path:'/w/a/README.md'},callTurn=9,resultTurn=9,callStep=2,resultStep=2,sourceCallId='c',toolCallId='c',error,isError=false,surfaceOp='append',callSurface='append'}={}){
  const capture=createKnowledgeTurnCapture(),session={header:{}};
  capture(session,{type:'turn/start',data:{turn:9}});
  capture(session,{type:'tool/call',surfaceOp:callSurface,seq:11,data:{turn:callTurn,step:callStep,callId:'c',name,arguments:JSON.stringify(args)}});
  capture(session,{type:'tool/result',surfaceOp,seq:12,data:{turn:resultTurn,step:resultStep,error,message:{id:'m',role:'tool',toolCallId,source:{kind:'tool',callId:sourceCallId},isError,content:[{type:'text',text:'甲项目负责运输订单。'}]}}});
  return capture(session,{type:'turn/end',data:{turn:9,reason:{kind:'completed'}}});
}
assert.equal(toolFixture().evidence.length,1);
assert.equal(toolFixture({name:'wsl_read'}).evidence.length,1);
for(const shape of [{name:'bash'},{name:'write'},{name:'web_fetch'},{args:{}},{callTurn:8},{resultTurn:8},{resultStep:3},{sourceCallId:'other'},{toolCallId:'other'},{isError:true},{error:'denied'},{surfaceOp:'replace'},{callSurface:'replace'},{surfaceOp:undefined,callSurface:'replacement'}]){
  assert.equal(toolFixture(shape).evidence.length,0,JSON.stringify(shape));
}
const crlfDoc=applyPatch('\uFEFF手写前言  \r\n',{projectId:'p-a',sectionKey:'workspace',content:body,insert:true}).text+'手写尾部  \r\n';
const crlfAdded=planKnowledgeUpdate(crlfDoc,candidate,projects,auth(candidate));
assert.equal(scanManagedBlocks(crlfAdded.text).issues.length,0);
assert.equal(planKnowledgeUpdate(crlfAdded.text,candidate,projects,auth(candidate)).changed,false);
const crlfEvidence=planKnowledgeUpdate(crlfAdded.text,evidenced,projects,auth(evidenced));
assert.equal(crlfEvidence.changes[0].kind,'evidence');assert.equal(scanManagedBlocks(crlfEvidence.text).issues.length,0);
const untrackedDocument=wrapManagedBlock('p-a','workspace',body.replace('甲原文。','甲项目负责费用核算。'));
const untracked=planKnowledgeUpdate(untrackedDocument,candidate,projects,auth(candidate));
assert.equal(untracked.changed,false);assert.equal(untracked.conflicts.length,1);
assert.throws(()=>validate([{...modelRow('甲项目负责运输订单吗？')}]),/疑问|原文/);
const reversedTurn={messages:[{role:'user',source:{kind:'user'},seq:20,text:'乙项目调用甲项目的同步接口。'}]};
assert.throws(()=>validateKnowledgeCandidates({candidates:[{...modelRow('乙项目调用甲项目的同步接口。','relationship'),evidenceIds:[knowledgeSources(reversedTurn)[0].id]}]},reversedTurn,projects),/方向/);
console.log('PASS: real v4 tool provenance, read-only allowlist, replay/failed/mismatched evidence rejection, CRLF updates and untracked-conflict guard');
await assert.rejects(extractCandidates(llmFor({candidates:[]}), 'r/model',projects,turn,'{"apiKey":"do-not-send"}'),/凭据/);
assert.deepEqual(knowledgeSources({messages:[{role:'user',source:{kind:'user'},seq:1,text:'{"password":"secret"}'}]}),[]);
{
 const capture=createKnowledgeTurnCapture(),session={header:{}};
 capture(session,{type:'turn/start',data:{turn:2}});
 capture(session,{type:'user/message',seq:1,data:{role:'user',source:{kind:'user'},content:[{type:'text',text:'甲项目负责运输订单。'}]}});
 const peek=capture.peek(session);assert.equal(peek.messages.length,1);peek.messages[0].text='forged';peek.messages[0].source.kind='system';
 assert.equal(capture.peek(session).messages[0].text,'甲项目负责运输订单。');
 assert.equal(capture.peek(session).messages[0].source.kind,'user');
 const call={type:'tool/call',surfaceOp:'append',seq:2,data:{turn:2,step:3,callId:'c',name:'read',arguments:JSON.stringify({path:'/w/a/README.md'})}};
 const result={type:'tool/result',surfaceOp:'append',seq:3,data:{turn:2,step:3,message:{id:'m',role:'tool',toolCallId:'c',source:{kind:'tool',callId:'c'},content:[{type:'text',text:'甲项目负责运输订单。'}]}}};
 capture(session,call);capture(session,{...result,data:{...result.data,message:{...result.data.message,isError:true}}});
 capture(session,result);capture(session,call);capture(session,result);
 assert.equal(capture.peek(session).evidence.length,0,'failed call and duplicate call replay cannot produce evidence');
 capture(session,{type:'turn/end',data:{turn:2,reason:{kind:'completed'}}});assert.equal(capture.peek(session),null);
}
console.log('PASS: sensitive existing-index refusal, isolated same-turn snapshots and failed-call replay rejection');
{
 const capture=createKnowledgeTurnCapture(),session={header:{}};
 capture(session,{type:'turn/start',data:{turn:3}});
 capture(session,{type:'tool/call',seq:2,data:{turn:3,step:1,callId:'native-call',name:'wsl_read',arguments:JSON.stringify({path:'/w/a/README.md'})}});
 capture(session,{type:'tool/result',surfaceOp:'append',seq:3,data:{turn:3,step:1,message:{id:'native-msg',role:'tool',toolCallId:'native-call',source:{kind:'tool',callId:'native-call'},content:[{type:'text',text:'甲项目负责运输订单。'+ '说明。'.repeat(700)}]}}});
 const snapshot=capture.peek(session);assert.equal(snapshot.evidence.length,1,'log-only native tool/call has no surfaceOp');
 const chunks=knowledgeSources(snapshot);assert.ok(chunks.length>1,'long native read is chunked, not dropped');
 assert.ok(chunks.every(chunk=>chunk.text.length<=1000&&chunk.path==='/w/a/README.md'&&chunk.seq===3));
 assert.deepEqual(chunks.map(c=>c.id),knowledgeSources(snapshot).map(c=>c.id),'chunk ids stable');
 assert.equal(chunks.map(c=>c.text).join(''),snapshot.evidence[0].text);
}
console.log('PASS: native log-only calls and bounded stable long-read evidence chunks');
{
 const {finalizeWorkspaceIndex}=await import('../workspace-index.js');
 const initial=finalizeWorkspaceIndex('# 工作区\n\n## 快速导航\n| 项目 | 职责 |\n|---|---|\n| 甲项目 | 职责待核实 |\n\n## 项目与目录索引\n### 甲项目\n目录待核实。\n### 乙项目\n目录待核实。\n',projects.map(p=>({...p,facts:{fileCount:1,coverage:{readPaths:[],failedReads:[]}}})));
 const doc=wrapManagedBlock('p-a','workspace',initial);
 const added=planKnowledgeUpdate(doc,candidate,projects,auth(candidate));
 assert.equal(added.changed,true,'phase-one generic pending/coverage templates are not conflicting role claims');
 assert.equal(added.conflicts.length,0);
 assert.equal(scanManagedBlocks(added.text).issues.length,0);
}
console.log('PASS: phase-one index → confirmed role update ignores generic navigation/pending/coverage templates');
