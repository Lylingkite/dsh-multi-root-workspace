// Full command → official history → model candidate → explicit apply fixture.
// No session/event is emitted: this must recover facts predating plugin startup.
import assert from 'node:assert/strict';
import {apply,Config} from '../index.js';
import {wrapManagedBlock,scanManagedBlocks} from '../documentation-patch.js';
import {documentationProjectId} from '../documentation-proposals.js';
const primary='/w/main',extra='/w/etms',path=primary+'/DSH-WORKSPACE.md';
let text=wrapManagedBlock(documentationProjectId(primary),'workspace','# 工作区\n\n## 快速导航\n弃审相关先看 etms。\n\n## 项目与目录索引\n\n### main\n\n原文。\n\n### etms\n\n业务说明。\n\n## 文件与主题索引\n\n## 跨项目关系\n\n## 待核实索引\n');
let version=1,count=1,calls=0,writes=0,mode='workspace-write',released=0,mixed=false,allInvalid=false;
const events=[],emit=(type,data)=>events.push({type,data,seq:events.length});
for(const [turn,content] of [[1,'etms 对弃审有后置处理，弃审后需要同步状态。'],[2,'我们先看另一个页面。'],[3,'这次先不改代码。']]){emit('turn/start',{turn});emit('user/message',{role:'user',source:{kind:'user'},content:[{type:'text',text:content}]});emit('turn/end',{turn,reason:{kind:'completed'}});}
const session={id:'s',header:{id:'s',cwd:primary}},workspace={id:'w',path:primary,sessionIds:['s']};
const fs={sandboxMode:'workspace-write',resolve:async p=>p,processPath:p=>p,contains:(a,b)=>a===b||b.startsWith(a+'/'),listDir:async()=>[],
 lstat:async p=>[primary,extra].includes(p)?{type:'directory'}:p===path?{type:'file',version:String(version)}:undefined,
 stat:async p=>[primary,extra].includes(p)?{type:'directory'}:p===path?{type:'file',version:String(version),size:Buffer.byteLength(text)}:undefined,
 readBytes:async p=>{assert.equal(p,path);return Buffer.from(text);},readByteRange:async(p,{offset,length})=>Buffer.from(text).subarray(offset,offset+length),
 writeText:async(p,value,intent)=>{assert.equal(p,path);assert.equal(intent.kind,'replaceIfVersion');assert.equal(intent.version,String(version));text=value;version++;writes++;}};
