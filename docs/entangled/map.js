import {levels,progress,levelURL,journeySaveKey,readJSON,levelNumber,chapterSizes,firstLevel,nextPending} from './campaign.js';
import './audio.js';
import {readPad,edges} from './controller.js';
const $=id=>document.getElementById(id);
function show(){
 const p=progress(),done=new Set(p.completed),current=p.current;
 $('total').textContent=done.size+' / 50 complete';$('fill').style.width=(done.size/50*100)+'%';
 $('position').textContent=done.size===50?'Journey complete': 'At level '+String(levelNumber(current)).padStart(2,'0');
 const next=nextPending(p);
 $('resume').href=levelURL(next);$('resume').textContent=done.size===50?'Revisit journey':!done.size&&current===firstLevel?'Begin journey':'Continue · '+String(levelNumber(next)).padStart(2,'0');
 for(let j=0;j<4;j++){
  const list=$('part'+(j+1));list.replaceChildren();const from=chapterSizes.slice(0,j).reduce((a,b)=>a+b,0);const set=levels.slice(from,from+chapterSizes[j]);$('count'+(j+1)).textContent=set.filter(l=>done.has(l.id)).length+' / '+set.length;
  set.forEach((l,i)=>{
   const a=document.createElement('a');a.href=levelURL(l.id);a.className='level'+(done.has(l.id)?' complete':'')+(l.id===current?' current':'');if(l.id===current)a.setAttribute('aria-current','step');
   const row=Math.floor(i/5),col=row%2?5-i%5:1+i%5;a.style.setProperty('--row',row+1);a.style.setProperty('--col',col);
   a.innerHTML='<div class="door" aria-hidden="true"><svg viewBox="0 0 56 65" fill="none"><path d="M4 59V27a24 24 0 0 1 48 0v32Z" fill="currentColor" opacity=".11" stroke="currentColor" stroke-width="2"/><path d="M12 58V26a16 16 0 0 1 32 0v32Z" stroke="currentColor" stroke-width="1.5"/><path d="M2 60h52M28 3v6" stroke="currentColor" stroke-width="2"/></svg><span>'+String(l.number).padStart(2,'0')+'</span></div><div class="label"><strong></strong><small></small></div>';
   a.querySelector('strong').textContent=l.name;
   const save=l.id>=11&&readJSON(journeySaveKey(l.id));a.querySelector('small').textContent=done.has(l.id)?'✓ Complete':l.id===current?'Current level':save?'In progress':'Unexplored';list.append(a);
  });
 }
}
show();addEventListener('pageshow',show);let prev=readPad(),selected=0;
// Navigate by the displayed positions, including reversed rows and narrow screens.
function input(){
 const p=readPad([...(navigator.getGamepads?.()||[])].find(p=>p?.connected)),e=edges(p,prev);
 const cards=[...document.querySelectorAll('.level')];
 if(e.left||e.right||e.up||e.down){
  const rect=cards[selected].getBoundingClientRect(),dx=Number(e.right)-Number(e.left),dy=Number(e.down)-Number(e.up);
  let nearest=Infinity;
  cards.forEach((card,j)=>{
   const r=card.getBoundingClientRect(),x=r.x-rect.x,y=r.y-rect.y;
   const along=dx?dx*x:dy*y,across=Math.abs(dx?y:x);
   if(along>1&&along+across*4<nearest){selected=j;nearest=along+across*4}
  });
  cards[selected].focus();
 }
 if(e.confirm)cards[selected]?.click();
 if(e.back)location.href='./title.html';
 prev=p;requestAnimationFrame(input)
}
requestAnimationFrame(input);
