// Track each physical pointer independently so releasing one finger cannot
// clear another finger's direction or Jump. Game moves remain deterministic.
export class TouchInput {
 constructor(){this.pointers=new Map();this.controls=new Map()}
 bind(buttons,onPress,onCancel=()=>{}){
  for(const button of buttons){
   const key=button.dataset.dir||'jump';this.controls.set(key,button);
   const release=e=>{if(this.pointers.get(e.pointerId)!==key)return;this.pointers.delete(e.pointerId);this.refresh();if(e.type==='pointercancel')onCancel(key)};
   button.addEventListener('pointerdown',e=>{
    if(e.pointerType==='mouse'&&e.button!==0)return;
    e.preventDefault();
    if(this.pointers.has(e.pointerId))return;
    this.pointers.set(e.pointerId,key);
    try{button.setPointerCapture(e.pointerId)}catch{}
    this.refresh();onPress(key);
   });
   for(const type of ['pointerup','pointercancel','lostpointercapture'])button.addEventListener(type,release);
  }
  // A pointer released outside the control or cancelled by the OS must not stick.
  if(typeof window!=='undefined'&&window.addEventListener){
   const release=e=>{const key=this.pointers.get(e.pointerId);if(!key)return;this.pointers.delete(e.pointerId);this.refresh();if(e.type==='pointercancel')onCancel(key)};
   window.addEventListener('pointerup',release);window.addEventListener('pointercancel',release);
  }
 }
 has(key){return [...this.pointers.values()].includes(key)}
 *[Symbol.iterator](){yield* new Set(this.pointers.values())}
 clear(){this.pointers.clear();this.refresh()}
 refresh(){for(const [k,b] of this.controls)b.classList.toggle('active',this.has(k))}
}