const agent={id:'s',session,ctx:{fs,sandboxPolicy:{resolve:()=>({mode,workspaceRoot:primary})}}},commands=new Map(),requests=[];
const query={observeSession:async(id,options)=>{assert.equal(id,'s');assert.equal(options.projectionMode,'none');return {header:session.header,events,cursor:events.length-1,inheritedEventCount:0,[Symbol.dispose](){released++;}};}};
const llm={listProviders:()=>[{id:'r'}],async *stream(request){calls++;const p=JSON.parse(request.messages[0].content[0].text);requests.push(p);const source=p.sources.find(s=>s.text.includes('弃审'));let candidates=source?[{kind:'business',projectId:p.projects.find(p=>p.name==='etms').id,topic:'弃审后置处理',quote:source.text,evidenceIds:[source.id]}]:[];
 if(mixed){const evidence=p.sources.find(s=>s.turn===4);const owner=p.projects.find(p=>p.name==='etms').id;candidates=[{kind:'business',projectId:owner,topic:'弃审通知触发',quote:'etms 弃审后的通知由后置处理触发。',evidenceIds:[evidence.id]},{kind:'business',projectId:owner,topic:'弃审通知审计',quote:'etms 是否还会写入通知审计？',evidenceIds:[evidence.id]},{kind:'business',projectId:owner,topic:'编造删除',quote:'etms 已自动删除全部订单。',evidenceIds:[evidence.id]}];if(allInvalid)candidates=candidates.slice(2);}
yield {type:'text-delta',text:JSON.stringify({candidates})};yield {type:'finish',reason:{kind:'stop'}};}};
apply({fiber:{entry:{}},fs,subprocess:{},workingDirectory:{get:()=>primary},agentPresets:{presetForSession:()=> 'standard'},get:name=>name==='llm'?llm:name==='sessionQuery'?query:undefined,workspaceRegistry:{get:()=>workspace,list:()=>[workspace]},configEditor:{},systemPrompt:{section(){},context(){},getSectionOrder:()=>0},commands:{register:c=>commands.set(c.name,c)},tools:{register(){}},effect:f=>f(),provide(){},on(){}},{workspaces:{w:{primary,roots:[extra]}},documentModel:'r/m',noteTurnCount:{get:()=>count}});
const note=()=>commands.get('workspace-note').handler({agent,rawInput:''});
const op=(action,args={})=>commands.get('workspace-folders').handler({agent,rawInput:JSON.stringify({action,workspaceId:'w',...args})});
assert.equal(Config['~standard'].validate({}).value.noteTurnCount.get(),5);
let result=await note();assert.equal(result.kind,'success',result.text);assert.match(result.text,/第 3 轮/);assert.equal(writes,0);assert.ok(!requests.at(-1).sources.some(s=>s.turn===1));
count=3;result=await note();assert.equal(result.kind,'success',result.text);assert.match(result.text,/第 1、2、3 轮/);assert.match(result.text,/弃审后置处理/);assert.match(result.text,/第 1 轮/);assert.equal(writes,0,'command does not write');
const proposalResult=await op('document-proposals');assert.equal(proposalResult.kind,'success');const items=JSON.parse(proposalResult.text).items;assert.equal(items.length,1);assert.deepEqual(items[0].sourceTurns,[1]);assert.equal(items[0].kind,'business');
const saved=await op('apply-knowledge-proposal',{proposalId:items[0].id});assert.equal(saved.kind,'success',saved.text);assert.equal(writes,1);assert.ok(text.includes('弃审'));assert.equal(scanManagedBlocks(text).issues.length,0);assert.ok(text.indexOf('弃审后置处理')>text.indexOf('### etms'));
result=await note();assert.equal(result.kind,'success');assert.match(result.text,/已有这些信息/);assert.equal(writes,1,'repeated extraction does not append a duplicate');
assert.equal(calls,3);assert.equal(released,3);
mode='read-only';const before=calls;assert.equal((await note()).kind,'error');assert.equal(calls,before);assert.equal(writes,1);
mode='workspace-write';count=10;mixed=true;
emit('turn/start',{turn:4});emit('user/message',{role:'user',source:{kind:'user'},content:[{type:'text',text:'etms 弃审后的通知由后置处理触发。etms 是否还会写入通知审计？'}]});emit('turn/end',{turn:4,reason:{kind:'completed'}});
result=await note();assert.equal(result.kind,'success',result.text);assert.match(result.text,/已降为待核实/);assert.match(result.text,/已跳过/);assert.equal(writes,1);
let reviewed=JSON.parse((await op('document-proposals')).text);assert.equal(reviewed.items.length,1,'only settled facts become reviewable proposals');assert.match(reviewed.notice,/已降为待核实/);assert.ok(reviewed.items.every(p=>p.kind==='business'));
// A question is a lead, not a record: it is reported as downgraded but never
// becomes a proposal and never reaches the document.
assert.equal(text.includes('etms 是否还会写入通知审计'),false);assert.equal(scanManagedBlocks(text).issues.length,0);
assert.ok(!text.includes('etms 已自动删除全部订单。'));
allInvalid=true;const beforeInvalid=writes;result=await note();assert.equal(result.kind,'success',result.text);assert.match(result.text,/未通过来源校验/);assert.match(result.text,/已跳过/);assert.equal(writes,beforeInvalid);
reviewed=JSON.parse((await op('document-proposals')).text);assert.equal(reviewed.items.length,1,'bad new batch does not delete prior valid pending facts');assert.match(reviewed.notice,/已跳过/);
console.log('PASS: actual command integration recovers etms 弃审 from three earlier completed rounds via official history, live round settings, displayed provenance, confirmation-only writes and deduplication');
