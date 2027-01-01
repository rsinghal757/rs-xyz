// Routes use the persistent audio engine hosted by the main game shell.
// Fallback is available for a deliberately standalone embedded route.
import * as local from './audio-engine.js';
let host=local;
try{if(parent!==window&&parent.otherDoorAudio)host=parent.otherDoorAudio}catch{}
export const unlockAudio=()=>host.unlockAudio();
export const audioState=()=>host.audioState();
export const toggleMute=()=>host.toggleMute();
export const sound=name=>host.sound(name);
export const pauseAudio=()=>host.pauseAudio();
export const resumeAudio=()=>host.resumeAudio();
export const ensureAudio=()=>host.ensureAudio();
export const installAudioRecovery=()=>host.installAudioRecovery(window);
installAudioRecovery();
