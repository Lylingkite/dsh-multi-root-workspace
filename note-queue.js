import {mkdir,readFile,rename,writeFile,unlink} from 'node:fs/promises';
import {homedir} from 'node:os';
import {join} from 'node:path';
import {randomUUID} from 'node:crypto';
import {computeHash} from './documentation-patch.js';
import {knowledgeSources} from './workspace-knowledge.js';
import {uncertainClaim} from './workspace-index.js';

export const limits={idle:120000,age:900000,rounds:5,tokens:3000};
const normalize=s=>s.normalize('NFC').trim().replace(/\s+/gu,' ');
const signals=/负责|用于|承担|提供|实现|处理|调用|依赖|对接|同步|转发|路由|上下游|入口|接收|读取|写入|发送|鉴权|\b(?:provides?|handles?|depends on|calls?|routes? to)\b/iu;
const sensitive=/password|passwd|authorization|bearer |access.token|private.key|secret|api.key|密钥|密码|令牌|凭据|[a-z0-9_+/=-]{55,}/iu;
const estimate=s=>Math.ceil(s.replace(/[^\x00-\x7f]/gu,'xxx').length/3);
const useful=(text,projects)=>{
  if(typeof text!=='string'||sensitive.test(text))return [];
  return text.split(/\r?\n|(?<=[。！？!?；;])/u).map(line=>line.trim()).filter(line=>line.length>=5&&line.length<=520&&signals.test(line)&&!uncertainClaim(line)&&!/(?:请帮|麻烦|帮我|能否|怎样|怎么|是否|应该|似乎|希望|打算|还没|建议|计划|还需|尚未|^请|^假设)/u.test(line)&&projects.some(p=>line.includes(p.name)));
};
// Persist only short, eligible excerpts. A hint cannot act as its own evidence.
export function collectClues(turn,projects){
  const rows=[],seen=new Set();
  for(const src of knowledgeSources(turn,{whole:true})){
    if(src.path&&(sensitive.test(src.path)||/(?:^|[\\/])(?:logs?|\.env)(?:[.\\/]|$)|\.log$/iu.test(src.path)))continue;
    for(const text of useful(src.text,projects)){
      if(seen.has(text))continue;
      seen.add(text);rows.push({kind:src.kind,seq:src.seq,text,...src.path?{path:src.path}:{}});
    }
  }
  if(!rows.length)return null;
  const hint=useful(turn.answerHint,projects).filter(l=>!seen.has(l)).slice(0,2).join('\n');
  return {turn:turn.turn,rows,hint};
}

// Separate from projects and from synced settings; versioned and owner-private.
export function queueStore(dir=join(process.env.LOCALAPPDATA||join(homedir(),'.local','state'),'dsh-multi-root','notes-v1')){
  const file=key=>join(dir,computeHash(key)+'.json');
  return {
    async load(key){
      try{
        const state=JSON.parse(await readFile(file(key),'utf8'));
        if(state.version!==1||!Array.isArray(state.pending)||!Array.isArray(state.done))throw Error('queue format');
        return state;
      }catch(e){if(e.code==='ENOENT')return {version:1,pending:[],done:[]};throw e;}
    },
    async save(key,data){
      await mkdir(dir,{recursive:true,mode:0o700});
      const dest=file(key),temp=dest+'.'+randomUUID();
      try{await writeFile(temp,JSON.stringify(data),{flag:'wx',mode:0o600});await rename(temp,dest);}
      finally{await unlink(temp).catch(()=>{});}
    }
  };
}

