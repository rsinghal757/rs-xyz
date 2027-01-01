import {levels,progress,levelURL,journeySaveKey,readJSON,levelNumber,chapterSizes,firstLevel,nextPending,unlockedLevels} from './campaign.js';
import {unlockAudio,audioState,sound} from './audio.js';
import {readPad,edges} from './controller.js';
const $=id=>document.getElementById(id);
const chapterStart=i=>chapterSizes.slice(0,i).reduce((a,b)=>a+b,0);
const chapterFor=id=>{const n=levelNumber(id)-1;return chapterSizes.findIndex((_,i)=>n<chapterStart(i)+chapterSizes[i])};
let activeChapter=0,selection=0,initial=true;
const cards=()=>[...$('part'+(activeChapter+1)).querySelectorAll('.level')];
function playTone(){if(audioState().running&&!audioState().muted)sound('menu-hover')}
function describe(card){if(!card)return;$('selection').textContent=card.dataset.locked==='true'?'Level '+card.dataset.number+' · Complete level '+(Number(card.dataset.number)-1)+' to unlock':'Level '+card.dataset.number+' · '+card.dataset.name+' · '+card.dataset.statusText}
function focusNav(el){if(!el)return;el.focus({preventScroll:true});el.classList?.add('map-focus')}
function focusCard(index){const c=cards();if(!c.length)return;selection=Math.max(0,Math.min(c.length-1,index));focusNav(c[selection]);describe(c[selection]);playTone()}
function chooseChapter(index,{focus='none',tone=true}={}){
 activeChapter=Math.max(0,Math.min(chapterSizes.length-1,index));
 for(let j=0;j<chapterSizes.length;j++){
  $('panel'+(j+1)).hidden=j!==activeChapter;
  $('chapter'+(j+1)).setAttribute('aria-selected',String(j===activeChapter));
  $('chapter'+(j+1)).tabIndex=j===activeChapter?0:-1;
 }
 $('previousChapter').disabled=activeChapter===0;
 $('nextChapter').disabled=activeChapter===chapterSizes.length-1;
 const c=cards(),current=c.findIndex(a=>a.hasAttribute('aria-current'));
 selection=current>=0?current:0;describe(c[selection]);
 if(focus==='chapter')focusNav($('chapter'+(activeChapter+1)));
 if(focus==='level')focusCard(selection);else if(tone)playTone();
}
function show(){
 const p=progress(),done=new Set(p.completed),current=p.current,open=unlockedLevels(p);
 $('total').textContent=done.size+' / 50 complete';$('fill').style.width=(done.size/50*100)+'%';
 $('position').textContent=done.size===50?'Journey complete':'At level '+String(levelNumber(current)).padStart(2,'0');
 const next=nextPending(p);$('resume').href=levelURL(next);
 $('resume').textContent=done.size===50?'Revisit journey':!done.size&&current===firstLevel?'Begin journey':'Continue · '+String(levelNumber(next)).padStart(2,'0');
 for(let j=0;j<4;j++){
  const list=$('part'+(j+1));list.replaceChildren();const from=chapterStart(j),set=levels.slice(from,from+chapterSizes[j]),tally=set.filter(l=>done.has(l.id)).length+' / '+set.length;
  $('count'+(j+1)).textContent=tally;$('tabCount'+(j+1)).textContent=tally;
  set.forEach(l=>{
   const locked=!open.has(l.id),a=document.createElement(locked?'button':'a');if(locked){a.type='button';a.setAttribute('aria-disabled','true')}else a.href=levelURL(l.id);a.className='level'+(locked?' locked':'')+(done.has(l.id)?' complete':'')+(l.id===current?' current':'');if(l.id===current)a.setAttribute('aria-current','step');
   const save=l.id>=11&&readJSON(journeySaveKey(l.id)),status=locked?'Locked':done.has(l.id)?'Complete':l.id===current?'Current level':save?'In progress':'Unlocked';
   a.dataset.locked=String(locked);a.dataset.number=String(l.number).padStart(2,'0');a.dataset.name=l.name;a.dataset.statusText=status;
   a.setAttribute('aria-label','Level '+a.dataset.number+', '+l.name+', '+status);
   a.innerHTML='<div class="door" aria-hidden="true"><svg viewBox="0 0 56 65" fill="none"><path d="M4 59V27a24 24 0 0 1 48 0v32Z" fill="currentColor" opacity=".11" stroke="currentColor" stroke-width="2"/><path d="M16 58V26a12 12 0 0 1 24 0v32Z" stroke="currentColor" opacity=".5" stroke-width="2"/><path d="M2 60h52" stroke="currentColor" stroke-width="2"/></svg><span>'+a.dataset.number+'</span></div><div class="label"><strong></strong><small></small></div>';
   if(locked){const badge=document.createElement('span');badge.className='lock-mark';badge.setAttribute('aria-hidden','true');badge.innerHTML='<svg viewBox="0 0 14 15"><rect x="2" y="6" width="10" height="8" rx="1.5" fill="currentColor"/><path d="M4 6V4a3 3 0 0 1 6 0v2" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>';a.querySelector('.door').append(badge)}
   a.querySelector('strong').textContent=l.name;a.querySelector('small').textContent=done.has(l.id)?'✓ Complete':status;
   a.addEventListener('focus',()=>{selection=cards().indexOf(a);describe(a)});a.addEventListener('blur',()=>a.classList.remove('map-focus'));
   a.addEventListener('pointerenter',()=>describe(a));
   a.addEventListener('click',event=>{if(locked){event.preventDefault();describe(a);playTone();return}unlockAudio();sound('click')});
   list.append(a);
  });
 }
 if(initial){activeChapter=Math.max(0,chapterFor(current));initial=false}
 chooseChapter(activeChapter,{tone:false});
}
for(let i=0;i<chapterSizes.length;i++){const tab=$('chapter'+(i+1));tab.onclick=()=>chooseChapter(i,{focus:'chapter'});tab.addEventListener('blur',()=>tab.classList.remove('map-focus'))}
$('previousChapter').onclick=()=>chooseChapter(activeChapter-1);
$('nextChapter').onclick=()=>chooseChapter(activeChapter+1);
show();addEventListener('pageshow',show);
function moveLevel(dx,dy){
 const c=cards(),current=c.indexOf(document.activeElement);if(current!==-1)selection=current;
 const row=Math.floor(selection/5),col=selection%5;
 if(dy<0&&row===0){focusNav($('chapter'+(activeChapter+1)));playTone();return}
 const next=dy?Math.max(0,Math.min(Math.ceil(c.length/5)-1,row+dy))*5+col:row*5+Math.max(0,Math.min(4,col+dx));
 focusCard(Math.min(c.length-1,next));
}
function moveChapter(d,focus='chapter'){chooseChapter(activeChapter+d,{focus})}
function onChapter(){return document.activeElement?.getAttribute('role')==='tab'}
function navigateDirection(dx,dy){
 if(onChapter()){if(dx)moveChapter(dx);else if(dy>0)focusCard(selection)}
 else moveLevel(dx,dy)
}
function selectCurrent(){if(onChapter())focusCard(selection);else cards()[selection]?.click()}
addEventListener('keydown',event=>{
 if(event.altKey||event.ctrlKey||event.metaKey)return;
 const k=event.key.toLowerCase();
 const dirs={arrowleft:[-1,0],a:[-1,0],arrowright:[1,0],d:[1,0],arrowup:[0,-1],w:[0,-1],arrowdown:[0,1],s:[0,1]};
 if(k==='q'||k==='pageup'||k==='e'||k==='pagedown'){event.preventDefault();moveChapter(k==='q'||k==='pageup'?-1:1,'level')}
 else if(dirs[k]){event.preventDefault();const [dx,dy]=dirs[k];navigateDirection(dx,dy)}
 else if(k==='escape'){event.preventDefault();location.href='./title.html'}
 else if(k==='enter'||k===' '){const current=document.activeElement;if(!onChapter()&&current?.matches('a,button')&&!current?.classList.contains('level'))return;event.preventDefault();if(!event.repeat)selectCurrent()}
});
function shoulder(pad,i){return !!(pad?.buttons?.[i]?.pressed||pad?.buttons?.[i]?.value>.55)}
function poll(){
 const pad=[...(navigator.getGamepads?.()||[])].find(p=>p?.connected),p=readPad(pad),e=edges(p,prev),lb=shoulder(pad,4)||shoulder(pad,6),rb=shoulder(pad,5)||shoulder(pad,7);
 if(e.back)location.href='./title.html';
 else if(lb&&!prevLB)moveChapter(-1,'level');
 else if(rb&&!prevRB)moveChapter(1,'level');
 else if(e.left||e.right||e.up||e.down)navigateDirection(Number(e.right)-Number(e.left),Number(e.down)-Number(e.up));
 else if(e.confirm||e.interact)selectCurrent();
 prev=p;prevLB=lb;prevRB=rb;requestAnimationFrame(poll)
}
let prev=readPad(),prevLB=false,prevRB=false;requestAnimationFrame(poll);
