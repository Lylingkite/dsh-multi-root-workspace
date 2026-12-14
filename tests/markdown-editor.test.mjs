import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
import {createMarkdownEditor,editMarkdownUnit,formatMarkdownSource,markdownEditorHeadings,markdownEditorModel,markdownEditorUnits} from '../markdown-editor.js';

const findUnit=(source,predicate)=>{
  const model=markdownEditorModel(source);
  return model.blocks.flatMap(block=>markdownEditorUnits(model,block)).find(predicate);
};
const textUnit=(source,text,type='text')=>findUnit(source,unit=>unit.value===text&&unit.type===type);
const edit=(source,text,from,to,next,type='text')=>editMarkdownUnit(source,textUnit(source,text,type),from,to,next);
const selector=(source,text,from=0,to=text.length)=>({unit:textUnit(source,text),from,to});

// The original format includes intentionally mixed EOLs, varied cell spacing,
// alignment and other inline nodes. A table cell edit has one narrow splice.
const raw='\ufeff# 亚荣\r\n\n|  名称  | 文档 |\r\n| :--- | ---: |\n|  原始  | `不动` |\r\n| 并列 | 旧值 |\n\n尾端';
const changed=edit(raw,'原始',0,2,'改|值');
assert.equal(changed,raw.replace('原始','改\\|值'));
assert.deepEqual(markdownEditorHeadings(changed),[{id:'md-heading-0',level:1,line:0,text:'亚荣'}]);
assert.equal(textUnit(changed,'改|值').context,'cell');
assert.equal(edit(changed,'改|值',1,2,'—'),changed.replace('改\\|值','改—值'));
assert.equal(edit(raw,'旧值',0,2,'', 'text'),raw.replace('旧值',''));
const blank='| a | b |\n| --- | --- |\n|  | c |';
assert.match(edit(blank,'',0,0,'空值'),/\| {2}空值\| c \|$/u);
assert.equal(editMarkdownUnit(changed,textUnit(raw,'原始'),0,2,'不允许旧范围'),changed);

// Headings, inline bold/link, list markers, indentation, code fences and untouched
// soft/hard line breaks survive. Cross-line replacement is never inferred.
const mixed='# **标题** #\r\n\r\n首行  \r\n次行\n\n7. 列表\n8. 另一条\n\n~~~js\r\n    old()\n// tail\r\n~~~\n';
assert.equal(edit(mixed,'标题',0,2,'新标题','strong'),mixed.replace('标题','新标题'));
assert.equal(edit(mixed,'首行',0,1,'首\r\n行'),mixed.replace('首行','首 行行'));
assert.equal(edit(mixed,'列表',0,2,'新条目'),mixed.replace('列表','新条目'));
assert.equal(edit(mixed,'    old()',4,7,'new','code-line'),mixed.replace('old','new'));
assert.equal(edit(mixed,'// tail',0,7,'~~~','code-line'),mixed,'cannot type a closing fence into its body');
assert.equal(edit(mixed,'// tail',0,7,'<!-- dsh-managed:end -->','code-line'),mixed,'cannot forge managed anchors inside fences');
assert.equal(edit(mixed,'次行',0,2,'# 注入标题'),mixed.replace('次行','\\# 注入标题'));
const emoji='# 😀中文';
assert.equal(edit(emoji,'😀中文',0,1,'x'),emoji,'cannot split surrogate pair');
assert.equal(edit(emoji,'😀中文',0,2,'🧩'),emoji.replace('😀','🧩'));

// A plugin knowledge marker and its matching rendered text stay opaque to the
// visual editor. Malformed metadata locks the rest of the containing block.
const content='**主题**：内容。\n\n状态：待核实。\n';
const marker='<!-- dsh-knowledge:v1 '+Buffer.from(JSON.stringify({rendered:content})).toString('base64')+' -->';
const meta='<!-- dsh-managed:begin -->\r\n'+marker+'\r\n'+content.replace(/\n/g,'\r\n')+'\r\n独立说明\r\n<!-- dsh-managed:end -->';
assert.equal(edit(meta,'主题',0,2,'不许','strong'),meta);
assert.equal(edit(meta,'状态：待核实。',0,2,'不许'),meta);
assert.equal(edit(meta,'独立说明',0,2,'普通'),meta.replace('独立','普通'));
assert.equal(edit(meta.replace(marker,'<!-- dsh-knowledge:bad -->'),'独立说明',0,2,'不许'),meta.replace(marker,'<!-- dsh-knowledge:bad -->'));

// Toolbar operates on editable source ranges, and never changes unselected bytes.
const doc='首段\r\n\r\n第二段\n';
assert.equal(formatMarkdownSource(doc,'heading',selector(doc,'首段'),{level:2}),'## 首段\r\n\r\n第二段\n');
assert.equal(formatMarkdownSource(doc,'list',selector(doc,'首段'),{ordered:true}),'1. 首段\r\n\r\n第二段\n');
assert.equal(formatMarkdownSource(doc,'bold',selector(doc,'第二段',1,3)),'首段\r\n\r\n第**二段**\n');
assert.equal(formatMarkdownSource(doc,'link',selector(doc,'首段'),{href:'./docs/readme.md'}),'[首段](./docs/readme.md)\r\n\r\n第二段\n');
for(const href of ['javascript:alert(1)','data:text/html,test','//external.invalid/file','/\\external.invalid','\tjavascript:alert%281%29']){
  assert.equal(formatMarkdownSource(doc,'link',selector(doc,'首段'),{href}),doc);
}
assert.match(formatMarkdownSource(doc,'table',selector(doc,'首段')),/^首段\r\n\r\n\| 列一 \| 列二 \|\r\n\| --- \| --- \|/u);
assert.match(formatMarkdownSource(doc,'fence'),/```\r\n代码\r\n```\r\n$/u);
assert.equal(formatMarkdownSource('一\n二','heading',selector('一\n二','一'),{level:2}),'一\n二','protect multiline paragraphs from ambiguous toolbar rewrites');

