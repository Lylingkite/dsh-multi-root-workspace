import assert from 'node:assert/strict';
import {apply} from '../index.js';
let io=0,model=0,command;const fail=()=>{io++;throw Error('status polling must not touch files or subprocesses')};
const fs={resolve:fail,stat:fail,lstat:fail,listDir:fail,readBytes:fail,readByteRange:fail,writeText:fail};
const workspace={id:'w',path:'/work/main',sessionIds:['main']};
const agent={id:'main',session:{header:{cwd:'/work/main'}},ctx:{fs,sandboxPolicy:{resolve:()=>({mode:'read-only',workspaceRoot:'/work/main'})}}};
apply({fiber:{entry:{}},fs,subprocess:{spawn:fail},workingDirectory:{get:()=>'/work/main'},agentPresets:{presetForSession:()=> 'standard'},workspaceRegistry:{get:id=>id==='w'?workspace:undefined,list:()=>[workspace]},configEditor:{},get(){model++;throw Error('no model on status polling')},systemPrompt:{section(){},context(){},getSectionOrder:()=>0},commands:{register:c=>{if(c.name==='workspace-folders')command=c}},tools:{register(){}},effect:f=>f(),on(){},provide(){}},{workspaces:{w:{primary:'/work/main',roots:['/work/extra']}}});
const run=who=>command.handler({agent:who,rawInput:JSON.stringify({action:'document-operation-status',workspaceId:'w'})});
for(let i=0;i<5;i++){const result=await run(agent);assert.equal(result.kind,'success');assert.deepEqual(JSON.parse(result.text),{maintenance:null,generation:{running:false,error:null},baselines:[]});}
assert.equal((await run({...agent,session:{header:{cwd:'/work/main',origin:'subagent'}}})).kind,'error');
assert.equal((await run({...agent,id:'stranger',session:{header:{cwd:'/elsewhere'}}})).kind,'error');
assert.equal(io,0);assert.equal(model,0);
console.log('PASS: operation-status polling is main-session scoped, memory-only, read-only compatible, and never reads documents, scans WSL or calls a model');
