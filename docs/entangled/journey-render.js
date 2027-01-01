import {worldHints} from './hints.js';
import {paths,joins,lane,tile,activeJourney,journeys} from './journey-physics.js';
// Original vector world renderer. Local orthographic isometric coordinates.
const TAU=Math.PI*2;
const rand=(x,y,n=0)=>{let v=Math.sin(x*127.1+y*311.7+n*74.7)*43758.5453;return v-Math.floor(v)};
const themes={
 garden:{sky:['#142d3a','#35545c','#101e2a'],glow:'#e3bb7638',land:['#304b55','#29424d','#203645','#182b37'],top:[['#809b8a','#87a38d','#779583'],['#8e9da2','#92a1a3','#839599']],sides:[['#4c7269','#3b5953'],['#526e7b','#3d5662']],wall:[['#8b9e89','#45655f','#39584f'],['#a2a994','#5c786a','#4c655f'],['#c0c0a4','#7e9181','#5c766b']],plant:['#476e58','#6a936d','#a1b37d']},
 echo:{sky:['#423b43','#9a7962','#302b36'],glow:'#f0b26b6b',land:['#715c54','#63524f','#4e4749','#3c3945'],top:[['#baaa8b','#b2a080','#c6b594'],['#a99bac','#b6a6ac','#a395a0']],sides:[['#887760','#655a51'],['#766a80','#60566c']],wall:[['#ad9978','#75664f','#64574d'],['#c6b794','#9a8267','#826c5b'],['#dec9a2','#b6a080','#9c866b']],plant:['#687457','#a5a46b','#d5bc79']},
 water:{sky:['#173943','#437f7d','#102b3a'],glow:'#89e8d64d',land:['#336f70','#2c595f','#21434f','#183141'],top:[['#699896','#7aa7a2','#61928d'],['#829aa7','#91a9b6','#7795a3']],sides:[['#386b69','#284c52'],['#527582','#3a5668']],wall:[['#629392','#416d70','#2d555a'],['#8aaca8','#537e7c','#42666d'],['#b5c4b8','#719c95','#587b7e']],plant:['#4c8679','#6caf9a','#a4cec1']},
 orchard:{sky:['#244439','#718e5f','#1e3637'],glow:'#f4d58b55',land:['#526f54','#3f5e47','#304d41','#263e38'],top:[['#899f71','#9cac7f','#83986c'],['#a8aa79','#b3b18a','#999c6e']],sides:[['#536a4c','#3e5944'],['#777c56','#5d674c']],wall:[['#7c9560','#466747','#36563b'],['#9eae7f','#648456','#4e6d49'],['#bec899','#8b9c6f','#748b61']],plant:['#37664c','#71964f','#becf6e']},
 stars:{sky:['#171c38','#414a72','#111a30'],glow:'#b7c4ff4d',land:['#3e4665','#313b56','#27324b','#202b43'],top:[['#838aac','#939bb7','#7983a4'],['#9c90a9','#a99eb7','#8d849e']],sides:[['#4f5a7c','#3a4562'],['#655970','#4c485f']],wall:[['#818dae','#4b5777','#394762'],['#939ec2','#687495','#536582'],['#b7c0d6','#8494b0','#677998']],plant:['#52689b','#8095ba','#b2bddb']}
};
// New gardens retain identical materials and machine silhouettes with local
// atmospheres: twilight glass, windswept terraces, lantern-lit ocean and dawn.
themes.fold={...themes.stars,sky:['#211c35','#786481','#20293e'],glow:'#c9a8e76b',land:['#57516a','#494762','#353b55','#272f46'],top:[['#a094b3','#ad9ebc','#958ba8'],['#98a9b5','#a7b4bb','#899ba9']],sides:[['#63566f','#4f4763'],['#536d7e','#3c5668']],plant:['#796c9a','#a1a4c3','#cbb9de']};
themes.wind={...themes.echo,sky:['#2a4f64','#acc1b5','#253a4c'],glow:'#f1e1a167',land:['#789c99','#587e83','#3a616e','#294858'],top:[['#bbc6b1','#c5cfbf','#a9bda9'],['#9db6c1','#adc0c7','#8eaab9']],sides:[['#697f72','#526d66'],['#5d7d8f','#456575']],wall:[['#91a69e','#5c807c','#4b6c6b'],['#bacbc0','#83a39c','#64827b'],['#e2dfc4','#a5b9ac','#829d98']]};
themes.lantern={...themes.water,sky:['#122538','#324f69','#111e30'],glow:'#efb96f45',land:['#314e61','#263e53','#1e344b','#192a3e'],top:[['#768e9e','#859eaa','#6b8394'],['#9894ad','#a29db6','#8a87a3']],sides:[['#435d73','#324b62'],['#55536f','#403f58']],wall:[['#7f98a8','#486879','#3e526c'],['#9eb2c0','#688a9b','#56768c'],['#bdc7d4','#8da7b7','#6f8c9e']]};
themes.last={...themes.orchard,sky:['#422a3b','#d09b76','#243946'],glow:'#fce5a985',land:['#9a7766','#7b6660','#5d5860','#3c4d58'],top:[['#d1b79b','#d9c0a4','#baa58e'],['#a7bbb4','#b4c8ba','#9eafa8']],sides:[['#9a826e','#77685d'],['#678b87','#506f72']],wall:[['#c0a888','#8c785f','#766752'],['#d2c3a4','#ac9b7f','#91886c'],['#eee0ba','#c6b290','#a89780']],plant:['#718e61','#a3b879','#d5ce87']};

