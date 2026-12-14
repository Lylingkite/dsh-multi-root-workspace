// Native editor launching is confined to the already-authorized workspace
// index. Application ids come from the OS, never executable command templates.
import {execFile} from 'node:child_process';
import {canOpenNativePath,nativeFileApplications,openNativeFileApplication,openNativeAssociatedPath} from '@deepseek-ai/dsh-native-command';

export function editorEnvironment(source=process.env) {
  // DSH itself needs Node mode, but Electron editors must start in GUI mode.
  // Clone, never mutate process.env: concurrent Host work retains its runtime.
  return Object.fromEntries(Object.entries(source).filter(([key])=>key.toUpperCase()!=='ELECTRON_RUN_AS_NODE'));
}

export function createEditorRunner({execute=execFile,environment=()=>process.env}={}) {
  return (command,args,signal,window)=>new Promise((resolve,reject)=>{
    execute(command,[...args],{encoding:'utf8',signal,windowsHide:window==='hidden',shell:false,env:editorEnvironment(environment())},(error,stdout,stderr)=>{
      if(error){reject(Object.assign(new Error(error.message),{code:error.code}));return;}
      resolve({stdout,stderr});
    });
  });
}

export function resolveDocumentEditor(apps,editor,application) {
  if(editor==='system')return undefined;
  const rows=(Array.isArray(apps)?apps:[]).filter(row=>row&&typeof row.id==='string'&&row.id.length>0&&row.id.length<4096&&!/[\u0000-\u001f\u007f]/u.test(row.id)&&typeof row.name==='string');
  if(editor==='custom'){
    const chosen=rows.find(row=>row.id===application);
    if(!chosen)throw new Error('指定应用未注册为 Markdown 打开方式，请检查编辑器设置。');
    return chosen;
  }
  throw new Error('编辑器设置无效，请在设置中重新选择。');
}

const safeMessage=value=>String(value??'').replace(/[\u0000-\u001f\u007f]/gu,' ').slice(0,1200);
export function createNativeEditor({native={canOpenNativePath,nativeFileApplications,openNativeFileApplication,openNativeAssociatedPath},run=createEditorRunner(),diagnostic=()=>{}}={}) {
  return async(target,signal)=>{
    let stage='availability';
    const log=(state,fields={})=>diagnostic({event:'workspace-editor',stage,state,...fields});
    try {
      if(!native.canOpenNativePath())throw new Error('当前宿主没有可用桌面，请选择内置编辑弹框。');
      signal?.throwIfAborted();
      stage='applications';
      let application;
      if(target.editor!=='system'){
        const apps=await native.nativeFileApplications(target.path,signal,{run});
        application=resolveDocumentEditor(apps,target.editor,target.application);
      }
      signal?.throwIfAborted();
      stage='launch';
      log('request',{editor:target.editor,path:target.path,application:application?.id??'system',environmentSanitized:true});
      if(application)await native.openNativeFileApplication(target.path,application.id,signal,{run});
      else await native.openNativeAssociatedPath(target.path,signal,{run});
      log('submitted',{application:application?.id??'system'});
      // An OS handoff is not proof that a visible window opened.
      return {submitted:true,application:application?.name??'系统默认应用',path:target.path,environmentSanitized:true};
    } catch(error) {
      const code=safeMessage(error?.code),message=safeMessage(error?.message??error);
      log('failed',{code,message});
      throw new Error(`[编辑器/${stage}] ${message}${code?' ('+code+')':''}`);
    }
  };
}
