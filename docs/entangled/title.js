import {progress,levelURL,nextPending,firstLevel} from './campaign.js';
import {readPad,edges} from './controller.js';
import {unlockAudio,toggleMute,audioState,sound} from './audio.js';
const $=id=>document.getElementById(id);
function update(){const p=progress(),d=new Set(p.completed),next=nextPending(p);$('progress').textContent=d.size+' of 50';$('play').href=levelURL(next);$('play').querySelector('span').textContent=d.size===50?'Revisit journey':d.size||p.current!==firstLevel?'Continue journey':'Begin journey';$('audio').textContent=audioState().muted?'Sound off':'Sound on'}
update();addEventListener('pageshow',update);$('how').onclick=()=>{$('help').showModal();};$('close').onclick=$('closeHelp').onclick=()=>$('help').close();$('audio').onclick=()=>{unlockAudio();toggleMute();update()};
document.querySelectorAll('.main-menu a,.main-menu button').forEach(e=>e.addEventListener('click',()=>{unlockAudio();sound('click')}));
let prev=readPad(),chosen=0;function input(){const gp=readPad([...(navigator.getGamepads?.()||[])].find(p=>p?.connected)),e=edges(gp,prev),opts=[...document.querySelectorAll($('help').open?'dialog button':'.main-menu a,.main-menu button')];if(e.down||e.up){chosen=(chosen+(e.down?1:-1)+opts.length)%opts.length;opts[chosen]?.focus()}if(e.confirm||e.interact)opts[chosen%opts.length]?.click();if(e.back&&$('help').open)$('help').close();prev=gp;requestAnimationFrame(input)}requestAnimationFrame(input);
