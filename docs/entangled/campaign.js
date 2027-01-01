import {rooms} from './garden-physics.js';
import {journeys} from './journey-physics.js';
import {order,firstLevel,lastLevel,levelNumber,nextLevelId} from './order.js';
export {firstLevel,lastLevel,levelNumber,nextLevelId,chapterSizes,nextChapterLabel} from './order.js';
const classicKey='glass-garden-campaign-1',journeyKey='glass-garden-continuous-1',key='other-door-map-v1';
const byId=[...rooms.map((r,i)=>({id:i+1,name:r.name,theme:r.theme||'garden',kind:'passage'})),...journeys.map((r,i)=>({id:11+i,name:r.name,theme:r.theme,kind:'journey'}))];
export const levels=order.map(id=>({...byId[id-1],number:levelNumber(id)}));
export function readJSON(k,storage=globalThis.localStorage){try{return JSON.parse(storage.getItem(k))}catch{return null}}
export function progress(storage=globalThis.localStorage){
 const classic=readJSON(classicKey,storage),legacy=readJSON(journeyKey,storage),map=readJSON(key,storage);
 const completed=new Set((Array.isArray(map?.completed)?map.completed:[]).filter(n=>Number.isInteger(n)&&n>=1&&n<=50));
 for(const i of (Array.isArray(classic?.completed)?classic.completed:[]))if(Number.isInteger(i)&&i>=0&&i<10)completed.add(i+1);
 // Leave v18 snapshots intact. Merge earned doors, never import a
 // position from a different geometry.
 if(legacy?.done)completed.add(11);
 for(let id=12;id<=45;id++)if(!completed.has(id)&&readJSON(journeyKey+'-level-'+id,storage)?.done)completed.add(id);
 const current=Number.isInteger(map?.current)&&map.current>=1&&map.current<=50?map.current:legacy&&!legacy.done?11:classic?.started?Math.min(10,(Number(classic.room)||0)+1):levels.find(l=>!completed.has(l.id))?.id||lastLevel;
 return {completed:[...completed].sort((a,b)=>a-b),current};
}
// Completed doors and existing started saves stay available after the policy
// change. New progress opens exactly the next door in the displayed order.
export function unlockedLevels(p=progress(),storage=globalThis.localStorage){
 const valid=id=>Number.isInteger(id)&&order.includes(id);
 const opened=readJSON(key,storage)?.opened;
 const result=new Set([firstLevel,...p.completed,...(Array.isArray(opened)?opened.filter(valid):[])]);
 if(valid(p.current))result.add(p.current);
 for(const id of p.completed){const next=nextLevelId(id);if(next!==null)result.add(next)}
 for(const id of order){
  if(id<11)continue;
  const trace=readJSON(journeySaveKey(id),storage);
  if(typeof trace==='string'&&trace.length>0&&/^[rRlL]+$/.test(trace))result.add(id);
 }
 return result;
}
export function isLevelUnlocked(id,p=progress(),storage=globalThis.localStorage){return unlockedLevels(p,storage).has(id)}
export function nextPending(p,storage=globalThis.localStorage){
 const done=new Set(p.completed),open=unlockedLevels(p,storage),index=order.indexOf(p.current);
 if(open.has(p.current)&&!done.has(p.current))return p.current;
 return order.slice(index+1).find(id=>open.has(id)&&!done.has(id))??order.find(id=>open.has(id)&&!done.has(id))??p.current;
}
export function markLevel(id,done=false,storage=globalThis.localStorage){
 const p=progress(storage),opened=unlockedLevels(p,storage);opened.add(id);
 p.current=id;if(done&&!p.completed.includes(id))p.completed.push(id);
 // Persist grandfathered/current saves before navigating elsewhere.
 try{storage.setItem(key,JSON.stringify({...p,opened:[...opened]}))}catch{}return p;
}
export const levelURL=id=>id<=10?'./garden.html?level='+id:'./journey.html?level='+id;
export const journeySaveKey=id=>'other-door-trace-v2-'+id;
