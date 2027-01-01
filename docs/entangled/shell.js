import * as audio from './audio-engine.js';
import {sceneFromHash,playableSceneFromHash,hashFromScene} from './route.js';
// Only the persistent top-level document creates an AudioContext.
window.otherDoorAudio=audio;
const frame=document.getElementById('world');
let loading=false;
window.otherDoorSetScene=url=>{const hash=hashFromScene(url);if(location.hash!==hash)history.replaceState(null,'',location.pathname+location.search+hash)};
function navigate(){loading=true;const requested=sceneFromHash(location.hash),allowed=playableSceneFromHash(location.hash);if(requested!==allowed)history.replaceState(null,'',location.pathname+location.search+'#map');frame.src=allowed}
frame.addEventListener('load',()=>{
 try{
  const url=frame.contentWindow.location.href;if(url==='about:blank')return;
  window.otherDoorSetScene(url);
  frame.contentWindow.focus();loading=false;
  audio.ensureAudio();
 }catch{loading=false}
});
addEventListener('hashchange',()=>{if(!loading)navigate()});
navigate();
audio.installAudioRecovery(window);

// The frame transitions never reset the host's context or musical clock.
function reportAudio(){const state=audio.audioState();const d=document.documentElement.dataset;d.audioState=state.contextState;d.audioStep=String(state.step);d.audioMuted=String(state.muted);audio.ensureAudio()}
reportAudio();setInterval(reportAudio,500);