export function createNoteQueue({store=queueStore(),processBatch,enabled,report,signal,now=Date.now,schedule=setTimeout,cancel=clearTimeout}){
  const queues=new Map();
  const active=new Map();
  signal?.addEventListener('abort',()=>{for(const q of queues.values())cancel(q.timer);queues.clear();active.clear();},{once:true});
  function serial(q,fn){
    const work=q.tail.then(async()=>{
      if(signal?.aborted)return;
      q.data??=await store.load(q.key);
      return fn();
    });
    q.tail=work.catch(()=>{report(q.id,'failed','本地队列读写失败，未覆盖原队列');});
    return q.tail;
  }
  function arm(q){
    cancel(q.timer);
    if(q.busy||signal?.aborted||!q.data.pending.length||!enabled())return;
    const pending=q.data.pending,oldest=pending[0].at;
    const force=new Set(pending.map(p=>p.round)).size>=limits.rounds||pending.reduce((n,p)=>n+p.cost,0)>=limits.tokens;
    const idle=active.get(q.id)?.size?Infinity:q.last+limits.idle;
    const due=Math.max(q.data.retryAt||0,force?now():Math.min(idle,oldest+limits.age));
    q.timer=schedule(()=>serial(q,()=>start(q)),Math.max(0,due-now()));q.timer?.unref?.();
  }
  function start(q){
    if(!enabled()||signal?.aborted||q.busy||!q.data.pending.length)return;
    const batch=[];let cost=0;
    for(const item of q.data.pending){
      if(batch.length&&(cost+item.cost>limits.tokens||batch.length>=8))break;
      batch.push(item);cost+=item.cost;
    }
    const turns=batch.map(({row,turn,hint},i)=>({turn,queueId:i+':',messages:row.kind==='user'?[{role:'user',source:{kind:'user'},seq:row.seq,text:row.text}]:[],evidence:row.kind==='tool'?[{...row,success:true}]:[],answerHint:hint}));
    q.busy=true;report(q.id,'running',`核对 ${batch.length} 条线索`);
    // Never block enqueueing or durable saves behind a model request.
    const run=Promise.resolve().then(()=>processBatch(q.id,q.agent,turns,q.key));
    run.then(result=>finish(q,batch,result),error=>finish(q,batch,null,error));
  }
  function finish(q,batch,result,error){
    return serial(q,async()=>{
      try{
        let next;
        if(result){
          const keys=new Set(batch.map(p=>p.hash));
          next={version:1,pending:q.data.pending.filter(p=>!keys.has(p.hash)),done:[...q.data.done,...keys].slice(-1500)};
        }else{
          const tries=(q.data.tries||0)+1;
          next={...q.data,tries,retryAt:now()+Math.min(30*60000,60000*2**Math.min(tries-1,5))};
        }
        await store.save(q.key,next);q.data=next;
        q.lastReport=null;
        if(result)report(q.id,result.state,result.message+(next.pending.length?`，另有 ${next.pending.length} 条待处理`:''));
        else {q.lastReport=`${next.pending.length} 条线索待处理，稍后重试`;report(q.id,'failed',(/^(请先|说明|工作区|当前|未配置|知识提取模型)/u.test(error?.message)?error.message.slice(0,100):'模型或写入失败')+'，线索已保留，稍后重试');}
      }finally{q.busy=false;arm(q);}
    });
  }
  function attach(id,key,agent,clues){
    if(!enabled()||signal?.aborted)return;
    let q=queues.get(key);
    if(!q){q={id,key,agent,last:now(),tail:Promise.resolve()};queues.set(key,q);}
    q.agent=agent;
    return serial(q,async()=>{
      if(clues){
        const known=new Set([...q.data.done,...q.data.pending.map(p=>p.hash)]);
        const round=randomUUID(),added=[];
        for(const row of clues.rows){
          const hash=computeHash(JSON.stringify([row.kind,row.path,normalize(row.text)]));if(known.has(hash))continue;
          known.add(hash);
          const hint=added.length?'':clues.hint;
          added.push({hash,at:now(),round,turn:clues.turn,row,hint,cost:estimate(JSON.stringify(row)+(hint||''))});
        }
        if(added.length){
          const next={...q.data,pending:[...q.data.pending,...added]};
          await store.save(key,next);q.data=next;
        }
      }
      if(q.data.pending.length&&!q.busy){
        const wait=q.data.retryAt>now();
        const message=`${q.data.pending.length} 条线索待处理`+(wait?'，稍后重试':'');
        if(q.lastReport!==message)report(id,wait?'failed':'waiting',message);
        q.lastReport=message;
      }
      arm(q);
    });
  }
  function activity(id,session,started){
    const sessions=active.get(id)??new Set();
    if(started)sessions.add(session);else sessions.delete(session);
    if(sessions.size)active.set(id,sessions);else active.delete(id);
    for(const q of queues.values())if(q.id===id){q.last=now();if(q.data)arm(q);}
  }
  return {attach,activity};
}
