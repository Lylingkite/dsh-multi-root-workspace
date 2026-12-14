// One mutation at a time per primary root. The caller's original text/version
// and the backend's conditional write remain mandatory: another process/human
// may edit the document while a model is working. No backup/history is created.
export function createDocumentWriter({read,write,preflight,filename}) {
  const pending=new Map();
  const serial=(root,task)=>{
    const before=pending.get(root)??Promise.resolve();
    const result=before.catch(()=>{}).then(task);
    pending.set(root,result);
    return result.finally(()=>{if(pending.get(root)===result)pending.delete(root);});
  };
  const matches=(a,b)=>a?.version===b?.version&&a?.text===b?.text;
  const writeVersioned=args=>serial(args.root,async()=>{
    const {root,text,expected,signal,options}=args;
    signal?.throwIfAborted();
    await preflight(root,filename,signal,options);
    const current=await read(root,filename,signal,options);
    if(!matches(current,expected))throw new Error('说明已被修改，未写入；请重新读取后操作。');
    if(current?.text===text)return {path:current.path,unchanged:true};
    // Verify the original bytes as well as its version immediately before the
    // conditional backend write; permission/backend stale fences still apply.
    const verified=await read(root,filename,signal,options);
    if(!matches(verified,current))throw new Error('说明在写入前被修改，原文未覆盖。');
    signal?.throwIfAborted();
    const path=await write(root,filename,text,current,signal,options);
    return {path};
  });
  return {writeVersioned};
}
