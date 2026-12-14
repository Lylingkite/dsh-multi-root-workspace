// Independent acceptance using installed Cordis/SystemPrompt, isolated fs/model.
// Run with Electron-as-Node and pass resources/app.asar/dsh as argv[2].
import assert from 'node:assert/strict';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import {apply} from '../index.js';
const installed=process.argv[2];assert.ok(installed,'pass installed dsh directory');
const native=name=>import(pathToFileURL(path.join(installed,'node_modules','@deepseek-ai',name,'lib/index.js')).href);
const [{Context},{SystemPrompt}]=await Promise.all([native('cordis'),native('dsh-system-prompt')]);
const root=new Context(),fiber=root.plugin(SystemPrompt,{});await fiber;
const host=root.get('systemPrompt'),primary='C:\\isolated-index',file=primary+'\\DSH-WORKSPACE.md';
const text='# Test\n\n## 快速导航\nNAVIGATION_SENTINEL：查订单看 Orders。\n\n## 项目与目录索引\n### Orders\nDETAIL_SENTINEL 不应自动注入。\n';
let preStep,modelCalls=0,writes=0;
const fs={resolve:async p=>p,processPath:p=>p,contains:(a,b)=>b===a||b.startsWith(a+'\\'),
 stat:async p=>p===primary?{type:'directory'}:p===file?{type:'file',version:'v1'}:undefined,
 lstat:async p=>p===primary?{type:'directory'}:p===file?{type:'file',version:'v1'}:undefined,
 listDir:async()=>[{name:'DSH-WORKSPACE.md',target:file,type:'file'}],readBytes:async()=>Buffer.from(text),readText:async()=>text,
 writeText:async()=>{writes++;throw new Error('unexpected write');}};
const workspace={id:'index',path:primary,sessionIds:[]},dispose=[];
const ctx={fiber:{entry:{}},fs,subprocess:{},workingDirectory:{get:()=>primary},agentPresets:{presetForSession:()=> 'standard'},
 get:n=>n==='llm'?{listProviders:()=>[],async *stream(){modelCalls++;throw new Error('unexpected model');}}:undefined,
 workspaceRegistry:{get:()=>workspace,list:()=>[workspace]},configEditor:{edit:async()=>{}},
 commands:{register:()=>{}},tools:{register:()=>{}},provide:()=>{},
 systemPrompt:{section:()=>{},getSectionOrder:()=>0,context:p=>host.context(p)},
 on:(name,fn)=>{if(name==='agent/pre-step')preStep=fn;},effect:fn=>{const off=fn();if(typeof off==='function')dispose.push(off);}};
try{
 apply(ctx,{workspaces:{index:{primary,roots:[]}}});
 const fresh={id:'new-index-chat',session:{header:{cwd:primary}},ctx:{fs,sandboxPolicy:{resolve:()=>({mode:'read-only',workspaceRoot:primary})}}};
 await preStep({agent:fresh,turn:1},async()=>undefined);
 const args={agent:fresh},assembled=host.refreshContext(await host.assemble(args),args);
 const content=assembled.contexts.map(c=>c.text).join('\n');
 assert.ok(content.includes('NAVIGATION_SENTINEL'),'fresh read-only chat inherits navigation');
 assert.ok(!content.includes('DETAIL_SENTINEL'),'details are not fully injected');
 assert.equal(modelCalls,0,'existing index causes no model call');assert.equal(writes,0);
 const other={agent:{id:'outside',session:{header:{cwd:'C:\\outside'}}}};
 const isolated=host.refreshContext(await host.assemble(other),other).contexts.map(c=>c.text).join('\n');
 assert.ok(!isolated.includes('NAVIGATION_SENTINEL'),'unrelated session cannot inherit navigation');
 console.log('PASS: actual installed Cordis/SystemPrompt fresh read-only navigation, detail separation, zero model/write and workspace isolation');
}finally{for(const off of dispose.reverse())await off();await fiber.dispose();}
