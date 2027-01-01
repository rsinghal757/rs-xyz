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

export function drawGarden(c,W,H,room,view,time,options={}){
 const mood=themes[room.theme]||themes.garden;
 const maps=room.maps, n=maps[0][0].length, size=maps[0].length, portrait=W/H<.76, ox=n+1.25, oy=portrait?size+.3:-1.3;
 const gap=portrait?{x:ox+n+.2,y:oy+size-1.5}:{x:(n-1+ox+n-1)/2,y:size+1.3};
 const sx=(x,y)=>x-y, sy=(x,y,z=0)=>(x+y)*.46-z*.92;
 const corners=[[-1,-1,1.4],[n+.3,size+.1,-1.2],[ox-1,oy-1,1.4],[ox+n+.3,oy+size+.2,-1.2],[gap.x+.8,gap.y+1,-1],[gap.x-.8,gap.y-1,2.3]];
 let xs=corners.map(p=>sx(p[0],p[1])),ys=corners.map(p=>sy(...p));
 const a=Math.min(...xs),b=Math.max(...xs),d=Math.min(...ys),e=Math.max(...ys);
 let scale=Math.min((W-40)/(b-a), (H-(portrait?245:H<530?140:190))/(e-d));
 scale=Math.max(12,scale);let centerX=W/2-(a+b)*scale/2, centerY=(H/2+(portrait?-19:20))-(d+e)*scale/2;
 if(options.title&&W>800){scale*=.89;centerX+=W*.13;centerY+=12}
 function P(x,y,z=0){return [centerX+sx(x,y)*scale,centerY+sy(x,y,z)*scale]}
 function poly(points,fill,stroke,width=1){c.beginPath();for(let i=0;i<points.length;i++){let [x,y]=points[i];i?c.lineTo(x,y):c.moveTo(x,y)}c.closePath();if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke()}}
 function line(points,stroke,width=1){c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.strokeStyle=stroke;c.lineWidth=width;c.lineJoin='round';c.lineCap='round';c.stroke()}
 function el(x,y,rx,ry,fill){c.beginPath();c.ellipse(x,y,Math.max(0,rx),Math.max(0,ry),0,0,TAU);c.fillStyle=fill;c.fill()}
 const bg=c.createLinearGradient(0,0,0,H);bg.addColorStop(0,mood.sky[0]);bg.addColorStop(.55,mood.sky[1]);bg.addColorStop(1,mood.sky[2]);c.fillStyle=bg;c.fillRect(0,0,W,H);
 const sun=c.createRadialGradient(W*.72,H*.25,0,W*.72,H*.25,Math.max(W,H)*.63);sun.addColorStop(0,mood.glow);sun.addColorStop(.25,'#c1c1a91b');sun.addColorStop(1,'#a7c4b600');c.fillStyle=sun;c.fillRect(0,0,W,H);
 // Long-distance, layered terrain silhouettes.
 for(let l=0;l<4;l++){let py=H*(.64+l*.105);const p=[[0,H],[0,py]];for(let x=0;x<=W+40;x+=40)p.push([x,py-Math.sin(x*.006+l*1.1)*H*.075-rand(x,l)*H*.046]);p.push([W,H]);poly(p,mood.land[l])}
 for(let i=0;i<(room.theme==='stars'?150:60);i++){let x=rand(i,9)*W,y=rand(i,10)*H*.75;el(x+Math.sin(time*.13+i)*8,y, .6+rand(i,7)*1.2,.6+rand(i,7), room.theme==='stars'?'#f0eeffd0':'#d6e3c744')}
 // Isometric bevelled solid, visible facing sides.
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
 function root(x,y){ // Vegetated stone retaining wall / buttress
  box(x,y,0,.97,.97,.21,mood.wall[0]);
  box(x,y,.21,.87,.87,.62,mood.wall[1]);
  box(x,y,.83,.98,.98,.13,mood.wall[2]);
  for(let z=.34;z<.8;z+=.22){line([P(x+.44,y-.43,z),P(x+.44,y+.43,z),P(x-.44,y+.43,z)],'#2f514b55',1)}
  let [px,py]=P(x,y,1.02);
  line([P(x-.46,y+.46,.96),P(x+.46,y+.46,.96),P(x+.46,y-.46,.96)],'#e8e2b5a0',Math.max(.7,scale*.018));
  if(rand(x,y,20)>.56){for(let j=0;j<4;j++){let z=.82-j*.11,xx=x+.34,yy=y+.44;let p=P(xx-.06*Math.sin(j*2+x),yy,z);el(p[0],p[1],scale*.055,scale*.026,'#89a86f')}}
  for(let i=0;i<9;i++){let r=scale*(.07+rand(x,y,i+8)*.10);el(px+(rand(x,y,i+3)-.5)*scale*.9,py+(rand(y,x,i+5)-.5)*scale*.42,r,r*.55,mood.plant[i%3])}
  if(room.theme==='orchard'&&rand(x,y,22)>.33){
   let [u,v]=P(x,y,1.05),s=scale;line([[u,v],[u+s*.035,v-s*.53]],'#5d6743',s*.065);
   for(let i=0;i<7;i++){const a=i*TAU/7,rad=s*.21,xx=u+Math.cos(a)*rad,yy=v-s*.43+Math.sin(a)*rad*.52;el(xx,yy,s*.19,s*.16,mood.plant[(i+1)%3]);if(i%2===0)el(xx+s*.05,yy-s*.02,s*.035,s*.039,'#dfb271')}
  }else if(room.theme==='stars'&&rand(x,y,22)>.5){const [u,v]=P(x,y,1.03);const s=scale;line([[u-s*.21,v],[u-s*.13,v-s*.35],[u+s*.15,v-s*.45],[u+s*.25,v-s*.18]],'#e2d4aa',s*.025);for(const [a,b] of [[-.21,0],[-.13,-.35],[.15,-.45],[.25,-.18]])el(u+a*s,v+b*s,s*.035,s*.035,'#f2e3b9')}
  else if(room.theme==='echo'&&rand(x,y,22)>.67){box(x,y,.96,.22,.22,.28,['#e4cda4','#967f62','#776450']);box(x,y,1.24,.36,.36,.09,['#ebd4ac','#b6a080','#9a866b'])}
  else if(rand(x,y,22)>.45)plant(x+.1,y-.16,1.02);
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
 // Draw dark undersides with individually hanging weathered blocks.
 for(let k=0;k<2;k++){
  const xo=k?ox:0,yo=k?oy:0,m=maps[k],tiles=[];
  m.forEach((row,y)=>[...row].forEach((kind,x)=>{if(kind!=='~'&&kind!==' ')tiles.push({x,y,kind})}));
  tiles.sort((a,b)=>a.x+a.y-b.x-b.y);
  // Cliffs under edges: differing depths, not one flat slab.
  for(const t of tiles){if(t.y===m.length-1||t.x===m[0].length-1||m[t.y+1]?.[t.x]==='~'||m[t.y]?.[t.x+1]==='~'){let xx=t.x+xo,yy=t.y+yo,h=.5+rand(xx,yy,5)*.75;box(xx,yy,-.43-h,.92,.92,h,[mood.sides[k][0],mood.sides[k][1],mood.land[3]],false);if(rand(xx,yy,4)>.5)box(xx-.08,yy+.05,-.55-h,.6,.62,.15,[mood.sides[k][1],mood.land[3],mood.land[3]],false);
   if(room.theme==='water'&&rand(xx,yy,21)>.67){let p=P(xx+.18,yy+.48,-.07),bottom=P(xx+.18,yy+.48,-1.45);let g=c.createLinearGradient(p[0],p[1],bottom[0],bottom[1]);g.addColorStop(0,'#c3e5df99');g.addColorStop(1,'#97ddda00');line([p,bottom],g,scale*.15);for(let j=0;j<3;j++){let f=(time*.5+j/3)%1;el(p[0]+Math.sin(j)*scale*.045,p[1]+(bottom[1]-p[1])*f,scale*.018,scale*.065,'#e0f7e0a0')}}}}
 }
 // The same destination, physically connected by two light conduits.
 function conduit(x,y,lit){
  let a=P(x,y,.32),b=P(gap.x,gap.y,.16),mid=[a[0]*.52+b[0]*.48,Math.min(a[1],b[1])+scale*.55];
  c.save();c.globalAlpha=lit?.95:.39;c.lineWidth=scale*.10;c.strokeStyle=lit?'#d6edbc':'#8aad9b';c.shadowColor='#d3e8b1';c.shadowBlur=lit?scale*.3:0;
  c.beginPath();c.moveTo(...a);c.quadraticCurveTo(mid[0],mid[1],b[0],b[1]);c.stroke();c.restore();
 }
 const v0=view[0],v1=view[1];
 const dock=i=>maps[i][Math.round(view[i].y)]?.[Math.round(view[i].x)]==='G'&&!view[i].moving;
 for(let i=0;i<2;i++){let m=maps[i];let gy=m.findIndex(r=>r.includes('G')),gx=m[gy].indexOf('G');conduit(gx+(i?ox:0),gy+(i?oy:0),dock(i))}
 // Build tile tops first, then walls/props/characters with depth ordering.
 for(let k=0;k<2;k++){
 const xo=k?ox:0,yo=k?oy:0,m=maps[k];const ts=[];
 m.forEach((row,y)=>[...row].forEach((kind,x)=>{if(kind!=='~'&&kind!==' ')ts.push({x:x+xo,y:y+yo,lx:x,ly:y,kind})}));
 ts.sort((a,b)=>a.x+a.y-b.x-b.y);
 for(const t of ts)ground(t.x,t.y,t.kind,k);
 const objects=ts.filter(t=>t.kind!=='S'&&t.kind!=='.').map(t=>({...t,type:t.kind}));
 for(const t of ts){if(t.kind==='.'&&rand(t.x,t.y,11)>.84&&(t.lx===0||t.ly===m.length-1))objects.push({...t,type:'plant',x:t.x-.27,y:t.y+.27})}
 const av={x:view[k].x+xo,y:view[k].y+yo,type:'avatar',v:{...view[k],rise:['P','R','G','O'].includes(m[Math.round(view[k].y)]?.[Math.round(view[k].x)])?.23:0}};
 if(!options.open||options.openProgress<.55)objects.push(av);
 objects.sort((a,b)=>a.x+a.y-b.x-b.y);
 function obstructs(o){return (o.x+o.y)>(av.x+av.y)+.05&&(o.x+o.y)<(av.x+av.y)+2.05&&Math.abs((o.x-o.y)-(av.x-av.y))<1.05}
 for(const o of objects){if(o.type==='#'){c.save();if(!options.open){
  const behind=objects.some(t=>'PRGO'.includes(t.type)&&o.x+o.y>t.x+t.y&&o.x+o.y<t.x+t.y+2.1&&Math.abs((o.x-o.y)-(t.x-t.y))<1.05);
  if(obstructs(o)||behind)c.globalAlpha=.30;
 }root(o.x,o.y);c.restore()}else if(o.type==='P')phaseCrystal(o.x,o.y);else if(o.type==='R')lantern(o.x,o.y,!!view[k].record&&Math.abs(o.x-av.x)<.2&&Math.abs(o.y-av.y)<.2);else if(o.type==='G')port(o.x,o.y,dock(k));else if(o.type==='O')foldGate(o.x,o.y,!!view[k].fold&&Math.abs(o.x-av.x)<.2&&Math.abs(o.y-av.y)<.2);else if('<>^v'.includes(o.type))windLift(o.x,o.y,o.type,Math.abs(o.x-av.x)<.3&&Math.abs(o.y-av.y)<.3);else if(o.type==='plant')plant(o.x,o.y);else if(o.type==='avatar'){c.save();c.globalAlpha=o.v.alpha??1;avatar(o.x,o.y,o.v,k);c.restore()}}
 // Lift controls remain identifiable even behind a foreground ruin.
 for(const lift of objects.filter(o=>o.type.length===1&&'<>^v'.includes(o.type))){
  if(objects.some(o=>o.type==='#'&&o.x+o.y>lift.x+lift.y&&o.x+o.y<lift.x+lift.y+2.1&&Math.abs((o.x-o.y)-(lift.x-lift.y))<1.05)){
   const [u,v]=P(lift.x,lift.y,1.0),[a,b]=({'<':[-1,0],'>':[1,0],'^':[0,-1],'v':[0,1]})[lift.type],s=scale;
   el(u,v,s*.21,s*.18,'#41666be0');const ax=(a-b),ay=(a+b)*.46,n=Math.hypot(ax,ay),dx=ax/n*s*.129,dy=ay/n*s*.129;
   line([[u-dx,v-dy],[u+dx,v+dy]],'#e3edd2',s*.036);
   line([[u+dx*.15-dy*.55,v+dy*.15+dx*.55],[u+dx,v+dy],[u+dx*.15+dy*.55,v+dy*.15-dx*.55]],'#e3edd2',s*.036);
  }
 }
 // A gentle translucent silhouette preserves control visibility through nearby
 // foreground walls without removing the depth and occlusion of the scene.
 if(!options.open&&objects.some(o=>o.type==='#'&&obstructs(o))){
  c.save();c.globalAlpha=.6;avatar(av.x,av.y,av.v,k);c.restore();
 }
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
 // The door is always the same object, at a real exit platform.
 const q=P(gap.x,gap.y,.14),s=scale;
 box(gap.x,gap.y,-.9,1.65,1.58,.9,['#a4a99b','#4c6b68','#405b5e']);
 box(gap.x,gap.y,0,1.40,1.33,.12,['#b8bca9','#768b7e','#5f796e']);
 box(gap.x,gap.y,.12,1.22,1.18,.12,['#c6c6ad','#869785','#6c8376']);
 let [dx,dy]=P(gap.x,gap.y,.24),r=s*.49,base=dy-s*.04,top=base-s*1.35;
 function arch(w,fill){c.beginPath();c.moveTo(dx-w,base);c.lineTo(dx-w,top+w);c.arc(dx,top+w,w,Math.PI,0);c.lineTo(dx+w,base);c.closePath();c.fillStyle=fill;c.fill()}
 c.shadowColor='#0a2631';c.shadowBlur=s*.16;arch(r*1.26,'#41595e');c.shadowBlur=0;arch(r*1.13,'#b4a183');arch(r,'#d5b784');arch(r*.86,options.open?'#e7f7c0':'#344c51');
 if(options.open){c.shadowColor='#f5e8b4';c.shadowBlur=s*.4;arch(r*.77,'#eff5c3');c.shadowBlur=0;el(dx,base-s*.04,s*.5,s*.16,'#f9f8c54f')}else{
  for(let i=-2;i<=2;i++){let u=dx+i*r*.27;line([[u,base-s*.015],[u,top+r+Math.abs(i)*s*.05]],'#526d6b',s*.018)}
  line([[dx,base],[dx,top+s*.1]],'#182d39',s*.027);el(dx-r*.15,base-s*.53,s*.044,s*.047,'#e7c177');el(dx+r*.15,base-s*.53,s*.044,s*.047,'#e7c177')
 }
 el(dx,top-s*.025,s*.07,s*.07,'#c5d7a5');
 if(options.open){for(let j=0;j<20;j++){const a=j*TAU/20+time*.4,r=(.2+options.openProgress)*scale*(.5+rand(j,2));const px=dx+Math.cos(a)*r,py=base-scale*.66+Math.sin(a)*r*.65;el(px,py,scale*.024,scale*.024,'#f8edb5bc')}}
 if(options.open&&options.openProgress>.55){c.save();c.globalAlpha=Math.min(1,(options.openProgress-.55)*6);avatar(gap.x+.10,gap.y+.10,{phase:1,record:0,hop:0,rise:.25,moving:false},0);c.restore()}
}
