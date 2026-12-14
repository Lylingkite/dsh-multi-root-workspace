// Optional real Chrome acceptance fixture. It uses the actual React/ReactDOM
// builds, native <dialog>, and the actual client entry, with only Host APIs
// stubbed. No app is launched, no user document or DSH configuration is changed.
// Usage: node tests/workspace-editor-browser.mjs <fixture-dir>
// fixture-dir must contain official React 18 UMD builds react.js/react-dom.js.
import {copyFile,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
const dir=process.argv[2];if(!dir)throw new Error('Pass fixture directory with React UMD builds');
await copyFile(new URL('../client.js',import.meta.url),resolve(dir,'client.js'));
const script=String.raw`
(async()=>{
  const result=document.getElementById('result');
  const check=(condition,message)=>{if(!condition)throw new Error(message)};
  const wait=async(fn,message,attempts=180)=>{for(let i=0;i<attempts;i++){if(fn())return;await new Promise(r=>setTimeout(r,12))}throw new Error(message)};
  const button=label=>[...document.querySelectorAll('button')].find(b=>b.getClientRects().length&&b.textContent.trim()===label);
  const click=label=>{const b=button(label);check(b&&!b.disabled,'missing/disabled button '+label);b.click()};
  const setValue=(el,value)=>{Object.getOwnPropertyDescriptor(el instanceof HTMLTextAreaElement?HTMLTextAreaElement.prototype:HTMLInputElement.prototype,'value').set.call(el,value);el.dispatchEvent(new Event('input',{bubbles:true}))};
  const original='# Index\r\n\r\n## Projects\r\n\r\n| Name | Role |\r\n| :--- | ---: |\r\n| Alpha | **Orders** |\r\n\r\n- Editable list entry\r\n\r\n'+Array.from({length:42},(_,i)=>'## Section '+i+'\r\n\r\nA detailed paragraph '+i+'.\r\n\r\n').join('')+'## Last heading\r\n\r\nEND OF DOCUMENT\r\n';
  const docPath='/work/main/DSH-WORKSPACE.md', hostPath='\\\\wsl.localhost\\Ubuntu-22.04\\work\\main\\DSH-WORKSPACE.md';
  let definitions,overlay,settings,locale,menu,text=original,token='v1',reject=false,launchError=false,modelCalls=0;
  let prefs={documentEditor:'custom',documentEditorApplication:'registered',documentModel:''};
  const saves=[],nativeCalls=[],repairCalls=[],settingsPatches=[],compactCalls=[],statusCalls=[],subscribers=new Set();
  let documentsCalls=0,documentsInFlight=0,maxDocumentsInFlight=0,nextDocumentsDelay=160,rejectNextDocuments=false,holdNextDocuments=false,staleNextDocuments=false,releaseDocuments=null;
  let operationInFlight=0,maxOperationInFlight=0,nextOperationDelay=0,maintenance=null,completeNextTidy=false,generationRunning=false,generationReadyOnNextStatus=false,baselines=[];

  let snap={status:'ready',value:prefs,schema:{},revision:1,writable:true,permission:{write:'allow'}};
  const store={getSnapshot:()=>snap,subscribe:fn=>{subscribers.add(fn);return()=>subscribers.delete(fn)},load:async()=>{},mutate:async(patches,revision)=>{
    check(revision===snap.revision,'wrong settings edit revision');settingsPatches.push(patches);
    for(const p of patches)prefs={...prefs,[p.path[0]]:p.value};
    snap={...snap,value:prefs,revision:snap.revision+1};for(const s of subscribers)s();return true;
  }};
  window.open=()=>{throw new Error('window.open must not be used')};
  window.confirm=()=>{throw new Error('window.confirm must not be used')};
  window.__ModuleLoader__={load:def=>{definitions=def}};
  const entry=document.createElement('script');entry.src='./client.js';await new Promise((resolve,reject)=>{entry.onload=resolve;entry.onerror=reject;document.head.append(entry)});
  let catalogRequests=0;
  const remote={models:{catalog:async()=>{catalogRequests++;return {ok:true,value:{groups:[{id:'test-provider',name:'Testing',models:[{id:'basic'},{id:'org/fast',name:'Fast'}]}],failures:[]}}}},session:{
    canOpenWorkspacePath:async()=>({ok:true,value:true}),
    workspacePathApplications:async args=>{nativeCalls.push(['query',args]);return {ok:true,value:[{id:'D:\\Microsoft VS Code\\Code.exe',name:'Visual Studio Code',default:true},{id:'C:\\Windows\\notepad.exe',name:'Notepad'}]}},
    openWorkspacePath:async args=>{nativeCalls.push(['open',args]);return launchError?{ok:false,error:{message:'refused'}}:{ok:true,value:{opened:true}}},
    modelCatalog:async()=>{throw Error('old endpoint must not run')}
  },commands:{execute:async(_id,line)=>{
    const args=JSON.parse(line.slice('/workspace-folders '.length));const ok=payload=>({ok:true,value:{result:{kind:'success',text:JSON.stringify(payload)}}});
    switch(args.action){
      case 'get':return ok({primary:'/work/main',roots:['/work/extra'],revision:'r1'});
      case 'documents':{
        documentsCalls++;documentsInFlight++;maxDocumentsInFlight=Math.max(maxDocumentsInFlight,documentsInFlight);
        const stale=staleNextDocuments,fail=rejectNextDocuments,hold=holdNextDocuments,delay=nextDocumentsDelay;
        staleNextDocuments=false;rejectNextDocuments=false;holdNextDocuments=false;nextDocumentsDelay=0;
        const snapshot={autoNoteEnabled:true,autoNoteStatus:{at:12345,state:'updated',message:'Added 2 facts'},orphanProjects:['RetiredProject'],documents:[{path:'/work/main',document:stale?null:docPath,included:!stale},{path:'/work/extra',additional:true,included:!stale}],overview:stale?null:docPath,documentEditor:prefs.documentEditor,model:'example/model',maintenance:maintenance?{...maintenance}:null,baselines:[...baselines]};
        try{
          if(hold)await new Promise(resolve=>{releaseDocuments=resolve});else if(delay)await new Promise(resolve=>setTimeout(resolve,delay));
          if(fail)throw new Error('fixture document refresh failed');return ok(snapshot);
        }finally{documentsInFlight--;}
      }
      case 'document-operation-status':{
        if(generationReadyOnNextStatus){generationReadyOnNextStatus=false;generationRunning=false;baselines=[{path:'/work/main',state:'ready',document:docPath}]}
        const snapshot={maintenance:maintenance?{...maintenance}:null,generation:{running:generationRunning,error:null},baselines:[...baselines]};
        statusCalls.push(args);operationInFlight++;maxOperationInFlight=Math.max(maxOperationInFlight,operationInFlight);
        const delay=nextOperationDelay;nextOperationDelay=0;
        try{if(delay)await new Promise(resolve=>setTimeout(resolve,delay));return ok(snapshot)}finally{operationInFlight--;}
      }
      case 'compact-workspace':compactCalls.push(args);maintenance={kind:'tidy',state:completeNextTidy?'completed':'running',progress:completeNextTidy?undefined:{phase:'planning',batch:1,batches:2},report:completeNextTidy?{manualProseRewriteAuthorized:args.allowManualProseRewrite,protectedManualProseUnits:0,editableProseUnits:1}:undefined};completeNextTidy=false;return ok({queued:true});
      case 'queue-document':generationRunning=true;generationReadyOnNextStatus=true;baselines=[{path:args.path,state:'scanning'}];return ok({queued:true});

      case 'document-proposals':return ok({notice:'第 2 项已降为待核实：疑问或假设只能作为待核实线索。',items:[{id:'p1',type:'knowledge',kind:'relationship',summary:'Alpha → Beta',project:'Alpha',relatedProject:'Beta',sourceTurn:2,evidence:[{path:'orders.md',seq:4,quote:'Alpha calls Beta'}]},{id:'p2',type:'knowledge',kind:'pending',summary:'弃审通知：etms 是否还会写入通知审计？',project:'etms',sourceTurns:[1],status:'待核实线索，确认后仅加入待核实索引',reviewReason:'疑问或假设只能作为待核实线索。',evidence:[{seq:5,quote:'etms 是否还会写入通知审计？'}]}]});
      case 'workspace-editor-target':return ok({path:hostPath,documentPath:docPath,editor:prefs.documentEditor,application:prefs.documentEditorApplication});
      case 'open-workspace-editor':nativeCalls.push(['open',{path:hostPath,application:'D:\\Microsoft VS Code\\Code.exe'}]);if(launchError)return {ok:true,value:{result:{kind:'error',text:'[编辑器/launch] native launch failed (EACCES)'}}};return ok({submitted:true,application:'Visual Studio Code',path:hostPath,environmentSanitized:true});
      case 'preview-index-repair':return ok({needed:true,path:docPath,repairToken:'repair-fixture',bodyUnchanged:true,notice:'Only the checksum changes. The current content is adopted as baseline.',changes:[{before:'<!-- hash="old" -->',after:'<!-- hash="new" -->',line:1}]});
      case 'apply-index-repair':check(args.acceptCurrentContent===true&&args.repairToken==='repair-fixture','repair did not carry explicit acceptance/token');repairCalls.push(args);return ok({repaired:true,bodyUnchanged:true,notice:'Checksum repaired; body unchanged.'});
      case 'workspace-index':return ok({text,path:docPath,editToken:token});
      case 'save-workspace-index':saves.push(args);if(reject)return {ok:true,value:{result:{kind:'error',text:'File changed on disk'}}};text=args.text;token='v2';return ok({text,path:docPath,editToken:token,saved:true});
      default:throw new Error('unexpected action '+args.action);
    }
  }}};
  const slots={inject:(_,fn)=>fn(),register:(def,component)=>{if(def.name==='shell.overlay')overlay={def,component};if(def.name==='settings.section')settings={def,component};return ()=>{}}};
  const ctx={effect:fn=>fn(),inputTriggers:{register:()=>()=>{}},
    inject:(names,fn)=>fn({slots,configForms:{get:()=>store},get:n=>n==='remote'?remote:remote[n.split('.')[1]]}),
    locale:{register:(_,value)=>{locale=value.en},bind:()=>k=>locale[k]??k},
    get:name=>name==='remote.session'?remote.session:undefined,contextMenus:{register:def=>{menu=def}},slots,uiWorkspace:{connectWorkspace:async()=> 'session'},remote};
  definitions.factory(id=>{if(id==='react')return React;if(id==='react-dom')return ReactDOM;throw new Error('unregistered module '+id)}).apply(ctx);
  const root=ReactDOM.createRoot(document.getElementById('fixture'));
  root.render(React.createElement(overlay.component,{...overlay.def.inject(),t:k=>locale[k]??k}));
  await menu.resolve({workspaceId:'fixture',path:'/work/main',displayTitle:'Test'})[0].run();
  await wait(()=>button('Notes'),'workspace did not open');click('Notes');
  const docCard=()=>document.querySelector('.mr-documents[aria-label="Project document path"]');
  await wait(()=>docCard()?.querySelector('.mr-doc-cardhead p')?.textContent==='Loading document…','initial loading status missing');
  await wait(()=>button('Open in external editor'),'explicit editor missing');
  const readySnapshot=()=>({status:docCard()?.querySelector('.mr-doc-cardhead p')?.textContent,rows:[...docCard().querySelectorAll('.mr-doc-status:not(.additional)')].map(el=>el.textContent)});
  const assertKnown=()=>{const s=readySnapshot();check(s.status==='Present'&&s.rows.length===2&&s.rows.every(row=>row==='Included'),'known document state flickered: '+JSON.stringify(s))};
  assertKnown();check(document.querySelector('[data-auto-status]')?.textContent.includes('Added 2 facts')&&document.querySelector('[data-orphans]')?.textContent.includes('RetiredProject'),'note info missing');const samples=[];const observer=new MutationObserver(()=>samples.push(readySnapshot()));observer.observe(docCard(),{subtree:true,childList:true,characterData:true});
  const headerHeight=docCard().querySelector('.mr-doc-cardhead').getBoundingClientRect().height;
  let beforeDocuments=documentsCalls;nextDocumentsDelay=240;click('Check again');
  await wait(()=>docCard().querySelector('[data-doc-refreshing]'),'background refresh indicator missing');assertKnown();
  check(docCard().querySelector('.mr-doc-cardhead').getBoundingClientRect().height===headerHeight,'manual refresh indicator changed the header height');
  docCard().querySelector('.mr-doc-refresh').click();
  await wait(()=>documentsInFlight===0&&!docCard().querySelector('[data-doc-refreshing]'),'manual refresh did not finish');
  check(documentsCalls===beforeDocuments+1&&maxDocumentsInFlight===1,'manual refresh launched overlapping document calls');assertKnown();
  rejectNextDocuments=true;nextDocumentsDelay=120;click('Check again');await wait(()=>docCard().querySelector('[data-doc-refresh-error]'),'background refresh failure not shown separately');assertKnown();
  click('Check again');await wait(()=>!docCard().querySelector('[data-doc-refresh-error]')&&documentsInFlight===0,'successful retry did not clear refresh warning');assertKnown();

  check(!document.querySelector('.mr-page'),'management layered document over chat');
  click('Open in external editor');await wait(()=>nativeCalls.some(([kind])=>kind==='open'),'native editor not called');
  check(nativeCalls.find(([kind])=>kind==='open')[1].path===hostPath,'wrong WSL Host path');
  check(nativeCalls.find(([kind])=>kind==='open')[1].application==='D:\\Microsoft VS Code\\Code.exe','wrong native application');
  check(saves.length===0&&!document.querySelector('.mr-page'),'external launch wrote text or opened an overlay');
  await wait(()=>button('Open in external editor')&&!button('Open in external editor').disabled,'launch never settled');
  launchError=true;click('Open in external editor');await wait(()=>document.querySelector('[role="alert"]')?.textContent.includes('[编辑器/launch]'),'launch error not surfaced');
  check(!document.querySelector('.mr-page')&&saves.length===0,'launch error silently opened internal editor');
  launchError=false;click('More ▾');await wait(()=>button('Edit in built-in dialog'),'explicit built-in command missing');click('More ▾');
  const previousCalls=nativeCalls.length;
  prefs.documentEditor='builtin';click('Check again');await wait(()=>button('Edit in built-in dialog')&&!button('Open in external editor'),'default internal action missing');click('Edit in built-in dialog');
  await wait(()=>document.querySelector('dialog.mr-page[open]'),'native modal not opened');
  check(nativeCalls.length===previousCalls,'built-in editor made native requests');
  const dialog=document.querySelector('dialog.mr-page');
  for(const el of [dialog,document.querySelector('.mr-backdrop')]){
    check(el.dataset.mrTheme==='system','default mode must follow system');
    const surface=el===dialog?el:el.querySelector('.mr-dialog');
    for(const mode of ['dark','light','system']){
      el.dataset.mrTheme=mode;
      const dark=mode==='dark'||mode==='system'&&matchMedia('(prefers-color-scheme: dark)').matches;
      check(getComputedStyle(surface).backgroundColor===(dark?'rgb(27, 29, 34)':'rgb(255, 255, 255)'),'incorrect background '+mode);
    }
  }
  check(dialog.matches(':modal'),'dialog is not in native modal top layer');
  check(getComputedStyle(dialog).backgroundColor!=='rgba(0, 0, 0, 0)','editor background transparent');
  check(dialog.querySelector('article').textContent.includes('END OF DOCUMENT'),'full document missing');
  const hostileLayer=document.createElement('div');hostileLayer.style.cssText='position:fixed;inset:0;z-index:2147483647;background:magenta';document.body.append(hostileLayer);
  const r=dialog.getBoundingClientRect();check(dialog.contains(document.elementFromPoint(r.left+25,r.top+25)),'chat layer covers the native dialog');hostileLayer.remove();
  click('Edit document');await wait(()=>document.querySelector('td strong [contenteditable]'),'no inline editable table cell');
  const cell=document.querySelector('td strong [contenteditable]');cell.focus();const sel=window.getSelection(),range=document.createRange();range.selectNodeContents(cell);sel.removeAllRanges();sel.addRange(range);
  check(document.execCommand('insertText',false,'Dispatch'),'could not edit table cell');
  await wait(()=>button('Save document')&&!button('Save document').disabled,'edit did not mark document dirty');
  click('Save document');await wait(()=>dialog.querySelector('[role="status"]')?.textContent==='Document saved','save did not settle');
  check(saves[0].editToken==='v1','wrong opening token');check(text===original.replace('**Orders**','**Dispatch**'),'unrelated bytes changed');
  click('Markdown source');await wait(()=>dialog.querySelector('textarea'),'source editor not opened');const input=dialog.querySelector('textarea');
  setValue(input,input.value+'\nUNSAVED');await wait(()=>button('Save document')&&!button('Save document').disabled,'source edit not dirty');
  reject=true;click('Save document');await wait(()=>dialog.querySelector('[role="alert"]')?.textContent==='File changed on disk','concurrent save not rejected');
  check(saves[1].editToken==='v2'&&input.value.endsWith('UNSAVED'),'conflict lost draft or wrong token');
  click('← Back to workspace');await wait(()=>button('Discard and go back'),'no unsaved confirmation');click('Discard and go back');await wait(()=>!document.querySelector('.mr-page'),'modal did not close');
  click('More ▾');await wait(()=>button('Tidy index'),'menu missing');
  check(!button('Repair document checksum')&&!button('Regenerate index'),'obsolete actions still visible');click('More ▾');
  // A stale, delayed manual read may overlap a task enqueue. Its old "missing"
  // snapshot must not overwrite known rows or cancel lightweight polling.
  holdNextDocuments=true;staleNextDocuments=true;click('Check again');await wait(()=>releaseDocuments&&documentsInFlight===1,'delayed document request not started');
  click('More ▾');await wait(()=>button('Tidy index')&&!button('Tidy index').disabled,'tidy menu action not ready');click('Tidy index');await wait(()=>document.querySelector('.mr-tidy-confirm'),'tidy confirmation not shown');
  check(compactCalls.length===0,'opening tidy confirmation ran a command');
  check(document.querySelector('.mr-tidy-confirm').textContent.includes('does not automatically merge two complete indexes'),'table/index merge limit is not explained');
  check(document.querySelector('[data-tidy-manual-prose]').checked===false,'manual rewrite must default off');
  click('Cancel');await wait(()=>!document.querySelector('.mr-tidy-confirm'),'tidy confirmation did not cancel');check(compactCalls.length===0,'canceling tidy ran a command');
  click('More ▾');await wait(()=>button('Tidy index')&&!button('Tidy index').disabled,'tidy menu action not ready');click('Tidy index');await wait(()=>button('Confirm and start tidy'),'tidy confirmation unavailable');
  nextOperationDelay=3200;click('Confirm and start tidy');
  await wait(()=>compactCalls.length===1&&operationInFlight===1,'tidy did not enqueue/status poll');
  check(compactCalls[0].allowManualProseRewrite===false&&compactCalls[0].allowUnmanagedRewrite===false,'default tidy granted handwritten rewrite');
  const duringTidyDocuments=documentsCalls;
  releaseDocuments();releaseDocuments=null;await wait(()=>documentsInFlight===0,'held stale document request did not drain');assertKnown();
  await wait(()=>operationInFlight===0&&!document.querySelector('.mr-tidy-confirm'),'slow lightweight status did not settle',800);
  check(documentsCalls===duringTidyDocuments,'running tidy repeatedly fetched full document state');
  check(!docCard().querySelector('[data-doc-refreshing]'),'lightweight polling flashed the manual refresh indicator');
  check(maxOperationInFlight===1,'poll timer overlapped a slow status request');assertKnown();
  check(docCard().querySelector('[data-tidy-progress="planning"]')?.textContent==='Planning tidy 1/2','planning phase/batch progress missing');
  const beforeAuditStatus=statusCalls.length;
  maintenance={kind:'tidy',state:'running',progress:{phase:'auditing',batch:2,batches:3}};
  await wait(()=>statusCalls.length>beforeAuditStatus&&docCard().querySelector('[data-tidy-progress="auditing"]')?.textContent==='Independent audit 2/3','auditing phase/batch progress missing',800);
  check(documentsCalls===duringTidyDocuments,'phase progress re-read full documents');assertKnown();
  check(!docCard().querySelector('[data-doc-refreshing]'),'phase progress flashed the document refresh indicator');
  maintenance={kind:'tidy',state:'completed',report:{manualProseRewriteAuthorized:false,protectedManualProseUnits:2,editableProseUnits:1}};
  await wait(()=>documentsCalls===duringTidyDocuments+1&&documentsInFlight===0,'completion did not refresh documents exactly once',800);assertKnown();
  await wait(()=>docCard().querySelector('[data-tidy-scope-report]')?.textContent==='Handwritten prose preserved','protected manual scope report missing');
  click('More ▾');await wait(()=>button('Tidy index')&&!button('Tidy index').disabled,'tidy menu action not ready');click('Tidy index');await wait(()=>document.querySelector('.mr-tidy-confirm'),'second confirmation missing');
  check(document.querySelector('[data-tidy-manual-prose]').checked===false,'manual scope leaked across requests');
  document.querySelector('[data-tidy-manual-prose]').click();completeNextTidy=true;
  click('Confirm and start tidy');await wait(()=>compactCalls.length===2&&documentsInFlight===0&&!document.querySelector('.mr-tidy-confirm'),'manual-authorized tidy did not settle');
  check(compactCalls[1].allowManualProseRewrite===true&&compactCalls[1].allowUnmanagedRewrite===true,'explicit handwritten scope was not sent');
  await wait(()=>docCard().querySelector('[data-tidy-scope-report]')?.textContent==='Handwritten prose edits authorized','authorized manual scope report missing');
  click('More ▾');check(!button('Regenerate index'),'removed regeneration entry still visible');click('More ▾');
  assertKnown();observer.disconnect();
  check(samples.length>0&&samples.every(s=>s.status==='Present'&&s.rows.length===2&&s.rows.every(row=>row==='Included')),'background work changed known document status: '+JSON.stringify(samples));
  check(maxDocumentsInFlight===1&&maxOperationInFlight===1,'refresh/status requests overlapped');
  click('Scan & proposals');await wait(()=>button('Add as unverified'),'pending review action is not clearly labeled');
  check([...document.querySelectorAll('[role="status"]')].some(el=>el.textContent.includes('已降为待核实')),'partial validation notice is hidden');
  check(document.querySelector('.mr-proposal-list').textContent.includes('疑问或假设只能作为待核实线索'),'per-candidate downgrade reason is hidden');
  // Exercise real native Settings rendering independently from the workspace.
  const settingsHost=document.createElement('div');document.body.append(settingsHost);const sr=ReactDOM.createRoot(settingsHost);
  prefs.documentEditor='vscode';
  sr.render(React.createElement(settings.component,settings.def.inject()));
  await wait(()=>[...settingsHost.querySelectorAll('select')].some(el=>el.value==='builtin'),'editor setting not rendered');
  check(!settingsHost.querySelector('option[value=vscode]')&&!settingsHost.textContent.includes('VS Code'),'legacy option shown');
  const select=[...settingsHost.querySelectorAll('select')].find(el=>el.value==='builtin');select.value='system';select.dispatchEvent(new Event('change',{bubbles:true}));
  await wait(()=>settingsHost.querySelector('.mr-ms-save')&&!settingsHost.querySelector('.mr-ms-save').disabled,'editor preference cannot save without a model');
  settingsHost.querySelector('.mr-ms-save').click();await wait(()=>prefs.documentEditor==='system','editor preference not persisted');
  check(settingsPatches[0].some(p=>p.path[0]==='documentEditor')&&!settingsPatches[0].some(p=>p.path[0]==='documentModel'),'editor preference changed unrelated model');
  settingsHost.querySelector('details.mr-ms-group').open=true;
  const rounds=settingsHost.querySelector('input[data-note-turns]');
  check(rounds&&rounds.value==='5','default recent-turn setting missing');
  await wait(()=>!rounds.disabled,'previous settings save did not settle');
  setValue(rounds,'0');await wait(()=>settingsHost.querySelector('.mr-ms-save').disabled,'invalid turn count accepted');
  setValue(rounds,'10');await wait(()=>!settingsHost.querySelector('.mr-ms-save').disabled,'valid recent-turn count cannot save');
  settingsHost.querySelector('.mr-ms-save').click();await wait(()=>prefs.noteTurnCount===10,'turn count not persisted');
  check(settingsPatches[1].length===1&&settingsPatches[1][0].path[0]==='noteTurnCount','saving the turn count changed unrelated settings');

  const auto=settingsHost.querySelector('[data-auto-note]');
  check(auto&&!auto.checked,'automatic notes must default off');await wait(()=>!auto.disabled,'toggle unavailable');auto.click();
  await wait(()=>!settingsHost.querySelector('.mr-ms-save').disabled,'cannot save automatic notes');settingsHost.querySelector('.mr-ms-save').click();
  await wait(()=>prefs.autoNote===true,'autoNote setting not persisted');check(settingsPatches.at(-1).length===1,'autoNote modified unrelated preferences');
  const theme=settingsHost.querySelector('[data-workspace-theme]');
  check(theme.value==='system','theme default');
  for(const mode of ['dark','light','system']){
    await wait(()=>!theme.disabled,'theme selector disabled');theme.value=mode;theme.dispatchEvent(new Event('change',{bubbles:true}));
    await wait(()=>!settingsHost.querySelector('.mr-ms-save').disabled,'theme cannot save');settingsHost.querySelector('.mr-ms-save').click();
    await wait(()=>prefs.workspaceTheme===mode,'theme not persisted');check(settingsPatches.at(-1).length===1,'theme modified unrelated settings');
  }
  const provider=settingsHost.querySelector('[data-note-provider]'),model=settingsHost.querySelector('[data-note-model]');
  await wait(()=>!provider.disabled&&provider.options.length===2,'provider list unavailable');
  check(!provider.value&&model.disabled&&!prefs.documentModel,'model selected without consent');
  provider.value='test-provider';provider.dispatchEvent(new Event('change',{bubbles:true}));
  await wait(()=>!model.disabled&&model.options.length===2,'models not populated');
  model.value='org/fast';model.dispatchEvent(new Event('change',{bubbles:true}));
  await wait(()=>!settingsHost.querySelector('.mr-ms-save').disabled,'cannot save model');settingsHost.querySelector('.mr-ms-save').click();
  await wait(()=>prefs.documentModel==='test-provider/org/fast','model route not saved');
  const reloadModels=[...settingsHost.querySelectorAll('button')].find(b=>['Reload models','重新加载模型'].includes(b.textContent));
  await wait(()=>!reloadModels.disabled,'cannot reload');reloadModels.click();
  await wait(()=>catalogRequests>=2&&!provider.disabled&&model.value==='org/fast','saved selection lost on reload');
  check(saves.length===2&&text===original.replace('**Orders**','**Dispatch**'),'settings wrote the document');
  result.textContent='PASS_BROWSER_EXTERNAL_EDITOR_AND_MODAL';
})().catch(error=>{document.getElementById('result').textContent='FAIL_BROWSER_EXTERNAL_EDITOR_AND_MODAL: '+(error.stack??error)});
`;
await writeFile(resolve(dir,'index.html'),'<meta charset="utf-8"><div id="fixture"></div><pre id="result">PENDING</pre><script src="react.js"></script><script src="react-dom.js"></script><script>'+script+'</script>');
