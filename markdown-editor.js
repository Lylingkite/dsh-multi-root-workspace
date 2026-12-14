/** Source-range, browser-safe Markdown editor. This file is also inlined into
 * the client factory (remove the line-leading `export ` tokens). No loader
 * imports or HTML serialization. Unsupported syntax remains a source-mode job. */
const mdLinePattern = /[^\r\n]*(?:\r\n|\r|\n|$)/gu;
const mdFencePattern = /^ {0,3}(`{3,}|~{3,})([^\r\n]*)$/u;
const mdHeadingPattern = /^( {0,3})(#{1,6})([ \t]+|$)(.*)$/u;
const mdListPattern = /^(\s*)([-+*]|\d{1,9}[.)])([ \t]+)(.*)$/u;
const mdTrimStart = /^[ \t]*/u;
const mdTrimEnd = /[ \t]*$/u;
const mdPunctuation = /[!"#$%&'()*+,\-./:;<=>?@[\\\]^_`{|}~]/u;

function mdLines(source) {
  return [...source.matchAll(mdLinePattern)].filter(m => m[0]).map(m => {
    const eol = /(?:\r\n|\r|\n)$/u.exec(m[0])?.[0] ?? '';
    return { start:m.index, end:m.index+m[0].length-eol.length, next:m.index+m[0].length, text:m[0].slice(0,m[0].length-eol.length), eol };
  });
}

function mdTableCells(line) {
  const { text, start } = line;
  if(!text.includes('|'))return null;
  const result=[];
  let left=0,slashes=0;
  const push=right=>{
    const raw=text.slice(left,right), min=raw.match(mdTrimStart)[0].length;
    const max=Math.max(min,raw.length-raw.match(mdTrimEnd)[0].length);
    result.push({ start:start+left+min, end:start+left+max });
  };
  for(let i=0;i<text.length;i++){
    const c=text[i];
    if(c==='|'&&slashes%2===0){push(i);left=i+1;}
    slashes=c==='\\'?slashes+1:0;
  }
  if(!left)return null;
  push(text.length);
  if(/^\s*\|/u.test(text))result.shift();
  if(left&&/^\s*$/u.test(text.slice(left)))result.pop();
  return result.length?result:null;
}

function mdUnescape(raw, start, code=false) {
  let value='';const offsets=[start];
  for(let i=0;i<raw.length;i++){
    if(!code&&raw[i]==='\\'&&i+1<raw.length&&mdPunctuation.test(raw[i+1]))i++;
    value+=raw[i];offsets.push(start+i+1);
  }
  return {value,offsets};
}

