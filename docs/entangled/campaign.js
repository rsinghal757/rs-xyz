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
export function nextPending(p){
 const done=new Set(p.completed),index=order.indexOf(p.current);
 if(!done.has(p.current))return p.current;
 return order.slice(index+1).find(id=>!done.has(id))??order.find(id=>!done.has(id))??p.current;
}
export function markLevel(id,done=false,storage=globalThis.localStorage){
 const p=progress(storage);p.current=id;if(done&&!p.completed.includes(id))p.completed.push(id);
 try{storage.setItem(key,JSON.stringify(p))}catch{}return p;
}
export const levelURL=id=>id<=10?'./garden.html?level='+id:'./journey.html?level='+id;
export const journeySaveKey=id=>'other-door-trace-v2-'+id;
