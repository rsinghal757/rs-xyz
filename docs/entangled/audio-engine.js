// Original procedural music for The Other Door. All sound is synthesized locally.
let ac=null,master=null,music=null,fx=null,muted=false,timer=null,next=0,step=0;
try{muted=localStorage.getItem('door-muted')==='1'}catch{}
let unlocked=false,lastEnsure=-Infinity;
const pitch=n=>440*Math.pow(2,(n-69)/12);
const harmony=[[45,52,59,60],[43,50,57,59],[40,47,54,55],[42,49,55,57],[45,52,55,59],[48,55,62,64],[43,50,59,62],[40,47,55,57]];
const motifs=[[71,null,69,null,76,null,74,null],[67,null,69,null,71,null,null,null],[66,null,71,null,74,null,71,null],[69,null,67,null,64,null,null,null],[69,null,71,null,76,null,72,null],[74,null,72,null,67,null,69,null],[71,null,74,null,79,null,76,null],[67,null,66,null,71,null,null,null]];
function tone(n,t,d=0.18,volume=.11,type='sine',dest=fx,attack=.008,slide=null){
 if(!ac||!dest)return;
 const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(pitch(n),t);if(slide!=null)o.frequency.exponentialRampToValueAtTime(pitch(slide),t+d*.85);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(Math.max(.0001,volume),t+attack);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g).connect(dest);o.start(t);o.stop(t+d+.025);o.onended=()=>{try{o.disconnect();g.disconnect()}catch{}};
}
function tick(){
 if(!ac||ac.state!=='running'){ensureAudio();return;}
 if(next<ac.currentTime-.2)next=ac.currentTime+.06;
 while(next<ac.currentTime+.18){
 const bar=Math.floor(step/8)%harmony.length,b=step%8,ch=harmony[bar],m=motifs[bar][b];
 if(b===0){ch.slice(1).forEach((n,i)=>{tone(n,next,3.7,.027,'sine',music,.65);tone(n+12,next,3.5,.007,'triangle',music,.9)});tone(ch[0],next,1.9,.07,'sine',music,.12)}
 if(b===4)tone(ch[0]-12,next,1.6,.04,'sine',music,.09);
 if(m!==null){tone(m,next,1.18,.043,'triangle',music,.022);tone(m+12,next+.025,.75,.009,'sine',music,.02);tone(m,next+.35,.9,.012,'sine',music,.07)}
 if(b===2||b===6)tone(ch[1]+12,next,.65,.012,'sine',music,.06);
 next+=.48;step=(step+1)%64;
 }
}
export async function unlockAudio(){
 try{if(!ac){const C=window.AudioContext||window.webkitAudioContext;if(!C)return false;ac=new C();ac.addEventListener?.("statechange",()=>{if(ac.state==="running"){unlocked=true;startScheduler()}else if(unlocked&&!document.hidden)ensureAudio()});master=ac.createGain();music=ac.createGain();fx=ac.createGain();const limiter=ac.createDynamicsCompressor();limiter.threshold.value=-16;limiter.ratio.value=4;music.gain.value=.6;fx.gain.value=.65;master.gain.value=muted?0:.78;music.connect(master);fx.connect(master);master.connect(limiter).connect(ac.destination);}
 if(ac.state!=='running')await ac.resume();
 if(ac.state==='running'){unlocked=true;startScheduler();return true}
 }catch{}return false;
}
function startScheduler(){if(!timer){next=ac.currentTime+.05;timer=setInterval(tick,60);tick()}}
export function ensureAudio(){
 // Retry a context interruption on foreground/focus, normally no work.
 // Do not create an audio context without the user's first gesture.
 if(!unlocked||document.hidden||!ac||ac.state==='running'||ac.state==='closed')return;
 const now=performance.now();if(now-lastEnsure<350)return;lastEnsure=now;
 unlockAudio();
}
const recoveryInstalled=new WeakSet();
export function installAudioRecovery(target=window){
 if(recoveryInstalled.has(target))return;recoveryInstalled.add(target);
 const activate=()=>{if(!ac||ac.state!=='running')unlockAudio()};
 target.addEventListener('pointerdown',activate,{capture:true,passive:true});
 target.addEventListener('pointerup',activate,{capture:true,passive:true});
 target.addEventListener('touchend',activate,{capture:true,passive:true});
 target.addEventListener('keydown',activate,{capture:true});
 target.addEventListener('focus',ensureAudio);
 target.addEventListener('pageshow',ensureAudio);
 target.document?.addEventListener('visibilitychange',ensureAudio);
}
export function audioState(){return {muted,ready:unlocked,running:ac?.state==='running',contextState:ac?.state||'idle',step}}

export function toggleMute(){muted=!muted;if(!muted&&!ac)unlockAudio();try{localStorage.setItem('door-muted',muted?'1':'0')}catch{}if(master&&ac)master.gain.setTargetAtTime(muted?0:.78,ac.currentTime,.03);return muted}
export function sound(name){if(!ac||ac.state!=='running'||muted)return;let t=ac.currentTime+.006;
 switch(name){
 case 'click':tone(84,t,.065,.075,'triangle');tone(77,t+.035,.08,.04,'sine');break;
 case 'menu-hover':tone(79,t,.075,.024,'sine',fx,.004);break;
 case 'step':tone(37,t,.09,.04,'triangle',fx,.004,28);break;
 case 'jump':tone(57,t,.23,.12,'triangle',fx,.009,73);tone(84,t+.06,.13,.035,'sine');break;
 case 'split':tone(52,t,.65,.1,'sine',fx,.04,64);tone(76,t+.08,.7,.065,'triangle');break;
 case 'record':tone(52,t,.24,.1,'triangle',fx,.01,44);tone(65,t+.10,.26,.05,'sine');break;
 case 'phase':tone(67,t,.34,.125,'triangle',fx,.01,74);tone(79,t+.08,.5,.07,'sine');break;
 case 'undo':tone(78,t,.24,.085,'triangle',fx,.01,66);tone(64,t+.10,.48,.065,'sine');break;
 case 'combine':tone(57,t,.46,.10,'sine',fx,.06,69);tone(81,t+.09,.48,.045,'triangle');break;
 case 'success':[62,69,74,78,81].forEach((n,i)=>tone(n,t+i*.12,.8,.09,'triangle'));break;
 case 'fail':[59,55,50].forEach((n,i)=>tone(n,t+i*.12,.5,.075,'triangle'));break;
 default:tone(72,t,.14,.07,'sine');
 }
}
export function pauseAudio(){if(ac?.state==='running')ac.suspend().catch(()=>{})}
export function resumeAudio(){ensureAudio()}