export function drawJourney(c,W,H,view,time,cam,options={}){
 const room=journeys[activeJourney],mood=themes[room.theme];
 // Fit the active travellers, including the reverse side of a split.
 // Clamping the focal point keeps a lagging traveller on screen after a fold.
 const projected=view.map(p=>p.x-p.y*.33);
 const left=Math.min(...projected,cam-1)-2.5,right=Math.max(...projected,cam)+3.7;
 const scale=Math.min(W<620?42:66,H*(room.maxPaths>=3?.076:.095),W*.071,W/(right-left));
 const centerX=W*.40,centerY=H*(H<500?.51:.535);
 cam=Math.max(right-(W-centerX)/scale,Math.min(cam,left+centerX/scale));
 function P(x,y,z=0){return [centerX+(x-cam-y*.33)*scale,centerY+((x-cam)*.12+y*.69-z*.92)*scale]}
 function poly(points,fill,stroke,width=1){c.beginPath();for(let i=0;i<points.length;i++){let [x,y]=points[i];i?c.lineTo(x,y):c.moveTo(x,y)}c.closePath();if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke()}}
 function line(points,stroke,width=1){c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.strokeStyle=stroke;c.lineWidth=width;c.lineJoin='round';c.lineCap='round';c.stroke()}
 function el(x,y,rx,ry,fill){c.beginPath();c.ellipse(x,y,Math.max(0,rx),Math.max(0,ry),0,0,TAU);c.fillStyle=fill;c.fill()}
 const bg=c.createLinearGradient(0,0,0,H);bg.addColorStop(0,mood.sky[0]);bg.addColorStop(.55,mood.sky[1]);bg.addColorStop(1,mood.sky[2]);c.fillStyle=bg;c.fillRect(0,0,W,H);
 const sun=c.createRadialGradient(W*.72,H*.25,0,W*.72,H*.25,Math.max(W,H)*.63);sun.addColorStop(0,mood.glow);sun.addColorStop(.25,'#c1c1a91b');sun.addColorStop(1,'#a7c4b600');c.fillStyle=sun;c.fillRect(0,0,W,H);
 // Long-distance, layered terrain silhouettes.
 for(let l=0;l<4;l++){let py=H*(.64+l*.105);const p=[[0,H],[0,py]];for(let x=0;x<=W+40;x+=40)p.push([x,py-Math.sin(x*.006+l*1.1)*H*.075-rand(x,l)*H*.046]);p.push([W,H]);poly(p,mood.land[l])}
 for(let i=0;i<(room.theme==='stars'?150:60);i++){let x=rand(i,9)*W,y=rand(i,10)*H*.75;el(x+Math.sin(time*.13+i)*8,y, .6+rand(i,7)*1.2,.6+rand(i,7), room.theme==='stars'?'#f0eeffd0':'#d6e3c744')}
 function box(x,y,z,w,l,h,col,edge=true){
  const xl=x-w/2,xr=x+w/2,yl=y-l/2,yr=y+l/2,top=z+h;
  let t=[P(xl,yl,top),P(xr,yl,top),P(xr,yr,top),P(xl,yr,top)], bl=P(xl,yr,z),br=P(xr,yr,z),tr=P(xr,yl,z);
  poly([t[1],tr,br,t[2]],col[1],edge?'#132b32':null,.55);
  poly([t[2],br,bl,t[3]],col[2],edge?'#132b32':null,.55);
  poly(t,col[0],edge?'#dce4c02a':null,.8);
  if(edge)line([t[3],t[0],t[1]],'#f4e8bf42',Math.max(.5,scale*.019))
 }
 function ground(x,y,kind,deck,idx){
  let hue=rand(x,y,2),top=mood.top[deck];
  const col=[top[Math.floor(hue*3)],...mood.sides[deck]];
  box(x,y,-.43,.99,.99,.43,col);
  const inner=[P(x-.45,y-.45,.006),P(x+.45,y-.45,.006),P(x+.45,y+.45,.006),P(x-.45,y+.45,.006)];
  poly(inner,null,'#e2ecd22d',.55);
  // Stone texture and hairline wear, seeded and stable.
  for(let k=0;k<5;k++){
   let px=x+(rand(x,y,k+4)-.5)*.76,py=y+(rand(x,y,k+11)-.5)*.75;let [u,v]=P(px,py,.008);el(u,v,scale*.021,scale*.009,'#3049432c')
  }
  if(rand(x,y,3)>.55)line([P(x-.43,y-.12,.005),P(x-.12,y-.02,.005),P(x+.04,y+.28,.005)],'#344d443e',.7);
  if(kind==='S'||kind==='G'){let [u,v]=P(x,y,.025);el(u,v,scale*.46,scale*.22,kind==='G'?'#d7c69961':'#b7d4c951');line([P(x-.3,y, .03),P(x,y-.30,.03),P(x+.3,y,.03),P(x,y+.3,.03),P(x-.3,y,.03)],'#decfa5',Math.max(1,scale*.022))}
 }
 function plant(x,y,z=0){
  let [px,py]=P(x,y,z);const s=scale*.33;
  line([[px,py],[px-s*.08,py-s*.68]],'#54715d',Math.max(1,s*.08));
  for(let i=0;i<5;i++){let a=(i-2)*.56;let t=[px+Math.sin(a)*s*.86,py-Math.cos(a)*s*.8];line([[px,py-s*.13],t],['#9aaf7b','#6e9b81','#b3be85'][i%3],Math.max(1,scale*.032));el(t[0],t[1],s*.21,s*.11,'#9abb85')}
 }
 function podium(x,y,z=0,r=.39){box(x,y,z,r*2,r*2,.12,['#c0ac83','#776d55','#5d6056']);box(x,y,z+.12,r*1.6,r*1.6,.10,['#d8c6a3','#a19370','#837c66'])}
 function phaseCrystal(x,y){
  podium(x,y,0,.34);let z=.22;const h=.82+Math.sin(time*1.6+x)*.04, q=P(x,y,h),bot=P(x,y,z), left=P(x-.22,y+.19,.48),right=P(x+.22,y-.19,.48),fore=P(x+.16,y+.16,.48);
  c.shadowColor='#b7def2';c.shadowBlur=scale*.18;poly([q,left,bot,fore],'#82d0d9','#e6f8ed',.75);poly([q,fore,bot,right],'#397a97','#d7eee1',.6);poly([q,right,fore],'#d2e8d5','#e5fff0',.7);c.shadowBlur=0;
  const [u,v]=P(x,y,.14);el(u,v,scale*.25,scale*.10,'#d0f5dc33')
 }
 function lantern(x,y,active){
  podium(x,y,0,.33);box(x,y,.22,.15,.15,.50,['#d2b47a','#6c694f','#9a8864']);const [u,v]=P(x,y,.82);
  c.shadowColor=active?'#ffb06b':'#d0d3a1';c.shadowBlur=scale*.25;
  el(u,v,scale*.19,scale*.26,active?'#edac63':'#b7c9a5');c.shadowBlur=0;
  line([[u-scale*.17,v-scale*.15],[u,v-scale*.25],[u+scale*.17,v-scale*.15],[u+scale*.17,v+scale*.13],[u,v+scale*.25],[u-scale*.17,v+scale*.13],[u-scale*.17,v-scale*.15]],'#746d53',Math.max(1,scale*.04));
 }
 function foldGate(x,y,active){
  const s=scale;podium(x,y,0,.37);
  const [u,v]=P(x,y,.29);
  // Raised glass annulus, rotating inner mist with paired identical color.
  el(u,v,s*.36,s*.19,'#493f66');el(u,v,s*.28,s*.13,'#d3b7eb');
  c.save();c.shadowColor='#dbc5ff';c.shadowBlur=active?s*.42:s*.13;
  const ring=(rx,ry,color,width)=>{c.beginPath();c.ellipse(u,v-s*.41,rx,ry,-.16,0,TAU);c.strokeStyle=color;c.lineWidth=width;c.stroke()};
  ring(s*.28,s*.45,'#d7c6a3',s*.096);ring(s*.24,s*.40,'#8775b5',s*.055);
  const g=c.createRadialGradient(u,v-s*.44,0,u,v-s*.44,s*.38);g.addColorStop(0,active?'#e7e7ffa0':'#c5b6ed80');g.addColorStop(1,'#756caf12');
  el(u,v-s*.42,s*.21,s*.36,g);
  for(let j=0;j<5;j++){let a=time*.9+j*TAU/5;el(u+Math.cos(a)*s*.25,v-s*.41+Math.sin(a)*s*.40,s*.028,s*.03,'#f4e6ff')}
  c.restore();
 }
 function windLift(x,y,kind,active){
  const w={'<':[-1,0],'>':[1,0],'^':[0,-1],'v':[0,1]},[a,b]=w[kind],s=scale;
  box(x,y,0,.88,.88,.12,['#d6c29a','#777d75','#5e7777']);
  box(x,y,.12,.74,.74,.07,['#6d9296','#405e65','#466f72']);
  const arrow=[P(x-a*.29,y-b*.29,.205),P(x+a*.29,y+b*.29,.205)],head=arrow[1],dx=head[0]-arrow[0][0],dy=head[1]-arrow[0][1],len=Math.hypot(dx,dy),ux=dx/len,uy=dy/len;
  line(arrow,'#e8f4d8',s*.065);
  line([[head[0]-ux*s*.18-uy*s*.10,head[1]-uy*s*.18+ux*s*.10],head,[head[0]-ux*s*.18+uy*s*.10,head[1]-uy*s*.18-ux*s*.10]],'#e8f4d8',s*.061);
  for(let j=0;j<4;j++){let f=(time*.9+j/4)%1,p=P(x+a*(f-.45)*.86,y+b*(f-.45)*.86,.25+Math.sin(f*Math.PI)*.16);el(p[0],p[1],s*.026,s*.022,active?'#fff3b5':'#c5e9db')}
 }
 function port(x,y,lit){
  podium(x,y,0,.43); const [u,v]=P(x,y,.27),s=scale;
  el(u,v,s*.39,s*.18,lit?'#f3df98':'#88a29b');el(u,v,s*.28,s*.12,lit?'#cbe8ae':'#435f62');
  for(let i=0;i<4;i++){let a=time*.3+i*TAU/4;el(u+Math.cos(a)*s*.38,v+Math.sin(a)*s*.17,s*.033,s*.024,lit?'#fff6b6':'#d0d6bb')}
 }
 function avatar(x,y,v,branch){
  const [x0,y0]=P(x,y,0),s=scale, hop=v.hop||0;el(x0,y0,s*.27*(1-hop*.14),s*.13,'#172c39a0');
  let [u,b]=P(x,y,hop+.08+(v.rise||0)),a=s*.95;
  const color=v.phase===1?'#e9bd75':'#9ecce6',dark=v.phase===1?'#78593e':'#4a7e91',ink='#172d36';
  let stride=v.moving?Math.sin(time*19)*a*.115:0;
  // Ink-lined boots, jointed legs and shadowed body; front-facing helmet.
  line([[u-a*.10,b-a*.26],[u-a*.13+stride,b-a*.06]],ink,a*.12);
  line([[u+a*.09,b-a*.26],[u+a*.12-stride,b-a*.06]],'#26373d',a*.12);
  el(u-a*.13+stride,b-a*.04,a*.12,a*.05,'#152632');el(u+a*.12-stride,b-a*.04,a*.12,a*.05,'#152632');
  const cloak=[[u-a*.12,b-a*.55],[u-a*.25,b-a*.17],[u+a*.13,b-a*.13],[u+a*.18,b-a*.51]];
  poly(cloak,dark,ink,a*.025);
  const body=c.createLinearGradient(u-a*.18,b,u+a*.2,b);body.addColorStop(0,'#3b5559');body.addColorStop(.5,'#546d71');body.addColorStop(1,'#21383e');
  poly([[u-a*.13,b-a*.58],[u+a*.14,b-a*.58],[u+a*.20,b-a*.29],[u-a*.20,b-a*.29]],body,ink,a*.025);
  line([[u-a*.16,b-a*.52],[u-a*.24,b-a*.32+stride]],'#3d5559',a*.12);
  line([[u+a*.16,b-a*.51],[u+a*.23,b-a*.34-stride]],'#3a4f56',a*.12);
  el(u-a*.24,b-a*.32+stride,a*.063,a*.07,color);el(u+a*.23,b-a*.34-stride,a*.063,a*.07,color);
  const helmet=c.createRadialGradient(u-a*.08,b-a*.78,0,u,b-a*.70,a*.25);helmet.addColorStop(0,'#fff4cf');helmet.addColorStop(.5,'#decead');helmet.addColorStop(1,'#8e9b94');
  c.fillStyle=helmet;c.beginPath();c.ellipse(u,b-a*.71,a*.22,a*.23,0,0,TAU);c.fill();c.strokeStyle=ink;c.lineWidth=Math.max(.7,a*.022);c.stroke();
  el(u+a*.03,b-a*.705,a*.149,a*.088,'#27434b');
  el(u+a*.075,b-a*.71,a*.04,a*.033,color);
  line([[u-a*.17,b-a*.55],[u+a*.17,b-a*.55]],color,a*.065);
  // Flowing silk scarf, glowing sign is a visualization of relative phase.
  poly([[u-a*.10,b-a*.54],[u-a*.29,b-a*.53+a*.04*Math.sin(time*4)],[u-a*.38,b-a*.45],[u-a*.13,b-a*.49]],color,dark,a*.014);
  el(u+a*.02,b-a*.40,a*.05,a*.051,color);
  if(v.record){const x=u+a*.31+Math.sin(time*1.9)*a*.04,y=b-a*.44+Math.sin(time*2.4)*a*.08;c.shadowColor='#ffc078';c.shadowBlur=a*.17;el(x,y,a*.082,a*.098,'#ffca82');c.shadowBlur=0;el(x,y,a*.036,a*.04,'#fff2bc')}
 }

 const tiles=new Map(),visible=(x,y)=>{const [u]=P(x,y);return u>-scale*3&&u<W+scale*3};
 for(const [id,p] of Object.entries(paths)){
  for(let x=p.from;x<=p.to;x++){
   const y=lane(id,x),kind=tile(id,x);if(kind==='~'||!visible(x,y))continue;
   const key=x+','+y.toFixed(2),deck=p.deck??(p.port==='minus'?1:0);
   if(!tiles.has(key))tiles.set(key,{id,x,y,kind,deck});
  }
 }
 const sorted=[...tiles.values()].sort((a,b)=>(a.x*.12+a.y*.69)-(b.x*.12+b.y*.69));
 for(const t of sorted){const depth=.60+rand(t.x,t.y,5)*.65;
  box(t.x,t.y,-.43-depth,.96,.97,depth,[mood.sides[t.deck][0],mood.sides[t.deck][1],mood.land[3]],false);
 }
 for(const t of sorted)ground(t.x,t.y,t.kind,t.deck);
 const objects=sorted.filter(t=>['P','R','G','D','B','O','<','>'].includes(t.kind)).map(t=>({...t,type:t.kind}));
 for(const t of sorted)if(t.kind==='.'&&rand(t.x,t.y,11)>.72)objects.push({...t,x:t.x+.25,y:t.y+.32,type:'plant'});
 for(const p of view)objects.push({x:p.x,y:p.y,type:'avatar',p});
 objects.sort((a,b)=>(a.x*.12+a.y*.69)-(b.x*.12+b.y*.69));
 for(const o of objects){
  if(o.type==='P')phaseCrystal(o.x,o.y);
  else if(o.type==='R')lantern(o.x,o.y,view.some(p=>p.id===o.id&&p.record));
  else if(o.type==='O')foldGate(o.x,o.y,view.some(p=>p.id===o.id&&Math.abs(p.x-o.x)<.2));
  else if(o.type==='<'||o.type==='>')windLift(o.x,o.y,o.type,true);
  else if(o.type==='G')port(o.x,o.y,view.some(p=>p.id===o.id&&Math.abs(p.x-o.x)<.2));
  else if(o.type==='D'){podium(o.x,o.y,0,.4);let [u,v]=P(o.x,o.y,.22);c.save();c.shadowColor='#d2f1bd';c.shadowBlur=scale*.28;el(u,v,scale*.36,scale*.15,'#c4dabb');c.restore();line([P(o.x-.21,o.y,.27),P(o.x+.21,o.y,.27)],'#eff5cf',2)}
  else if(o.type==='B'){const [u,v]=P(o.x,o.y,.3);box(o.x,o.y,0,.35,.85,.48,['#ba9b86','#9a6d61','#6c514f']);line([P(o.x-.22,o.y-.32,.52),P(o.x+.22,o.y+.32,.52)],'#f1c1a2',2);line([P(o.x-.22,o.y+.32,.52),P(o.x+.22,o.y-.32,.52)],'#f1c1a2',2)}
  else if(o.type==='plant')plant(o.x,o.y);
  else if(o.type==='avatar'){c.save();c.globalAlpha=o.p.alpha??1;avatar(o.x,o.y,o.p,0);if(!o.p.fallen&&view.length>1){
 const [head,v]=P(o.x,o.y,(o.p.hop||0)+1.18);
 const near=view.find(q=>q!==o.p&&Math.abs(q.x-o.x)<.8&&Math.abs(q.y-o.y)<1.6);
 const u=head+(near?(near.y>o.y?1:-1)*(room.loss?29:15):0);const label=(o.p.phase===1?'+':'−')+(o.p.record?' ●':' ○')+(room.loss?'  '+o.p.weight*100+'%':'');c.font='bold '+Math.max(11,Math.min(14,scale*.28))+'px system-ui';c.textAlign='center';c.textBaseline='middle';const w=c.measureText(label).width+12;c.fillStyle='#122933ee';c.fillRect(u-w/2,v-9,w,18);c.fillStyle=o.p.phase===1?'#ffda97':'#a9ddff';c.fillText(label,u,v);
 }c.restore()}
 }
 // Unbroken golden paths from the two splitter/recombiner interfaces.
 for(const [id,p] of Object.entries(paths)){
  if(!p.split)continue;
  const a=P(p.to,lane(id,p.to),.07);
  for(const child of p.split){const q=paths[child],b=P(q.entry,lane(child,q.entry),.07);line([a,b],'#e4dba88c',scale*.06)}
 }
 const teach=worldHints(activeJourney+11)&&W>790&&H>510;const junctionLabels=teach?Object.entries(paths).flatMap(([id,p])=>p.split?[['SPLIT',p.to,lane(id,p.to)]]:p.deadEnd?[['DEAD END',p.to,lane(id,p.to)]]:[]):[];
 for(const j of Object.values(joins)){
  if(!j.outputs){
   const q=paths[j.next],to=P(q.entry,lane(j.next,q.entry),.1);
   for(const id of j.parents)line([P(paths[id].to,lane(id,paths[id].to),.1),to],'#e4dba88c',scale*.055);
   if(teach)junctionLabels.push(['REJOIN',q.entry,lane(j.next,q.entry)]);
   continue;
  }
  const [a,b]=j.parents,at=paths[a].to,mid=(lane(a,at)+lane(b,at))/2,center=P(at,mid,.16);
  for(const id of [a,b])line([P(at,lane(id,at),.12),center],'#d2dcd6a8',scale*.065);
  for(const [sign,id] of Object.entries(j.outputs)){
   const p=paths[id],y=lane(id,p.from),end=P(p.from,y,.13),hue=sign==='plus'?'#ffcf92':'#a7d9ff';
   line([center,end,P(p.from+1,lane(id,p.from+1),.13)],hue,scale*.072);
   const [u,v]=P(p.from+.7,lane(id,p.from+.7),.24);el(u,v,Math.max(10,scale*.23),Math.max(9,scale*.2),hue);
   c.save();c.fillStyle='#152b36';c.font='bold '+Math.max(14,Math.round(scale*.31))+'px system-ui';c.textAlign='center';c.textBaseline='middle';c.fillText(sign==='plus'?'+':'−',u,v);c.restore();
   if(p.deadEnd){
    const [u,v]=P(p.entry+1.7,lane(id,p.entry+1.7),.22);
    const r=Math.max(5,scale*.13);
    el(u,v,r*1.8,r*1.55,'#562d31');
    line([[u-r,v-r],[u+r,v+r]],'#ffcfad',2);
    line([[u+r,v-r],[u-r,v+r]],'#ffcfad',2);
   }
  }
 }
 c.save();c.font='12px system-ui,sans-serif';c.textAlign='center';c.textBaseline='middle';
 for(const [label,x,y] of junctionLabels){if(!visible(x,y))continue;const [u,v]=P(x,y,1.22);c.fillStyle='#0f222bd7';const ww=c.measureText(label).width+16;c.fillRect(u-ww/2,v-9,ww,18);c.fillStyle='#f0dec1';c.fillText(label,u,v)}
 c.restore();
 for(const [id,route] of Object.entries(paths).filter(([,p])=>p.finish)){
 const gap={x:route.to,y:lane(id,route.to)};
 const opened=options.open&&view.some(p=>p.id===id);
 if(visible(gap.x,gap.y)){
 const q=P(gap.x,gap.y,.14),s=scale;
 box(gap.x,gap.y,-.9,1.65,1.58,.9,['#a4a99b','#4c6b68','#405b5e']);
 box(gap.x,gap.y,0,1.40,1.33,.12,['#b8bca9','#768b7e','#5f796e']);
 box(gap.x,gap.y,.12,1.22,1.18,.12,['#c6c6ad','#869785','#6c8376']);
 let [dx,dy]=P(gap.x,gap.y,.24),r=s*.49,base=dy-s*.04,top=base-s*1.35;
 function arch(w,fill){c.beginPath();c.moveTo(dx-w,base);c.lineTo(dx-w,top+w);c.arc(dx,top+w,w,Math.PI,0);c.lineTo(dx+w,base);c.closePath();c.fillStyle=fill;c.fill()}
 c.shadowColor='#0a2631';c.shadowBlur=s*.16;arch(r*1.26,'#41595e');c.shadowBlur=0;arch(r*1.13,'#b4a183');arch(r,'#d5b784');arch(r*.86,opened?'#e7f7c0':'#344c51');
 if(opened){c.shadowColor='#f5e8b4';c.shadowBlur=s*.4;arch(r*.77,'#eff5c3');c.shadowBlur=0;el(dx,base-s*.04,s*.5,s*.16,'#f9f8c54f')}else{
  for(let i=-2;i<=2;i++){let u=dx+i*r*.27;line([[u,base-s*.015],[u,top+r+Math.abs(i)*s*.05]],'#526d6b',s*.018)}
  line([[dx,base],[dx,top+s*.1]],'#182d39',s*.027);el(dx-r*.15,base-s*.53,s*.044,s*.047,'#e7c177');el(dx+r*.15,base-s*.53,s*.044,s*.047,'#e7c177')
 }
 el(dx,top-s*.025,s*.07,s*.07,'#c5d7a5');
 if(opened){for(let j=0;j<20;j++){const a=j*TAU/20+time*.4,r=(.2+options.openProgress)*scale*(.5+rand(j,2));const px=dx+Math.cos(a)*r,py=base-scale*.66+Math.sin(a)*r*.65;el(px,py,scale*.024,scale*.024,'#f8edb5bc')}}

 }
}
}
