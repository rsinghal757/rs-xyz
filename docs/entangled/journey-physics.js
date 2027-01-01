// One input acts on every occupied path. The solver and the renderer use
// these same deterministic transitions, including waiting, loss and folds.
import {journeys} from './journey-levels.js';
export {journeys};
export let {paths,joins}=journeys[0];
export let activeJourney=0;
export function selectJourney(index=0){activeJourney=Math.max(0,Math.min(journeys.length-1,index|0));({paths,joins}=journeys[activeJourney]);return journeys[activeJourney]}
export const journeyStart=()=>({players:[{id:'intro',x:0,phase:1,record:0,weight:1}],moves:0,done:false,...(journeys[activeJourney].loss?{lost:0,absent:[],failed:false}:{})});
export function lane(id,x){
 const p=paths[id],t=Math.max(0,Math.min(1,(x-p.entry)/(p.to-p.entry))),v=p.lanes;
 if(v.length===2)return v[0]+(v[1]-v[0])*t;
 const blend=Math.min(1,Math.max(0,t*4)),end=Math.min(1,Math.max(0,(t-.75)*4));
 return t<.5?v[0]+(v[1]-v[0])*blend:v[1]+(v[2]-v[1])*end;
}
export const tile=(id,x)=>{
 const p=paths[id];if(x<p.from||x>p.to)return ' ';
 if(p.gaps?.includes(x))return '~';
 if(p.phase?.includes(x))return 'P';
 if(p.record?.includes(x))return 'R';
 if(p.fold?.includes(x))return 'O';
 if(p.left?.includes(x))return '<';
 if(p.right?.includes(x))return '>';
 if(x===p.to)return p.split?'D':p.join?'G':p.finish?'E':p.deadEnd?'B':'.';
 return '.';
};
function move(p,dir,jump){
 const path=paths[p.id],at=x=>tile(p.id,x);
 let x=Math.max(path.from,Math.min(path.to,p.x+dir*(jump?2:1)));
 const events=[],via=[];
 if(x===p.x)return {p,events};
 if(at(x)==='~'){
  if(!journeys[activeJourney].loss)return {p,events};
  return {p:null,events:['loss:'+p.id],lost:p.weight,absent:p.id};
 }
 // Wind moves one stone (two across a void), then a single fold can fire.
 // Only the final landing applies a phase or record operation.
 if(at(x)==='<'||at(x)==='>'){
  const d=at(x)==='>'?1:-1, exit=x+(at(x+d)==='~'?2:1)*d;
  if(!['~',' '].includes(at(exit))){
   via.push({type:'wind',from:x,to:exit});events.push('wind');x=exit;
  }
 }
 if(at(x)==='O'){
  const exit=path.fold.find(t=>t!==x);
  via.push({type:'fold',from:x,to:exit});events.push('fold');x=exit;
 }
 const phase=at(x)==='P'?-p.phase:p.phase,record=at(x)==='R'?p.record^1:p.record;
 if(at(x)==='P')events.push('phase');
 if(at(x)==='R')events.push(record?'record':'undo');
 const changed=x!==p.x||phase!==p.phase||record!==p.record;
 return changed?{p:{...p,x,phase,record},events,via}:{p,events:[]};
}
export function journeyAdvance(s,dir,jump=false){
 if(s.done||s.failed)return {state:s,changed:false,events:[]};
 const result=s.players.map(p=>move(p,dir,jump)),events=result.flatMap(r=>r.events);
 const lossMode=journeys[activeJourney].loss,absent=new Set(s.absent||[]),lost=(s.lost||0)+result.reduce((a,r)=>a+(r.lost||0),0);for(const r of result)if(r.absent)absent.add(r.absent);
 let changed=result.some((r,i)=>r.p!==s.players[i]),players=result.map(r=>r.p).filter(Boolean);
 if(!changed)return {state:s,changed:false,events};
 // A splitter creates two equal sub-branches of its incoming path weight.
 players=players.flatMap(p=>{
   const path=paths[p.id];if(p.x!==path.to||!path.split)return [p];
   events.push('split');return path.split.map((id,i)=>({...p,id,x:paths[id].entry,weight:p.weight/2}));
 });
 for(const [name,j] of Object.entries(joins)){
   const a=players.find(p=>p.id===j.parents[0]),b=players.find(p=>p.id===j.parents[1]);
   if(lossMode&&j.outputs&&(!a||!b)){
    const survivor=a||b,missing=a?j.parents[1]:j.parents[0];
    if(survivor&&absent.has(missing)&&survivor.x===paths[survivor.id].to){
     const plus=j.outputs.plus,minus=j.outputs.minus,weight=survivor.weight/2;
     players=players.filter(p=>p!==survivor);
     players.push({...survivor,id:plus,x:paths[plus].entry,weight},{...survivor,id:minus,x:paths[minus].entry,weight,phase:a?survivor.phase:-survivor.phase});
     events.push('resplit:'+name);
    }
    continue;
   }
   if(!a||!b||a.x!==paths[a.id].to||b.x!==paths[b.id].to)continue;
   if(a.record!==b.record||(!j.outputs&&a.phase===b.phase)){events.push('blocked:'+name);continue}
   // Equal-weight paths with opposite sign and identical record enter the
   // designated minus output with certainty. Keep the common record.
   if(Math.abs(a.weight-b.weight)>1e-10)throw Error('Unbalanced merge');
   const port=a.phase===b.phase?'plus':'minus',id=j.outputs?j.outputs[port]:j.next;
   if(lossMode&&j.outputs)absent.add(j.outputs[port==='plus'?'minus':'plus']);
   const parent={id,x:paths[id].entry,phase:a.phase,record:a.record,weight:a.weight+b.weight};
   players=players.filter(p=>p!==a&&p!==b);players.push(parent);events.push('merge:'+name+(j.outputs?':'+port:''));
 }
 const route=journeys[activeJourney],weight=players.reduce((a,p)=>a+p.weight,0);
 const done=lossMode?players.length===route.goals.length&&route.goals.every(id=>players.some(p=>p.id===id&&p.x===paths[id].to))&&weight>=route.minimumWeight&&weight<=(route.maximumWeight??1):players.length===1&&!!paths[players[0].id].finish&&players[0].x===paths[players[0].id].to;
 const failed=players.some(p=>paths[p.id].deadEnd)||!!(lossMode&&(
  !players.length||weight<route.minimumWeight||route.goals.some(id=>absent.has(id))||
  (!done&&players.every(p=>paths[p.id].finish)&&weight!==route.minimumWeight)
 ));
 const via=Object.fromEntries(result.flatMap((r,i)=>r.via?.length?[[s.players[i].id,r.via]]:[]));
 if(done)events.push('success');
 return {state:{players,moves:s.moves+1,done,failed,...(lossMode?{lost,absent:[...absent]}:{})},changed,events,via};
}
export const journeyKey=s=>s.players.map(p=>[p.id,p.x,p.phase,p.record,...(journeys[activeJourney].loss?[p.weight]:[])].join(':')).sort().join('|')+(journeys[activeJourney].loss?'#'+(s.lost||0)+':'+(s.absent||[]).slice().sort().join(','):'');
export function solveJourney(init=journeyStart()){
 const root=journeyKey(init),queue=[{s:init,key:root}],prev=new Map([[root,null]]);
 for(let i=0;i<queue.length;i++){
  const {s,key}=queue[i];
  if(s.done){let route=[],k=key;while(prev.get(k)){let [old,dir,jump]=prev.get(k);route.push([dir,jump]);k=old}return {route:route.reverse(),visited:prev.size}}
  for(const dir of [1,-1])for(const jump of [false,true]){
    const {state,changed}=journeyAdvance(s,dir,jump);if(!changed)continue;
    const k=journeyKey(state);if(prev.has(k))continue;prev.set(k,[key,dir,jump]);queue.push({s:state,key:k});
  }
 }
 return null;
}
export function diagnostic(s){
 if(s.done)return 'The door opens.';
 if(s.failed)return (s.players.some(p=>paths[p.id].deadEnd)?'Closed path.':s.players.length?'A required door is out of reach.':'All paths lost.')+' Undo or restart.';
 for(const j of Object.values(joins)){
  const [a,b]=j.parents.map(id=>s.players.find(p=>p.id===id&&p.x===paths[id].to));
  if(a&&b){
   if(a.record!==b.record)return 'The lanterns disagree.';
   if(!j.outputs&&a.phase===b.phase)return 'The scarves match. This gate needs opposites.';
  }
 }
 return '';
}
export function objective(s){
 return diagnostic(s)||'';
}