// The scanner preserves the exact offsets of display characters (including
// escaped pipes in cells). Delimiters and unsupported tokens are never edited
// implicitly or regenerated from DOM HTML.
function mdInline(source,start,end,editable=true) {
  const text=source.slice(start,end), out=[];
  const push=(type,from,to,extra={})=>{
    const decoded=mdUnescape(text.slice(from,to),start+from,type==='code');
    out.push({type,start:start+from,end:start+to,editable,...decoded,...extra});
  };
  let last=0;
  // Precompute the next delimiters so incomplete Markdown cannot trigger
  // quadratic regex retries (e.g. a line consisting solely of ````... or '[').
  const nextMark=new Int32Array(text.length+1), nextClose=new Int32Array(text.length+1), nextParen=new Int32Array(text.length+1);
  const nextOpen=new Int32Array(text.length+1);
  let star=-1,bracket=-1,paren=-1,open=-1;
  for(let i=text.length;i>=0;i--){
    nextMark[i]=star;nextClose[i]=bracket;nextParen[i]=paren;nextOpen[i]=open;
    if(text[i]==='*')star=i;
    if(text[i]===']')bracket=i;
    if(text[i]===')')paren=i;
    if(text[i]==='[')open=i;
  }
  const codeRuns=new Map();
  for(const run of text.matchAll(/`+/gu)){
    const count=run[0].length;
    const list=codeRuns.get(count)??[];list.push(run.index);codeRuns.set(count,list);
  }
  let slashes=0;
  for(let i=0;i<text.length;){
    const char=text[i], escaped=slashes%2===1;
    slashes=char==='\\'?slashes+1:0;
    if(escaped||!['`','*','['].includes(char)){i++;continue;}
    let type,from,to,next,extra={};
    if(char==='`'){
      let j=i+1;while(text[j]==='`')j++;
      const count=j-i, matches=codeRuns.get(count)??[];
      let lo=0,hi=matches.length;
      while(lo<hi){const mid=(lo+hi)>>>1;if(matches[mid]<j)lo=mid+1;else hi=mid;}
      if(matches[lo]>j){type='code';from=j;to=matches[lo];next=to+count;extra.delimiter=text.slice(i,j);}
      else{i=j;continue;}
    }else if(char==='*'){
      const count=text[i+1]==='*'?2:1, close=nextMark[i+count-1];
      if(close>i+count&&(count===1||text[close+1]==='*')){
        type=count===2?'strong':'em';from=i+count;to=close;next=close+count;
      }
    }else if(char==='['&&text[i-1]!=='!'){
      const close=nextClose[i];
      if(close>i+1&&(nextOpen[i]<0||nextOpen[i]>close)&&text[close+1]==='('){
        const finish=nextParen[close+1];
        if(finish>close+2){
          const href=text.slice(close+2,finish);
          if(!/[\s()]/u.test(href)){type='link';from=i+1;to=close;next=finish+1;extra.href=href;}
        }
      }
    }
    if(!type){i++;continue;}
    if(i>last)push('text',last,i);
    push(type,from,to,extra);
    last=next;i=next;
  }
  if(last<text.length||!out.length)push('text',last,text.length);
  return out;
}

function mdKnowledgeEnd(source,lines,index) {
  const line=lines[index];
  const marker=/<!-- dsh-knowledge:v1 ([A-Za-z0-9+/=]+) -->/u.exec(line.text);
  try {
    if(marker&&marker[1].length<200000){
      const bytes=Uint8Array.from(atob(marker[1]),c=>c.charCodeAt(0));
      const {rendered}=JSON.parse(new TextDecoder().decode(bytes));
      if(typeof rendered==='string'&&rendered.length){
        // The stored rendered value is LF, while the containing file can be CRLF.
        const prefix=source.slice(line.next,line.next+rendered.length*2+16).replace(/\r\n?/gu,'\n');
        const canonical=rendered.replace(/\r\n?/gu,'\n').trimEnd();
        if(canonical&&prefix.startsWith(canonical))return index+1+canonical.split('\n').length;
      }
    }
  }catch{ /* Invalid metadata is protected until the next managed boundary. */ }
  const end=lines.findIndex((l,i)=>i>index&&/<!-- dsh-managed:end\b/u.test(l.text));
  return end>=0?end:lines.length;
}

export function markdownEditorModel(value) {
  const source=String(value??''), lines=mdLines(source), blocks=[];
  let protectedUntil=-1;
  const push=(type,i,j,props={})=>{
    blocks.push({type,line:i,endLine:j,start:lines[i].start,end:lines[j-1].end,protected:i<protectedUntil,...props});
  };
  const cellParts=(cell,i,editable)=>mdInline(source,cell.start,cell.end,editable).map(p=>({...p,context:'cell',line:i}));
  const flexParts=(i,start,end,context,editable=true)=>mdInline(source,start,end,editable).map(p=>({...p,context,line:i}));
  for(let i=0;i<lines.length;){
    const {text,start,end}=lines[i];
    if(!text.trim()||text==='\ufeff'){i++;continue;}
    const fence=mdFencePattern.exec(text);
    const heading=mdHeadingPattern.exec(text.replace(/^\ufeff/u,''));
    const metadata=text.includes('<!-- dsh-knowledge:');
    if(metadata)protectedUntil=Math.max(protectedUntil,mdKnowledgeEnd(source,lines,i));
    if(/^\s*<!--/u.test(text.replace(/^\ufeff/u,''))||metadata){
      let j=i+1;
      if(!text.includes('-->'))while(j<lines.length&&!lines[j++].text.includes('-->')){}
      push('comment',i,j,{protected:true});i=j;continue;
    }
    if(fence){
      const delimiter=fence[1], closing=new RegExp('^ {0,3}'+delimiter[0]+'{'+delimiter.length+',}[ \\t]*$','u');
      let j=i+1;while(j<lines.length&&!closing.test(lines[j].text))j++;
      const codeLines=[];
      for(let n=i+1;n<j;n++){
        const l=lines[n], decoded=mdUnescape(l.text,l.start,true);
        codeLines.push([{type:'code-line',start:l.start,end:l.end,editable:true,line:n,context:'fence',delimiter,...decoded}]);
      }
      push('codeblock',i,j<lines.length?j+1:j,{lang:fence[2].trim().split(/\s/u)[0],codeLines});i=j<lines.length?j+1:j;continue;
    }
    if(heading){
      const before=(text.startsWith('\ufeff')?1:0)+heading[1].length+heading[2].length+heading[3].length;
      const tail=heading[4].match(/(?:[ \t]+#+)?[ \t]*$/u)[0].length;
      push('heading',i,i+1,{level:heading[2].length,parts:flexParts(i,start+before,end-tail,'heading')});i++;continue;
    }
    if(/^ {0,3}(?:(?:\*[ \t]*){3,}|(?:-[ \t]*){3,}|(?:_[ \t]*){3,})$/u.test(text)){
      push('rule',i,i+1);i++;continue;
    }
    const cells=mdTableCells(lines[i]), div=lines[i+1]&&mdTableCells(lines[i+1]);
    if(cells&&div?.length===cells.length&&div.every(cell=>/^:?-{3,}:?$/u.test(source.slice(cell.start,cell.end)))){
      const rows=[];let j=i+2;
      for(;j<lines.length&&lines[j].text.trim();j++){
        const row=mdTableCells(lines[j]);
        if(!row||/^\s*(?:#|>|<!--)/u.test(lines[j].text)||mdFencePattern.test(lines[j].text)||mdListPattern.test(lines[j].text)||j===protectedUntil)break;
        // Malformed GFM rows are still visible; missing cells cannot be edited.
        rows.push(row.map(cell=>cellParts(cell,j,true)));
      }
      push('table',i,j,{head:cells.map(cell=>cellParts(cell,i,true)),rows,align:div.map(cell=>{
        const s=source.slice(cell.start,cell.end);return s.startsWith(':')?(s.endsWith(':')?'center':'left'):(s.endsWith(':')?'right':undefined);
      })});i=j;continue;
    }
    if(mdListPattern.test(text)){
      const items=[];let j=i;
      const first=mdListPattern.exec(text), ordered=/^\d/u.test(first[2]);
      while(j<lines.length){
        const l=lines[j],match=mdListPattern.exec(l.text);
        if(!match||/^\d/u.test(match[2])!==ordered||j===protectedUntil)break;
        const marker=match[1].length+match[2].length+match[3].length;
        const task=/^\[([ xX])\][ \t]+/u.exec(match[4]);
        items.push({indent:match[1].length,checked:task?task[1]!==' ':null,parts:flexParts(j,l.start+marker+(task?.[0].length??0),l.end,'list',!match[1].includes('\t')&&!/[<>]/u.test(match[4]))});
        j++;
      }
      push('list',i,j,{items,ordered,firstNumber:ordered?+first[2].slice(0,-1):null});i=j;continue;
    }
    if(/^ {0,3}>/u.test(text)){
      const prefix=/^ {0,3}>[ \t]?/u.exec(text)[0];
      push('quote',i,i+1,{parts:flexParts(i,start+prefix.length,end,'quote',false)});i++;continue;
    }
    const group=[];let j=i;
    while(j<lines.length){
      const l=lines[j];
      if(!l.text.trim()||(j>i&&(/^\s*(?:[#>|]|<!--)/u.test(l.text)||mdListPattern.test(l.text)||mdFencePattern.test(l.text)||j===protectedUntil)))break;
      const min=l.text.match(mdTrimStart)[0].length, max=l.text.length-l.text.match(mdTrimEnd)[0].length;
      const simple=min<4&&!/[<>]|!?\[[^\]]*\]\s*[:\[]/u.test(l.text) && !l.text.includes('<!--');
      group.push({parts:flexParts(j,l.start+min,l.start+Math.max(min,max),'paragraph',simple),hard:/ {2,}$/u.test(l.text)});j++;
    }
    if(!group.length){group.push({parts:flexParts(i,start,end,'paragraph',false),hard:false});j=i+1;}
    push('paragraph',i,j,{group});i=j;
  }
  return {source,lines,blocks,eol:lines.find(l=>l.eol)?.eol??'\n'};
}

export function markdownEditorHeadings(text, _parseMarkdown) {
  return markdownEditorModel(text).blocks.filter(b=>b.type==='heading').map(b=>({id:`md-heading-${b.line}`,level:b.level,line:b.line,text:b.parts.map(p=>p.value).join('')}));
}

function mdLiteral(value,unit) {
  // Escape syntax while keeping normal punctuation as readable source; list
  // markers/heading prefixes need extra protection only at the line opening.
  const clean=String(value??'').replace(/[\r\n\u2028\u2029]+/gu,' ').replace(/[\0-\x08\x0b\x0c\x0e-\x1f\x7f]/gu,'');
  if(unit.type==='code-line')return clean;
  if(unit.type==='code') {
    if(clean.includes('`')||(unit.context==='cell'&&clean.includes('|')))return null;
    return clean;
  }
  const escaped=clean.replace(/[\\`*_[\]<>!]/gu,'\\$&');
  return unit.context==='cell'?escaped.replace(/\|/gu,'\\|'):escaped;
}

function mdSplice(source,start,end,replacement){return source.slice(0,start)+replacement+source.slice(end);}
function mdValidUnit(source,unit){
  if(!unit?.editable||!Number.isInteger(unit.start)||!Number.isInteger(unit.end)||unit.start<0||unit.end<unit.start||unit.end>source.length)return false;
  return source.slice(unit.start,unit.end)===unit.raw;
}
function mdRange(unit,from,to){
  const length=unit.value.length;
  if(!Number.isInteger(from)||!Number.isInteger(to)||from<0||to<from||to>length)return null;
  // JS offsets / DOM ranges use UTF-16; reject accidental surrogate splitting.
  for(const at of [from,to])if(at&&/^[\udc00-\udfff]/u.test(unit.value.slice(at,at+1))&&/[\ud800-\udbff]$/u.test(unit.value.slice(at-1,at)))return null;
  return [unit.offsets[from],unit.offsets[to]];
}

export function editMarkdownUnit(source,unit,from,to,replacement) {
  if(!mdValidUnit(source,unit))return source;
  const range=mdRange(unit,from,to);if(!range)return source;
  let value=mdLiteral(replacement,unit);if(value===null)return source;
  if(unit.context==='paragraph'&&unit.type==='text'&&from===0&&unit.atLineStart){
    const rest=value+source.slice(range[1],unit.end);
    // Never turn a typed fragment into a heading/list/table/fence. If the
    // marker crosses the splice (including deletion), reject rather than
    // altering bytes outside the selected range.
    const opening=/^(?:[-+#|~>]|\d+[.)])/u.exec(rest);
    if(opening){
      const res=opening[0];
      if(!value.startsWith(res))return source;
      const at=/^\d/u.test(res)?res.length-1:0;
      value=value.slice(0,at)+'\\'+value.slice(at);
    }
  }
  if(unit.type==='code-line'){
    const line=source.slice(unit.start,range[0])+value+source.slice(range[1],unit.end);
    const closing=new RegExp('^ {0,3}'+unit.delimiter[0]+'{'+unit.delimiter.length+',}[ \t]*$','u');
    if(closing.test(line)||/<!--\s*dsh-(?:managed|knowledge)(?::|\s)/u.test(line))return source;
  }
  if(unit.type!=='text'&&unit.type!=='code-line'&&from===0&&to===unit.value.length&&!value)return source;
  return mdSplice(source,range[0],range[1],value);
}

function mdAttach(model,parts,block){
  return parts.map(p=>({...p,raw:model.source.slice(p.start,p.end),editable:p.editable&&!block.protected,
    lineStart:model.lines[p.line].start,lineEnd:model.lines[p.line].end,
    atLineStart:p.start===model.lines[p.line].start+model.lines[p.line].text.match(mdTrimStart)[0].length,
    blockType:block.type, blockLine:block.line, blockEndLine:block.endLine }));
}

export function markdownEditorUnits(model,block){
  const collect=parts=>mdAttach(model,parts,block);
  if(block.parts)return collect(block.parts);
  if(block.group)return block.group.flatMap(line=>collect(line.parts));
  if(block.items)return block.items.flatMap(item=>collect(item.parts));
  if(block.head)return [...block.head,...block.rows.flat()].flatMap(collect);
  if(block.codeLines)return block.codeLines.flatMap(collect);
  return [];
}

function mdSafeEditorHref(value,safeHref){
  const href=String(value??'').trim();
  if(!href||/[\u0000-\u0020\u007f\\()<>]/u.test(href)||/^\/\//u.test(href))return null;
  if(/^(?:https?:\/\/[^/?#]|mailto:[^:]+)/iu.test(href))return safeHref?safeHref(href):href;
  // Relative and fragment links are allowed, but any unrecognized scheme or
  // network-path reference is just text. No URL normalization is performed.
  if(!/^[^/?#]*:/u.test(href))return href;
  return null;
}

/** Toolbar transforms only the exact selected source or an eligible single
 * physical line. Block insertions always append outside managed regions. */
export function formatMarkdownSource(source,action,selection=null,options={}){
  const unit=selection?.unit,valid=unit&&mdValidUnit(source,unit);
  const model=markdownEditorModel(source);
  const eol=model.eol;
  if(action==='bold'||action==='link'){
    if(!valid||unit.type!=='text')return source;
    const range=mdRange(unit,selection.from,selection.to);if(!range||range[0]===range[1])return source;
    const raw=source.slice(...range);
    if(!raw.trim()||raw.trim()!==raw)return source;
    if(action==='bold')return mdSplice(source,range[0],range[1],'**'+raw+'**');
    const href=mdSafeEditorHref(options.href,options.safeHref);if(!href||/[\[\]]/u.test(raw))return source;
    return mdSplice(source,range[0],range[1],`[${raw}](${href})`);
  }
  if(action==='list-add'||action==='list-remove'){
    if(!valid||unit.context!=='list')return source;
    const block=model.blocks.find(b=>b.type==='list'&&b.line===unit.blockLine);
    const line=model.lines[unit.line], marker=line&&mdListPattern.exec(line.text);
    if(!block||!marker||marker[1].includes('\t'))return source;
    const indent=marker[1].length;
    let after=unit.line+1;
    while(after<block.endLine){
      const child=mdListPattern.exec(model.lines[after].text);
      if(!child||child[1].length<=indent)break;
      after++;
    }
    if(action==='list-remove'){
      // Don’t delete a parent line and silently reparent its nested items.
      return after===unit.line+1?mdSplice(source,line.start,line.next,''):source;
    }
    const siblingBefore=model.lines[after-1]??line;
    const number=/^(\d+)([.)])$/u.exec(marker[2]);
    const newMarker=number?String(Math.min(999999999,Number(number[1])+1))+number[2]:marker[2];
    const entry=marker[1]+newMarker+marker[3]+String(options.label??'新条目').replace(/[\r\n]/g,' ');
    const sep=siblingBefore.eol||line.eol||eol;
    return siblingBefore.eol?mdSplice(source,siblingBefore.next,siblingBefore.next,entry+sep):mdSplice(source,siblingBefore.end,siblingBefore.end,sep+entry);
  }
  if(action==='heading'||action==='list'){
    if(!valid||unit.blockEndLine!==unit.blockLine+1||!['heading','paragraph','list'].includes(unit.context))return source;
    const line=model.lines[unit.line];if(!line)return source;
    const indent=/^\ufeff? {0,3}/u.exec(line.text)[0].length;
    const rest=line.text.slice(indent);
    if(!rest.trim())return source;
    const marker=/^(?:#{1,6}[ \t]+|[-+*][ \t]+|\d{1,9}[.)][ \t]+)/u.exec(rest)?.[0]??'';
    if(unit.context==='heading'&&/[ \t]+#+[ \t]*$/u.test(rest))return source;
    const level=options.level;
    const next=action==='list'?(options.ordered?'1. ':'- '):Number.isInteger(level)&&level>=1&&level<=6?'#'.repeat(level)+' ':'';
    if(!next&&marker&&unit.context!=='heading')return source;
    return mdSplice(source,line.start+indent,line.start+indent+marker.length,next);
  }
  if(action==='table'||action==='fence'){
    const example=action==='table'?['| 列一 | 列二 |','| --- | --- |','| 内容 | 内容 |']:['```','代码','```'];
    const anchor=valid&&unit.line===unit.blockEndLine-1?model.lines[unit.line]:null;
    const at=anchor?.end??source.length;
    // No insertion before a managed end anchor unless there is already a
    // legitimate editable unit at this location. Never edit metadata ranges.
    const remaining=source.slice(at);
    const before=source.slice(0,at);
    const pad=before?(before.endsWith(eol+eol)?'':before.endsWith(eol)?eol:eol+eol):'';
    return before+pad+example.join(eol)+(remaining.startsWith(eol+eol)?'':eol)+remaining;
  }
  return source;
}

function mdSelectionOffsets(node) {
  const selection=node?.ownerDocument?.getSelection?.();
  if(!selection||!selection.rangeCount)return null;
  const range=selection.getRangeAt(0);
  if(!node.contains(range.startContainer)||!node.contains(range.endContainer))return null;
  const at=(child,offset)=>{const r=node.ownerDocument.createRange();r.selectNodeContents(node);r.setEnd(child,offset);return r.toString().length;};
  return {from:at(range.startContainer,range.startOffset),to:at(range.endContainer,range.endOffset)};
}

function mdSetSelection(node,from,to=from){
  const doc=node?.ownerDocument, selection=doc?.getSelection?.();if(!selection||!node)return;
  // The editor only creates plain text nodes. Use the factory DOM API, never
  // interpret document content as HTML or accept rich HTML from clipboard.
  const target=node.firstChild??node, length=node.firstChild?.textContent?.length??0;
  const range=doc.createRange();range.setStart(target,Math.min(from,length));range.setEnd(target,Math.min(to,length));
  selection.removeAllRanges();selection.addRange(range);
}

function mdDelta(previous,next) {
  const a=[...previous],b=[...next];let left=0,right=0;
  while(left<a.length&&left<b.length&&a[left]===b[left])left++;
  while(right<a.length-left&&right<b.length-left&&a[a.length-1-right]===b[b.length-1-right])right++;
  return {from:a.slice(0,left).join('').length,to:a.slice(0,a.length-right).join('').length,value:b.slice(left,b.length-right).join('')};
}

/** Create a React component with an in-document toolbar. Preview and edit use
 * the same rendered DOM structure; text leaves alone become editable. */
export function createMarkdownEditor(React,{parseMarkdown:_parseMarkdown,safeHref}={}) {
  const h=React.createElement;
  const labels={mdHeading:'标题',mdBold:'粗体',mdLink:'链接',mdLinkUrl:'输入链接（https://、mailto:、# 或相对路径）',mdList:'列表',mdListAdd:'增加列表项',mdListRemove:'删除列表项',mdListItem:'新条目',mdTable:'表格',mdCode:'代码块',mdToolbar:'Markdown 编辑工具',mdEditText:'编辑文字',mdCannotFormat:'此处无法应用该格式，请调整选区或使用源码模式。'};
  function Editable({unit,id,onPick,onEdit,disabled}){
    const ref=React.useRef(null);
    const composing=React.useRef(false);
    React.useLayoutEffect(()=>{
      const node=ref.current;if(!node)return;
      if(!composing.current&&node.textContent!==unit.value)node.textContent=unit.value;
    },[id,unit.value]);
    React.useEffect(()=>{
      const node=ref.current;if(!node)return;
      const before=e=>{
        const selection=mdSelectionOffsets(node), type=e.inputType??'';
        if(disabled||!selection||type==='insertParagraph'||type==='insertLineBreak'||type==='insertFromDrop'||type.startsWith('format')||type==='deleteByDrag'||type==='historyUndo'||type==='historyRedo'||type==='insertFromPaste'||type==='deleteByCut'){
          e.preventDefault();return;
        }
        if(selection.from===selection.to&&((type.endsWith('Backward')&&selection.from===0)||(type.endsWith('Forward')&&selection.to===node.textContent.length))){e.preventDefault();return;}
        if((type.startsWith('delete')&&type!=='deleteContentBackward'&&type!=='deleteContentForward')&&selection.from===selection.to)e.preventDefault();
      };
      node.addEventListener('beforeinput',before);
      return ()=>node.removeEventListener('beforeinput',before);
    },[id,disabled]);
    const pick=()=>{const sel=mdSelectionOffsets(ref.current);if(sel)onPick(unit,id,sel);};
    const input=()=>{
      const node=ref.current;if(!node||composing.current||disabled)return;
      const pos=mdSelectionOffsets(node)?.to,delta=mdDelta(unit.value,node.textContent??'');
      if(delta.from===delta.to&&!delta.value)return;
      // The browser may supply unexpected nodes on an old implementation; the
      // DOM is only a transient plain-text buffer and not the source of markup.
      const accepted=onEdit(unit,id,delta.from,delta.to,delta.value,pos);
      if(!accepted){node.textContent=unit.value;mdSetSelection(node,delta.from);}
    };
    const paste=e=>{
      e.preventDefault();e.stopPropagation();if(disabled)return;
      const node=ref.current, selection=mdSelectionOffsets(node), value=e.clipboardData?.getData('text/plain');
      if(selection&&typeof value==='string'&&value)onEdit(unit,id,selection.from,selection.to,value);
    };
    return h('span',{ref,'data-md-unit':id,className:'mr-md-editable',role:'textbox','aria-label':labels.mdEditText,'aria-multiline':false,
      contentEditable:disabled?false:'plaintext-only',suppressContentEditableWarning:true,spellCheck:false,
      onFocus:pick,onMouseUp:pick,onKeyUp:pick,onInput:input,onCompositionStart:()=>{composing.current=true;},onCompositionEnd:()=>{composing.current=false;input();},
      onPaste:paste,onDrop:e=>{e.preventDefault();e.stopPropagation();},onCut:e=>{
        e.preventDefault();e.stopPropagation();if(disabled)return;
        const sel=mdSelectionOffsets(ref.current);if(!sel||sel.from===sel.to)return;
        if(!e.clipboardData)return;
        e.clipboardData.setData('text/plain',unit.value.slice(sel.from,sel.to));onEdit(unit,id,sel.from,sel.to,'');
      },onKeyDown:e=>{
        if(e.key==='Enter'&&!e.nativeEvent?.isComposing&&!composing.current){e.preventDefault();return;}
        if(e.key!=='Backspace'&&e.key!=='Delete')return;
        // A browser may represent a cross-unit selection; never let native
        // deletion merge leaves, split metadata or remove another DOM node.
        const sel=mdSelectionOffsets(ref.current);
        if(!sel||(sel.from===sel.to&&(e.key==='Backspace'?sel.from===0:sel.to===unit.value.length)))e.preventDefault();
      }});
  }
  return function MarkdownEditor({text,onChange,editing=false,disabled=false,onHeading,t,toolbar=true}){
    const source=String(text??''), model=React.useMemo(()=>markdownEditorModel(source),[source]);
    const active=React.useRef(null), wanted=React.useRef(null), root=React.useRef(null);
    const [notice,setNotice]=React.useState('');
    const label=k=>{const translated=t?.(k);return translated&&translated!==k?translated:labels[k]??k;};
    const pick=(unit,id,selection)=>{active.current={unit,id,...selection};};
    React.useLayoutEffect(()=>{
      const job=wanted.current;if(!job)return;wanted.current=null;
      const node=root.current?.querySelector?.(`[data-md-unit="${job.id}"]`);
      if(!node)return;node.focus();mdSetSelection(node,job.pos);
      const selection=mdSelectionOffsets(node);if(selection){const unit=model.blocks.flatMap(block=>markdownEditorUnits(model,block)).find(candidate=>candidate.start===job.start);if(unit)pick(unit,job.id,selection);}
    },[source]);
    const apply=(unit,id,from,to,value,pos)=>{
      if(disabled||!editing||typeof onChange!=='function')return false;
      const next=editMarkdownUnit(source,unit,from,to,value);
      if(next===source)return false;
      wanted.current={id,start:unit.start,pos:pos??from+String(value).replace(/[\r\n\u2028\u2029]+/gu,' ').length};
      onChange(next);setNotice('');return true;
    };
    const action=(name,options={})=>{
      if(disabled||!editing||typeof onChange!=='function')return;
      const chosen=active.current;
      if(name==='link'){
        if(!chosen||chosen.from===chosen.to){setNotice(label('mdCannotFormat'));return;}
        const href=globalThis.prompt?.(label('mdLinkUrl'));if(!href)return;
        options={...options,href,safeHref};
      }
      if(name==='heading'){
        const current=chosen&&model.blocks.find(b=>b.line===chosen.unit.blockLine);
        options={...options,level:current?.type==='heading'?(current.level===2?3:0):2};
      }
      if(name==='list-add')options={...options,label:label('mdListItem')};
      const next=formatMarkdownSource(source,name,chosen,options);
      if(next===source){setNotice(label('mdCannotFormat'));return;}
      active.current=null;onChange(next);setNotice('');
    };
    const tools=editing&&toolbar&&h('div',{className:'mr-md-toolbar',role:'toolbar','aria-label':label('mdToolbar')},
      ...[['heading','mdHeading'],['bold','mdBold'],['link','mdLink'],['list','mdList'],['list-add','mdListAdd'],['list-remove','mdListRemove'],['table','mdTable'],['fence','mdCode']].map(([name,key])=>h('button',{
        key,type:'button',disabled,onMouseDown:e=>e.preventDefault(),onClick:()=>action(name)
      },label(key))));
    const parts=(raw,block,prefix)=>mdAttach(model,raw,block).map((unit,i)=>{
      const id=`${block.line}-${prefix}-${i}`;
      const child=editing&&unit.editable?h(Editable,{unit,id,onPick:pick,onEdit:apply,disabled}):unit.value;
      switch(unit.type){
        case 'code':return h('code',{key:id},child);
        case 'em':return h('em',{key:id},child);
        case 'strong':return h('strong',{key:id},child);
        case 'link':{
          const href=!editing&&mdSafeEditorHref(unit.href,safeHref);
          return href?h('a',{key:id,href,target:'_blank',rel:'noreferrer noopener'},child):h('span',{key:id,className:'mr-md-link'},child);
        }
        default:return h(React.Fragment,{key:id},child);
      }
    });
    const body=model.blocks.map(block=>{
      const {line}=block;
      const protectedProps=block.protected?{'data-md-protected':true}:{};
      switch(block.type){
        case 'comment':return null;
        case 'heading':{
          const heading={id:`md-heading-${line}`,level:block.level,line,text:block.parts.map(p=>p.value).join('')};
          const props={key:line,id:heading.id,...protectedProps};
          if(typeof onHeading==='function')props.ref=node=>onHeading(heading,node);
          return h('h'+block.level,props,...parts(block.parts,block,'h'));
        }
        case 'codeblock':return h('pre',{key:line,className:'mr-md-code',...protectedProps},h('code',block.lang?{'data-language':block.lang}:null,
          ...block.codeLines.flatMap((row,i)=>[i?'\n':null,...parts(row,block,'code'+i)])));
        case 'rule':return h('hr',{key:line,...protectedProps});
        case 'quote':return h('blockquote',{key:line,...protectedProps},...parts(block.parts,block,'q'));
        case 'list':return h(block.ordered?'ol':'ul',{key:line,start:block.firstNumber??undefined,...protectedProps},...block.items.map((item,i)=>
          h('li',{key:i,style:item.indent?{marginInlineStart:`${Math.min(item.indent,16)}ch`}:undefined},item.checked===null?null:h('input',{type:'checkbox',checked:item.checked,disabled:true}),...parts(item.parts,block,'l'+i))));
        case 'table':return h('div',{key:line,className:'mr-md-tablewrap',...protectedProps},h('table',{className:'mr-md-table'},
          h('thead',null,h('tr',null,...block.head.map((cell,i)=>h('th',{key:i,style:{textAlign:block.align[i]}},...parts(cell,block,'head'+i))))),
          h('tbody',null,...block.rows.map((row,r)=>h('tr',{key:r},...row.map((cell,c)=>h('td',{key:c,style:{textAlign:block.align[c]}},...parts(cell,block,`r${r}c${c}`))))))));
        default:return h('p',{key:line,...protectedProps},...block.group.flatMap((group,i)=>[i?(block.group[i-1].hard?h('br',{key:`br${i}`}):' '):null,...parts(group.parts,block,'p'+i)]));
      }
    });
    return h('div',{className:'mr-md',ref:root,onFocusCapture:e=>{
      // Moving focus outside a text leaf clears stale toolbar selections; the
      // toolbar intentionally prevents pointer-down focus from leaving a leaf.
      if(!e.target?.closest?.('[data-md-unit], .mr-md-toolbar'))active.current=null;
    }},tools,notice&&h('p',{className:'mr-note',role:'status'},notice),...body);
  };
}
