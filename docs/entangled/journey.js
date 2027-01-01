import {TouchInput} from './touch-input.js';
import {journeyHint,paintHint} from './hints.js';
import {paths,joins,lane,journeyStart,journeyAdvance,diagnostic,selectJourney,journeys} from './journey-physics.js';
import {drawJourney} from './journey-render.js';
import {readPad,edges} from './controller.js';
import {unlockAudio,toggleMute,audioState,sound} from './audio.js';
const $=id=>document.getElementById(id),canvas=$('view'),c=canvas.getContext('2d'),held=new Set(),touch=new TouchInput();
import {markLevel,levelURL,journeySaveKey,levelNumber,nextLevelId,nextChapterLabel,isLevelUnlocked} from './campaign.js';
const raw=Number(new URLSearchParams(location.search).get('level')),level=Number.isInteger(raw)&&raw>=11&&raw<=50?raw:11,route=selectJourney(level-11),saveKey=journeySaveKey(level);
let state=journeyStart(),history=[],mode='menu',anim=null,cam=1.5,lastMove=0,chosen=0,prevPad=readPad(null),seenPad=false,W=innerWidth,H=innerHeight,dpr=1;
import {resumeJourney} from './replay.js';
let trace='',pending=null;
function readSave(){try{return resumeJourney(JSON.parse(localStorage.getItem(saveKey)))}catch{return null}}
function save(){
 try{
  if(state.done||!trace)localStorage.removeItem(saveKey);
  else localStorage.setItem(saveKey,JSON.stringify(trace));
  if(state.done||!trace)markLevel(level,state.done);
 }catch{}
}
function resize(){W=innerWidth;H=innerHeight;dpr=Math.min(2,devicePixelRatio||1);canvas.width=W*dpr;canvas.height=H*dpr}
resize();addEventListener('resize',resize);
function select(){document.querySelectorAll('.selected').forEach(e=>e.classList.remove('selected'));if(!seenPad||mode==='game')return;const opts=[...$(mode).querySelectorAll('button,a')].filter(e=>!e.hidden&&!e.disabled);if(opts.length){chosen=(chosen%opts.length+opts.length)%opts.length;opts[chosen].classList.add('selected')}}
function show(x){mode=x;for(const id of ['menu','help','paused','success'])$(id).hidden=id!==x;$('hud').hidden=x!=='game';chosen=0;if(x==='menu')$('continue').hidden=!readSave();select()}
function updateHud(message=''){
 const n=state.players.length;
 $('chapter').textContent='Level '+levelNumber(level)+' / 50 · '+n+(n===1?' path':' paths');
 $('weightStatus').hidden=!route.loss;
 if(route.loss){
  const remaining=state.players.reduce((a,p)=>a+p.weight,0);
  $('weightStatus').textContent=remaining*100+'% left · '+route.goals.length+(route.goals.length===1?' door':' doors')+' at '+route.minimumWeight*100+'% total';
 }
 $('room').textContent=route.name;
 paintHint($('objective'),journeyHint(level,state.moves,message,diagnostic(state)));
 $('undo').disabled=!history.length||state.done;
 $('counter').textContent=state.moves+(state.moves===1?' move':' moves');
}
function start(saved=null){
 if(!isLevelUnlocked(level)){location.href='./map.html';return}
 state=saved?.state||journeyStart();history=saved?.history||[];trace=saved?.trace||'';
 anim=null;pending=null;cam=state.players[0]?.x||0;
 lastMove=performance.now()+90;held.clear();touch.clear();show('game');updateHud();markLevel(level);save();
}
function resetTitle(){location.href='./map.html'}
function pause(){pending=null;if(mode==='game'){held.clear();touch.clear();show('paused')}else if(mode==='paused'){show('game');lastMove=performance.now()+100}}
function tactile(power=.14,duration=55){try{const pad=[...(navigator.getGamepads?.()||[])].find(p=>p&&p.connected);const a=pad?.vibrationActuator;if(a?.playEffect)Promise.resolve(a.playEffect('dual-rumble',{duration,strongMagnitude:power,weakMagnitude:power*.6})).catch(()=>{})}catch{}}
function click(fn){unlockAudio();sound('click');fn()}
$('play').onclick=()=>click(()=>start());$('continue').onclick=()=>click(()=>start(readSave()));$('controls').onclick=()=>click(()=>show('help'));$('helpBack').onclick=()=>click(()=>show('paused'));$('pauseHelp').onclick=()=>click(()=>show('help'));$('pause').onclick=()=>click(pause);$('resume').onclick=()=>click(pause);$('title').onclick=()=>click(resetTitle);$('retry').onclick=()=>click(()=>start());$('reset').onclick=()=>click(()=>start());$('finishRetry').onclick=()=>click(()=>start());$('finishHome').onclick=()=>click(resetTitle);$('nextLevel').onclick=()=>click(()=>{location.href=levelURL(nextLevelId(level))});$('nextLevel').textContent=nextChapterLabel(level);$('finishHome').hidden=false;
function soundLabel(){$('sound').textContent=audioState().muted?'♪ off':'♪';$('sound').setAttribute('aria-label',audioState().muted?'Unmute sound':'Mute sound')}
$('sound').onclick=()=>{unlockAudio();toggleMute();soundLabel()};soundLabel();
function undo(){if(mode!=='game'||state.done||!history.length)return;pending=null;const old=state;state=history.pop();trace=trace.slice(0,-1);anim={old,at:performance.now(),duration:140,jump:false};updateHud();save();sound('undo')}
$('undo').onclick=()=>click(undo);

