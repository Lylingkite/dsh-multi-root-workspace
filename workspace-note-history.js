import {createKnowledgeTurnCapture,knowledgeSources} from './workspace-knowledge.js';

export const DEFAULT_NOTE_TURNS=5;
export const MAX_NOTE_TURNS=30;
export function noteTurnCount(value){
  const current=typeof value?.get==='function'?value.get():value;
  return Number.isInteger(current)&&current>=1&&current<=MAX_NOTE_TURNS?current:DEFAULT_NOTE_TURNS;
}
const commandTurn=turn=>(turn.messages??[]).some(m=>/^\s*\/workspace-note(?:\s|$)/u.test(m.text));
export const eligibleNoteTurn=turn=>!!turn&&!commandTurn(turn)&&knowledgeSources(turn).length>0;

// Read only one exact, already-authorized Session through the supported query
// service. No persistence paths, cross-session search, deprecated eventAt or
// snapshots, assistant self-claims, inherited parent events, or auto-model work.
export async function readNoteHistory({session,query,count,memory=[],workspaceId,signal,maxEvents=12000}){
  if(session?.header?.origin==='subagent'||session?.header?.meta?.origin==='subagent')throw new Error('只允许当前工作区主会话提取历史。');
  const requested=noteTurnCount(count);
  if(!query||typeof query.observeSession!=='function'||typeof session.id!=='string'){
    const turns=memory.filter(row=>row.workspaceId===workspaceId&&eligibleNoteTurn(row.turn)).slice(-requested).map(row=>row.turn);
    return {turns,requested,mode:'live-capture',limited:turns.length<requested};
  }
  const lease=await query.observeSession(session.id,{signal,projectionMode:'none'});
  try{
    if(lease.header?.id!==session.id||lease.header?.cwd!==session.header?.cwd||lease.header?.origin==='subagent'||lease.header?.meta?.origin==='subagent')throw new Error('会话历史身份不一致，未提取。');
    const events=lease.events;
    if(!Array.isArray(events)||!Number.isSafeInteger(lease.inheritedEventCount)||lease.inheritedEventCount<0||lease.inheritedEventCount>events.length||lease.cursor!==events.length-1)throw new Error('会话历史快照无效，未提取。');
    // The service exposes a shallow immutable log snapshot, not a tail stream.
    // Never stringify/clone the full log; inspect a bounded suffix only.
    const capture=createKnowledgeTurnCapture(),turns=[];
    const bottom=Math.max(lease.inheritedEventCount,events.length-maxEvents);
    let end=-1,read=0;
    for(let i=events.length-1;i>=bottom&&turns.length<requested;i--){
      signal?.throwIfAborted();read++;
      const event=events[i];
      if(!event||event.seq!==i)throw new Error('会话历史序号不连续，未提取。');
      if(event.type==='turn/end'){end=event.data?.reason?.kind==='completed'?i:-1;continue;}
      if(event.type!=='turn/start'||end<0)continue;
      const finish=events[end];
      if(event.data?.turn!==finish.data?.turn){end=-1;continue;}
      let turn=null;
      for(let j=i;j<=end;j++){
        signal?.throwIfAborted();
        const row=events[j];if(row.seq!==j)throw new Error('会话历史序号不连续，未提取。');
        const completed=capture(session,row);if(completed)turn=completed;
      }
      if(eligibleNoteTurn(turn))turns.push(turn);
      end=-1;
    }
    return {turns:turns.reverse(),requested,mode:'session-query',limited:turns.length<requested&&bottom>lease.inheritedEventCount,readEvents:read};
  } finally {lease[Symbol.dispose]?.();}
}
