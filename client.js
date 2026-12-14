window.__ModuleLoader__.load({
  id: '@local/dsh-multi-root',
  factory(require) {
    const React = require('react');
    const ReactDOM = require('react-dom');
    const h = React.createElement;
    const NS = 'local.multiRoot';
    const ICON = 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI2NCIgaGVpZ2h0PSI2NCIgdmlld0JveD0iMCAwIDY0IDY0Ij48cmVjdCB3aWR0aD0iNjQiIGhlaWdodD0iNjQiIHJ4PSIxNSIgZmlsbD0iIzI3NTdhOCIvPjxwYXRoIGQ9Ik0xMCAxOGgxNmw1IDZoMjN2MjVIMTB6IiBmaWxsPSIjYzhkZWZmIi8+PHBhdGggZD0iTTEwIDI1aDQ0djI0SDEweiIgZmlsbD0iI2VkZjVmZiIvPjxwYXRoIGQ9Ik0yMSAzNWgxNG0tNy03djE0IiBzdHJva2U9IiMyNzU3YTgiIHN0cm9rZS13aWR0aD0iMyIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIi8+PGNpcmNsZSBjeD0iNDciIGN5PSI0NCIgcj0iMTIiIGZpbGw9IiM2M2M3YjQiLz48cGF0aCBkPSJNNDIgNDRoMTBtLTUtNXYxMCIgc3Ryb2tlPSIjMTIzYjU2IiBzdHJva2Utd2lkdGg9IjIuNSIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIi8+PC9zdmc+';
    const zh = { edit: '编辑工作区', folders: '源文件夹', primary: '主要', wsl: 'WSL 连接', go: '前往', up: '上一级', useFolder: '使用此文件夹', browse: '选择 WSL 文件夹', file: '文件（不可选择）', empty: '当前目录为空', truncated: '列表已截断，请进入子目录或输入路径', linuxOnly: 'WSL 模式只接受 / 开头的 Linux 绝对路径，不接受 Windows 或 UNC 路径', makePrimary: '设为主要', add: '添加文件夹', remove: '移除关联', save: '保存', cancel: '取消', close: '关闭', loading: '正在读取…', saving: '正在保存…', name: '工作区名称', note: '保存后以主要目录创建或使用原生工作区并打开，新聊天默认在主要目录运行；旧聊天保留在旧工作区，不搬动文件。移除只取消关联，不删除文件；移除主要项目会自动选择下一项，至少保留一个项目。', manual: '或输入绝对文件夹路径', attach: '添加路径', failure: '无法编辑工作区', pick: '请选择文件夹', changed: '未保存的更改', keepOne: '至少保留一个项目，请先添加其他项目' , docPath: '说明文档', docMissing: '缺失', additionalTag: '附加目录', additionalWhy: '附加目录不单独生成文件；它的内容会汇总进主目录的 DSH-WORKSPACE.md。', docFound: '已存在', docRetry: '重新检查' , docPreviewFailed: '无法检查目录', docLoading: '正在读取文档…', docFailed: '读取文档失败', docReady: '说明文档已存在；内容由模型按需读取，此处不展开全文', docEdit: '编辑说明文档', docSave: '保存说明文档', docSaved: '说明文档已保存', docClose: '收起编辑', docOpenPage: '打开说明文档', generate: '生成工作区索引', generating: '生成中…', generateHint: '每个工作区只有一份 DSH-WORKSPACE.md，写在主目录。生成时会扫描主目录和全部附加目录，把各项目分别汇总进去；附加目录不产出独立文件。有界读取入口文档、构建清单和代码样本，输出实际扫描覆盖范围；不会全量读取所有文件。', generateBlocked: '请先保存工作区，并在「设置 → 多文件夹工作区」选择模型', settings: '项目文档设置', model: 'DSH 模型', modelPlaceholder: 'provider/model，留空则禁用生成', saveSettings: '保存设置', savingSettings: '正在保存…', modelHint: '留空禁用生成；填写 provider/model 标识。', baseline: '首次扫描', baselineEmpty: '暂无等待扫描的项目', baselinePending: '等待中', baselineScanning: '扫描中', baselineReady: '已生成', baselineReused: '已有 README，未新建', baselineFallback: '已写入主要文件夹', baselineFailed: '失败', overview: '工作区总览', overviewMissing: '暂无总览', overviewError: '总览读取失败', proposals: '待审核对话提议', proposalsEmpty: '暂无待审核提议', proposalsLoading: '正在读取提议…', proposalPreview: '预览差异', proposalApply: '确认应用', proposalDismiss: '忽略', proposalApplying: '确认中…', proposalDismissing: '忽略中…', proposalConfirmHint: '请先预览差异，再显式确认应用。', proposalInvalid: '提议响应无效，请重新预览。', proposalApplied: '已应用，文档与提议已刷新。', proposalDismissed: '已忽略，提议已刷新。', proposalDiff: '差异' };
    Object.assign(zh,{tidyManualPreserved:'手写普通段落保持原样',tidyManualAuthorized:'已获准整理手写普通段落',docRefreshing:'正在刷新…',docRefreshFailed:'刷新失败，保留上次结果',tidyConfirmTitle:'确认精简范围',tidyManagedScope:'默认仅精简托管块内的普通段落。标题、代码和已确认知识保持保护；表格仅做逐字重复行去重，不自动合并两套完整索引。普通段落只允许语义等价整理，不改变事实、条件、否定或状态。',tidyManualScope:'同时整理手写普通段落（包括托管块外手写段落）',tidyManualHelp:'勾选后也可精简手写普通段落或纯手写文档，仍须语义等价审计；不授权改写标题、表格内容、代码或已确认知识。',tidyConfirmStart:'确认开始精简'});
    Object.assign(zh,{editorExternalOpen:'用外部编辑器打开',editorBuiltinOpen:'编辑文档',editorSettingHint:'默认在工作区内编辑；可在设置 → 多文件夹工作区选择编辑器。外部保存后点击重新检查。',editorOpened:'已提交外部打开请求；如未出现窗口，请反馈操作系统与下方应用名称。',editorHostUnavailable:'当前宿主无法打开外部编辑器，请使用内置弹框或在桌面端操作。',editorQueryFailed:'无法读取系统的 Markdown 关联应用，请检查宿主连接。',editorUnavailable:'指定应用未注册为 Markdown 打开方式。请在系统中注册，或修改插件编辑器设置。',editorInvalid:'编辑器设置无效，请在设置中重新选择。',editorLaunchFailed:'外部编辑器打开失败。未打开内置页面、未改动文档。'});
    Object.assign(zh,{docReopen:'说明文档已保存。若需继续编辑，请重新打开。',docBack:'返回工作区',docOutline:'目录',docNoOutline:'暂无标题',docRead:'阅读',docSource:'Markdown 源码',docVisual:'可视化编辑',docDiscard:'还有未保存的修改。',docDiscardConfirm:'放弃修改并返回',docMore:'更多',docPlacement:'归属',docRelationship:'跨项目关系',docPending:'待核实索引',docEvidence:'依据',docHuman:'用户原文',docBlocks:'项目收录情况',});
    Object.assign(zh,{tabfolders:'文件夹',tabdocs:'项目说明',tabscan:'扫描与提议',tabHintfolders:'这里管理参与本工作区的文件夹；保存后新会话默认在主要文件夹运行。',tabHintscan:'手动扫描进度与工作区索引。执行无参数 /workspace-note，按设置的最近轮数总结本会话；确认后才写入，普通聊天不自动提取。',tabHintdocs:'每个工作区只有一份汇总。以下状态表示汇总里是否已有对应文件夹的说明。',docTimeout:'生成超时，可稍后刷新查看结果。',docQueued:'已加入生成队列，正在后台处理…'});
    const en = { edit: 'Edit workspace', folders: 'Source folders', primary: 'Primary', wsl: 'WSL connection', go: 'Go', up: 'Parent', useFolder: 'Use this folder', browse: 'Choose a WSL folder', file: 'File (not selectable)', empty: 'This directory is empty', truncated: 'Listing truncated; enter a subdirectory or a path', linuxOnly: 'WSL mode requires an absolute Linux path beginning with /, not a Windows or UNC path', makePrimary: 'Set as primary', add: 'Add folder', remove: 'Remove association', save: 'Save', cancel: 'Cancel', close: 'Close', loading: 'Loading…', saving: 'Saving…', name: 'Workspace name', note: 'Saving opens a native workspace rooted at the primary folder. New chats use that directory; old chats remain in their old workspace. No files are moved. Removal only unlinks a folder; removing the primary promotes the next one. Keep at least one project.', manual: 'Or enter an absolute folder path', attach: 'Add path', failure: 'Could not edit workspace', pick: 'Choose a folder', changed: 'Unsaved changes', keepOne: 'Keep at least one project; add another folder first' , docPath: 'Project document path', docMissing: 'Missing', additionalTag: 'Additional folder', additionalWhy: 'Additional folders get no file of their own; their content is summarized in the primary folder DSH-WORKSPACE.md.', docFound: 'Present', docRetry: 'Check again', docPreviewFailed: 'Could not check folder', docLoading: 'Loading document…', docFailed: 'Could not load document', docReady: 'The document exists; the model reads it on demand, so the full text is not shown here', docEdit: 'Edit document', docSave: 'Save document', docSaved: 'Document saved', docClose: 'Stop editing', docOpenPage: 'Open document', generate: 'Generate document', generating: 'Generating…', generateHint: 'Each workspace keeps one DSH-WORKSPACE.md in the primary folder. Generation scans the primary and every additional folder and summarizes each project separately; additional folders never get their own file. Bounded document excerpts and derived code facts are sent to the model, with a scan coverage report.', generateBlocked: 'Save the workspace and select a model in Settings → Multi-folder workspace', settings: 'Project document settings', model: 'DSH model', modelPlaceholder: 'provider/model, blank disables generation', saveSettings: 'Save settings', savingSettings: 'Saving settings…', modelHint: 'Leave blank to disable generation; use a provider/model ID.', baseline: 'First scan', baselineEmpty: 'No projects awaiting a scan', baselinePending: 'Pending', baselineScanning: 'Scanning', baselineReady: 'Generated', baselineReused: 'Existing README used, nothing created', baselineFallback: 'Written to the primary folder', baselineFailed: 'Failed', overview: 'Workspace overview', overviewMissing: 'No overview yet', overviewError: 'Overview could not be read', proposals: 'Conversation proposals for review', proposalsEmpty: 'No proposals awaiting review', proposalsLoading: 'Loading proposals…', proposalPreview: 'Preview diff', proposalApply: 'Confirm apply', proposalDismiss: 'Dismiss', proposalApplying: 'Applying…', proposalDismissing: 'Dismissing…', proposalConfirmHint: 'Preview the diff first, then confirm the apply explicitly.', proposalInvalid: 'Invalid proposal response; preview again.', proposalApplied: 'Applied; documents and proposals refreshed.', proposalDismissed: 'Dismissed; proposals refreshed.', proposalDiff: 'Diff' };
    Object.assign(zh,{tidyPlanning:'整理计划',tidyAuditing:'独立审计',tidyValidating:'校验整理结果',tidyWriting:'写入前检查'});
    Object.assign(zh,{knowledgePendingAdd:'加入待核实索引',knowledgeAdd:'加入说明',knowledgeConflict:'新旧说法冲突，需澄清后再加入',tidy:'精简说明',tidyRunning:'正在归位与语义检查…',maintenanceFailed:'处理失败，正文未覆盖',maintenanceDone:'处理完成',tidyHint:'手动整理整份索引：先归位、合并重复，再归纳段落；不设缩短比例，失败保留原文。纯普通文档也允许整理；写入前检查原文和版本，不创建备份。'});
    Object.assign(zh,{autoOn:'自动增量已开启',autoOff:'自动增量已关闭',autoMissing:'请先在设置中选择说明模型',orphan:'已移出工作区，原说明仍保留：'});
    Object.assign(en,{autoOn:'Automatic notes on',autoOff:'Automatic notes off',autoMissing:'Choose a documentation model in settings',orphan:'Removed from workspace; original notes retained: '});
    Object.assign(en,{tidyManualPreserved:'Handwritten prose preserved',tidyManualAuthorized:'Handwritten prose edits authorized',docRefreshing:'Refreshing…',docRefreshFailed:'Refresh failed; keeping the last result',tidyConfirmTitle:'Confirm tidy scope',tidyManagedScope:'By default, tidy ordinary prose inside managed blocks only. Headings, code and confirmed knowledge remain protected. Tables only lose verbatim duplicate rows; tidy does not automatically merge two complete indexes. Prose edits must be semantically equivalent and preserve facts, conditions, negation and status.',tidyManualScope:'Also tidy handwritten prose (including outside managed blocks)',tidyManualHelp:'This also allows equivalent edits to handwritten prose or a fully handwritten document, subject to semantic audit. It does not authorize rewriting headings, table content, code or confirmed knowledge.',tidyConfirmStart:'Confirm and start tidy'});
    Object.assign(en,{editorExternalOpen:'Open in external editor',editorBuiltinOpen:'Edit in built-in dialog',editorSettingHint:'Built-in by default. Change it in Settings → Multi-folder workspace. Refresh after saving externally.',editorOpened:'Open request submitted. If no window appears, report your OS and the application below.',editorHostUnavailable:'This Host cannot open external editors. Use the built-in dialog or the desktop app.',editorQueryFailed:'Unable to query registered Markdown applications.',editorUnavailable:'The selected application is not registered for Markdown. Register it in your OS or change the editor setting.',editorInvalid:'Invalid editor setting. Choose an editor in settings.',editorLaunchFailed:'The external editor could not be opened. No in-app page was opened and no file was changed.'});
    Object.assign(en,{mdHeading:'Heading',mdBold:'Bold',mdLink:'Link',mdLinkUrl:'Enter a link',mdList:'List',mdListAdd:'Add list item',mdListRemove:'Remove list item',mdListItem:'New item',mdTable:'Table',mdCode:'Code block',mdToolbar:'Markdown editing tools',mdEditText:'Edit text',mdCannotFormat:'Select supported text or use Markdown source for this format.',docReopen:'Document saved. Reopen it to continue editing.',docBack:'Back to workspace',docOutline:'Contents',docNoOutline:'No headings',docRead:'Read',docSource:'Markdown source',docVisual:'Visual edit',docDiscard:'You have unsaved edits.',docDiscardConfirm:'Discard and go back',docMore:'More',docPlacement:'Placement',docRelationship:'Cross-project relationships',docPending:'Needs verification',docEvidence:'Evidence',docHuman:'User quote',docBlocks:'Project coverage',});
    Object.assign(en,{tidyPlanning:'Planning tidy',tidyAuditing:'Independent audit',tidyValidating:'Validating tidy result',tidyWriting:'Pre-write checks'});
    Object.assign(en,{knowledgePendingAdd:'Add as unverified',knowledgeAdd:'Add to index',knowledgeConflict:'Conflicting statements need clarification',tidy:'Tidy index',tidyRunning:'Regrouping and auditing meaning…',maintenanceFailed:'Failed; main document not overwritten',maintenanceDone:'Completed',tidyHint:'Manual whole-index tidy: regroup first, merge duplicates and summarize prose without a reduction target. Unmanaged drafts may also be tidied. Check text and version before writing; create no backups and preserve the original on refusal.'});

    // BEGIN INLINE MARKDOWN EDITOR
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

    function markdownEditorModel(value) {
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

    function markdownEditorHeadings(text, _parseMarkdown) {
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

    function editMarkdownUnit(source,unit,from,to,replacement) {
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

    function markdownEditorUnits(model,block){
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
    function formatMarkdownSource(source,action,selection=null,options={}){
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
    function createMarkdownEditor(React,{parseMarkdown:_parseMarkdown,safeHref}={}) {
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
    // END INLINE MARKDOWN EDITOR
    const RenderedMarkdownEditor = createMarkdownEditor(React);
    function DocumentPage({snapshot,t,close,save,theme}) {
      const [base,setBase]=React.useState(snapshot);
      const [draft,setDraft]=React.useState(snapshot.text);
      const [mode,setMode]=React.useState('read');
      const [busy,setBusy]=React.useState(false);
      const [notice,setNotice]=React.useState(null);
      const [discard,setDiscard]=React.useState(false);
      const [outlineOpen,setOutlineOpen]=React.useState(false);
      const [active,setActive]=React.useState('');
      const frame=React.useRef(null), pane=React.useRef(null), back=React.useRef(null);
      const dirty=draft!==base.text;
      const outline=React.useMemo(()=>markdownEditorHeadings(draft),[draft]);
      React.useEffect(()=>{const dialog=frame.current;if(!dialog)return;dialog.showModal();back.current?.focus();return()=>{if(dialog.open)dialog.close();};},[]);
      React.useEffect(()=>{
        if(!dirty)return;
        const prevent=e=>{e.preventDefault();e.returnValue='';};
        window.addEventListener('beforeunload',prevent);
        return ()=>window.removeEventListener('beforeunload',prevent);
      },[dirty]);
      const syncActive = () => {
        const body=pane.current;
        if(!body||mode==='source')return;
        const boundary=body.getBoundingClientRect().top+40;
        const headings=[...body.querySelectorAll('[id^="md-heading-"]')];
        const lastVisible=body.scrollTop>0&&body.scrollTop+body.clientHeight>=body.scrollHeight-1;
        const current=lastVisible?headings.at(-1):(headings.findLast(el=>el.getBoundingClientRect().top<=boundary)??headings[0]);
        if(current)setActive(current.id);
      };
      React.useEffect(syncActive,[mode,draft]);
      const jump=id=>{
        if(mode==='source')return;
        const body=pane.current, target=body?.querySelector('#'+id);
        if(!target)return;
        body.scrollTo({top:body.scrollTop+target.getBoundingClientRect().top-body.getBoundingClientRect().top-24});
        setActive(id);setOutlineOpen(false);
      };
      const requestClose=()=>{if(!busy){if(dirty)setDiscard(true);else close();}};
      const saveDraft=async()=>{
        if(busy||!dirty||!base.editToken)return;
        setBusy(true);setNotice(null);
        try {
          const result=await save(draft,base.editToken);
          if(typeof result?.text!=='string')throw new Error(t('docFailed'));
          setDraft(result.text);setBase(result);setNotice({text:result.editToken?t('docSaved'):t('docReopen')});
        } catch(e){setNotice({failed:true,text:String(e?.message??e)});}
        finally{setBusy(false);}
      };
      const changeSource=value=>{
        const eol=/\r\n/.test(draft)?'\r\n':/\r/.test(draft)?'\r':'\n';
        setDraft(value.replace(/\r\n?|\n/g,eol));
      };
      return h('dialog',{className:'mr-page','data-mr-theme':theme,ref:frame,'aria-label':t('docPath'),onCancel:e=>{e.preventDefault();requestClose();},onKeyDown:e=>{
        if(e.key==='Escape'&&!e.defaultPrevented){e.preventDefault();e.stopPropagation();if(discard)setDiscard(false);else requestClose();}
        if(e.key.toLowerCase()==='s'&&(e.ctrlKey||e.metaKey)){e.preventDefault();void saveDraft();}
        if(e.key==='Tab'){
          const ownerDoc=frame.current.ownerDocument;
          const nodes=[...frame.current.querySelectorAll('button:not(:disabled),textarea:not(:disabled),[contenteditable="true"],[contenteditable="plaintext-only"],a[href],input:not(:disabled),select:not(:disabled)')].filter(el=>el.getClientRects().length&&!el.closest('[inert]'));
          if(!nodes.length)return;
          if(e.shiftKey&&ownerDoc.activeElement===nodes[0]){e.preventDefault();nodes.at(-1).focus();}
          else if(!e.shiftKey&&ownerDoc.activeElement===nodes.at(-1)){e.preventDefault();nodes[0].focus();}
        }
      }},
        h('header',{className:'mr-page-head'},
          h('button',{ref:back,type:'button',onClick:requestClose,disabled:busy},'← '+t('docBack')),
          h('div',{className:'mr-page-label'},h('h2',null,t('docPath')+(snapshot.workspaceTitle?' · '+snapshot.workspaceTitle:'')),h('span',{title:base.path},base.path)),
          dirty&&h('span',{className:'mr-unsaved',role:'status'},t('changed')),
          h('button',{className:'mr-outline-toggle',type:'button',onClick:()=>setOutlineOpen(x=>!x),'aria-expanded':outlineOpen,disabled:mode==='source'},t('docOutline')),
          mode==='read'?h('button',{className:'mr-page-primary',type:'button',disabled:!base.editToken||busy,onClick:()=>setMode('visual')},t('docEdit')):
          h('div',{className:'mr-page-actions'},
            h('button',{type:'button',onClick:()=>setMode('read'),disabled:busy},t('docRead')),
            h('button',{type:'button',onClick:()=>setMode(mode==='visual'?'source':'visual'),disabled:busy},t(mode==='visual'?'docSource':'docVisual'))),
          h('button',{className:'mr-page-primary',type:'button',disabled:busy||!dirty||!base.editToken,onClick:saveDraft},t(busy?'saving':'docSave'))),
        discard&&h('div',{className:'mr-page-message',role:'alert'},t('docDiscard'),h('button',{type:'button',onClick:()=>setDiscard(false)},t('cancel')),h('button',{type:'button',onClick:close},t('docDiscardConfirm'))),
        notice&&h('div',{className:'mr-page-message'+(notice.failed?' mr-error':''),role:notice.failed?'alert':'status'},notice.text),
        h('div',{className:'mr-page-body'},
          h('nav',{className:'mr-page-outline'+(outlineOpen?' mr-outline-open':''),'aria-label':t('docOutline')},
            h('strong',null,t('docOutline')),outline.length?outline.map(item=>h('button',{key:item.id,type:'button',disabled:mode==='source','aria-current':active===item.id?'location':undefined,style:{paddingInlineStart:(8+Math.max(0,item.level-1)*12)+'px'},onClick:()=>jump(item.id)},item.text)):h('span',null,t('docNoOutline'))),
          h('div',{className:'mr-page-scroll',ref:pane,onScroll:syncActive},
            mode==='source'?h('textarea',{className:'mr-page-source',value:draft,spellCheck:false,disabled:busy,'aria-label':t('docSource'),onChange:e=>changeSource(e.target.value)}):
            h('article',{className:'mr-page-content'},h(RenderedMarkdownEditor,{text:draft,onChange:setDraft,editing:mode==='visual',disabled:busy,t})))));
    }

    function Folder() { return h('svg', {width:20,height:20,viewBox:'0 0 24 24',fill:'none',stroke:'currentColor',strokeWidth:1.5,'aria-hidden':true}, h('path',{d:'M3 7a2 2 0 0 1 2-2h5l2 2h7a2 2 0 0 1 2 2v10H3Z'}),h('path',{d:'M3 10h18'})); }
    // Pure state helpers: kept free of DOM/React so the summary lifecycle can be
    // exercised in a plain Node test. A draft is only applied if its row still
    // exists and the user has not touched it since the request was issued.
    Object.assign(en,{tabfolders:'Folders',tabdocs:'Notes',tabscan:'Scan & proposals',tabHintfolders:'Folders in this workspace; after saving, new chats run in the primary folder.',tabHintscan:'Manual scan and index. Run /workspace-note without arguments after a discussion to propose notes from the configured completed-turn window; confirm before writing. Ordinary chat never triggers extraction.',tabHintdocs:'The workspace has one overview. Each status shows whether that folder has a section in it.',docTimeout:'Generation timed out; refresh later to check the result.',docQueued:'Queued for generation in the background…'});
    Object.assign(zh,{docIncluded:'已收录',docMissing:'缺失',docPreviewFailed:'无法确认收录状态'});
    Object.assign(en,{docIncluded:'Included',docPreviewFailed:'Could not verify coverage'});
    function documentPaths(value, roots) {
      const known = Array.isArray(value?.documents) ? value.documents : [];
      const paths = new Set(Array.isArray(roots) ? roots : []);
      const out = [];
      for (const row of known) {
        if (!row || typeof row.path !== 'string' || !paths.has(row.path)) continue;
        out.push({ path: row.path, document: typeof row.document === 'string' ? row.document : null, ...(row.unavailable ? {unavailable:true} : {}), ...(row.additional === true ? {additional:true} : {}), ...(typeof row.included === 'boolean' ? {included:row.included} : {}) });
      }
      for (const path of paths) {
        if (!out.some(row => row.path === path)) out.push({ path, document: null });
      }
      return out;
    }
    function documentCanGenerate(saved, model) {
      return !!saved && typeof model === 'string' && !!model.trim();
    }
    // Baseline rows come from the host documents response and are keyed by
    // path. Only known states are rendered; reason/document stay bounded strings.
    // A path with no reported row is not shown as "ready": that would invent a
    // successful first scan the host never confirmed.
    function documentBaselines(value, roots) {
      const known = Array.isArray(value?.baselines) ? value.baselines : [];
      const allowed = Array.isArray(roots) && roots.length ? new Set(roots) : null;
      const out = [];
      for (const row of known) {
        if (!row || typeof row.path !== 'string' || !['pending','scanning','ready','failed'].includes(row.state)) continue;
        if (allowed && !allowed.has(row.path)) continue;
        const entry = { path: row.path, state: row.state };
        if (typeof row.reason === 'string' && row.reason) entry.reason = row.reason.slice(0, 300);
        if (typeof row.document === 'string' && row.document) entry.document = row.document;
        out.push(entry);
      }
      return out;
    }
    // Proposals are transient host state; keep only well-formed ids/summaries
    // and carry notice verbatim. Preview requires a token and bounded diffs.
    function proposalItems(value) {
      const rows = Array.isArray(value?.items) ? value.items : [];
      const items = [];
      for (const row of rows) {
        if (!row || typeof row.id !== 'string' || !row.id || typeof row.summary !== 'string' || !row.summary) continue;
        items.push({ id: row.id, summary: row.summary.slice(0, 600),...(row.type==='knowledge'?{type:'knowledge',kind:row.kind,project:typeof row.project==='string'?row.project:'',relatedProject:typeof row.relatedProject==='string'?row.relatedProject:'',status:typeof row.status==='string'?row.status:'',reviewReason:typeof row.reviewReason==='string'?row.reviewReason:'',sourceTurn:Number.isSafeInteger(row.sourceTurn)?row.sourceTurn:null,sourceTurns:Array.isArray(row.sourceTurns)?row.sourceTurns.filter(Number.isSafeInteger):[],evidence:Array.isArray(row.evidence)?row.evidence:[],conflicts:Array.isArray(row.conflicts)?row.conflicts:[]}: {}) });
      }
      return { items, notice: typeof value?.notice === 'string' ? value.notice : null };
    }
    function proposalPreview(value, proposalId) {
      if (!value || typeof value.id !== 'string' || value.id !== proposalId || typeof value.token !== 'string' || !value.token || !Array.isArray(value.changes)) return null;
      const changes = [];
      for (const row of value.changes) {
        if (!row || typeof row.path !== 'string' || !row.path || typeof row.diff !== 'string' || !row.diff || row.diff.length > 40000) return null;
        changes.push({ path: row.path, diff: row.diff });
      }
      if (!changes.length) return null;
      return { id: value.id, token: value.token, changes };
    }
    const SETTINGS_ID = 'local-multi-root-workspace';
    const settingsText = {
      zh: {
        title:'多文件夹工作区', subtitle:'项目说明文档',
        appearance:'编辑与外观',advanced:'高级 · 手动提取',rules:'何时处理线索？',timing:'空闲 2 分钟、累计 5 轮有效对话、最早线索等待 15 分钟，或约 3000 Token，满足任一条件就分批处理。只缓存必要片段，失败后重试。不会修改 README.md。',
        noRoute:'请先选择说明模型，未配置时不会调用模型。',
        auto:'自动维护项目说明',autoHelp:'在本机暂存线索，按批发送给上方模型。仅补充有依据的项目作用和关联，可能产生费用。',theme:'工作区外观',system:'跟随系统',light:'亮色',dark:'深色',themeHelp:'适用于工作区弹窗和内置文档编辑器，不影响 DSH 主界面或外部编辑器。',
        noteTurns:'回看轮数',noteTurnsHint:'仅用于 /workspace-note，范围 1–30 轮。',
        editorTitle:'说明文档编辑器',editorHelp:'默认在工作区内编辑。只有选择外部应用后才会在电脑上打开。',editorSystem:'系统默认应用',editorCustom:'其他已注册应用',editorBuiltin:'内置编辑弹框',editorApplication:'系统已注册的应用标识',editorApplicationHint:'填写已注册的应用 ID',editorRegisteredOnly:'只接受系统为 Markdown 注册的应用标识（Windows 通常为可执行路径）；不是命令行，不支持附加参数。',
        provider:'供应商', model:'模型', clear:'清除', off:'不使用模型',
        loading:'正在加载设置和模型…', unavailable:'当前无法读取插件设置或模型目录。',
        catalogFailed:'获取模型列表失败，请检查宿主连接和访问权限后点击「重新加载模型」。',partial:'部分供应商加载失败，可点击「重新加载模型」重试。',empty:'没有可选模型，请先在「设置 → 模型」启用供应商。',
        missing:'当前模型不可用，请重新选择。', choose:'请选择模型',
        save:'保存', discard:'放弃修改', saved:'已保存', failure:'保存失败，请重试。', reload:'重新加载模型'
      },
      en: {
        title:'Multi-folder workspace', subtitle:'Project documentation',
        appearance:'Editing & appearance',advanced:'Advanced · Manual extraction',rules:'When are notes processed?',timing:'Process after 2 idle minutes, 5 eligible turns, 15 minutes from the first clue or about 3,000 tokens. Only relevant excerpts are queued locally. Failed batches retry. README.md is never modified.',
        noRoute:'Choose a documentation model to start processing.',
        auto:'Automatic notes',autoHelp:'Queue clues locally and send batches to the selected model. Only evidenced roles and relationships are added. Model charges may apply.',theme:'Workspace appearance',system:'Follow system',light:'Light',dark:'Dark',themeHelp:'Applies to the workspace dialog and built-in editor only.',
        noteTurns:'Recent turns',noteTurnsHint:'Only for /workspace-note (1–30 turns).',
        editorTitle:'Document editor',editorHelp:'Edit here by default. Choose an external application to open on the host.',editorSystem:'System default application',editorCustom:'Other registered application',editorBuiltin:'Built-in edit dialog',editorApplication:'Registered application ID',editorApplicationHint:'Registered application ID',editorRegisteredOnly:'Use the OS-registered Markdown application ID (typically the executable path on Windows). Not a shell command; additional arguments are not supported.',
        provider:'Provider', model:'Model', clear:'Clear', off:'Disable generation',
        loading:'Loading settings and models…', unavailable:'Plugin settings or the model catalog are unavailable.',
        catalogFailed:'Could not load models. Check the host connection and permissions, then reload models.',partial:'Some providers failed to load. Reload models to retry.',empty:'No models available. Enable a provider in Settings → Models.',
        missing:'The current model is unavailable. Choose another model.', choose:'Select a model',
        save:'Save', discard:'Discard', saved:'Saved', failure:'Could not save. Try again.', reload:'Reload models'
      }
    };
    function splitRoute(value) {
      if (typeof value !== 'string' || !value) return {provider:'',model:''};
      const i = value.indexOf('/');
      return i < 0 ? {provider:value,model:''} : {provider:value.slice(0,i),model:value.slice(i+1)};
    }
    async function readModelCatalog(ctx) {
      // Look up the endpoint on every reload. Older hosts expose it on Session.
      const models=ctx.get('remote.models') ?? ctx.get('remote')?.models;
      let response;
      if(typeof models?.catalog==='function')response=await models.catalog();
      else {
        const session=ctx.get('remote.session') ?? ctx.get('remote')?.session;
        if(typeof session?.modelCatalog!=='function')throw Error('Model catalog unavailable');
        response=await session.modelCatalog();
      }
      if(!response?.ok||!Array.isArray(response.value?.groups))throw Error('Model catalog unavailable');
      const {groups,failures}=response.value;
      return {groups,partial:Array.isArray(failures)&&failures.length>0};
    }
    function modelOptions(groups) {
      const seen = new Set();
      return (Array.isArray(groups) ? groups : []).flatMap(group => {
        if (typeof group?.id !== 'string' || !/^[\w.-]+$/.test(group.id) || !Array.isArray(group.models)) return [];
        const models = group.models.flatMap(row => {
          if (typeof row?.id !== 'string' || !/^[\w.:-]+(?:\/[\w.:-]+)*$/.test(row.id)) return [];
          const id = `${group.id}/${row.id}`;
          if (id.length > 200 || seen.has(id)) return [];
          seen.add(id);
          return [{id:row.id, label: typeof row.name === 'string' ? row.name : row.id}];
        });
        return models.length ? [{id:group.id,label:typeof group.name === 'string' ? group.name : group.id,models}] : [];
      });
    }
    function savedModelRoute(value, groups) {
      const route = splitRoute(value);
      const models = groups.find(g=>g.id===route.provider)?.models ?? [];
      const prefix = route.provider+'/';
      // A prior client prepended the provider twice. Only repair an exact
      // catalog match after stripping one prefix; keep valid nested ids intact.
      if (route.model.startsWith(prefix) && !models.some(m=>m.id===route.model)) {
        const model = route.model.slice(prefix.length);
        if (models.some(m=>m.id===model)) return {...route,model};
      }
      return route;
    }
    function modelValue(provider, model) {
      return provider && model ? provider+'/'+model : '';
    }

    class SettingsBoundary extends React.Component {
      constructor(props){ super(props); this.state={error:null}; }
      static getDerivedStateFromError(error){ return {error}; }
      render(){
        if (this.state.error) return h('div',{style:{padding:'20px',whiteSpace:'pre-wrap',color:'var(--dsw-alias-state-error-primary)'}},'设置页加载失败：'+(this.state.error?.message||'未知错误'));
        return this.props.children;
      }
    }
    function SafeModelSettings(props){ return h(SettingsBoundary,null,h(ModelSettings,props)); }
    const themeMode=value=>value==='light'||value==='dark'?value:'system';
    function ModelSettings({forms, loadCatalog}) {
      const lang = (typeof navigator !== 'undefined' && (navigator.language||'').toLowerCase().startsWith('zh')) ? 'zh' : 'en';
      const text = settingsText[lang];
      const t = key => text[key] ?? key;
      const store = React.useMemo(()=>forms.get(SETTINGS_ID),[forms]);
      const subscribe = React.useCallback(fn=>store.subscribe(fn),[store]);
      const getSnapshot = React.useCallback(()=>store.getSnapshot(),[store]);
      const snap = React.useSyncExternalStore(subscribe,getSnapshot);
      const [catalog,setCatalog] = React.useState(null);
      const [edit,setEdit] = React.useState(null);
      const [status,setStatus] = React.useState('');
      const [editorDraft,setEditorDraft]=React.useState(null);
      const [applicationDraft,setApplicationDraft]=React.useState(null);
      const [autoDraft,setAutoDraft]=React.useState(null);
      const savedAuto=snap.value?.autoNote===true,autoValue=autoDraft??savedAuto;
      const [themeDraft,setThemeDraft]=React.useState(null);
      const savedTheme=themeMode(snap.value?.workspaceTheme);
      const theme=themeDraft??savedTheme;
      const [noteTurnsDraft,setNoteTurnsDraft]=React.useState(null);
      const draftRevision=React.useRef(null);
      const [saving,setSaving] = React.useState(false);
      const [revision,reload] = React.useReducer(n=>n+1,0);
      React.useEffect(() => {
        let live = true;
        setCatalog(null);
        Promise.resolve().then(loadCatalog).then(value=>{if(live)setCatalog(value);},()=>{if(live)setCatalog(false);});
        return ()=>{live=false;};
      }, [forms,loadCatalog,revision]);
      const groups = modelOptions(catalog?.groups);
      const saved = typeof snap.value?.documentModel === 'string' ? snap.value.documentModel : '';
      const savedRoute = savedModelRoute(saved,groups);
      const provider = edit ? edit.provider : savedRoute.provider;
      const model = edit ? edit.model : savedRoute.model;
      const models = groups.find(g=>g.id===provider)?.models ?? [];
      const value = modelValue(provider,model);
      const selectable = (!provider && !model) || models.some(row=>row.id===model);
      const savedEditor=snap.value?.documentEditor==='system'||(snap.value?.documentEditor==='custom'&&snap.value?.documentEditorApplication?.trim())?snap.value.documentEditor:'builtin';
      const savedApplication=typeof snap.value?.documentEditorApplication==='string'?snap.value.documentEditorApplication:'';
      const editorValue=editorDraft??savedEditor;
      const applicationValue=applicationDraft??savedApplication;
      const modelDirty=edit!==null&&value!==saved;
      const editorDirty=editorValue!==savedEditor||applicationValue!==savedApplication;
      const editorValid=['system','builtin','custom'].includes(editorValue)&&(editorValue!=='custom'||(applicationValue.trim().length>0&&!/[\u0000-\u001f\u007f]/u.test(applicationValue)));
      const savedNoteTurns=Number.isInteger(snap.value?.noteTurnCount)&&snap.value.noteTurnCount>=1&&snap.value.noteTurnCount<=30?snap.value.noteTurnCount:5;
      const noteTurnsValue=noteTurnsDraft??String(savedNoteTurns);
      const noteTurnsNumber=Number(noteTurnsValue);
      const noteTurnsValid=/^\d+$/u.test(noteTurnsValue)&&Number.isInteger(noteTurnsNumber)&&noteTurnsNumber>=1&&noteTurnsNumber<=30;
      const noteTurnsDirty=noteTurnsValue!==String(savedNoteTurns);
      const dirty=modelDirty||editorDirty||noteTurnsDirty||theme!==savedTheme||savedAuto!==autoValue;
      const canWrite = snap.status === 'ready' && snap.writable;
      const busy = saving;
      const markEdit=()=>{if(draftRevision.current===null)draftRevision.current=snap.revision;};
      const setProvider = id => {markEdit();setEdit({provider:id,model:(groups.find(g=>g.id===id)?.models[0]?.id ?? ''),revision:edit ? edit.revision : snap.revision});};
      const setModel = id => {markEdit();setEdit({provider,model:id,revision:edit ? edit.revision : snap.revision});};
      const clear = () => {markEdit();setEdit({provider:'',model:'',revision:edit ? edit.revision : snap.revision});};
      const discard = () => { setEdit(null);setEditorDraft(null);setApplicationDraft(null);setNoteTurnsDraft(null);setThemeDraft(null);setAutoDraft(null);draftRevision.current=null;setStatus(''); };
      const save = async () => {
        if (!canWrite || (modelDirty&&!selectable) || !editorValid || !noteTurnsValid || !dirty || saving) return;
        setSaving(true); setStatus('');
        try {
          const patch=[];
          if(modelDirty)patch.push({op:'set',path:['documentModel'],value});
          if(editorDirty){patch.push({op:'set',path:['documentEditor'],value:editorValue});patch.push({op:'set',path:['documentEditorApplication'],value:applicationValue});}
          if(autoValue!==savedAuto)patch.push({op:'set',path:['autoNote'],value:autoValue});
          if(theme!==savedTheme)patch.push({op:'set',path:['workspaceTheme'],value:theme});
          if(noteTurnsDirty)patch.push({op:'set',path:['noteTurnCount'],value:noteTurnsNumber});
          if(!await store.mutate(patch,draftRevision.current??snap.revision))throw new Error();
          setEdit(null);setEditorDraft(null);setApplicationDraft(null);setNoteTurnsDraft(null);setThemeDraft(null);setAutoDraft(null);draftRevision.current=null;setStatus('saved');
        } catch { setStatus('failure'); }
        finally { setSaving(false); }
      };
      const css = '.mr-ms{display:grid;gap:14px;max-width:860px;color:var(--dsw-alias-label-primary)}.mr-ms h2,.mr-ms h3,.mr-ms p,.mr-ms ul{margin:0}.mr-ms h2{font-size:20px;font-weight:600}.mr-ms h3{font-size:14px;font-weight:600}.mr-ms .mr-ms-lead{color:var(--dsw-alias-label-secondary);font-size:13px}.mr-ms ul{padding-left:18px;color:var(--dsw-alias-label-secondary);font-size:13px;display:grid;gap:4px}.mr-ms-card{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr) auto;gap:14px;align-items:end;padding:18px;border:1px solid var(--dsw-alias-border-l1);border-radius:12px;background:var(--dsw-alias-bg-layer-1)}.mr-ms-field{display:grid;gap:8px;min-width:0;max-width:100%}.mr-ms-field>span{font-size:12px;color:var(--dsw-alias-label-secondary)}.mr-ms-field input,.mr-ms-field select,.mr-ms-field button{font:inherit;padding:9px 12px;border:1px solid var(--dsw-alias-border-l2);border-radius:8px;color:var(--dsw-alias-label-primary);background:var(--dsw-alias-bg-layer-2);width:100%;max-width:100%;box-sizing:border-box;text-overflow:ellipsis}.mr-ms-field button{width:40px}.mr-ms-note{color:var(--dsw-alias-label-secondary);font-size:12px}.mr-ms footer{display:flex;justify-content:flex-end;align-items:center;gap:10px;flex-wrap:wrap}.mr-ms footer button{font:inherit;padding:9px 16px;border:1px solid var(--dsw-alias-border-l1);border-radius:8px;color:inherit;background:var(--dsw-alias-bg-layer-2)}.mr-ms footer button:disabled{opacity:.45;cursor:default}.mr-ms footer .mr-ms-save{border-color:var(--dsw-alias-brand-primary);background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-primary);font-weight:600}.mr-ms footer .mr-ms-save:disabled{border-color:var(--dsw-alias-border-l1)}.mr-ms-editor{display:grid;gap:12px;border:1px solid var(--dsw-alias-border-l1);border-radius:12px;padding:18px}.mr-ms select:focus-visible,.mr-ms button:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:2px}';
      const layout=`
        .mr-ms{max-width:780px;gap:16px;line-height:1.55;font-size:14px;container-type:inline-size;--line:var(--dsw-alias-border-l1,rgba(128,128,128,.22));--accent:var(--dsw-alias-brand-primary,#3670e6)}
        .mr-ms-group{border:1px solid var(--line);padding:18px 20px;border-radius:14px;background:var(--dsw-alias-bg-layer-1);min-width:0}
        .mr-ms-group h3{margin-bottom:14px}.mr-ms .mr-ms-card,.mr-ms .mr-ms-editor{padding:0;border:0;gap:10px;min-width:0}.mr-ms .mr-ms-field{gap:5px}
        .mr-ms-row{margin-top:18px;padding-top:14px;border-top:1px solid var(--line)}.mr-ms-toggle{display:flex;align-items:center;justify-content:space-between;font-weight:600;cursor:pointer;margin-bottom:4px}
        .mr-ms-toggle input{appearance:none;display:grid;align-items:center;width:38px;height:22px;margin:0;padding:3px;background:#8888;border-radius:20px;cursor:pointer}.mr-ms-toggle input:checked{background:var(--accent)}.mr-ms-toggle input:before{content:'';display:block;width:16px;height:16px;border-radius:50%;background:white;box-shadow:0 1px 3px #0002}.mr-ms-toggle input:checked:before{transform:translateX(16px)}
        .mr-ms-pair{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));align-items:start;gap:18px}.mr-ms summary{cursor:pointer;font-size:13px;font-weight:500}.mr-ms-row summary{font-size:12px;color:var(--accent);margin-top:8px}.mr-ms details[open]>summary{margin-bottom:10px}.mr-ms details input[type=number]{max-width:120px;margin-bottom:6px}
        .mr-ms footer .mr-ms-save:enabled{background:var(--accent);color:white}.mr-ms button:enabled{cursor:pointer}.mr-ms footer button:first-child{margin-right:auto}.mr-ms :focus-visible{outline:2px solid var(--accent);outline-offset:3px}
        @container (max-width:500px){.mr-ms-group{padding:14px}.mr-ms-pair,.mr-ms .mr-ms-card{grid-template-columns:minmax(0,1fr)}.mr-ms-card>div span{display:none}.mr-ms footer{gap:6px}.mr-ms footer button{padding:7px 10px}}
      `;
      return h('section',{className:'mr-ms','aria-labelledby':'mr-ms-title'},
        h('style',null,css+layout),
        h('h2',{id:'mr-ms-title'},t('title')),
        h('section',{className:'mr-ms-group'},
          h('h3',null,t('subtitle')),
        h('div',{className:'mr-ms-card'},
          h('label',{className:'mr-ms-field'},h('span',null,t('provider')),
            h('select',{'data-note-provider':true,value:provider,disabled:busy||!canWrite||!groups.length,onChange:e=>{setProvider(e.target.value);setStatus('');}},
              h('option',{value:''},t('off')),
              provider && !groups.some(g=>g.id===provider) && h('option',{value:provider,disabled:true},provider),
              ...groups.map(g=>h('option',{key:g.id,value:g.id},g.label+' ('+g.id+')')))),
          h('label',{className:'mr-ms-field'},h('span',null,t('model')),
            h('select',{'data-note-model':true,value:model,disabled:busy||!canWrite||!provider||!models.length,onChange:e=>{setModel(e.target.value);setStatus('');}},
              !model && h('option',{value:'',disabled:true},provider?t('choose'):'—'),
              model && !models.some(m=>m.id===model) && h('option',{value:model,disabled:true},model),
              ...models.map(m=>h('option',{key:m.id,value:m.id},m.label)))),
          h('div',{className:'mr-ms-field'},h('span',null,'\u00a0'),
            h('button',{type:'button','aria-label':t('clear'),disabled:busy||(!provider&&!model),onClick:clear},'×'))),
          h('div',{className:'mr-ms-row'},
            h('label',{className:'mr-ms-toggle'},t('auto'),h('input',{'data-auto-note':true,type:'checkbox',role:'switch',checked:autoValue,disabled:busy||!canWrite,onChange:e=>{markEdit();setAutoDraft(e.target.checked);setStatus('');}})),
            h('p',{className:'mr-ms-note'},t('autoHelp')),
            autoValue&&!value&&h('p',{className:'mr-ms-note',role:'status'},t('noRoute')),
            h('details',null,h('summary',null,t('rules')),h('p',{className:'mr-ms-note'},t('timing'))))),
        h('section',{className:'mr-ms-group'},h('h3',null,t('appearance')),
          h('div',{className:'mr-ms-pair'},
        h('section',{className:'mr-ms-editor','aria-label':t('editorTitle')},
          h('label',{className:'mr-ms-field'},h('span',null,t('editorTitle')),
            h('select',{'data-editor-choice':true,value:editorValue,disabled:busy||!canWrite,onChange:e=>{markEdit();setEditorDraft(e.target.value);setStatus('');}},
              h('option',{value:'builtin'},t('editorBuiltin')),h('option',{value:'system'},t('editorSystem')),
              h('option',{value:'custom'},t('editorCustom')))),
          h('p',{className:'mr-ms-note'},t('editorHelp')),
          editorValue==='custom'&&h('label',{className:'mr-ms-field'},h('span',null,t('editorApplication')),
            h('input',{value:applicationValue,disabled:busy||!canWrite,placeholder:t('editorApplicationHint'),onChange:e=>{markEdit();setApplicationDraft(e.target.value);setStatus('');}})),
          editorValue==='custom'&&h('p',{className:'mr-ms-note'},t('editorRegisteredOnly'))),
        h('section',{className:'mr-ms-editor'},
          h('label',{className:'mr-ms-field'},h('span',null,t('theme')),
            h('select',{'data-workspace-theme':true,value:theme,disabled:busy||!canWrite,onChange:e=>{markEdit();setThemeDraft(themeMode(e.target.value));setStatus('');}},
              ...['system','light','dark'].map(mode=>h('option',{key:mode,value:mode},t(mode))))),
          h('p',{className:'mr-ms-note'},t('themeHelp'))))),
        h('details',{className:'mr-ms-group'},h('summary',null,t('advanced')),
          h('label',{className:'mr-ms-field'},h('span',null,t('noteTurns')),
            h('input',{'data-note-turns':true,type:'number',min:1,max:30,step:1,value:noteTurnsValue,disabled:busy||!canWrite,onChange:e=>{markEdit();setNoteTurnsDraft(e.target.value);setStatus('');}})),
          h('p',{className:'mr-ms-note'},t('noteTurnsHint'))),
        (catalog===null || snap.status==='loading') && h('p',{className:'mr-ms-note',role:'status'},t('loading')),
        ((catalog!==null && snap.status!=='ready') || (snap.status==='ready'&&!snap.writable)) && h('p',{className:'mr-ms-note',role:'status'},t('unavailable')),
        catalog===false && h('p',{className:'mr-ms-note',role:'alert'},t('catalogFailed')),
        catalog?.partial && h('p',{className:'mr-ms-note',role:'status'},t('partial')),
        catalog && !catalog.partial && !groups.length && h('p',{className:'mr-ms-note',role:'status'},t('empty')),
        catalog && provider && model && !selectable && h('p',{className:'mr-ms-note',role:'status'},t('missing')),
        status && h('p',{className:'mr-ms-note',role:status==='failure'?'alert':'status'},t(status)),
        h('footer',null,
          h('button',{type:'button',disabled:saving||snap.status==='loading',onClick:reload},t('reload')),
          h('button',{type:'button',disabled:saving||!dirty,onClick:discard},t('discard')),
          h('button',{className:'mr-ms-save',type:'button',disabled:busy||!canWrite||(modelDirty&&!selectable)||!editorValid||!noteTurnsValid||!dirty,onClick:save},t('save'))));
    }
    function Dialog({ request, t, onClose, call, pick, openWorkspace }) {
      const [data, setData] = React.useState(null);
      const [roots, setRoots] = React.useState([]);
      const [primary, setPrimary] = React.useState('');
      const [error, setError] = React.useState('');
      const [busy, setBusy] = React.useState(false);
      const [manual, setManual] = React.useState('');
      const [browser, setBrowser] = React.useState(null);
      const [browsePath, setBrowsePath] = React.useState('');
      const [noteInfo,setNoteInfo]=React.useState(null);
      const [documents, setDocuments] = React.useState([]);
      const [docModel, setDocModel] = React.useState('');
      const [documentEditor,setDocumentEditor]=React.useState('builtin');
      const [openStatus,setOpenStatus]=React.useState('');
      const [generatingPath, setGeneratingPath] = React.useState('');
      const [baselines, setBaselines] = React.useState([]);
      const [documentsState,setDocumentsState] = React.useState('loading');
      const [documentsRefreshing,setDocumentsRefreshing]=React.useState(false);
      const [documentsRefreshError,setDocumentsRefreshError]=React.useState('');
      const documentsRequest=React.useRef(null);
      const operationStatusRequest=React.useRef(null);
      const [operationRefreshError,setOperationRefreshError]=React.useState('');
      const [tab,setTab] = React.useState('folders');
      const [proposalStatus,setProposalStatus] = React.useState('');
      const [overview, setOverview] = React.useState(null);
      const [docPage,setDocPage]=React.useState(null);
      const [openingIndex,setOpeningIndex]=React.useState(false);
      const [indexError,setIndexError]=React.useState('');
      const [moreOpen,setMoreOpen]=React.useState(false);
      const docOpenRef=React.useRef(null);
      const [overviewError, setOverviewError] = React.useState(null);
      const [maintenance,setMaintenance] = React.useState(null);
      const [maintenanceBusy,setMaintenanceBusy] = React.useState(false);
      const [tidyConfirmOpen,setTidyConfirmOpen]=React.useState(false);
      const [tidyManualProse,setTidyManualProse]=React.useState(false);
      const tidyStarting=React.useRef(false);
      const [proposals, setProposals] = React.useState({ items: [], notice: null });
      const [proposalsLoading, setProposalsLoading] = React.useState(false);
      const [previewFor, setPreviewFor] = React.useState(null);
      const [proposalBusy, setProposalBusy] = React.useState('');
      const docTickets = React.useRef(new Map());
      const ref = React.useRef(null);
      const mounted = React.useRef(true);
      const browseTicket = React.useRef(0);
      const isWsl = data?.environment === 'wsl';
      const saved = !!(data && !data.needsMigration && primary === data.primary && JSON.stringify(roots) === JSON.stringify(data.roots));
      const dirty = data && !saved;
      const linuxPath = p => typeof p === 'string' && p.startsWith('/') && !p.startsWith('//') && !p.includes('\\') && !/[\u0000\r\n]/.test(p);
      const loadDocuments = (sessionId, workspaceId, {afterChange=false,showRefresh=false}={}) => {
        const key=JSON.stringify([sessionId,workspaceId]);
        const current=documentsRequest.current;
        if(current?.key===key&&current.promise){
          // Mutations invalidate a request started before them. Drain it without
          // publishing stale data, then fetch once more; never overlap requests.
          if(afterChange)current.queued=true;
          if(showRefresh&&current.successful)setDocumentsRefreshing(true);
          return current.promise;
        }
        const state=current?.key===key?current:{key,successful:false,lastValue:null};
        state.queued=false;state.discard=false;
        const ticket=Symbol();docTickets.current.set('documents',ticket);
        documentsRequest.current=state;
        const live=()=>mounted.current&&documentsRequest.current===state&&docTickets.current.get('documents')===ticket;
        if(!state.successful)setDocumentsState('loading');
        else setDocumentsRefreshing(showRefresh);
        setDocumentsRefreshError('');
        state.promise=Promise.resolve().then(async()=>{
          do{
            state.queued=false;
            try{
              const value=await call(sessionId,{action:'documents',workspaceId});
              if(!live())return null;
              if(state.queued||state.discard){state.discard=false;continue;}
              const roots=(Array.isArray(value?.documents)?value.documents:[]).map(row=>row?.path).filter(path=>typeof path==='string'&&path);
              state.successful=true;state.lastValue=value;
              setNoteInfo({enabled:value.autoNoteEnabled===true,last:value.autoNoteStatus,orphans:value.orphanProjects??[]});
              setDocuments(documentPaths(value,roots));setDocumentsState('ready');
              setDocModel(typeof value?.model==='string'?value.model:'');
              setDocumentEditor(['system','custom'].includes(value?.documentEditor)?value.documentEditor:'builtin');
              setBaselines(documentBaselines(value,roots));setMaintenance(value?.maintenance??null);
              setOverview(typeof value?.overview==='string'&&value.overview?value.overview:null);
              setOverviewError(typeof value?.overviewError==='string'&&value.overviewError?value.overviewError.slice(0,300):null);
              setDocumentsRefreshError('');setOperationRefreshError('');
            }catch(e){
              if(!live())return null;
              if(state.queued||state.discard){state.discard=false;continue;}
              const reason=String(e?.message??e).slice(0,300);
              if(state.successful)setDocumentsRefreshError(reason);
              else {setDocumentsState('failed');setOverviewError(reason);}
            }
          }while(state.queued&&live());
          return state.lastValue;
        }).finally(()=>{
          if(documentsRequest.current===state){state.promise=null;if(live()){docTickets.current.delete('documents');setDocumentsRefreshing(false);}}
        });
        return state.promise;
      };
      // Poll only inexpensive job state. Document content/coverage is fetched
      // once after completion, not on every timer tick across a WSL boundary.
      const loadOperationStatus=(sessionId,workspaceId,{afterChange=false}={})=>{
        const key=JSON.stringify([sessionId,workspaceId]);
        const current=operationStatusRequest.current;
        if(current?.key===key&&current.promise){if(afterChange)current.queued=true;return current.promise;}
        const state=current?.key===key?current:{key};state.queued=false;
        const ticket=Symbol();docTickets.current.set('operation-status',ticket);operationStatusRequest.current=state;
        const live=()=>mounted.current&&operationStatusRequest.current===state&&docTickets.current.get('operation-status')===ticket;
        setOperationRefreshError('');
        state.promise=Promise.resolve().then(async()=>{
          do{
            state.queued=false;
            try{
              const value=await call(sessionId,{action:'document-operation-status',workspaceId});
              if(!live())return null;if(state.queued)continue;
              setMaintenance(value?.maintenance??null);
              setBaselines(documentBaselines(value,[primary,...roots].filter(Boolean)));
              setOperationRefreshError('');return value;
            }catch(e){
              if(!live())return null;if(state.queued)continue;
              setOperationRefreshError(String(e?.message??e).slice(0,300));return null;
            }
          }while(state.queued&&live());
          return null;
        }).finally(()=>{
          if(operationStatusRequest.current===state){state.promise=null;if(live()){docTickets.current.delete('operation-status');}}
        });
        return state.promise;
      };
      const loadProposals = (sessionId, workspaceId) => {
        const ticket = Symbol();
        docTickets.current.set('proposals', ticket);
        setProposalsLoading(true);
        return call(sessionId, { action:'document-proposals', workspaceId }).then(value => {
          if (!mounted.current || docTickets.current.get('proposals') !== ticket) return;
          docTickets.current.delete('proposals');
          setProposals(proposalItems(value));
          setProposalsLoading(false);
        }, e => {
          if (mounted.current && docTickets.current.get('proposals') === ticket) {
            docTickets.current.delete('proposals');
            setProposalsLoading(false);
            setError(e.message);
          }
        });
      };
      React.useEffect(() => {
        let live = true;
        call(request.sessionId, { action:'get', workspaceId: request.workspaceId }).then(value => { if(live) {setData(value);setPrimary(value.primary);setRoots(value.roots);loadDocuments(request.sessionId, request.workspaceId);loadProposals(request.sessionId, request.workspaceId);} }).catch(e => live && setError(e.message));
        return () => { live = false; };
      }, [request]);
      React.useEffect(() => {
        mounted.current = true;
        const previous = document.activeElement;
        ref.current?.focus();
        return () => { mounted.current = false; browseTicket.current++; docTickets.current.clear(); if(previous?.isConnected) previous.focus(); };
      }, []);
      const closeBrowser = () => { browseTicket.current++; setBrowser(null); };
      const append = p => {
        if (!p) return false;
        if (isWsl && !linuxPath(p)) { setError(t('linuxOnly')); return false; }
        if (!roots.includes(p) && p !== primary) {
          if (roots.length >= 24) return false;
          setRoots([...roots,p]);
        }
        setError(''); return true;
      };
      const loadDirectory = async path => {
        const ticket = ++browseTicket.current;
        if (path && !linuxPath(path)) { setBrowser({listing:null,loading:false,error:t('linuxOnly')}); return; }
        setBrowsePath(path || '');
        setBrowser({loading:true,listing:null,error:''});
        try {
          const listing = await call(request.sessionId,{action:'browse',workspaceId:request.workspaceId,path:path || ''});
          if (!mounted.current || ticket !== browseTicket.current) return;
          if (!linuxPath(listing.path) || !Array.isArray(listing.entries)) throw new Error(t('failure'));
          setBrowsePath(listing.path);
          setBrowser({loading:false,listing,error:''});
        } catch(e) {
          if (mounted.current && ticket === browseTicket.current) setBrowser({loading:false,listing:null,error:e.message});
        }
      };
      const addFolder = async () => {
        if (isWsl) { await loadDirectory(linuxPath(primary)?primary:''); return; }
        setError('');
        try { const p = await pick(); if(mounted.current) append(p); }
        catch(e) { if(mounted.current) setError(e.message); }
      };
      const addManual = () => { if (append(manual.trim())) setManual(''); };
      const save = async () => {
        setBusy(true); setError('');
        try {
          const value = await call(request.sessionId, { action:'save', workspaceId: request.workspaceId, primary, roots, revision:data.revision });
          if(value.indexNotice && mounted.current){setData({...value,workspaceTheme:data.workspaceTheme});setBusy(false);setError(value.indexNotice);void loadDocuments(request.sessionId,request.workspaceId,{afterChange:true});return;}
          if(value.migrated) await openWorkspace(value.workspaceId,value.environment);
          if(mounted.current) onClose();
        }
        catch(e) { if(mounted.current) {setError(e.message);setBusy(false);} }
      };
      const generateDocument = async path => {
        setGeneratingPath(path); setError('');
        try {
          // Enqueue and return immediately: a long model call must not freeze
          // the dialog. Progress comes back through the baseline list polls.
          await call(request.sessionId, { action:'queue-document', workspaceId: request.workspaceId, path });
          if (!mounted.current) return;
          if(documentsRequest.current?.promise)documentsRequest.current.discard=true;
          let waited = 0;
          while (waited < 120000 && mounted.current) {
            await new Promise(resolve => setTimeout(resolve, 2500));
            waited += 2500;
            if(!mounted.current)return;
            const rows = await buckets(request.sessionId, request.workspaceId);
            if (!mounted.current) return;
            if (rows) {
              const mine = rows.find(row => row.path === path);
              if (mine?.state === 'ready') {
                await loadDocuments(request.sessionId,request.workspaceId,{afterChange:true});
                if(!mounted.current)return;
                setGeneratingPath('');
                return;
              }
              if (mine?.state === 'failed') {
                setError(mine.reason || t('docFailed'));
                setGeneratingPath('');
                return;
              }
            }
          }
          if (mounted.current) { setError(t('docTimeout')); setGeneratingPath(''); }
        } catch(e) { if (mounted.current) { setError(e.message); setGeneratingPath(''); } }
      };
      const buckets = async (sessionId, workspaceId) => {
        const value=await loadOperationStatus(sessionId,workspaceId);
        if(value?.generation?.error)throw new Error(value.generation.error);
        return mounted.current&&value?documentBaselines(value,[primary,...roots].filter(Boolean)):null;
      };
      React.useEffect(()=>{
        if(maintenance?.state!=='running')return;
        let cancelled=false,timer;
        const poll=async()=>{
          const value=await loadOperationStatus(request.sessionId,request.workspaceId);
          if(value&&value.maintenance?.state!=='running'){
            if(mounted.current)await loadDocuments(request.sessionId,request.workspaceId,{afterChange:true});
            return;
          }
          if(!cancelled&&mounted.current)timer=setTimeout(poll,2500);
        };
        timer=setTimeout(poll,2500);
        return ()=>{cancelled=true;clearTimeout(timer);};
      },[maintenance?.state,request.sessionId,request.workspaceId]);
      const startTidy=async()=>{
        if(tidyStarting.current||maintenanceBusy||maintenance?.state==='running'||!saved||!docModel)return;
        tidyStarting.current=true;setMaintenanceBusy(true);setError('');
        try {
          await call(request.sessionId,{action:'compact-workspace',workspaceId:request.workspaceId,allowUnmanagedRewrite:tidyManualProse,allowManualProseRewrite:tidyManualProse});
          if(!mounted.current)return;
          if(documentsRequest.current?.promise)documentsRequest.current.discard=true;
          setTidyConfirmOpen(false);setTidyManualProse(false);
          setMaintenance({state:'running',kind:'tidy'});
          const status=await loadOperationStatus(request.sessionId,request.workspaceId,{afterChange:true});
          if(mounted.current&&status&&status.maintenance?.state!=='running')await loadDocuments(request.sessionId,request.workspaceId,{afterChange:true});
        }catch(e){if(mounted.current)setError(e.message);}
        finally{tidyStarting.current=false;if(mounted.current)setMaintenanceBusy(false);}
      };
      const confirmKnowledge=async id=>{
        if(proposalBusy)return;setProposalBusy('knowledge:'+id);setError('');
        try {
          const result=await call(request.sessionId,{action:'apply-knowledge-proposal',workspaceId:request.workspaceId,proposalId:id});
          if(!mounted.current)return;
          if(!result?.applied)setError(result.notice||t('knowledgeConflict'));else setProposalStatus('proposalApplied');
          await Promise.all([loadDocuments(request.sessionId,request.workspaceId,{afterChange:true}),loadProposals(request.sessionId,request.workspaceId)]);
        } catch(e){if(mounted.current)setError(e.message);}
        finally{if(mounted.current)setProposalBusy('');}
      };
      const previewProposal = async id => {
        if (!id || proposalBusy) return;
        setError(''); setPreviewFor(null); setProposalStatus(''); setProposalBusy('preview:'+id);
        try {
          const result = await call(request.sessionId, { action:'preview-document-proposal', workspaceId: request.workspaceId, proposalId: id });
          if (!mounted.current) return;
          const preview = proposalPreview(result, id);
          if (!preview) { setError(t('proposalInvalid')); setPreviewFor(null); return; }
          setPreviewFor(preview);
        } catch(e) { if (mounted.current) setError(e.message); }
        finally { if (mounted.current) setProposalBusy(''); }
      };
      const applyProposal = async preview => {
        if (!preview || proposalBusy) return;
        setError(''); setProposalStatus(''); setProposalBusy('apply:'+preview.id);
        try {
          const result = await call(request.sessionId, { action:'apply-document-proposal', workspaceId: request.workspaceId, proposalId: preview.id, token: preview.token });
          if (!mounted.current) return;
          if (!result || !Array.isArray(result.applied)) throw new Error(t('proposalInvalid'));
          setPreviewFor(null);
          setProposalStatus('proposalApplied');
          setProposalBusy('');
          loadDocuments(request.sessionId, request.workspaceId,{afterChange:true});
          loadProposals(request.sessionId, request.workspaceId);
        } catch(e) { if (mounted.current) { setError(e.message); setProposalBusy(''); } }
      };
      const dismissProposal = async id => {
        if (!id || proposalBusy) return;
        setError(''); setProposalStatus(''); setProposalBusy('dismiss:'+id);
        try {
          await call(request.sessionId, { action:'dismiss-document-proposal', workspaceId: request.workspaceId, proposalId: id });
          if (!mounted.current) return;
          setProposalStatus('proposalDismissed');
          setPreviewFor(previous => previous && previous.id === id ? null : previous);
          setProposalBusy('');
          loadProposals(request.sessionId, request.workspaceId);
        } catch(e) { if (mounted.current) { setError(e.message); setProposalBusy(''); } }
      };
      const makePrimary = p => { setRoots([primary,...roots.filter(r=>r!==p)]); setPrimary(p); };
      const remove = p => {
        if(p===primary) { if(roots.length) {setPrimary(roots[0]);setRoots(roots.slice(1));} }
        else setRoots(roots.filter(r=>r!==p));
      };
      const row = (p, main) => h('div',{className:'mr-row',key:p},h(Folder),h('div',{className:'mr-path',title:p},h('span',null,p.replace(/[\\/]$/,'').split(/[\\/]/).pop() || p),h('small',null,p)),
        main ? h('span',{className:'mr-badge'},t('primary')) : h('button',{type:'button',disabled:busy||!!browser,onClick:()=>makePrimary(p)},t('makePrimary')),h('button',{type:'button',className:'mr-icon','aria-label':t('remove')+': '+p,disabled:busy||!!browser||(main&&!roots.length),title:main&&!roots.length?t('keepOne'):t('remove'),onClick:()=>remove(p)},'×'));
      const docRows = documentPaths({documents}, [primary,...roots].filter(Boolean)).map(row => saved ? row : {
        ...row, additional: row.path !== primary, document: row.path === data?.primary && row.path === primary ? row.document : null,
      });
      const docStatus = row => {
        if (documentsState === 'loading') return h('small',{className:'mr-note',role:'status'},t('docLoading'));
        if (!saved) return h('small',{className:'mr-note'},t('changed'));
        if (documentsState === 'failed' || row.unavailable) return h('small',{className:'mr-error',role:'status'},t('docPreviewFailed'));
        return h('small',{className:'mr-doc-status '+(row.included?'present':'missing')},t(row.included?'docIncluded':'docMissing'));
      };
      const baselineState = row => {
        // "ready" alone was misleading: it also covered "an existing README was
        // used, nothing was written". Say which happened.
        const key = row.state === 'ready'
          ? (row.reused ? 'baselineReused' : row.fallback ? 'baselineFallback' : 'baselineReady')
          : { pending: 'baselinePending', scanning: 'baselineScanning', failed: 'baselineFailed' }[row.state] || 'baselinePending';
        return h('span',{className:'mr-baseline-state mr-baseline-'+row.state,title:row.reason||row.document||''},t(key)+(row.reason?'：'+row.reason:''));
      };
      const baselinePanel = h('section',{className:'mr-documents','aria-label':t('baseline')},
        h('h3',null,t('baseline')),
        h('div',{className:'mr-doc-actions'},h('button',{type:'button',disabled:busy||documentsState==='loading',onClick:()=>{loadDocuments(request.sessionId,request.workspaceId,{showRefresh:true});loadProposals(request.sessionId,request.workspaceId);}},t('docRetry'))),
        baselines.length ? h('div',{className:'mr-doc-options'},...baselines.map(row =>
          h('div',{className:'mr-doc-option',key:row.path},
            h('span',{title:row.path},row.path.replace(/[\\/]$/,'').split(/[\\/]/).pop() || row.path),
            baselineState(row)))) : documentsState !== 'failed' && h('p',{className:'mr-note'},t(documentsState==='loading'?'loading':'baselineEmpty')),
        h('div',{className:'mr-overview'},h('h4',null,t('overview')),
          overview ? h('p',{className:'mr-note'},t('docReady')) : documentsState==='ready' && !overviewError && h('p',{className:'mr-note'},t('overviewMissing')),
          overviewError && h('p',{className:'mr-error',role:'alert'},t('overviewError')+'：'+overviewError))
      );
      const proposalPanel = h('section',{className:'mr-documents','aria-label':t('proposals')},
        h('h3',null,t('proposals') + (proposals.items.length ? ' ('+proposals.items.length+')' : '')),
        proposalStatus && h('p',{className:'mr-note',role:'status'},t(proposalStatus)),
        proposals.notice ? h('p',{className:'mr-note',role:'status'},proposals.notice) : null,
        proposalsLoading ? h('p',{className:'mr-note',role:'status'},t('proposalsLoading')) : null,
        proposals.items.length ? h('div',{className:'mr-proposal-list'},...proposals.items.map(item =>
          h('div',{className:'mr-proposal',key:item.id},
            h('p',{className:'mr-proposal-summary'},item.summary),
            item.type==='knowledge'&&h('p',{className:'mr-proposal-placement'},t('docPlacement')+'：'+(item.kind==='pending'?t('docPending'):item.kind==='relationship'?t('docRelationship')+' · '+[item.project,item.relatedProject].filter(Boolean).join(' → '):item.project||t('docPending'))),
            item.type==='knowledge'&&h('p',{className:'mr-note'},item.status+(item.sourceTurns.length?' · 来源轮次 '+item.sourceTurns.join('、'):item.sourceTurn!==null?' · Turn / 轮次 '+item.sourceTurn:'')),
            item.type==='knowledge'&&item.reviewReason&&h('p',{className:'mr-note',role:'status'},item.reviewReason),
            item.type==='knowledge'&&item.evidence.length>0&&h('div',{className:'mr-proposal-evidence'},h('strong',null,t('docEvidence')),...item.evidence.map((e,i)=>h('blockquote',{key:i},h('cite',null,(e.path||t('docHuman'))+' #'+e.seq),h('div',null,e.quote)))),
            item.type==='knowledge'&&item.conflicts.length>0&&h('pre',{className:'mr-error'},item.conflicts.map(c=>c.reason+'\n旧：'+(c.existing?.text||c.existing||'')+'\n新：'+(c.candidate?.text||'')).join('\n')),
            h('div',{className:'mr-doc-actions'},
              item.type==='knowledge'?h('button',{type:'button',disabled:busy||!!proposalBusy||item.conflicts.length>0,onClick:()=>confirmKnowledge(item.id)},t(item.kind==='pending'?'knowledgePendingAdd':'knowledgeAdd')):h('button',{type:'button',disabled:busy||!!proposalBusy,onClick:()=>previewProposal(item.id)},t('proposalPreview')),
              item.type!=='knowledge'&&h('button',{type:'button',disabled:busy||!!proposalBusy||!previewFor||previewFor.id!==item.id,onClick:()=>applyProposal(previewFor)},t(proposalBusy==='apply:'+item.id?'proposalApplying':'proposalApply')),
              h('button',{type:'button',disabled:busy||!!proposalBusy,onClick:()=>dismissProposal(item.id)},t(proposalBusy==='dismiss:'+item.id?'proposalDismissing':'proposalDismiss'))),
            previewFor && previewFor.id===item.id ? h('div',{className:'mr-proposal-preview'},
              h('p',{className:'mr-note'},t('proposalConfirmHint')),
              ...previewFor.changes.map((change,i)=>h('div',{className:'mr-proposal-change',key:i},
                h('strong',null,change.path),h('pre',{className:'mr-doc-preview','aria-label':t('proposalDiff')},change.diff)))
            ) : null
          )
        )) : (!proposalsLoading ? h('p',{className:'mr-note'},t('proposalsEmpty')) : null)
      );
      // All launches are explicit gestures. Never use window.open and never
      // silently fall back to an overlay when native launching fails.
      const openDocPage=async(internal=false)=>{
        if(openingIndex)return;
        setOpeningIndex(true);setIndexError('');setOpenStatus('');
        try {
          const target=internal||documentEditor==='builtin'?{editor:'builtin'}:await call(request.sessionId,{action:'workspace-editor-target',workspaceId:request.workspaceId});
          if(!mounted.current)return;
          if(internal||target.editor==='builtin'){
            const value=await call(request.sessionId,{action:'workspace-index',workspaceId:request.workspaceId});
            if(!mounted.current)return;
            if(typeof value?.text!=='string')throw new Error(t('docMissing'));
            setDocPage({...value,workspaceTitle:data?.title||request.displayTitle||''});
          } else {
            const result=await call(request.sessionId,{action:'open-workspace-editor',workspaceId:request.workspaceId});
            if(!result?.submitted)throw new Error(t('editorLaunchFailed'));
            if(mounted.current)setOpenStatus(t('editorOpened')+' · '+result.application);
          }
          if(mounted.current)setMoreOpen(false);
        } catch(e){if(mounted.current)setIndexError(String(e?.message??e));}
        finally{if(mounted.current)setOpeningIndex(false);}
      };
      const hasWorkspaceDoc=!!overview;
      const primaryDocument=overview;
      // Progress changes come from the existing lightweight status response.
      // Derive text only: no elapsed timer or extra document reads are needed.
      const tidyProgress=maintenance?.progress;
      const tidyPhaseKeys={planning:'tidyPlanning',auditing:'tidyAuditing',validating:'tidyValidating',writing:'tidyWriting'};
      const tidyPhaseKey=Object.prototype.hasOwnProperty.call(tidyPhaseKeys,tidyProgress?.phase)?tidyPhaseKeys[tidyProgress.phase]:null;
      const tidyBatchValid=Number.isSafeInteger(tidyProgress?.batch)&&Number.isSafeInteger(tidyProgress?.batches)&&tidyProgress.batch>=1&&tidyProgress.batches>=tidyProgress.batch;
      const tidyRunningText=tidyPhaseKey?t(tidyPhaseKey)+((tidyProgress.phase==='planning'||tidyProgress.phase==='auditing')&&tidyBatchValid?' '+tidyProgress.batch+'/'+tidyProgress.batches:''):t('tidyRunning');
      const operationBusy=busy||maintenanceBusy||maintenance?.state==='running'||!!generatingPath;
      const cannotGenerate=operationBusy||documentsState!=='ready'||!documentCanGenerate(saved,docModel)||!primary||!!browser;
      const genButton=label=>h('button',{className:hasWorkspaceDoc?'':'mr-primary',type:'button',disabled:cannotGenerate,onClick:()=>{setMoreOpen(false);void generateDocument(primary);}},t(generatingPath?'generating':label));
      const docPanel = h('section',{className:'mr-documents','aria-label':t('docPath')},
        h('div',{className:'mr-doc-cardhead'},h('div',null,h('h3',null,t('docPath')),h('p',{className:'mr-note'},t(documentsState==='loading'?'docLoading':documentsState==='failed'?'docFailed':hasWorkspaceDoc?'docFound':'docMissing'))),
          h('div',{style:{display:'flex',alignItems:'center',gap:'8px'}},
            h('small',{className:'mr-note',role:documentsRefreshing?'status':undefined,'aria-label':documentsRefreshing?t('docRefreshing'):undefined,'aria-hidden':!documentsRefreshing,title:documentsRefreshing?t('docRefreshing'):undefined,'data-doc-refreshing':documentsRefreshing?true:undefined,style:{display:'inline-block',width:'16px',minWidth:'16px',height:'16px',lineHeight:'16px',visibility:documentsRefreshing?'visible':'hidden'}},'↻'),
            h('button',{type:'button',className:'mr-doc-refresh',disabled:operationBusy||documentsState==='loading'||documentsRefreshing,onClick:()=>loadDocuments(request.sessionId,request.workspaceId,{showRefresh:true})},t('docRetry')))),
        primaryDocument&&h('code',{className:'mr-doc-location'},primaryDocument),
        noteInfo&&h('p',{className:'mr-note','data-auto-status':true,role:'status'},t(noteInfo.enabled?'autoOn':'autoOff'),
          noteInfo.enabled&&!docModel?' · '+t('autoMissing'):'',
          noteInfo.last&&h('span',{className:noteInfo.last.state==='failed'?'mr-error':''},' · '+new Date(noteInfo.last.at).toLocaleString()+' · '+noteInfo.last.message)),
        saved&&noteInfo?.orphans?.length>0&&h('p',{className:'mr-note','data-orphans':true},t('orphan')+noteInfo.orphans.join('、')),
        docRows.length>0&&h('div',{className:'mr-doc-options','aria-label':t('docBlocks')},...docRows.map(row=>
          h('div',{className:'mr-doc-option',key:row.path},h('span',{title:row.path},row.path.split(/[\\/]/).filter(Boolean).at(-1)||row.path),row.additional&&h('small',{className:'mr-doc-status additional'},t('additionalTag')),docStatus(row)))),
        h('div',{className:'mr-doc-actions mr-doc-controls'},hasWorkspaceDoc?
          [h('button',{key:'open',ref:docOpenRef,className:'mr-primary',type:'button',disabled:openingIndex||!saved,onClick:()=>openDocPage(false)},t(openingIndex?'docLoading':documentEditor==='builtin'?'editorBuiltinOpen':'editorExternalOpen')),
            h('div',{key:'more',className:'mr-doc-more'},h('button',{type:'button','aria-expanded':moreOpen,onClick:()=>setMoreOpen(!moreOpen)},t('docMore')+' ▾'),
            moreOpen&&h('div',{className:'mr-doc-menu'},documentEditor!=='builtin'&&h('button',{type:'button',disabled:openingIndex||!saved,onClick:()=>openDocPage(true)},t('editorBuiltinOpen')),h('button',{type:'button',disabled:operationBusy||!saved||!docModel,onClick:()=>{setMoreOpen(false);setTidyManualProse(false);setTidyConfirmOpen(true);}},t('tidy'))))]:genButton('generate')),
        !hasWorkspaceDoc&&documentsState==='ready'&&!generatingPath&&h('p',{className:'mr-note'},t(cannotGenerate?'generateBlocked':'generateHint')),
        openStatus&&h('p',{className:'mr-note',role:'status'},openStatus),
        hasWorkspaceDoc&&h('p',{className:'mr-note'},t('editorSettingHint')),
        (documentsRefreshError||operationRefreshError)&&h('p',{className:'mr-note',role:'status','data-doc-refresh-error':true},t('docRefreshFailed')+'：'+(documentsRefreshError||operationRefreshError)),
        tidyConfirmOpen&&h('section',{className:'mr-tidy-confirm','aria-label':t('tidyConfirmTitle')},
          h('h4',null,t('tidyConfirmTitle')),h('p',null,t('tidyManagedScope')),
          h('label',null,h('input',{'data-tidy-manual-prose':true,type:'checkbox',checked:tidyManualProse,disabled:operationBusy,onChange:e=>setTidyManualProse(e.target.checked)}),t('tidyManualScope')),
          h('p',{className:'mr-note'},t('tidyManualHelp')),
          h('div',{className:'mr-doc-actions'},h('button',{type:'button',disabled:maintenanceBusy,onClick:()=>{setTidyConfirmOpen(false);setTidyManualProse(false);}},t('cancel')),h('button',{type:'button',disabled:operationBusy||!saved||!docModel,onClick:()=>void startTidy()},t('tidyConfirmStart')))),
        indexError&&h('p',{className:'mr-error',role:'alert'},indexError),
        maintenance&&h('div',{role:'status'},h('p',{className:maintenance.state==='failed'?'mr-error':'mr-note','data-tidy-progress':maintenance.state==='running'?(tidyPhaseKey?tidyProgress.phase:'pending'):undefined},maintenance.state==='running'?tidyRunningText:maintenance.state==='failed'?t('maintenanceFailed')+'：'+maintenance.reason:t('maintenanceDone')),maintenance.report&&typeof maintenance.report.manualProseRewriteAuthorized==='boolean'&&h('p',{className:'mr-note','data-tidy-scope-report':true},t(maintenance.report.manualProseRewriteAuthorized?'tidyManualAuthorized':'tidyManualPreserved'))));
      const listing = browser?.listing;
      const browserView = browser && h('section',{className:'mr-browser','aria-label':t('browse')},
        h('h3',null,t('browse')),
        h('div',{className:'mr-manual'},h('input',{value:browsePath,placeholder:'/home/...','aria-label':t('manual'),onChange:e=>setBrowsePath(e.target.value),onKeyDown:e=>{if(e.key==='Enter'){e.preventDefault();loadDirectory(browsePath.trim());}}}),h('button',{type:'button',onClick:()=>loadDirectory(browsePath.trim())},t('go'))),
        h('div',{className:'mr-browser-list','aria-busy':browser.loading},
          browser.loading ? h('p',{role:'status'},t('loading')) : null,
          browser.error ? h('p',{className:'mr-error',role:'alert'},browser.error) : null,
          listing?.parent ? h('button',{type:'button',className:'mr-browser-entry',onClick:()=>loadDirectory(listing.parent)},'↑ '+t('up')) : null,
          ...(listing?.entries || []).map(entry=>h('button',{type:'button',className:'mr-browser-entry',key:entry.path,disabled:entry.kind!=='directory',title:entry.kind==='directory'?entry.path:t('file'),onClick:()=>loadDirectory(entry.path)},entry.kind==='directory'?h(Folder):h('span',{'aria-hidden':true},'·'),entry.name+(entry.kind==='directory'?'/':''))),
          listing && !listing.entries.length ? h('p',{className:'mr-note'},t('empty')) : null,
          listing?.truncated ? h('p',{className:'mr-note'},t('truncated')) : null),
        h('div',{className:'mr-browser-actions'},h('button',{type:'button',onClick:closeBrowser},t('cancel')),h('button',{type:'button',disabled:browser.loading||!listing,onClick:()=>{if(append(listing.path))closeBrowser();}},t('useFolder'))));
      return h(React.Fragment,null,docPage&&ReactDOM.createPortal(h(DocumentPage,{snapshot:docPage,t,theme:themeMode(data?.workspaceTheme),close:()=>{setDocPage(null);queueMicrotask(()=>docOpenRef.current?.focus());},save:async(text,editToken)=>{const value=await call(request.sessionId,{action:'save-workspace-index',workspaceId:request.workspaceId,text,editToken});if(value?.saved&&mounted.current)void loadDocuments(request.sessionId,request.workspaceId,{afterChange:true});return value;}}),document.body),h('div',{style:docPage?{display:'none'}:undefined,'aria-hidden':docPage?true:undefined,className:'mr-backdrop','data-mr-theme':themeMode(data?.workspaceTheme),onMouseDown:e=>{if(e.target===e.currentTarget&&!busy){if(browser)closeBrowser();else onClose();}}},
        h('section',{className:'mr-dialog',role:'dialog','aria-modal':true,'aria-labelledby':'mr-title',tabIndex:-1,ref,
          onKeyDown:e=>{
            if(e.key==='Escape'){e.preventDefault();e.stopPropagation();if(!busy){if(browser)closeBrowser();else onClose();}}
            if(e.key==='Tab') { const nodes=[...ref.current.querySelectorAll('button:not(:disabled),input:not(:disabled),[tabindex="0"]')];const first=nodes[0],last=nodes.at(-1);if(e.shiftKey&&(document.activeElement===first||document.activeElement===ref.current)){e.preventDefault();last?.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first?.focus();} }
          }},
          h('header',null,h('h2',{id:'mr-title'},t('edit')),h('button',{className:'mr-icon',type:'button','aria-label':t('close'),disabled:busy,onClick:onClose},'×')),
          h('label',{className:'mr-label'},t('name'),h('div',{className:'mr-name'},h(Folder),data?.title ?? request.displayTitle)),
          isWsl && h('p',{className:'mr-note'},t('wsl')+': '+(data.wslDistro || 'WSL')),
          h('div',{className:'mr-tabs',role:'tablist'},
            ...['folders','docs','scan'].map(id=>h('button',{key:id,type:'button',role:'tab','aria-selected':tab===id,className:'mr-tab'+(tab===id?' active':''),onClick:()=>setTab(id)},t('tab'+id)))),
          h('p',{className:'mr-note'},t('tabHint'+tab)),
          h('div',{className:'mr-tabpanel',role:'tabpanel',hidden:tab!=='folders'},
          h('div',{className:'mr-label'},t('folders')),
          data ? h('div',{className:'mr-list'},row(primary,true),...roots.map(p=>row(p,false)),h('button',{type:'button',className:'mr-add',disabled:busy||!!browser,onClick:addFolder},h(Folder),t('add'))) : h('p',null,t('loading')),
          browserView,
          h('div',{className:'mr-manual'},h('input',{value:manual,disabled:busy||!data||!!browser,placeholder:isWsl?'/home/...':t('manual'),'aria-label':t('manual'),onChange:e=>setManual(e.target.value),onKeyDown:e=>{if(e.key==='Enter'){e.preventDefault();addManual();}}}),h('button',{type:'button',disabled:busy||!data||!manual.trim()||!!browser,onClick:addManual},t('attach'))),
          ),
          h('div',{className:'mr-tabpanel',role:'tabpanel',hidden:tab!=='docs'},docPanel),
          h('div',{className:'mr-tabpanel',role:'tabpanel',hidden:tab!=='scan'},
            baselinePanel,
            proposalPanel),
          h('p',{className:'mr-note'},t('note')),
          error && h('p',{className:'mr-error',role:'alert'},error),
          h('footer',null,dirty&&h('small',null,t('changed')),h('span',{style:{flex:1}}),h('button',{type:'button',disabled:busy,onClick:onClose},t('cancel')),h('button',{className:'mr-primary',type:'button',disabled:busy||!data||(!dirty&&!(overview&&docRows.some(r=>r.additional&&!r.included)))||!!browser,onClick:save,'aria-label':t(busy?'saving':'save')},h('span',{className:'mr-save-label'},t(busy?'saving':'save'))))
        )));
    }
    function Overlay({ source, t, call, pick, openWorkspace }) {
      const request = React.useSyncExternalStore(source.subscribe,source.getSnapshot);
      return h(React.Fragment,null,h('style',null,css+browserCss+documentPageCss),request&&h(Dialog,{key:request.key,request,t,call,pick,openWorkspace,onClose:()=>source.set(null)}));
    }
    // The document is portalled to body, so both roots need their own palette.
    const css = `
    :is(.mr-backdrop,.mr-page)[data-mr-theme]{
      color-scheme:light dark;
      --dsw-alias-bg-base:light-dark(#fff,#1b1d22);
      --dsw-alias-bg-overlay:var(--dsw-alias-bg-base);
      --dsw-alias-bg-layer-1:light-dark(#f5f6f8,#22252c);
      --dsw-alias-bg-layer-2:light-dark(#e9ebef,#2c3039);
      --dsw-alias-border-l1:light-dark(#d9dde4,#393e49);
      --dsw-alias-border-l2:light-dark(#c4cbd6,#505867);
      --dsw-alias-label-primary:light-dark(#202124,#e8ebf1);
      --dsw-alias-label-secondary:light-dark(#5c626d,#b3bac7);
      --dsw-alias-brand-primary:light-dark(#275aa8,#688ddd);
      --dsw-alias-state-error-primary:light-dark(#a12424,#ff9b98);
      --dsw-alias-state-success-primary:light-dark(#12633a,#83d8a8);
    }
    :is(.mr-backdrop,.mr-page)[data-mr-theme="dark"]{color-scheme:dark}
    :is(.mr-backdrop,.mr-page)[data-mr-theme="light"]{color-scheme:light}
    .mr-backdrop{position:fixed;inset:0;z-index:1000;display:flex;align-items:center;justify-content:center;padding:24px;background:rgba(0,0,0,.36);pointer-events:auto}.mr-dialog{width:620px;max-width:100%;max-height:90vh;overflow:auto;background:var(--dsw-alias-bg-overlay);color:var(--dsw-alias-label-primary);border:1px solid var(--dsw-alias-border-l1);border-radius:20px;padding:24px;font-size:14px;outline:none}.mr-dialog header{display:flex;align-items:center;justify-content:space-between;margin-bottom:18px}.mr-dialog h2{font-size:21px;margin:0;font-weight:600}.mr-dialog button,.mr-dialog input{font:inherit;color:inherit}.mr-dialog button{cursor:pointer;border:1px solid var(--dsw-alias-border-l1);border-radius:9px;padding:8px 15px;background:var(--dsw-alias-bg-layer-2)}.mr-dialog button:hover{background:var(--dsw-alias-bg-layer-1)}.mr-dialog button:focus-visible,.mr-dialog input:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:2px}.mr-dialog button:disabled{opacity:.45;cursor:default}.mr-label{display:block;font-weight:500;margin:16px 0 8px}.mr-name{display:flex;gap:10px;align-items:center;padding:13px;border:1px solid var(--dsw-alias-border-l2);border-radius:12px;margin-top:8px;font-weight:400}.mr-list{border:1px solid var(--dsw-alias-border-l1);border-radius:12px;overflow:hidden}.mr-row{display:flex;gap:12px;align-items:center;padding:12px 15px;border-bottom:1px solid var(--dsw-alias-border-l1)}.mr-path{flex:1;min-width:0}.mr-path span{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.mr-path small{display:block;color:var(--dsw-alias-label-secondary);font-size:11px;overflow-wrap:anywhere;margin-top:4px}.mr-badge{padding:3px 9px;border:1px solid var(--dsw-alias-border-l1);border-radius:8px;font-size:12px;color:var(--dsw-alias-label-secondary)}.mr-dialog .mr-icon{border:0;background:none;font-size:23px;padding:2px 7px}.mr-dialog .mr-add{display:flex;gap:10px;align-items:center;width:100%;border:0;border-radius:0;padding:14px 15px;background:transparent;text-align:left}.mr-manual{display:flex;gap:8px;margin-top:12px}.mr-manual input{min-width:0;flex:1;border:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-base);border-radius:9px;padding:9px}.mr-note{font-size:12px;line-height:1.7;color:var(--dsw-alias-label-secondary);margin:14px 0}.mr-error{color:var(--dsw-alias-state-error-primary);overflow-wrap:anywhere}.mr-dialog footer{display:flex;gap:12px;align-items:center;margin-top:24px}.mr-dialog footer small{color:var(--dsw-alias-label-secondary)}.mr-dialog button.mr-primary{background:var(--dsw-alias-bg-layer-2)!important;color:var(--dsw-alias-label-primary)!important;border:2px solid var(--dsw-alias-brand-primary)!important;font-weight:600;min-width:76px;opacity:1;-webkit-text-fill-color:var(--dsw-alias-label-primary)!important}.mr-dialog button.mr-primary>.mr-save-label{display:inline!important;visibility:visible!important;opacity:1!important;color:var(--dsw-alias-label-primary)!important;-webkit-text-fill-color:var(--dsw-alias-label-primary)!important;background:none!important;font-size:14px!important;line-height:20px!important}.mr-dialog button.mr-primary:disabled>.mr-save-label{color:var(--dsw-alias-label-secondary)!important;-webkit-text-fill-color:var(--dsw-alias-label-secondary)!important}.mr-dialog button.mr-primary:hover:not(:disabled){background:var(--dsw-alias-bg-layer-1)!important}.mr-dialog button.mr-primary:disabled{background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-secondary);border-color:var(--dsw-alias-border-l2);-webkit-text-fill-color:var(--dsw-alias-label-secondary);opacity:1;cursor:not-allowed}`;
    const browserCss = `.mr-tabs{display:flex;gap:6px;margin:18px 0 4px;border-bottom:1px solid var(--dsw-alias-border-l1);padding-bottom:6px}.mr-dialog .mr-tab{border:0;background:none;padding:7px 12px;border-radius:8px;color:var(--dsw-alias-label-secondary);font-weight:500}.mr-dialog .mr-tab:hover{background:var(--dsw-alias-bg-layer-1)}.mr-dialog .mr-tab.active{background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-primary);font-weight:600}.mr-tabpanel[hidden]{display:none}.mr-tabpanel{padding-top:4px}.mr-browser{margin-top:14px;border:1px solid var(--dsw-alias-border-l2);border-radius:12px;padding:14px;background:var(--dsw-alias-bg-layer-1)}.mr-browser h3{margin:0 0 10px;font-size:15px}.mr-browser-list{max-height:240px;overflow:auto;margin-top:12px}.mr-dialog .mr-browser-entry{display:flex;align-items:center;gap:8px;width:100%;text-align:left;border:0;border-radius:6px;padding:9px;overflow-wrap:anywhere}.mr-browser-actions{display:flex;justify-content:flex-end;gap:10px;margin-top:12px}.mr-documents{margin-top:14px;border:1px solid var(--dsw-alias-border-l2);border-radius:12px;padding:14px;background:var(--dsw-alias-bg-layer-1)}.mr-documents h3{margin:0 0 10px;font-size:15px}.mr-doc-options{display:grid;gap:6px}.mr-doc-option{display:flex;align-items:center;gap:8px;font-size:12px;overflow-wrap:anywhere}.mr-doc-option>span{flex:1;min-width:0}.mr-doc-status{font-size:11px}.mr-doc-status.missing{color:var(--dsw-alias-label-secondary)}.mr-doc-status.additional{color:var(--dsw-alias-label-secondary);font-style:italic}.mr-doc-status.present{color:var(--dsw-alias-label-secondary)}.mr-doc-actions{display:flex;justify-content:flex-end;gap:10px;margin-top:10px}.mr-doc-preview{max-height:220px;overflow:auto;white-space:pre-wrap;overflow-wrap:anywhere;padding:10px;border:1px solid var(--dsw-alias-border-l1);border-radius:8px;background:var(--dsw-alias-bg-base);font-size:12px;line-height:1.5}.mr-baseline-state{font-size:11px;white-space:nowrap}.mr-baseline-pending,.mr-baseline-scanning{color:var(--dsw-alias-label-secondary)}.mr-baseline-ready{color:var(--dsw-alias-state-success-primary, var(--dsw-alias-label-secondary))}.mr-baseline-failed{color:var(--dsw-alias-state-error-primary)}.mr-overview{margin-top:12px}.mr-overview h4{margin:0 0 8px;font-size:13px}.mr-proposal-list{display:grid;gap:12px}.mr-proposal{border:1px solid var(--dsw-alias-border-l1);border-radius:8px;padding:10px}.mr-proposal-summary{margin:0 0 8px;font-size:13px;overflow-wrap:anywhere}.mr-proposal-preview{margin-top:10px;border-top:1px solid var(--dsw-alias-border-l1);padding-top:8px}.mr-proposal-change{margin-top:8px}.mr-proposal-change strong{font-size:12px;overflow-wrap:anywhere}.mr-proposal-change .mr-doc-preview{max-height:180px}.mr-md-panel{max-height:min(70vh,720px);overflow:auto;border:1px solid var(--dsw-alias-border-l1);border-radius:8px;padding:12px;background:var(--dsw-alias-bg-base);font-size:13px;line-height:1.6}.mr-md-panel h1,.mr-md-panel h2,.mr-md-panel h3,.mr-md-panel h4{margin:14px 0 6px;line-height:1.3}.mr-md-panel h1{font-size:18px}.mr-md-panel h2{font-size:16px}.mr-md-panel h3{font-size:14px}.mr-md-panel p{margin:6px 0;overflow-wrap:anywhere}.mr-md-panel ul,.mr-md-panel ol{margin:6px 0;padding-inline-start:22px}.mr-md-panel li{margin:2px 0;overflow-wrap:anywhere}.mr-md-panel code{font-size:12px;padding:1px 4px;border-radius:4px;background:var(--dsw-alias-bg-layer-2)}.mr-md-code{white-space:pre-wrap;overflow-wrap:anywhere;padding:8px;border-radius:6px;background:var(--dsw-alias-bg-layer-2);font-size:12px}.mr-md-tablewrap{overflow:auto;margin:8px 0}.mr-md-table{border-collapse:collapse;font-size:12px}.mr-md-table th,.mr-md-table td{border:1px solid var(--dsw-alias-border-l1);padding:4px 8px;text-align:start;vertical-align:top}.mr-md-meta{font-size:11px;color:var(--dsw-alias-label-secondary);overflow-wrap:anywhere}.mr-md-fallback{white-space:pre-wrap}.mr-md-editor{display:grid;gap:8px}.mr-md-input{width:100%;box-sizing:border-box;font:12px/1.6 ui-monospace,SFMono-Regular,Menlo,monospace;padding:10px;border-radius:8px;border:1px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-base);color:inherit;resize:vertical}`;
    const documentPageCss = `.mr-doc-cardhead,.mr-doc-controls{display:flex;align-items:center;justify-content:space-between;gap:12px}.mr-doc-cardhead .mr-note{margin:4px 0}.mr-doc-location{display:block;font-size:12px;overflow-wrap:anywhere;margin:10px 0 14px;color:var(--dsw-alias-label-secondary)}.mr-doc-more{position:relative}.mr-doc-menu{position:absolute;inset-inline-end:0;bottom:calc(100% + 6px);min-width:max-content;z-index:2;display:grid;padding:5px;gap:4px;border:1px solid var(--dsw-alias-border-l2);border-radius:10px;background:var(--dsw-alias-bg-overlay);box-shadow:0 10px 24px #0003}.mr-proposal-evidence{font-size:12px}.mr-proposal-evidence blockquote{margin:8px 0;padding:6px 10px;border-inline-start:2px solid var(--dsw-alias-border-l2);overflow-wrap:anywhere;white-space:pre-wrap}.mr-proposal-evidence cite{font-style:normal;color:var(--dsw-alias-label-secondary)}.mr-proposal-placement{font-size:12px;font-weight:600;margin:0}
.mr-page{position:fixed;inset:0;margin:auto;width:min(1160px,calc(100vw - 48px));height:min(820px,calc(100dvh - 48px));max-width:none;max-height:none;padding:0;box-sizing:border-box;z-index:2147483000;border:1px solid #8885;border-radius:14px;box-shadow:0 20px 80px #0006;display:flex;flex-direction:column;overflow:hidden;pointer-events:auto;opacity:1;background:var(--dsw-alias-bg-base);color:var(--dsw-alias-label-primary)}.mr-page::backdrop{background:#0008}.mr-page-head{display:flex;align-items:center;gap:10px;min-height:64px;padding:10px clamp(12px,2vw,28px);box-sizing:border-box;border-bottom:1px solid var(--dsw-alias-border-l1,#e7e7e7);background:var(--dsw-alias-bg-layer-1,#f6f6f6);flex-wrap:wrap}.mr-page button{font:inherit;cursor:pointer;color:inherit;background:var(--dsw-alias-bg-layer-2,#eee);border:1px solid var(--dsw-alias-border-l1,#ddd);border-radius:8px;padding:7px 11px}.mr-page button:hover:not(:disabled){filter:brightness(.94)}.mr-page button:disabled{opacity:.5;cursor:default}.mr-page button:focus-visible,.mr-page [contenteditable]:focus-visible,.mr-page select:focus-visible{outline:2px solid var(--dsw-alias-brand-primary,#3276cb);outline-offset:2px}.mr-page .mr-page-primary{background:var(--dsw-alias-brand-primary,#275aa8);color:#fff;border-color:transparent}.mr-page-label{flex:1;min-width:150px}.mr-page-label h2{font-size:17px;margin:0 0 2px}.mr-page-label span{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:11px;color:var(--dsw-alias-label-secondary,#555)}.mr-page-actions{display:flex;gap:6px}.mr-unsaved{font-size:12px;color:var(--dsw-alias-label-secondary,#555)}.mr-page-message{margin:0;padding:8px 16px;background:var(--dsw-alias-bg-layer-2,#eee);display:flex;gap:10px;align-items:center;flex-wrap:wrap;border-bottom:1px solid var(--dsw-alias-border-l1,#ddd)}.mr-page-message.mr-error{color:var(--dsw-alias-state-error-primary,#a12424)}
.mr-page-body{background:var(--dsw-alias-bg-base);position:relative;display:grid;grid-template-columns:clamp(200px,23vw,300px) minmax(0,1fr);min-height:0;flex:1}.mr-page-outline{overflow:auto;display:flex;flex-direction:column;align-items:stretch;gap:3px;padding:16px 12px;background:var(--dsw-alias-bg-layer-1,#f7f7f7);border-inline-end:1px solid var(--dsw-alias-border-l1,#ddd)}.mr-page-outline strong{font-size:13px;padding:6px 8px}.mr-page .mr-page-outline button{border:0;text-align:start;background:transparent;font-size:13px;overflow-wrap:anywhere}.mr-page .mr-page-outline button[aria-current]{background:var(--dsw-alias-bg-layer-2,#e8e8e8);font-weight:650}.mr-page-scroll{overflow:auto;min-width:0;min-height:0;overscroll-behavior:contain}.mr-page-content{box-sizing:border-box;max-width:1060px;min-height:100%;margin:auto;padding:clamp(20px,4vw,56px) clamp(16px,4vw,55px) 60px;font-size:15px;line-height:1.75;overflow-wrap:anywhere}.mr-page-content :where(h1,h2,h3,h4,h5,h6){line-height:1.35;margin:1.25em 0 .45em}.mr-page-content h1:first-child{margin-top:0}.mr-page-content p{margin:.55em 0 1em}.mr-page .mr-md-toolbar{position:sticky;top:0;z-index:1;display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin:0 0 16px;padding:8px;border:1px solid var(--dsw-alias-border-l1,#ddd);border-radius:10px;background:var(--dsw-alias-bg-layer-1,#f5f5f5)}.mr-page .mr-md-toolbar button,.mr-page .mr-md-toolbar select{font-size:13px}.mr-md-tablewrap{max-width:100%;overflow:auto}.mr-page-content table{border-collapse:collapse;max-width:100%;font-size:14px}.mr-page-content td,.mr-page-content th{border:1px solid var(--dsw-alias-border-l1,#ddd);padding:6px 11px;text-align:start;vertical-align:top}.mr-page-content th,.mr-page-content pre,.mr-page-content code{background:var(--dsw-alias-bg-layer-2,#eee)}.mr-page-content pre{overflow:auto;white-space:pre-wrap;padding:12px;border-radius:8px}.mr-page-content blockquote{border-inline-start:3px solid var(--dsw-alias-border-l2,#ccc);padding-inline-start:12px;margin-inline:0}.mr-page-content :where(td,th) code{overflow-wrap:anywhere}.mr-page-source{display:block;box-sizing:border-box;margin:16px auto;width:calc(100% - 32px);min-height:calc(100% - 32px);background:var(--dsw-alias-bg-layer-1,#fafafa);color:inherit;border:1px solid var(--dsw-alias-border-l1,#ddd);border-radius:8px;font:14px/1.6 ui-monospace,monospace;padding:16px;resize:vertical}.mr-page .mr-outline-toggle{display:none}
@media(max-width:720px){.mr-page{width:calc(100vw - 16px);height:calc(100dvh - 16px)}.mr-page-body{grid-template-columns:minmax(0,1fr)}.mr-page .mr-outline-toggle{display:inline-block}.mr-page-outline{display:none;position:absolute;inset-block:0;inset-inline-start:0;width:min(280px,85%);z-index:2;box-shadow:0 8px 30px #0004}.mr-page-outline.mr-outline-open{display:flex}.mr-page-label{min-width:0}.mr-page-head{gap:6px}.mr-page-head button{padding:6px 8px}.mr-page-content{font-size:14px}}
`;
    // Coalesce shrinking @ drafts BEFORE the native controller opens its menu,
    // builds breadcrumbs, queries sessions, or dispatches remote file lookups.
    // No DOM/key interception: Lexical continues deleting at native speed.
    function installDeleteCoalescing(service, delay = 160) {
      const original = service.sessionOf;
      const states = new Map();
      function decorate(controller) {
        if (!controller || states.has(controller) || typeof controller.track !== 'function' || typeof controller.dismiss !== 'function') return controller;
        const track = controller.track;
        const state = { previous: null, timer: null, pending: null, track, wrapped: null };
        const cancel = () => { clearTimeout(state.timer); state.timer = null; state.pending = null; };
        state.wrapped = function(...args) {
          const [draft, caret] = args;
          const previous = state.previous;
          state.previous = { draft, caret };
          const shrinking = previous && typeof draft === 'string' && draft.length < previous.draft.length
            && caret <= previous.caret
            && previous.draft.slice(0, caret) === draft.slice(0, caret)
            && previous.draft.slice(previous.caret) === draft.slice(caret);
          const prefix = typeof draft === 'string' ? draft.slice(0, caret) : '';
          const inReference = /(?:^|\s)@(?:"[^"\n]*|[^\s]*)$/.test(prefix);
          if (shrinking && inReference) {
            if (state.pending === null) controller.dismiss();
            clearTimeout(state.timer); state.pending = args;
            state.timer = setTimeout(() => {
              const pending = state.pending; state.pending = null; state.timer = null;
              if (pending) track.apply(controller, pending);
            }, delay);
            return;
          }
          // Selection-only notifications must not flush the queue between key repeats.
          if (state.pending && previous?.draft === draft && previous?.caret === caret) { state.pending = args; return; }
          cancel(); return track.apply(controller, args);
        };
        controller.track = state.wrapped;
        state.cancel = cancel; states.set(controller, state); return controller;
      }
      function sessionOf(...args) { return decorate(original.apply(this, args)); }
      service.sessionOf = sessionOf;
      return () => {
        if (service.sessionOf === sessionOf) service.sessionOf = original;
        for (const [controller, state] of states) { state.cancel(); if (controller.track === state.wrapped) controller.track = state.track; }
        states.clear();
      };
    }
    return {
      inject:['slots','locale','contextMenus','uiWorkspace','remote','remote.commands','inputTriggers'],
      apply(ctx) {
        ctx.effect(() => installDeleteCoalescing(ctx.inputTriggers));
        const localeEntries = lang => {
          const rows = {settingsSection:settingsText[lang].sectionTitle};
          for (const [key,value] of Object.entries(settingsText[lang])) rows['modelPage.'+key] = value;
          return {...(lang === 'en' ? en : zh), ...rows};
        };
        ctx.effect(()=>ctx.locale.register(NS,{en:localeEntries('en'),zh:localeEntries('zh')}));
        const pickText = () => (typeof navigator !== 'undefined' && (navigator.language||'').toLowerCase().startsWith('zh') ? settingsText.zh : settingsText.en);
        ctx.inject(['configForms','remote'], child => {
          const loadCatalog = () => readModelCatalog(child);
          return child.slots.inject('settings.section',()=>{
            const iconOff = child.slots.inject('settings.section.icon',()=>child.slots.register({
              name:'settings.section.icon', id:SETTINGS_ID, locale:NS
            },props=>{
              const size = typeof props?.size === 'number' ? props.size : 16;
              return h('img',{src:ICON,alt:'',width:size,height:size,style:{width:size+'px',height:size+'px',display:'block',objectFit:'contain',opacity:props?.active===false?0.75:1}});
            }));
            const page = child.slots.register({
              name:'settings.section', id:SETTINGS_ID, order:31, label:()=>pickText().title,
              inject:()=>({forms:child.configForms,loadCatalog})
            },SafeModelSettings);
            return ()=>{page();iconOff();};
          });
        });
        const t = ctx.locale.bind(NS);
        let value=null;const listeners=new Set();
        const source={getSnapshot:()=>value,subscribe:fn=>{listeners.add(fn);return()=>listeners.delete(fn);},set:v=>{value=v;for(const fn of listeners)fn();}};
        const call = async(sessionId,args)=>{
          const result=await ctx.remote.commands.execute(sessionId,'/workspace-folders '+JSON.stringify(args),[]);
          if(!result.ok)throw new Error(result.error.message);
          const outcome=result.value?.result;
          if(outcome?.kind!=='success')throw new Error(outcome?.text||t('failure'));
          return JSON.parse(outcome.text);
        };
        ctx.effect(()=>ctx.contextMenus.register({id:'local.multi-root.edit',target:'workspace',order:150,
          resolve:target=>[{id:'edit-folders',label:t('edit'),icon:{key:'workspace.rename'},failureLabel:t('failure'),run:async()=>{
            const isWslWorkspace = /^(?:\\\\|\/\/)wsl(?:\.localhost|\$)[\\/]/i.test(target.path || '');
            const sessionId=await ctx.uiWorkspace.connectWorkspace(target.workspaceId,isWslWorkspace?{agentPreset:'wsl'}:undefined);
            source.set({...target,sessionId,key:Date.now()});
          }}]
        }));
        ctx.slots.inject('shell.overlay',()=>ctx.slots.register({name:'shell.overlay',id:'local.multi-root.editor',locale:NS,inject:()=>({source,call,pick:()=>ctx.uiWorkspace.pickDirectory(),openWorkspace:(id,env)=>ctx.uiWorkspace.openWorkspace(id,undefined,env==='wsl'?{agentPreset:'wsl'}:undefined)})},Overlay));
        ctx.effect(()=>()=>{source.set(null);listeners.clear();});
      }
    };
  }
});
