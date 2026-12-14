// Index policy is independent of model prose: observed relationships and scan
// coverage are rendered from scanner facts, never from the model's confidence.
const cell=value=>String(value??'').replace(/[\r\n|]/g,' ').replace(/<!--|-->/g,'').trim();
export const INDEX_HEADINGS=['快速导航','项目与目录索引','文件与主题索引','跨项目关系','扫描覆盖范围'];
export function quickNavigation(document, limit=8000){
  const body=String(document??'').replace(/<!--[\s\S]*?-->/g,'');
  const match=/^## 快速导航[^\n]*\n([\s\S]*?)(?=^## |$(?![\s\S]))/m.exec(body);
  if(!match)return {text:'已有说明使用旧格式；请按需读取全文，查看已有项目小节。',legacy:true,truncated:false};
  const text='## 快速导航\n'+match[1].trim();
  return {text:text.slice(0,limit),legacy:false,truncated:text.length>limit};
}
const section=(text,name)=>{
  const blocks=String(text).split(/(?=^## )/m);
  return blocks.find(block=>new RegExp('^## '+name+'(?:[ \t（(]|\\n)').test(block))??'';
};
// Adapted principles, not copied workflow: Anthropic doc-coauthoring's audience
// focus, section curation, redundancy review and reader testing. Generation is
// still evidence-bounded and requires an explicit user action, not a skill run.
export const INDEX_BUDGETS=Object.freeze({navigation:1800,project:1200,total:30000});

// Compact presentation padding in MODEL-GENERATED tables only. Delimiters inside
// escaped text or backticks are not cells; code/path/status bytes stay intact.
function tableCells(line){
  let ticks=0,start=0;const cells=[];
  for(let i=0;i<line.length;i++){
    if(line[i]==='\\'){i++;continue;}
    if(line[i]==='`'){let n=1;while(line[i+n]==='`')n++;if(!ticks)ticks=n;else if(ticks===n)ticks=0;i+=n-1;continue;}
    if(line[i]==='|'&&!ticks){cells.push(line.slice(start,i).trim());start=i+1;}
  }
  cells.push(line.slice(start).trim());
  if(cells[0]==='')cells.shift();if(cells.at(-1)==='')cells.pop();
  return cells;
}
export function compactGeneratedTables(text){
  const seen=new Set(),out=[];
  for(const line of String(text).split('\n')){
    if(!/^\s*\|/u.test(line)){seen.clear();out.push(line);continue;}
    const cells=tableCells(line).map(c=>/^:?-{3,}:?$/u.test(c)?(c.startsWith(':')?':':'')+'---'+(c.endsWith(':')?':':''):c);
    const row='| '+cells.join(' | ')+' |';
    if(!seen.has(row)){seen.add(row);out.push(row);}
  }
  return out.join('\n');
}
function curated(text){
  const seen=new Set();let scope='';
  return compactGeneratedTables(text).split(/\n{2,}/u).filter(part=>{
    if(/^#{1,3} /mu.test(part)){scope+=part.match(/^#{1,3} .+/gmu)?.join('\n')??'';return true;}
    if(!part.trim()||/^\s*\|/u.test(part))return true;
    const key=scope+'\0'+part.trim();if(seen.has(key))return false;seen.add(key);return true;
  }).join('\n\n');
}
function budget(text,max,label){if(text.length>max)throw new Error('生成内容过长：'+label+'超过 '+max+' 字符，请重试生成更精简的索引；未写入。');}
// A scanner-resolved edge is navigation evidence, not a runtime call. Retain
// one example per directed directory pair; never resolve package names here.
const edgeLabel='目录关联（已观察静态引用，非运行证明）：';
function addDirectoryEdges(details,projects){
  return details.split(/(?=^### )/mu).map(block=>{
    const name=/^### ([^\n]+)/u.exec(block)?.[1]?.trim();
    const p=projects.find(p=>p.name===name);
    if(!p)return block;
    let base=block.split('\n').filter(line=>!line.startsWith(edgeLabel)).join('\n').trimEnd();
    if(base==='### '+name)base+='\n\n目录：`'+cell(p.path??name)+'`';
    const rows=[],pairs=new Set();
    for(const {from,to,kind} of p.facts?.importEdges??[]){
      if(kind!=='internal'||!from||!to)continue;
      const dir=path=>path.split('/').slice(0,-1).join('/')||'.';
      const pair=JSON.stringify([dir(from),dir(to)]);
      if(dir(from)===dir(to)||pairs.has(pair))continue;
      const row=`${edgeLabel}\`${cell(from)}\` → \`${cell(to)}\``;
      if([base,...rows,row].join('\n\n').length>INDEX_BUDGETS.project)continue;
      pairs.add(pair);rows.push(row);if(rows.length===2)break;
    }
    return [base,...rows].join('\n\n')+'\n\n';
  }).join('');
}
function samples(values){
  const all=[...new Set(values)],shown=all.filter(v=>typeof v==='string'&&v.length<=180).slice(0,3);
  return `共 ${all.length} 个路径；`+(shown.length?'样例：'+shown.map(v=>'`'+cell(v)+'`').join('、'):'无短路径样例')+(all.length>shown.length?`；另 ${all.length-shown.length} 个省略`:'');
}
function coverage(projects){
  const lines=['## 扫描覆盖范围','',
    '仅作定位索引，已读路径仅列样例，成功读取也可能仅为片段。主机深度 6、WSL 深度 4；每项目最多列举 800 个文件，每目录 400 项。扫描明细只在本节保留一次。','',
    '| 项目 | 已列举文件 | 已列举目录次数 | 内容读取成功 | 读取失败/拒绝 | 目录失败 | 边界/截断 |','|---|---|---|---|---|---|---|'];
  for(const p of projects){
    const f=p.facts??{},c=f.coverage;
    lines.push(`| ${cell(p.name)} | ${f.fileCount??0} | ${c?.directoriesListed??'未报告'} | ${c?.readPaths?.length??'未报告'} | ${c?.failedReads?.length??'未报告'} | ${c?.directoryErrors??'未报告'} | ${p.error?cell(p.error):!c?'覆盖信息未报告':f.truncated||c.truncated?'仅部分覆盖':'内容仍为抽样'} |`);
  }
  for(const p of projects){
    const c=p.facts?.coverage;
    if(c?.readPaths?.length)lines.push('',`**${cell(p.name)} 已读片段**：${samples(c.readPaths)}。`);
    if(c?.failedReads?.length)lines.push('',`**${cell(p.name)} 读取失败/拒绝**：${samples(c.failedReads)}。`);
  }
  return lines.join('\n');
}
export const uncertainClaim=text=>/(?:可能|假如|假设|估计|似乎|不明确|暂不清楚|未知|尚待|猜测|推测|大概|也许|疑似|不确定|尚不明确|尚不清楚|待核实|待确认|未核实|未经验证|未验证|未确认|待查|未读|无法确认|需要核对|尚需|有待|计划新增|拟新增|[?？]|\b(?:maybe|probably|possibly|might|unverified|unknown|todo|tbd)\b)/iu.test(text);
export function finalizeWorkspaceIndex(generated,projects){
  const raw=String(generated).replace(/\r\n|\r/gu,'\n');
  if(/<!--|```|~~~/u.test(raw))throw new Error('生成索引不得包含元数据、HTML 或整段代码，请用文件入口代替；未写入。');
  if((raw.match(/^# /gm)??[]).length!==1)throw new Error('生成索引必须只有一个主标题，未写入。');
  const known=new Set([...INDEX_HEADINGS,'项目详情','未确认项','待核实索引']);
  const titles=[...raw.matchAll(/^## ([^\n]+)$/gm)].map(m=>m[1].trim());
  if(titles.some(t=>!known.has(t))||new Set(titles).size!==titles.length||titles.includes('项目详情')&&titles.includes('项目与目录索引')||titles.includes('未确认项')&&titles.includes('待核实索引'))throw new Error('生成索引出现重复或额外章节，未写入。');
  generated=curated(raw.split('\n').filter(line=>/^#{1,3} /u.test(line)||!uncertainClaim(line)).join('\n'));

  const nav=section(generated,'快速导航')||['## 快速导航','','| 项目 | 定位入口 |','|---|---|',...projects.map(p=>`| ${cell(p.name)} | 见下方 ${cell(p.name)} 项目小节 |`)].join('\n')+'\n\n';
  let details=section(generated,'项目与目录索引')||section(generated,'项目详情').replace('## 项目详情','## 项目与目录索引');
  if(!details)throw new Error('索引缺少项目详情，未写入。');
  const detailHeadings=[...details.matchAll(/^### ([^\n]+)$/gm)];
  for(const p of projects){
    const hits=detailHeadings.filter(h=>h[1].trim()===p.name);
    if(hits.length===0)throw new Error('索引遗漏项目：'+p.name+'，未写入。');
    if(hits.length!==1)throw new Error('索引重复项目：'+p.name+'，未写入。');
    const at=detailHeadings.indexOf(hits[0]),end=detailHeadings[at+1]?.index??details.length;
    budget(details.slice(hits[0].index,end),INDEX_BUDGETS.project,p.name+' 项目小节');
  }
  if(detailHeadings.some(h=>!projects.some(p=>p.name===h[1].trim())))throw new Error('索引包含未知项目小节，未写入。');
  details=addDirectoryEdges(details,projects);
  const themes=section(generated,'文件与主题索引')||['## 文件与主题索引','','| 项目 | 关键入口文档 |','|---|---|',...projects.flatMap(p=>(p.facts?.documentEntries??[]).slice(0,4).map(d=>`| ${cell(p.name)} | \`${cell(d.path)}\` |`))].join('\n')+'\n\n';
  const evidence=['## 跨项目关系','','只记录精确构建依赖声明，不据此推断部署、调用成功或实际数据流。','', '| 来源 | 目标 | 关系及证据 | 状态 |','|---|---|---|---|'];
  let relations=0;const relationKeys=new Set();
  for(const p of projects){
    const f=p.facts??{};
    for(const peer of projects.filter(other=>other!==p)){
      const name=peer.facts?.declaredName,key=JSON.stringify([p.name,name,peer.name]);
      if(name&&projects.filter(q=>q.facts?.declaredName===name).length===1&&(f.dependencies??[]).includes(name)&&f.manifestPaths?.length&&!relationKeys.has(key)){
        relationKeys.add(key);if(relations>=6){relations++;continue;}evidence.push(`| ${cell(p.name)} | 包 \`${cell(name)}\` | 精确匹配目标包名；来源项目扫描清单：${samples(f.manifestPaths)} | 已观察声明；${cell(peer.name)} 声明该包名 |`);relations++;
      }
    }

  }
  if(relations>6)evidence.push('',`另有 ${relations-6} 条声明未展示。`);
  budget(nav,INDEX_BUDGETS.navigation,'快速导航');

  const title=generated.match(/^# [^\n]+/m)?.[0];
  const body=[title,'',nav.trim(),'',details.trim(),'',themes.trim(),'',evidence.join('\n')].join('\n');
  budget(body,Math.min(12000,3000+projects.length*900),'导航正文');
  const result=body+'\n\n'+coverage(projects)+'\n';
  budget(result,INDEX_BUDGETS.total,'工作区索引（含扫描证据）');
  return result;
}
