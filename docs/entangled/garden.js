import {TouchInput} from './touch-input.js';
import {classicHint,paintHint} from './hints.js';
import {markLevel,levelURL,levelNumber,progress as campaignProgress,isLevelUnlocked} from './campaign.js';
import {rooms,start,advance,canOpen,docked} from './garden-physics.js';
import {drawGarden} from './garden-render.js';
import {readPad,edges} from './controller.js';
import {unlockAudio,toggleMute,audioState,sound} from './audio.js';
const $=id=>document.getElementById(id);
const canvas=$('view'),c=canvas.getContext('2d'),held=new Set(),touch=new TouchInput();
const romans=['I','II','III','IV','V','VI','VII','VIII','IX','X'];
let w=innerWidth,h=innerHeight,dpr=1,mode='menu',room=0,state=start(rooms[0]),from=state.p,to=state.p,animation=null,open=false,finishAt=0,lastMove=0,chosen=0,prevPad=readPad(null),padSeen=false,history=[],passageOrigin='menu';
const saveKey='glass-garden-campaign-1';
function readProgress(){try{const x=JSON.parse(localStorage.getItem(saveKey));if(x&&Array.isArray(x.completed))return {version:2,room:x.version!==2&&x.room===5&&x.completed.includes(5)?6:Math.max(0,Math.min(rooms.length-1,Number(x.room)||0)),completed:x.completed.filter(i=>Number.isInteger(i)&&i>=0&&i<rooms.length),started:!!x.started}}catch{}return{version:2,room:0,completed:[],started:false}}
let progress=readProgress(),pending=null;
function save(){try{localStorage.setItem(saveKey,JSON.stringify(progress))}catch{}}
function resize(){dpr=Math.min(2,devicePixelRatio||1);w=innerWidth;h=innerHeight;canvas.width=w*dpr;canvas.height=h*dpr}
resize();addEventListener('resize',resize);
function viewMode(x){mode=x;for(const id of ['menu','help','paused','success','passages'])$(id).hidden=id!==x;$('hud').hidden=x!=='game';chosen=0;updateSelection();if(x==='menu')$('continue').hidden=!progress.started}
function updateSelection(){document.querySelectorAll('.selected').forEach(e=>e.classList.remove('selected'));if(!padSeen||mode==='game')return;const options=[...$(mode).querySelectorAll('button,a')].filter(e=>!e.hidden&&!e.disabled);if(options.length){chosen=(chosen%options.length+options.length)%options.length;options[chosen].classList.add('selected')}}
function refreshUndo(){$('undo').disabled=!history.length||open}
function setup(index){if(!isLevelUnlocked(index+1)){location.href="./map.html";return}pending=null;room=index;state=start(rooms[index]);animation=null;from=to=state.p;open=false;finishAt=0;history=[];lastMove=performance.now()+180;$('chapter').textContent='Level '+levelNumber(index+1)+' / 50 · Passage '+romans[index];$('room').textContent=rooms[index].name;paintHint($('objective'),classicHint(room+1,state.moves));progress.started=true;progress.room=index;save();markLevel(index+1);try{window.history.replaceState(null,'',levelURL(index+1));parent.otherDoorSetScene?.(location.href)}catch{}refreshUndo();viewMode('game');sound('split')}
function tactile(power=.18,duration=70){try{const pad=[...(navigator.getGamepads?.()||[])].find(p=>p&&p.connected);const a=pad?.vibrationActuator;if(a?.playEffect)Promise.resolve(a.playEffect('dual-rumble',{duration,strongMagnitude:power,weakMagnitude:power*.7})).catch(()=>{})}catch{}}
function clickSfx(){unlockAudio();sound('click');tactile(.09,38)}
function title(){animation=null;open=false;finishAt=0;room=1;state=start(rooms[1]);from=to=state.p;history=[];viewMode('menu')}
function pause(){pending=null;if(mode==='game'&&!open){viewMode('paused');held.clear();touch.clear()}else if(mode==='paused'){viewMode('game');lastMove=performance.now()+100}}
function passages(origin='menu'){
 passageOrigin=origin;const list=$('passageList');list.replaceChildren();
 for(let i=0;i<rooms.length;i++){let b=document.createElement('button');const locked=!isLevelUnlocked(i+1);b.disabled=locked;if(progress.completed.includes(i))b.classList.add('done');const small=document.createElement('small');small.textContent='Level '+levelNumber(i+1)+' · Passage '+romans[i]+(progress.completed.includes(i)?' · Complete':locked?' · Locked':'');const label=document.createElement('strong');label.textContent=rooms[i].name;b.append(small,label);b.addEventListener('click',()=>{clickSfx();setup(i)});list.append(b)}
 const back=document.createElement('button');back.id='passagesBack';back.textContent='Back';back.onclick=()=>{clickSfx();viewMode(passageOrigin)};list.append(back);viewMode('passages');
}
function finish(){const last=room===rooms.length-1,all=campaignProgress().completed.length===50;$('finishTitle').textContent=last?'Beyond the Last Door.':'The door opens.';$('finishText').textContent=last?(all?'Fifty doors behind you. Every path was yours to walk.':'You reached the final door. Earlier doors are still waiting on the map.'):'Level '+levelNumber(room+1)+' complete.';$('next').hidden=false;$('next').textContent=last?'Journey map':'Next level';$('finishHome').hidden=last;viewMode('success')}
$('play').onclick=()=>{clickSfx();setup(0)};
$('continue').onclick=()=>{clickSfx();setup(progress.room)};
$('passagesButton').onclick=()=>{clickSfx();passages()};
$('passagePause').onclick=()=>{clickSfx();passages('paused')};
$('controls').onclick=()=>{clickSfx();viewMode('help')};
$('pauseHelp').onclick=()=>{clickSfx();viewMode('help')};$('helpBack').onclick=()=>{clickSfx();viewMode('paused')};
$('pause').onclick=()=>{clickSfx();pause()};
$('retry').onclick=()=>{clickSfx();setup(room)};
$('reset').onclick=()=>{clickSfx();setup(room)};
$('resume').onclick=()=>{clickSfx();pause()};
$('title').onclick=()=>{clickSfx();location.href='./map.html'};
$('next').onclick=()=>{clickSfx();if(room===9)location.href='./map.html';else setup(room+1)};
$('finishRetry').onclick=()=>{clickSfx();setup(room)};
$('finishHome').onclick=()=>{clickSfx();location.href='./map.html'};
function soundLabel(){$('sound').textContent=audioState().muted?'♪ off':'♪';$('sound').setAttribute('aria-label',audioState().muted?'Unmute sound':'Mute sound')}
$('sound').onclick=()=>{unlockAudio();toggleMute();soundLabel()};soundLabel();
function undo(){if(mode!=='game'||open||!history.length)return;pending=null;const old=history.pop();from=state.p;to=old.p;state=old;animation={at:performance.now(),duration:140,jump:false,undo:true};paintHint($('objective'),classicHint(room+1,state.moves));sound('undo');refreshUndo()}
$('undo').onclick=()=>{unlockAudio();undo()};

