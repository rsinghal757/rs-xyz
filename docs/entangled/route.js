// The outer session owns the soundtrack; its same-origin world can navigate
// independently. Direct links remain shareable and reload the correct world.
import {idAtNumber,levelNumber} from './order.js';
import {isLevelUnlocked,progress} from './campaign.js';
export function sceneFromHash(hash=''){
 const s=String(hash).replace(/^#/,'');
 if(s==='map')return './map.html';
 const n=s.startsWith('door=')?Number(s.slice(5)):idAtNumber(Number(s.startsWith('level=')?s.slice(6):NaN));
 if(Number.isInteger(n)&&n>=1&&n<=50)return n<=10?'./garden.html?level='+n:'./journey.html?level='+n;
 return './title.html';
}
export function playableSceneFromHash(hash='',storage=globalThis.localStorage){
 const scene=sceneFromHash(hash),match=scene.match(/level=(\d+)$/);
 return match&&!isLevelUnlocked(Number(match[1]),progress(storage),storage)?'./map.html':scene;
}
export function hashFromScene(url){
 const u=new URL(url,'https://game.example/');
 if(/\/map(?:\.html)?$/.test(u.pathname))return '#map';
 if(/\/(?:garden|journey)(?:\.html)?$/.test(u.pathname)){
  const n=Number(u.searchParams.get('level'));if(Number.isInteger(n)&&n>=1&&n<=50)return '#level='+levelNumber(n);
 }
 return '';
}
