import assert from 'node:assert/strict';
import { apply, Config, DOCUMENT_EDITORS } from '../index.js';

const primary='/work/main', name='DSH-WORKSPACE.md', doc=primary+'/'+name;
// The WSL runtime sends its JSON on stdin; the stub reads it back from the call.
const payloadOf=()=>globalThis.__wslPayload??'e30=';
const folders=new Set([primary]);
const files=new Map([[doc,{text:'# 说明\n',version:'1'}]]);
const writes=[],spawns=[],models=[];
let config={workspaces:{w:{primary,roots:[]}},documentModel:'r/m',documentEditor:'vscode'};
let mode='workspace-write';
const w={id:'w',path:primary,sessionIds:['chat']};
const other={id:'other',path:'/work/api',sessionIds:['other']};
const fs={sandboxMode:'workspace-write',resolve:async p=>p,processPath:p=>p,contains:(root,p)=>p===root||p.startsWith(root+'/'),
  listDir:async()=>[],
  stat:async p=>folders.has(p)?{type:'directory'}:files.has(p)?{type:'file',version:files.get(p).version,size:Buffer.byteLength(files.get(p).text)}:undefined,
  lstat:async p=>folders.has(p)?{type:'directory'}:files.has(p)?{type:'file'}:undefined,
  readBytes:async()=>{throw new Error('editor target must not read the document body');},
  writeText:async()=>{writes.push(1);throw new Error('editor target must not write');}};
const agent={id:'chat',session:{header:{cwd:primary}},ctx:{fs,sandboxPolicy:{resolve:()=>({mode,workspaceRoot:primary})}}};
const subagent={id:'sub',session:{header:{cwd:primary,meta:{origin:'subagent'}}},ctx:agent.ctx};
let command, modelCalls=0;
apply({fiber:{entry:{}},fs,subprocess:{spawn:()=>{spawns.push(1);throw new Error('no spawn allowed');}},workingDirectory:{get:()=>primary},agentPresets:{presetForSession:()=> 'standard'},
  workspaceRegistry:{get:id=>[w,other].find(row=>row.id===id),list:()=>[w,other]},configEditor:{edit:async(_,fn)=>{config=fn(config);}},
  get:name=>{if(name==='llm'){modelCalls++;return {listProviders:()=>[],async *stream(){models.push(1);}};}return undefined;},
  systemPrompt:{section(){},context(){},getSectionOrder:()=>0},commands:{register(v){if(v.name==='workspace-folders')command=v;}},tools:{register(){}},effect:fn=>fn(),on(){},provide(){}
},config);
const run=(action,args={},who=agent,id='w')=>command.handler({agent:who,rawInput:JSON.stringify({action,workspaceId:id,...args})});
const ok=async(...args)=>{const r=await run(...args);assert.equal(r.kind,'success',r.text);return JSON.parse(r.text);};
const error=async(pattern,...args)=>{const r=await run(...args);assert.equal(r.kind,'error',r.text);assert.match(r.text,pattern);};

// The default target is the real absolute path of the primary index, and the
// configured editor travels with it. No body read, write, model or process.
const target=await ok('workspace-editor-target');
assert.deepEqual(target,{path:doc,documentPath:doc,editor:'builtin',application:null});
assert.equal(writes.length,0,'no write');
assert.equal(spawns.length,0,'no spawn');
assert.equal(modelCalls,0,'no model');

// Live volatile settings: changing them changes the next response without a
// restart, and an unknown value falls back to the safe default.
config.documentEditor='system';
assert.equal((await ok('workspace-editor-target')).editor,'system');
config.documentEditor='builtin';
assert.equal((await ok('workspace-editor-target')).editor,'builtin');
config.documentEditor='not-a-real-editor';
assert.equal((await ok('workspace-editor-target')).editor,'builtin','unknown editor falls back');
config.documentEditor='custom';config.documentEditorApplication='';
assert.equal((await ok('workspace-editor-target')).editor,'builtin');
config.documentEditorApplication='vscode';
assert.deepEqual((await ok('workspace-editor-target')).application,'vscode');
const documents=await ok('documents');
assert.equal(documents.documentEditor,'custom','documents exposes the live editor');
assert.equal(documents.documentEditorApplication,'vscode');
config.documentEditor='vscode';config.documentEditorApplication='vscode';
assert.equal((await ok('workspace-editor-target')).application,null,'application only applies to custom');

// Fail closed: missing file, a non-regular entry, wrong workspace, subagent.
files.delete(doc);
await error(/不存在/,'workspace-editor-target');
files.set(doc,{text:'# 说明\n',version:'1'});
const realLstat=fs.lstat;
fs.lstat=async p=>p===doc?{type:'symlink'}:realLstat(p);
await error(/不是普通文件/,'workspace-editor-target');
fs.lstat=realLstat;
await error(/主会话/,'workspace-editor-target',{},subagent);
await error(/主会话/,'open-workspace-editor',{path:'/outside/evil.md',application:'arbitrary.exe'},subagent);
await error(/主会话/,'workspace-editor-target',{},{id:'stranger',session:{header:{cwd:'/elsewhere'}},ctx:agent.ctx});
await error(/主会话/,'workspace-editor-target',{},agent,'other');