const direction={ArrowLeft:'left',a:'left',ArrowRight:'right',d:'right',ArrowUp:'up',w:'up',ArrowDown:'down',s:'down'};
addEventListener('keydown',e=>{const key=e.key.length===1?e.key.toLowerCase():e.key;if(direction[key]||key===' '||key==='Escape'){e.preventDefault()}held.add(key);if(e.repeat)return;if(mode==='game'&&direction[key])pending={dir:direction[key],jump:held.has(' ')};if(key==='Escape'){if(mode==='game'||mode==='paused')pause();else if(mode==='help')viewMode('paused');else if(mode==='passages')viewMode(passageOrigin);else if(mode==='success')title()}if(key==='h'&&mode==='game')viewMode('help');if(key==='r'&&mode==='game')setup(room);if(key==='z'&&mode==='game')undo()});
addEventListener('keyup',e=>held.delete(e.key.length===1?e.key.toLowerCase():e.key));
addEventListener('blur',()=>{held.clear();touch.clear();pending=null});document.addEventListener('visibilitychange',()=>{if(document.hidden){held.clear();touch.clear();pending=null}});
touch.bind(document.querySelectorAll('[data-dir],#hop'),key=>{
 if(key!=='jump'){pending={dir:key,jump:touch.has('jump')};return}
 const dir=[...touch].reverse().find(k=>k!=='jump');
 if(dir)pending={dir,jump:true};else if(pending)pending.jump=true;
},key=>{if(key!=='jump'&&pending?.dir===key&&!touch.has(key))pending=null});
function move(dir,jump,now){
 if(open||animation||now<lastMove)return;
 pending=null;const next=advance(rooms[room],state,dir,jump);lastMove=now+110;
 if(!next.changed){if(jump){from=state.p;to=state.p;animation={at:now,duration:200,jump:true,bounce:true};sound('jump')}return}
 history.push(state);from=state.p;to=next.p;state=next;animation={at:now,duration:next.events.some(e=>e.type==='fold')&&next.events.some(e=>e.type==='wind')?620:next.events.some(e=>e.type==='fold'||e.type==='wind')?490:jump?300:175,jump,events:next.events};
 sound(jump?'jump':'step');
 const event=next.events.filter(e=>e.type!=='gap').at(-1);if(event){sound(event.type==='fold'?'combine':event.type==='wind'?'jump':event.type);tactile((event.type==='fold'||event.type==='wind') ? .28 : .13,95)}
 paintHint($('objective'),classicHint(room+1,state.moves));refreshUndo();
}
function checkFinish(now){
 if(docked(rooms[room],state)){
  if(canOpen(rooms[room],state)){
   open=true;finishAt=now+1350;paintHint($('objective'),'The door is open.');sound('combine');tactile(.4,230);
   if(!progress.completed.includes(room))progress.completed.push(room);progress.room=Math.min(room+1,rooms.length-1);save();markLevel(room+1,true);refreshUndo();setTimeout(()=>{if(open)sound('success')},360)
  }else {paintHint($('objective'),state.p[0].record!==state.p[1].record?'The lanterns disagree.':'The scarves must be different.');sound('fail')}
 }
}
function readInput(t){
 const pad=[...(navigator.getGamepads?.()||[])].find(p=>p&&p.connected);const gp=readPad(pad),edge=edges(gp,prevPad);
 const seen=!!pad;if(padSeen!==seen){padSeen=seen;document.body.classList.toggle('has-pad',seen);updateSelection()}
 $('pad').textContent=seen?'Gamepad connected · A + direction to jump · X to undo':'';
 if(mode==='game'){
  if(edge.pause||edge.back){pause();prevPad=gp;return}
  if(edge.interact){undo();prevPad=gp;return}
  let dir=[...held].reverse().map(k=>direction[k]).find(Boolean)||[...touch].reverse().find(k=>k!=='jump');
  if(!dir){const ax=pad?.axes?.[0]||0,ay=pad?.axes?.[1]||0;if(Math.abs(ax)>.4||Math.abs(ay)>.4)dir=Math.abs(ax)>Math.abs(ay)?ax<0?'left':'right':ay<0?'up':'down';else dir=['left','right','up','down'].find(k=>gp[k])}
  if(pending)move(pending.dir,pending.jump||held.has(' ')||touch.has('jump')||gp.jump,t);else if(dir)move(dir,held.has(' ')||touch.has('jump')||gp.jump,t);
 }else if(pad){
  const items=[...$(mode).querySelectorAll('button,a')].filter(e=>!e.hidden&&!e.disabled);
  if(edge.down||edge.right){chosen+=mode==='passages'&&edge.down?2:1;updateSelection();sound('click')}
  if(edge.up||edge.left){chosen-=mode==='passages'&&edge.up?2:1;updateSelection();sound('click')}
  if(edge.confirm||edge.interact){items[(chosen%items.length+items.length)%items.length]?.click()}
  if(edge.back||edge.pause){if(mode==='paused')pause();else if(mode==='passages')viewMode(passageOrigin);else if(mode==='help')viewMode('paused');else if(mode==='success')location.href='./map.html'}
 }
 prevPad=gp;
}
function frame(now){
 if(mode==='game'&&animation&&now-animation.at>=animation.duration){const wasUndo=animation.undo;animation=null;if(!wasUndo)checkFinish(now);lastMove=now}
 if(mode==='game'&&open&&now>=finishAt)finish();
 readInput(now);
 let view=state.p.map((p,i)=>{
  if(!animation)return {...p,moving:false,hop:0};
  const progress=Math.min(1,Math.max(0,(now-animation.at)/animation.duration)),blend=progress*progress*(3-2*progress),a=from[i],b=to[i],moving=a.x!==b.x||a.y!==b.y;
  const transit=animation.events?.filter(e=>e.i===i&&(e.type==='fold'||e.type==='wind'))||[];
  const mix=(x,y,t)=>x+(y-x)*Math.max(0,Math.min(1,t));
  if(transit.length){
   const first=transit[0],last=transit.at(-1);
   if(transit.length===2&&first.type==='wind'&&last.type==='fold'){
    if(progress<.28){let f=progress/.28;return {...p,x:mix(a.x,first.enter.x,f),y:mix(a.y,first.enter.y,f),moving:true,hop:animation.jump?Math.sin(f*Math.PI)*.8:0}}
    if(progress<.57){let f=(progress-.28)/.29;return {...p,x:mix(first.enter.x,first.exit.x,f),y:mix(first.enter.y,first.exit.y,f),moving:true,hop:Math.sin(f*Math.PI)*.9}}
    const q=progress<.76?last.enter:last.exit,alpha=progress<.76?1-(progress-.57)/.19:(progress-.76)/.24;return {...p,x:q.x,y:q.y,moving:true,hop:.16,alpha:Math.max(.03,alpha),fold:true}
   }
   if(progress<.4){let f=progress/.4;return {...p,x:mix(a.x,first.enter.x,f),y:mix(a.y,first.enter.y,f),moving:true,hop:animation.jump?Math.sin(f*Math.PI)*.8:0}}
   if(last.type==='fold'){
    const q=progress<.65?last.enter:last.exit,alpha=progress<.65?1-(progress-.4)/.25:(progress-.65)/.35;
    return {...p,x:q.x,y:q.y,moving:true,hop:.16,alpha:Math.max(.03,alpha),fold:true}
   }
   const f=(progress-.4)/.6;return {...p,x:mix(first.enter.x,first.exit.x,f),y:mix(first.enter.y,first.exit.y,f),moving:true,hop:Math.sin(f*Math.PI)*.98}
  }
  return {...p,x:a.x+(b.x-a.x)*blend,y:a.y+(b.y-a.y)*blend,moving,hop:(moving&&animation.jump||animation.bounce)?Math.sin(progress*Math.PI)*.78:0};
 });
 c.setTransform(dpr,0,0,dpr,0,0);drawGarden(c,w,h,rooms[room],view,now/1000,{open,openProgress:open?Math.max(0,Math.min(1,1-(finishAt-now)/1350)):0,title:mode==='menu'||mode==='help'});
 requestAnimationFrame(frame)
}
const chosenLevel=Number(new URLSearchParams(location.search).get('level'));if(Number.isInteger(chosenLevel)&&chosenLevel>=1&&chosenLevel<=10)setup(chosenLevel-1);else location.replace("./map.html");requestAnimationFrame(frame);
