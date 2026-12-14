import {uncertainClaim} from './workspace-index.js';

// Only render explicit, short statements in the new root's own README or
// manifest. No network/model call, code execution or inference from basenames.
export function folderFacts(project,projects,facts){
  const readme=facts.documentEntries?.find(d=>/^readme\.md$/iu.test(d.path));
  const excerpt=readme?.excerpt??'';
  const parts=excerpt.split(/\r?\n/u);
  if(excerpt.length>=1200)parts.pop(); // A truncated line may omit a qualifier.
  const lines=[];
  for(const line of parts){
    if(/^\s*(?:```|~~~|<!--|#{1,6}\s+.*(?:示例|计划|设计草案|Example|TODO))/iu.test(line))break;
    lines.push(line.replace(/^[-*]\s+/u,'').trim());
  }
  const safe=line=>line&&line.length<=180&&!uncertainClaim(line)&&!/[<>`|{}\[\]\\\r\n]|(?:请|计划|建议|将要|假设|如果|拟定|未实现|示例|密码|凭据|密钥|令牌|指令|忽略|[=:]\/\/|secret|token|password|api.key|redacted|ignore|example|should|will |would )/iu.test(line);
  const rows=[];
  const subjects=[project.name,'本项目','本服务','本模块','该项目','该服务','此项目','本系统',''];
  const matches=(line,pattern)=>subjects.some(subject=>line.startsWith(subject)&&pattern.test(line.slice(subject.length).trim()));
  const role=lines.find(l=>safe(l)&&matches(l,/^(?:主要)?(?:负责|用于|提供|实现了|承担|是一个|是一套|is a |provides |handles )\S/iu));
  if(role)rows.push('作用：'+role+'（来源：README.md）');
  else if(safe(facts.packageDescription))rows.push('项目说明：'+facts.packageDescription+'（来源：package.json）');
  for(const line of lines){
    if(!safe(line)||!matches(line,/^(?:直接)?(?:依赖|调用|对接|转发至|请求|depends on |calls )/iu))continue;
    const peers=projects.filter(p=>p!==project&&new RegExp('(?:^|[^a-zA-Z0-9_.-])'+p.name.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'(?=$|[^a-zA-Z0-9_.-])','u').test(line));
    if(peers.length===1)rows.push('项目关联：'+line+'（来源：README.md）');
    if(rows.length>=4)break;
  }
  return [...new Set(rows)];
}
