import {journeyAdvance,journeyStart} from './journey-physics.js';

// Persist inputs instead of trusting coordinates or goal flags. Rebuild
// the actual undo stack, including the move before a lost branch.
export function resumeJourney(trace){
 if(typeof trace!=='string'||trace.length>20000||/[^rlRL]/.test(trace))return null;
 let state=journeyStart();
 const history=[];
 for(const key of trace){
  const step=journeyAdvance(state,key.toLowerCase()==='r'?1:-1,key===key.toUpperCase());
  if(!step.changed||step.state.done)return null;
  history.push(state);
  state=step.state;
 }
 return {state,history,trace};
}
