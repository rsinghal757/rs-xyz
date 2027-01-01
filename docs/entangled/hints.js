// Tutorial lines expire. A specific gate or loss diagnosis is always available.
export function classicHint(level,moves){
 const lines={
  1:'Now move in four directions. Blocked travellers wait safely. Reach both rings with different scarves and matching lights.',
  2:'A wall can hold one traveller still while the other moves.',
  3:'Lanterns toggle a light. Finish with both lit or both dark.',
  7:'A purple ring takes you to its twin on that board.',
  8:'Wind carries you along its arrow, even across a gap.'
 };
 return moves<(level===1?6:4)?lines[level]||'':'';
}
export const worldHints=level=>[11,16,31,41].includes(level);
export function journeyHint(level,moves,message='',feedback=''){
 if(feedback)return feedback;
 if(level===11&&moves<3)return 'Move left or right. Hold Jump with a direction to cross a gap.';
 const lessons={
  11:'A path can run behind the split. Crystals flip scarves; match lights and bring different scarves to the rings.',
  12:'A gap holds one traveller still. Purple rings connect on the same track.',
  14:'The lift carries just one traveller. Watch where the next move lands.',
  16:'The inner pair rejoins first. Its upper scarf and shared light travel on.',
  21:'Each pair meets at its own rings before the last crossing.',
  31:'Match the lights. Same scarves take +, different scarves take −. Avoid the cross.',
  41:'Gaps now take a traveller. One surviving input feeds both exits equally.',
  42:'A lone upper input makes matching scarves. A lone lower input makes opposites.'
 };
 if(message&&[11,16,31,41,42].includes(level))return message;
 return moves<([11,31,41,42].includes(level)?8:5)?lessons[level]||'':'';
}
export function paintHint(element,text){element.textContent=text;element.hidden=!text}
