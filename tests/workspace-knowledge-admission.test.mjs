import assert from 'node:assert/strict';
import { knowledgeSources, validateKnowledgeCandidates } from '../workspace-knowledge.js';

const projects=[{id:'p1',name:'亚荣'}];
const turn=(text)=>({turn:'t44',messages:[{role:'user',source:{kind:'user'},seq:702,text}]});
const sourceId=text=>knowledgeSources(turn(text))[0].id;
const row=(quote,kind='business',text=quote)=>({kind,projectId:'p1',topic:'弃审校验',quote,evidenceIds:[sourceId(text)]});
const accept=(text,quote=text)=>{const out=validateKnowledgeCandidates({candidates:[row(quote,'business',text)]},turn(text),projects);return [...out].length>0;};
const reject=(text,quote=text)=>assert.throws(()=>validateKnowledgeCandidates({candidates:[row(quote,'business',text)]},turn(text),projects));

// Real code/business wording is a fact, not the author hedging.
assert.ok(accept('亚荣的弃审前校验会判断大宗是否已过磅。','亚荣的弃审前校验会判断大宗是否已过磅'),'是否 in code logic is a fact');
assert.ok(accept('亚荣脚本注释：可能多条执行，现在要进行数据查询','亚荣脚本注释：可能多条执行'),'code comment wording is a fact');
assert.ok(accept('亚荣弃审前校验使用 define15 匹配。','亚荣弃审前校验使用 define15 匹配'),'plain statement stays');
assert.ok(accept('亚荣保存业务脚本，按模块组织。','亚荣保存业务脚本'));
assert.ok(accept('亚荣的弃审校验会判断是否已过磅。','亚荣的弃审校验会判断是否已过磅'));

// Genuine hedging, requests, logs and planned work stay out of confirmed facts.
reject('亚荣这样改可能有问题吧？','亚荣这样改可能有问题吧');
reject('亚荣弃审后置处理待核实。');
reject('亚荣尚未实现弃审后置处理。');
reject('亚荣计划新增弃审后置处理。');
reject('请帮我查一下亚荣弃审后置处理在哪。');
reject('2026-12-08 10:00 ERROR 亚荣弃审失败。');
// A question is still available as a lead, never as a confirmed fact.
const lead=validateKnowledgeCandidates({candidates:[{...row('亚荣弃审后置处理在哪？','pending'),projectId:null}]},turn('亚荣弃审后置处理在哪？'),projects);
assert.ok([...lead].length>0,'uncertain lead remains reviewable as pending');
console.log('PASS: code wording such as 是否/可能 is not mistaken for uncertainty, while real hedging, requests, logs and planned work still cannot become confirmed facts');