const menu='## 菜单\r\n\r\n- 父项\r\n  - 子项\n- 同级\r\n\r\n最后';
assert.equal(formatMarkdownSource(menu,'list-add',selector(menu,'父项')),menu.replace('  - 子项\n','  - 子项\n- 新条目\n'));
assert.equal(formatMarkdownSource(menu,'list-remove',selector(menu,'父项')),menu,'removing a parent would silently reparent its children');
assert.equal(formatMarkdownSource(menu,'list-remove',selector(menu,'同级')),menu.replace('- 同级\r\n',''));
assert.equal(formatMarkdownSource('1. 当前','list-add',selector('1. 当前','当前')),'1. 当前\n2. 新条目');

// Actual single-factory inlining contract: no import, no host module require,
// no HTML injection, and semantically meaningful render output in both modes.
const inlineSource=readFileSync(new URL('../markdown-editor.js',import.meta.url),'utf8').replace(/^export /gm,'');
const React={Fragment:'fragment',createElement:(type,props,...children)=>({type,props,children}),useMemo:f=>f(),useRef:()=>({current:null}),useLayoutEffect(){},useEffect(){},useState:init=>[init,()=>{}]};
const factory=vm.runInNewContext(`(() => { ${inlineSource}\nreturn createMarkdownEditor; })()`);
const EnvEditor=factory(React);
function flatten(node){if(node==null||typeof node!=='object')return [];return [node,...node.children.flatMap(flatten)];}
const preview=flatten(EnvEditor({text:'# 标题\n\n[危险](javascript:bad) [相对](./one.md) <img src=x onerror=bad>'}));
assert.equal(preview.find(node=>node.type==='h1').props.id,'md-heading-0');
assert.ok(!preview.some(node=>node.type==='img'||node.props?.dangerouslySetInnerHTML));
assert.deepEqual(preview.filter(node=>node.type==='a').map(node=>node.props.href),['./one.md']);
assert.ok(flatten(EnvEditor({text:raw,editing:true,onChange(){}})).some(node=>node.props?.role==='toolbar'));
assert.equal(typeof createMarkdownEditor(React),'function');

// Exercise the editable leaf's actual event handlers with a detached DOM
// fixture. Clipboard HTML is never requested; cross-leaf ranges cannot write.
const effects=[];
const eventsReact={...React,useEffect:f=>effects.push(f),useLayoutEffect(){}};
const EventsEditor=createMarkdownEditor(eventsReact);
const changes=[];
const page=EventsEditor({text:'# 编辑器',editing:true,onChange:s=>changes.push(s)});
const leaf=flatten(page).find(node=>typeof node.type==='function'&&node.props?.unit);
assert.ok(leaf,'native text leaf is rendered at the heading position');
const native=leaf.type(leaf.props);
assert.equal(native.props.contentEditable,'plaintext-only');
const own={}; let beyond=true,startOffset=0,endOffset=1;
const listeners={};
const fixture={textContent:'编辑器',contains:child=>child===own,
  ownerDocument:{getSelection:()=>({rangeCount:1,getRangeAt:()=>({startContainer:own,endContainer:beyond?{}:own,startOffset,endOffset})}),
    createRange(){let offset=0;return {selectNodeContents(){},setEnd(_,n){offset=n;},toString:()=>fixture.textContent.slice(0,offset)};}},
  addEventListener:(name,handler)=>{listeners[name]=handler;},removeEventListener(){}};
native.props.ref.current=fixture;effects.forEach(fn=>fn());
let prevented=0,stopped=0;const control={preventDefault(){prevented++;},stopPropagation(){stopped++;}};
let clipboardMode='';
native.props.onPaste({...control,clipboardData:{getData:m=>{clipboardMode=m;return '<b>纯</b>\n文本';}}});
assert.equal(changes.length,0,'cross-leaf selection cannot paste');
assert.equal(clipboardMode,'text/plain');
listeners.beforeinput({...control,inputType:'deleteContentBackward'});
assert.equal(prevented,2,'cross-leaf deletion is intercepted');
beyond=false;endOffset=0;
native.props.onKeyDown({...control,key:'Backspace'});
assert.equal(prevented,3,'delete at text-leaf boundary cannot merge DOM siblings');
endOffset=1;
native.props.onPaste({...control,clipboardData:{getData:()=>'<b>纯</b>\n文本'}});
assert.equal(changes[0],'# \\<b\\>纯\\</b\\> 文本辑器','plain text is escaped, line breaks cannot create new blocks');
assert.equal(stopped,2);

// Even a deliberately pathological incomplete line retains the final body.
const large='['.repeat(50000)+'_'+ '`'.repeat(50000);
const parsed=markdownEditorModel(large+'\n\n结束标签');
assert.equal(parsed.blocks.length,2);
assert.equal(textUnit(parsed.source,'结束标签').value,'结束标签');
console.log('PASS: lossless Markdown unit editing, native controls, safe inlining, CRLF and metadata preservation');
