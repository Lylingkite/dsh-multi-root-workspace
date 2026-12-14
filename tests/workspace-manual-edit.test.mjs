import assert from 'node:assert/strict';
import { apply } from '../index.js';
import { computeHash, makeBlock, scanManagedBlocks } from '../documentation-patch.js';

const primary='/work/main', secondary='/work/api', name='DSH-WORKSPACE.md';
const doc=primary+'/'+name, otherDoc=secondary+'/'+name;
const item={id:'test',text:'已确认归属'},rendered='可信说明。\n\n状态：已确认。\n';
const metadata='<!-- dsh-knowledge:v1 '+Buffer.from(JSON.stringify({item,rendered,hash:computeHash(JSON.stringify(item))})).toString('base64')+' -->';
const original='\uFEFF# 说明\r\n\r\n'+makeBlock({projectId:'main',sectionKey:'workspace',eol:'\r\n',content:`## 快速导航\r\n\r\n| A | B |\r\n| --- | --- |\r\n| old | 保持 |\r\n\r\n${metadata}\r\n${rendered.replace(/\n/g,'\r\n')}`})+'\r\n\r\n原有手写附录  \r\n';
const folders=new Set([primary,secondary]);
const files=new Map([[doc,{text:original,version:'1'}],[otherDoc,{text:original,version:'1'}]]);
const writes=[];
let config={workspaces:{w:{primary,roots:[secondary]}},documentModel:'r/m'},mode='workspace-write',count=1,calledModel=0,beforeWrite,beforeRead,truncated=false;
const w={id:'w',path:primary,sessionIds:['chat']},other={id:'other',path:secondary,sessionIds:['other']};
const fs={sandboxMode:'workspace-write',resolve:async p=>p,processPath:p=>p,contains:(root,p)=>p===root||p.startsWith(root+'/'),listDir:async()=>[],
  stat:async p=>folders.has(p)?{type:'directory'}:files.has(p)?{type:'file',version:files.get(p).version,size:Buffer.byteLength(files.get(p).text)}:undefined,
  lstat:async p=>folders.has(p)?{type:'directory'}:files.has(p)?{type:'file'}:undefined,
  readBytes:async(p,_signal,max)=>{
    await beforeRead?.(p);
    const bytes=Buffer.from(files.get(p).text);
    return truncated?bytes.subarray(0,16):bytes.subarray(0,max);
  },
  writeText:async(p,text,intent,_signal,policy)=>{
    assert.equal(p,doc,'no sidecar or secondary writes');
    await beforeWrite?.(p);
    assert.equal(policy.mode,'workspace-write');
    assert.equal(intent.kind,'replaceIfVersion');
    if(intent.version!==files.get(p)?.version)throw new Error('FS_STALE_VERSION');
    files.set(p,{text,version:String(++count)});writes.push({p,text});
  },
};
const agent={id:'chat',session:{header:{cwd:primary}},ctx:{fs,sandboxPolicy:{resolve:()=>({mode,workspaceRoot:primary})}}};
let command;
apply({fiber:{entry:{}},fs,subprocess:{},workingDirectory:{get:()=>primary},agentPresets:{presetForSession:()=> 'standard'},
  workspaceRegistry:{get:id=>[w,other].find(row=>row.id===id),list:()=>[w,other],create:async p=>{assert.equal(p,secondary);return other;}},configEditor:{edit:async(_,fn)=>{config=fn(config);}},
  get:()=>{calledModel++;throw Error('no model request allowed');},systemPrompt:{section(){},context(){},getSectionOrder:()=>0},commands:{register(v){if(v.name==='workspace-folders')command=v;}},tools:{register(){}},effect:fn=>fn(),on(){},provide(){}
},config);
const run=(action,args={},who=agent,id='w')=>command.handler({agent:who,rawInput:JSON.stringify({action,workspaceId:id,...args})});
const ok=async(...args)=>{const r=await run(...args);assert.equal(r.kind,'success',r.text);return JSON.parse(r.text);};
const error=async(pattern,...args)=>{const r=await run(...args);assert.equal(r.kind,'error',r.text);assert.match(r.text,pattern);};
const open=()=>ok('workspace-index');
const save=(edit,text)=>ok('save-workspace-index',{editToken:edit.editToken,text});
const readOnlyAgent={...agent,session:{header:{cwd:primary}}};
const outsider={...agent,id:'other',session:{header:{cwd:secondary}}};
for(const action of ['workspace-merge-preview','workspace-digest','preview-index-repair','apply-index-repair'])assert.equal((await run(action)).kind,'error');
await error(/主会话/, 'workspace-index',{},outsider);
await error(/主会话/, 'workspace-index',{},{...agent,session:{header:{cwd:primary,meta:{origin:'subagent'}}}});
await error(/打开版本/, 'save-workspace-index',{text:original});
const first=await open();assert.equal(first.text,original);assert.equal(first.version,'1');assert.equal(first.path,doc);assert.ok(first.editToken);
await error(/打开版本/, 'save-workspace-index',{text:original,editToken:first.editToken},readOnlyAgent);
await error(/主会话/, 'save-workspace-index',{text:original,editToken:first.editToken},outsider);
const saved=await save(first,first.text.replace('| old |','| new |').replace(/\r\n/g,'\n'));
assert.ok(saved.saved);assert.equal(saved.version,'2');assert.notEqual(saved.editToken,first.editToken);
assert.equal(saved.text,files.get(doc).text);assert.equal(scanManagedBlocks(saved.text).issues.length,0);
assert.equal(saved.text.replace(/hash="[a-f0-9]{64}"/,'hash="x"'),original.replace('| old |','| new |').replace(/hash="[a-f0-9]{64}"/,'hash="x"'),'only the changed cell and managed hash differ');
assert.equal((await save(saved,saved.text)).unchanged,true);assert.equal(writes.length,1);
for (const [draft,pattern] of [
  [saved.text.replace(metadata,''),/知识/],
  [saved.text.replace('可信说明。','改过的知识。'),/知识/],
  [saved.text.replace('project="main"','project="another"'),/托管/],
  [saved.text+'\r\n<!-- dsh-managed:fake -->',/托管/],
  [saved.text.slice(1),/BOM/],
  ['z'.repeat(131073),/128 KiB/],
]) await error(pattern,'save-workspace-index',{text:draft,editToken:saved.editToken});
assert.equal(writes.length,1);
mode='read-only';
const readonly=await open();assert.equal(readonly.text,saved.text);
await error(/只读|写权限|禁止/, 'save-workspace-index',{text:saved.text+'a',editToken:readonly.editToken});
mode='workspace-write';
truncated=true;await error(/完整读取/,'workspace-index');truncated=false;
files.set(doc,{text:'x'.repeat(131073),version:String(++count)});await error(/完整读取|读取上限/,'workspace-index');
files.set(doc,{text:saved.text,version:String(++count)});
await error(/已被修改/,'save-workspace-index',{text:saved.text+'a',editToken:saved.editToken});
let current=await open();
files.set(doc,{...files.get(doc),text:current.text+'在其他窗口编辑'});
await error(/已被修改/,'save-workspace-index',{text:current.text+'不覆盖',editToken:current.editToken});
current=await open();
beforeWrite=()=>{files.set(doc,{text:current.text+'并发外部编辑',version:String(++count)});};
await error(/FS_STALE_VERSION/,'save-workspace-index',{text:current.text+'不覆盖',editToken:current.editToken});
beforeWrite=null;assert.match(files.get(doc).text,/并发外部编辑/);
current=await open();
const revision=(await ok('get')).revision;
let unblock,readingStarted;
const entered=new Promise(resolve=>{readingStarted=resolve;});
beforeRead=()=>{beforeRead=null;return new Promise(resolve=>{unblock=resolve;readingStarted();});};
const inFlight=save(current,current.text+'保存先结束\r\n');await entered;
await error(/正在保存/,'save',{primary:secondary,roots:[primary],revision});unblock();current=await inFlight;
await ok('save',{primary:secondary,roots:[primary],revision});
await error(/工作区或主目录已变化/,'save-workspace-index',{editToken:current.editToken,text:current.text+'不要写到新主目录'});
assert.equal(files.get(otherDoc).text,original);assert.equal(writes.length,2);assert.equal(calledModel,0);
console.log('PASS: workspace editor open token, permissions, metadata preservation, truncation and concurrent file/primary protections; no model or sidecar');