// A read-only session must not be handed an editor target: the next thing the
// user does there is write the file.
mode='read-only';
await error(/只读/,'workspace-editor-target');
await error(/只读/,'open-workspace-editor',{path:'/outside/evil.md',application:'arbitrary.exe'});
mode='workspace-write';
assert.equal((await ok('workspace-editor-target')).path,doc);
assert.equal(writes.length,0,'resolving a target still never writes');

// WSL: a Linux /home path can never be handed to a Windows editor. The target
// must be the verified UNC mapping of the primary folder.
{
  const calls=[];
  const wslConfig={workspaces:{v:{primary:'/home/me/proj',roots:[],environment:'wsl'}},documentModel:'r/m',documentEditor:'vscode'};
  const wslFs={...fs,sandboxMode:'workspace-write'};
  const v={id:'v',path:'/home/me/proj',sessionIds:['vchat']};
  const vAgent={id:'vchat',session:{header:{cwd:'/home/me/proj'}},ctx:{fs:wslFs,sandboxPolicy:{resolve:()=>({mode,workspaceRoot:primaryScope})}}};
  let primaryScope='/home/me/proj';
  let wslCommand;
  apply({fiber:{entry:{}},fs:wslFs,
    subprocess:{spawn:({argv,stdio})=>{
      globalThis.__wslPayload=stdio?.stdin?.data??'';
      const request=JSON.parse(Buffer.from(argv.at(-1)==='python3'?'':payloadOf(argv),'base64').toString());
      const reply=request.action==='hostPath'
        ?{path:request.path,windows:'\\\\wsl.localhost\\Ubuntu-22.04'+request.path.replaceAll('/','\\')}
        :request.action==='statPath'?{type:'file',size:12}:request.action==='info'?{distro:'Ubuntu-22.04'}:{};
      return {done:Promise.resolve({exitCode:0}),collected:{stdout:{readFrom:()=>({text:'__DSH_MULTI_ROOT_JSON__'+JSON.stringify(reply),lossy:false})},stderr:{readFrom:()=>({text:''})}}};
    }},
    workingDirectory:{get:()=>'/home/me/proj'},agentPresets:{presetForSession:()=> 'wsl'},
    workspaceRegistry:{get:id=>id==='v'?v:undefined,list:()=>[v]},configEditor:{edit:async()=>{},configuration:()=>[{id:'wsl',inherited:{},override:{id:'wsl',plugins:[{name:'dsh-wsl-bridge/wsl-world',config:{distro:'Ubuntu-22.04'}}]}}]},
    get:()=>undefined,systemPrompt:{section(){},context(){},getSectionOrder:()=>0},
    commands:{register(def){if(def.name==='workspace-folders')wslCommand=def;}},tools:{register(){}},effect:fn=>fn(),on(){},provide(){}
  },wslConfig);
  const runWsl=(action,args={})=>wslCommand.handler({agent:vAgent,rawInput:JSON.stringify({action,workspaceId:'v',...args})});
  const result=await runWsl('workspace-editor-target');
  assert.equal(result.kind,'success',result.text);
  const value=JSON.parse(result.text);
  assert.match(value.path,/^\\\\wsl(\.localhost|\$)\\/i,'WSL target is a UNC host path');
  assert.ok(!value.path.startsWith('/home/'),'a Linux path is never handed to the editor');
  assert.equal(value.documentPath,'/home/me/proj/DSH-WORKSPACE.md','the logical path stays Linux-side');
  assert.equal(value.editor,'builtin');
  mode='read-only';
  let r=await runWsl('workspace-editor-target');
  assert.equal(r.kind,'error');assert.match(r.text,/只读/);
  r=await runWsl('open-workspace-editor',{path:'/outside/evil.md',application:'arbitrary.exe'});
  assert.equal(r.kind,'error');assert.match(r.text,/只读/);
  mode='workspace-write';primaryScope='/outside';
  r=await runWsl('workspace-editor-target');
  assert.equal(r.kind,'error');assert.match(r.text,/可写范围/);
  assert.equal(writes.length,0);
  assert.deepEqual(DOCUMENT_EDITORS,['builtin','system','custom']);
}

// The schema declares the live fields the client relies on; volatile fields
// arrive as accessors whose get() yields the current value.
const schema=Config['~standard'].validate({}).value;
assert.equal(typeof schema.documentEditor?.get,'function','documentEditor is volatile');
assert.equal(schema.documentEditor.get(),'builtin','defaults to internal');
assert.equal(typeof schema.documentEditorApplication?.get,'function','application is volatile');
assert.equal(schema.documentEditorApplication.get(),'');
console.log('PASS: read-only editor target resolution, live editor settings, fail-closed paths and no model/write/spawn');
