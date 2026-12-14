import assert from 'node:assert/strict';
import {invariantTokens,tidyWorkspaceDocument} from '../workspace-tidy.js';
import {makeBlock,scanManagedBlocks} from '../documentation-patch.js';
assert.deepEqual(invariantTokens('`数据库DDL/`：表结构定义，按业务域分目录。'),['数据库DDL/']);
assert.deepEqual(invariantTokens('数据库DDL/：表结构定义。'),['数据库DDL/']);
assert.deepEqual(invariantTokens('销售/采购业务。'),[],'Chinese prose alternatives are not an inferred file path');
assert.deepEqual(invariantTokens('读取 `数据库DDL/未确认/表.sql`，这是入口。'),['数据库DDL/未确认/表.sql'],'status-like words inside a filename are not prose conditions');
assert.deepEqual(invariantTokens('``path`name/part``：说明。'),['path`name/part']);
assert.deepEqual(invariantTokens('`C:\\`：根目录。'),['C:\\']);
assert.deepEqual(invariantTokens('[表定义](<数据库DDL/物流管理/运力池 tr_capacity_pool.sql>)：查表结构。'),['数据库DDL/物流管理/运力池 tr_capacity_pool.sql']);
assert.deepEqual(invariantTokens('[入口](Script/handler(foo).groovy "脚本说明")：读取。'),['Script/handler(foo).groovy']);
assert.deepEqual(invariantTokens('[入口](Script/handler\\(foo\\).groovy)：读取。'),['Script/handler(foo).groovy']);
assert.deepEqual(invariantTokens('路径 C:\\temp\\table.sql：表定义。'),['C:\\temp\\table.sql']);
assert.deepEqual(invariantTokens('路径 /srv/etms/a.sql：表定义。'),['/srv/etms/a.sql']);
assert.deepEqual(invariantTokens('路径 \\\\server\\share\\a.sql：表定义。'),['\\\\server\\share\\a.sql']);
assert.ok(invariantTokens('[已确认入口](doc/guide.md)').includes('[状态·确认=已确认]'));
assert.ok(invariantTokens('仅当账套为 `A` 时才加载，不读本地文件。').includes('仅当账套为 `A` 时才加载，不读本地文件'));
const projects=[{name:'亚荣'}];
function fixture(output){let calls=0;return {get calls(){return calls},listProviders:()=>[{id:'test'}],async*stream(req){calls++;const p=JSON.parse(req.messages[0].content[0].text);const result=p.sources?{groups:p.sources.map(s=>({sourceIds:[s.id],text:output+'\n',targetProject:null}))}:{groups:p.groups.map(g=>({id:g.id,verdict:'equivalent',ownershipValid:true,missing:[],added:[],reason:'equivalent facts',mappings:g.sources.map(s=>({sourceId:s.id,sourceQuote:s.text,outputQuote:g.output}))}))};yield{type:'text-delta',text:JSON.stringify(result)};yield{type:'finish',reason:{kind:'stop'}};}}}
const document=source=>makeBlock({projectId:'p-main',sectionKey:'workspace',content:'# 工作区\n\n## 项目与目录索引\n\n### 亚荣\n\n'+source+'\n'});
const run=(m,source)=>tidyWorkspaceDocument(m,'test/model',document(source),{projects});
for(const [source,output]of[
 ['`数据库DDL/`：表结构定义，按业务域分目录。','`数据库DDL/` 按业务域分目录，保存表结构定义。'],
 ['`数据库DDL/`：表结构定义。','数据库DDL/ 用于定义表结构。'],
 ['数据库DDL/：表结构定义。','`数据库DDL/` 用于定义表结构。'],
 ['[表定义](<数据库DDL/物流管理/运力池 tr_capacity_pool.sql>)：查表结构。','[表结构入口](<数据库DDL/物流管理/运力池 tr_capacity_pool.sql>) 用于查表结构。'],
 ['[入口](Script/handler\\(foo\\).groovy)：脚本入口。','[脚本](<Script/handler(foo).groovy>) 是入口。'],
 ['`C:\\`：根目录。','根目录为 `C:\\`。'],
 ['读取 `数据库DDL/未确认/表.sql`，这是入口。','入口是 `数据库DDL/未确认/表.sql`，可以读取。'],
]){const m=fixture(output),out=await run(m,source);assert.ok(out.text.includes(output));assert.equal(m.calls,2,'real rewrites still require independent audit');assert.equal(out.report.auditedGroups,1);assert.equal(scanManagedBlocks(out.text).issues.length,0);}
for(const [source,output]of[
 ['`数据库DDL/`：表结构定义。','`数据库DDL2/`：表结构定义。'],
 ['[入口](Script/handler(foo).groovy)：脚本入口。','[入口](Script/handler(bar).groovy)：脚本入口。'],
 ['路径 C:\\temp\\table.sql：表定义。','路径 C:\\temp\\other.sql：表定义。'],
 ['共 3 张表，已确认表结构。','共 2 张表，已确认表结构。'],
 ['仅当账套为 A 时才加载，不读本地文件。','会加载本地文件。'],
 ['[已确认入口](doc/guide.md) 可供定位。','[待核实入口](doc/guide.md) 可供定位。'],
]){const m=fixture(output);await assert.rejects(run(m,source),/丢失|原文没有/);assert.equal(m.calls,1,'actual invariant loss is rejected before audit or write');}
console.log('PASS: Markdown-aware invariant boundaries accept DDL descriptions/formatting but reject real path, numeric, condition and confirmation changes; every rewrite remains independently audited');
