import {progress,levelURL,nextPending,firstLevel} from './campaign.js';
import {readPad,edges} from './controller.js';
import {unlockAudio,toggleMute,audioState,sound} from './audio.js';
const $=id=>document.getElementById(id);
function update(){const p=progress(),d=new Set(p.completed),next=nextPending(p);$('progress').textContent=d.size+' of 50';$('play').href=levelURL(next);$('play').querySelector('span').textContent=d.size===50?'Revisit journey':d.size||p.current!==firstLevel?'Continue journey':'Begin journey';$('audio').textContent=audioState().muted?'Sound off':'Sound on'}
update();addEventListener('pageshow',update);$('how').onclick=()=>{$('help').showModal();};$('close').onclick=$('closeHelp').onclick=()=>$('help').close();$('audio').onclick=()=>{unlockAudio();toggleMute();update()};
let lastMenuTone=-Infinity;
function menuTone(){const now=performance.now();if(now-lastMenuTone<85||!audioState().running||audioState().muted)return;lastMenuTone=now;sound('menu-hover')}
document.querySelectorAll('.main-menu a,.main-menu button').forEach(e=>{
 e.addEventListener('pointerenter',event=>{if(event.pointerType!=='touch')menuTone()});
 e.addEventListener('focus',()=>{if(e.matches(':focus-visible'))menuTone()});
 e.addEventListener('click',()=>{unlockAudio();sound('click')});
});
// Keyboard and gamepad use the same current selection as mouse/Tab.
const options=()=>[...document.querySelectorAll($('help').open?'dialog button':'.main-menu a,.main-menu button')];
function selected(opts){const active=opts.indexOf(document.activeElement);return active<0?0:active}
function select(item){
 if(!item)return;
 item.focus({preventScroll:true});
 item.classList.add('nav-focus');
 if(!$('help').open)menuTone();
}
document.querySelectorAll('.main-menu a,.main-menu button,dialog button').forEach(item=>{
 item.addEventListener('blur',()=>item.classList.remove('nav-focus'));
 item.addEventListener('pointerdown',()=>item.classList.remove('nav-focus'));
});
function move(delta){
 const opts=options();if(!opts.length)return;
 select(opts[(selected(opts)+delta+opts.length)%opts.length]);
}
function confirm(){
 const opts=options();const item=opts[selected(opts)];if(!item)return;
 select(item);item.click();
}
addEventListener('keydown',event=>{
 if(event.altKey||event.ctrlKey||event.metaKey)return;
 const key=event.key.toLowerCase();
 if(key==='arrowdown'||key==='s'||key==='arrowup'||key==='w'){
  event.preventDefault();move(key==='arrowdown'||key==='s'?1:-1);
 }else if(key==='enter'||key===' '||key==='spacebar'){
  event.preventDefault();if(!event.repeat)confirm();
 }else if(key==='escape'&&$('help').open){
  event.preventDefault();$('help').close();select($('how'));
 }
});
const help=$('help');
help.addEventListener('close',()=>{if(document.activeElement!==$('how'))$('how').focus({preventScroll:true})});
function currentPad(){return readPad([...(navigator.getGamepads?.()||[])].find(p=>p?.connected))}
let prev=currentPad();
function input(){
 const gp=currentPad(),e=edges(gp,prev);prev=gp;
 if(e.back&&help.open){help.close();select($('how'))}
 else if(e.up||e.down)move(e.down?1:-1);
 else if(e.confirm||e.interact)confirm();
 requestAnimationFrame(input);
}
requestAnimationFrame(input);
