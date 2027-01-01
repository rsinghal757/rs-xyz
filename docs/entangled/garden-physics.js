// Two coherently occupied routes, modeled as orthogonal path modes.
// Geometric movement controls the route histories; phase plates and memory
// stones apply reversible sign and record-bit updates. No sampling is used.
export const rooms=[
 {name:"The First Crossing",maps:[
  ["SP..","###~","....","..G."],
  ["SP#~","#..~","..#~","...G"]
 ]},
 {name:"The Glass Garden",maps:[
  ["S..#.","##.~.","..P#.",".###.","...#G"],
  ["S#...",".#.#.",".~P#.","#..#.","#.#G."]
 ]},
 {name:"The Echo Court",theme:"echo",maps:[
  ["SR~..","#.##.","..P#.",".#.#.",".#.#G"],
  ["S~.R.",".##.#","...#~","##~#.","....G"]
 ]},
 {name:"The Sunken Walk",theme:"water",maps:[
  ["S.~RP.",".#~##.","..###~","#####.","~~~#.G"],
  ["S#..R.",".#.##.","..P#..","#.###~","..#G~."]
 ]},
 {name:"The Orchard",theme:"orchard",maps:[
  ["SP~P..","#.###~","..#...",".##.##",".#..~G"],
  ["S..###","##.##~",".~.##~",".####.",".R~.RG"]
 ]},
 {name:"The Observatory",theme:"stars",maps:[
  ["S.P#..","#.~#.#",".~R~..",".###.~","..##.G"],
  ["S.P#..","#.~#.#",".~R~..",".##..~","..##.G"]
 ]},
 {name:"The Folded Court",theme:"fold",maps:[
  ["SR~#O.","#..##.","~#O#.~","#~##P.","###..#","##..~G"],
  ["S#....","..##.#","#~##~~","#R##..","#.O#O.","..##.G"]
 ]},
 {name:"The Wind Terrace",theme:"wind",maps:[
  ["S.~v~~",".##~##","~#.P#G","##~##.","R~..#~","#...P."],
  ["S#R~..",".#.#..",".~.#.#","~###v#",".###~#","##G~P."]
 ]},
 {name:"The Lantern Sea",theme:"lantern",maps:[
  ["SR~v##",".##~#~","..#O#G","#####~","O.~P#.",".##.~."],
  ["S.##O.","#~#.#R","#..R#.","##v##~","..~#P.",".O.#G#"]
 ]},
 {name:"The Last Door",theme:"last",maps:[
  ["SR##.O.","#~#..#~","#v#~##.","#~#P##.",".O#.#.#","###R#.#","##..~.G"],
  ["S#..~R.","~#.#.#.","v#~#.#~","~#.#.#.","O#P###G","##~####","##O~~~#"]
 ]}
];
export const dirs={right:[1,0],left:[-1,0],up:[0,-1],down:[0,1]};
export const cell=(room,i,x,y)=>room.maps[i][y]?.[x]??' ';
export const wind={'<':[-1,0],'>':[1,0],'^':[0,-1],'v':[0,1]};
export const ground=c=>['S','.','P','R','G','O','<','>','^','v'].includes(c);
export const start=room=>({p:room.maps.map(m=>({x:m[0].indexOf("S"),y:0,phase:1,record:0})),moves:0,done:false});
// Identical input updates both routes. Arrival on plates changes the state;
// a jump bypasses intermediate floor objects and may cross an empty tile.
const portals=new WeakMap();
function otherPortal(room,i,x,y){const map=room.maps[i];let pair=portals.get(map);if(!pair){pair=[];map.forEach((row,yy)=>[...row].forEach((c,xx)=>{if(c==='O')pair.push({x:xx,y:yy})}));portals.set(map,pair)}return pair.find(p=>p.x!==x||p.y!==y)}
// A fold is a paired spatial swap, a wind lift moves in its marked direction.
// No extra door predicates are added: both are route operations before the
// same 50:50 interference readout.
export function moveRoute(room,v,i,dir,jump=false){
 const [dx,dy]=dirs[dir],n=jump?2:1;let x=v.x+dx*n,y=v.y+dy*n;
 const mid=cell(room,i,v.x+dx,v.y+dy);
 let dest=cell(room,i,x,y),events=[];
 if(!ground(dest)||(jump&&(mid==='#'||mid===' ')))return {p:{...v},changed:false,events};
 let phase=v.phase,record=v.record;
 if(jump&&mid==='~')events.push({i,type:'gap'});
 // Lift pads accelerate the traveller a single marked tile (or over one void).
 if(wind[dest]){
  const [wx,wy]=wind[dest],near=cell(room,i,x+wx,y+wy),distance=near==='~'?2:1;
  const ex=x+wx*distance,ey=y+wy*distance;
  if(ground(cell(room,i,ex,ey))){
   events.push({i,type:'wind',enter:{x,y},exit:{x:ex,y:ey},gap:distance===2});
   x=ex;y=ey;dest=cell(room,i,x,y);
  }
 }
 // One portal swap on entry, no automatic return through the arrival portal.
 if(dest==='O'){const p=otherPortal(room,i,x,y);if(p){events.push({i,type:'fold',enter:{x,y},exit:p});x=p.x;y=p.y;dest='O'}}
 if(dest==='P'){phase=-phase;events.push({i,type:'phase'})}
 if(dest==='R'){record^=1;events.push({i,type:record?'record':'undo'})}
 return {p:{x,y,phase,record},changed:true,events}
}
export function advance(room,s,dir,jump=false){
 const results=s.p.map((v,i)=>moveRoute(room,v,i,dir,jump)),changed=results.some(r=>r.changed),events=results.flatMap(r=>r.events);
 return {p:results.map(r=>r.p),moves:s.moves+(changed?1:0),done:false,changed,events}
}
export const atPort=(room,s,i)=>cell(room,i,s.p[i].x,s.p[i].y)==='G';
export const docked=(room,s)=>atPort(room,s,0)&&atPort(room,s,1);
// A fixed 50:50 recombiner projects onto the minus output (the open doorway).
// If the two records differ, amplitudes occupy orthogonal environment states;
// tracing over the record leaves 1/2, even if the avatar phases match.
export function exitProbability(s){
 const [a,b]=s.p;
 const amp=[0,0];
 amp[a.record]+=a.phase/2;
 amp[b.record]-=b.phase/2;
 return amp.reduce((sum,x)=>sum+x*x,0);
}
export const canOpen=(room,s)=>docked(room,s)&&Math.abs(exitProbability(s)-1)<1e-10;
export function key(s){return s.p.map(v=>[v.x,v.y,v.phase,v.record].join(',')).join('|')}
// A restricted search is useful when checking that a room genuinely asks for
// terrain traversal, record handling, or backtracking rather than a new door.
export function solve(room,allowJump=true,restriction={}){
 const init=start(room),root=key(init),q=[{s:init,k:root}],parents=new Map([[root,null]]);
 for(let i=0;i<q.length;i++){
  const {s,k}=q[i];
  if(canOpen(room,s)){const route=[];let p=k;while(parents.get(p)){const {from,dir,jump}=parents.get(p);route.push({dir,jump});p=from}return {route:route.reverse(),visited:parents.size,s}}
  for(const dir of restriction.dirs||Object.keys(dirs))for(const jump of restriction.onlyJump?[true]:allowJump?[false,true]:[false]){
   const t=advance(room,s,dir,jump);
   if(!t.changed)continue;
   if(restriction.noRecords&&t.events.some(e=>e.type==='record'||e.type==='undo'))continue;
   if(restriction.noGapCrossing&&t.events.some(e=>e.type==='gap'||e.gap))continue;
   if(restriction.noFold&&t.events.some(e=>e.type==='fold'))continue;
   if(restriction.noWind&&t.events.some(e=>e.type==='wind'))continue;
   const nk=key(t);if(parents.has(nk))continue;
   parents.set(nk,{from:k,dir,jump});q.push({s:t,k:nk})
  }
 }
 return null;
}