addEventListener('keydown',e=>{const k=e.key.length===1?e.key.toLowerCase():e.key;if(['ArrowLeft','ArrowRight','ArrowUp','a','d','w',' ','Escape'].includes(k))e.preventDefault();held.add(k);if(e.repeat)return;
 if(mode==='game'&&['a','d','ArrowLeft','ArrowRight'].includes(k))
  pending={dir:k==='a'||k==='ArrowLeft'?-1:1,jump:held.has(' ')||held.has('w')||held.has('ArrowUp')};
 if(k==='Escape'){if(mode==='game'||mode==='paused')pause();else if(mode==='help')show('paused');else resetTitle()}if(k==='z')undo();if(k==='r'&&mode==='game')start()});
addEventListener('keyup',e=>held.delete(e.key.length===1?e.key.toLowerCase():e.key));addEventListener('blur',()=>{held.clear();touch.clear();pending=null});document.addEventListener('visibilitychange',()=>{if(document.hidden){held.clear();touch.clear();pending=null}});
touch.bind(document.querySelectorAll('[data-dir],#hop'),key=>{
 if(key!=='jump'){pending={dir:key==='left'?-1:1,jump:touch.has('jump')};return}
 const dir=[...touch].reverse().find(k=>k!=='jump');
 if(dir)pending={dir:dir==='left'?-1:1,jump:true};else if(pending)pending.jump=true;
},key=>{if(key!=='jump'&&pending?.dir===(key==='left'?-1:1)&&!touch.has(key))pending=null});
function move(dir,jump,now){
 if(anim||now<lastMove||state.done||state.failed)return;
 pending=null;lastMove=now+100;const old=state,result=journeyAdvance(state,dir,jump);
 if(!result.changed){if(jump)sound('fail');return}
 history.push(state);trace+=dir>0?(jump?'R':'r'):(jump?'L':'l');state=result.state;const fallen=result.events.filter(e=>e.startsWith('loss:')).map(e=>e.slice(5));anim={old,at:now,via:result.via,duration:fallen.length?420:Object.keys(result.via).length?430:jump?245:165,jump,fallen,dir};
 sound(jump?'jump':'step');
 for(const event of result.events){if(event.startsWith('loss:')){sound('fail');tactile(.18,130)}else if(event.startsWith('resplit:')){sound('split');tactile(.22,95)}else if(event.startsWith('blocked'))sound('fail');else if(event.startsWith('merge')){sound('combine');tactile(.35,150)}else if(event==='split'){sound('split');tactile(.22,95)}else sound(event==='fold'?'combine':event==='wind'?'jump':event)}
 const routed=result.events.find(e=>/^merge:.*:(plus|minus)$/.test(e));
 const resplit=result.events.some(e=>e.startsWith('resplit:'));
 updateHud(resplit?'One input feeds both outputs.':routed?(routed.endsWith(':plus')?'Matching scarves took +.':'Different scarves took −.'):fallen.length?'One branch fell.':'');save();
}
function readInput(now){
 const pad=[...(navigator.getGamepads?.()||[])].find(p=>p&&p.connected),gp=readPad(pad),edge=edges(gp,prevPad);
 if(seenPad!==!!pad){seenPad=!!pad;document.body.classList.toggle('has-pad',seenPad);select()}
 if(mode==='game'){
   if(edge.pause||edge.back){pause();prevPad=gp;return}if(edge.interact){undo();prevPad=gp;return}
   let dir=held.has('ArrowLeft')||held.has('a')||touch.has('left')||gp.left?-1:held.has('ArrowRight')||held.has('d')||touch.has('right')||gp.right?1:0;
   if(pending)move(pending.dir,pending.jump||held.has(' ')||held.has('w')||held.has('ArrowUp')||touch.has('jump')||gp.jump,now);else if(dir)move(dir,held.has(' ')||held.has('ArrowUp')||held.has('w')||touch.has('jump')||gp.jump,now);
 }else if(pad){
  const opts=[...$(mode).querySelectorAll('button,a')].filter(e=>!e.hidden&&!e.disabled);
  if(edge.down||edge.right){chosen++;select()}if(edge.up||edge.left){chosen--;select()}if(edge.confirm||edge.interact)opts[(chosen%opts.length+opts.length)%opts.length]?.click();
  if(edge.pause||edge.back){if(mode==='paused')pause();else resetTitle()}
 }
 prevPad=gp;
}
function oldAvatar(old,p){
 let match=old.players.find(v=>v.id===p.id);if(match)return match;
 match=old.players.find(v=>paths[v.id].split?.includes(p.id));if(match)return match;
 const join=Object.values(joins).find(j=>j.next===p.id||Object.values(j.outputs||{}).includes(p.id));
 return join?old.players.find(v=>join.parents.includes(v.id)):p;
}
function frame(now){
 if(mode==='game'&&anim&&now-anim.at>=anim.duration){anim=null;lastMove=now;if(state.done){show('success');sound('success')}}
 readInput(now);
 const view=state.players.map(p=>{
   if(!anim)return {...p,y:lane(p.id,p.x),hop:0};
   const a=oldAvatar(anim.old,p)||p,progress=Math.max(0,Math.min(1,(now-anim.at)/anim.duration)),t=progress*progress*(3-2*progress),dx=p.x-a.x,dy=lane(p.id,p.x)-lane(a.id,a.x);
   const route=anim.via?.[a.id];
   if(route?.length){
    const first=route[0],last=route.at(-1),u=Math.min(1,progress/.4);
    let x=a.x+(first.from-a.x)*u,alpha=1,hop=anim.jump?Math.sin(Math.PI*u)*.85:0;
    if(progress>=.4){
     const frac=Math.min(1,(progress-.4)/(route.length===2?.25:.6));
     x=first.from+(first.to-first.from)*frac;
     if(first.type==='wind')hop=Math.sin(Math.PI*frac)*.83;
     const begin=route.length===2?.65:.4;
     if(last.type==='fold'&&progress>=begin){
      const f=(progress-begin)/(1-begin);
      x=f<.5?last.from:last.to;alpha=Math.abs(1-2*f);
     }
    }
    return {...p,x,y:lane(a.id,x),alpha,hop,moving:true};
   }
   return {...p,x:a.x+dx*t,y:lane(a.id,a.x)+dy*t,hop:anim.jump&&dx?Math.sin(Math.PI*progress)*.9:0,moving:!!(dx||dy)};
 });
 if(anim?.fallen?.length){const t=Math.min(1,Math.max(0,(now-anim.at)/anim.duration));for(const id of anim.fallen){const p=anim.old.players.find(v=>v.id===id);if(!p)continue;const x=p.x+anim.dir*(anim.jump?2:1)*Math.min(1,t*2);view.push({...p,x,y:lane(id,x),rise:-2*t*t,hop:0,alpha:1-t,fallen:true})}}
 let target=view.length?Math.max(1.5,view.reduce((a,p)=>a+p.x,0)/view.length+1.0):cam;cam+=(target-cam)*.10;
 c.setTransform(dpr,0,0,dpr,0,0);drawJourney(c,W,H,view,now/1000,cam,{open:state.done,openProgress:state.done?1:0});
 requestAnimationFrame(frame);
}
$('finishTitle').textContent='The door opens.';$('finishText').textContent=(route.loss?'The required doors are open. ':'All your paths have rejoined. ')+'Level '+levelNumber(level)+' complete.';if(isLevelUnlocked(level)){start(readSave());requestAnimationFrame(frame)}else location.replace('./map.html');
