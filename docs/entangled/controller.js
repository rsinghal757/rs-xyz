export function readPad(pad){
 if(!pad)return {left:false,right:false,up:false,down:false,jump:false,interact:false,back:false,pause:false,confirm:false};
 const b=i=>!!(pad.buttons?.[i]?.pressed||pad.buttons?.[i]?.value>.55);let x=pad.axes?.[0]||0,y=pad.axes?.[1]||0;
 return {left:x<-.28||b(14),right:x>.28||b(15),up:y<-.5||b(12),down:y>.5||b(13),jump:b(0),interact:b(2),back:b(1),pause:b(9),confirm:b(0)};
}
export function edges(current,previous){return Object.fromEntries(Object.keys(current).map(k=>[k,current[k]&&!previous[k]]))}
