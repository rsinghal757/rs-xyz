// Each row is a walkable track, read left to right. A | marks a split's
// landing with a short spur behind it. Dots are stones, ~ is open sky,
// P/R are crystal/lantern, O is a paired fold, < and > are wind lifts.
// The glyphs describe terrain, never a prescribed input sequence.
export const pair=(a,b,port='',bridge='..')=>({a,b,port,bridge});
export const nest=(upper,lower,port='')=>({upper,lower,port});
export const inner=(a,b,tail='',port='',lead='..')=>({a,b,tail,port,lead});
export const fan=(a,b,output='both',u='...',v='...',lead='..')=>({a,b,output,u,v,lead});
export const loss=(upper,lower,weight)=>({upper,lower,weight});

export function circuit(name,theme,...stages){
 const paths={},joins={},goals=[];
 let n=0,x=0,center=0,maxPaths=2;
 const make=(from,to,lanes,row='',extra={})=>{
  const [before,after]=row.includes('|')?row.split('|'):['',row];
  if(after.length>=to-from)throw Error(name+' long track '+row);
  const id=n?'track'+n:'intro';n++;
  const p=paths[id]={from:from-before.length,entry:from,to,lanes,theme,...extra};
  const marks={gaps:'~',phase:'P',record:'R',fold:'O',left:'<',right:'>'};
  for(const [key,ch] of Object.entries(marks)){
   const xs=[...before+'.'+after].flatMap((c,i)=>c===ch?[p.from+i]:[]);
   if(xs.length)p[key]=xs;
  }
  if(p.fold&&p.fold.length!==2)throw Error(name+' unpaired fold');
  if(p.finish)goals.push(id);
  return id;
 };
 const len=row=>row.split('|').at(-1).length+1;
 const branches=(entry,from,to,y,a,b,span)=>{
  const ids=[a,b].map((s,i)=>{
   const sign=i?1:-1;
   return make(from,to,[y+sign*(s.includes('|')?span:.5),y+sign*span,y+sign*.5],s,{deck:i});
  });
  paths[entry].split=ids;
  return ids;
 };
 const join=(parents,next,port='',y=0)=>{
  const id='j'+Object.keys(joins).length;
  for(const p of parents)paths[p].join=id;
  if(!port){joins[id]={parents,next};return}
  const end=paths[parents[0]].to;
  let outputs=next;
  if(typeof next==='string'){
   const d=port==='+'?1:-1,dead=make(end,end+3,[y+d*.5,y+d*1.9,y+d*1.9],'',{deadEnd:true});
   outputs=port==='+'?{plus:next,minus:dead}:{plus:dead,minus:next};
  }
  for(const [sign,p] of Object.entries(outputs))paths[p].port=sign;
  joins[id]={parents,outputs};
 };
 let entrance=make(0,2,[0,0]);x=2;
 const last=stages.at(-1);
 for(const stage of stages){
  if(stage.weight){
   const dual=!!stage.lower;
   if(dual)maxPaths=2+Number(typeof stage.upper!=='string')+Number(typeof stage.lower!=='string');
   const arms=dual?[stage.upper,stage.lower]:[stage.upper],root=[];
   for(const [k,arm] of arms.entries()){
    const d=k?1:-1,y=dual?d*2.25:0,span=dual?1.43:1.9;
    if(typeof arm==='string'){
     root.push(make(x,x+len(arm),[d*.5,y,y],arm,{finish:true,deck:k}));continue;
    }
    const {a,b,output,u,v,lead}=arm;
    const from=dual?x+len(lead):x,to=from+Math.max(len(a),len(b));
    const seed=dual?make(x,from,[a.includes('|')||b.includes('|')?y:d*.55,y],lead,{deck:k}):entrance;
    root.push(seed);
    const inputs=branches(seed,from,to,y,a,b,span);
    if(output==='+'||output==='-'){
     const side=output==='+'?-1:1;
     const target=make(to,to+len(u),[y+side*.5,y+side*span,y+side*span],u,{finish:true});
     join(inputs,target,output,y);
    }else{
     const both=output==='both',end=to+Math.max(len(u),len(v));
     const [plus,minus]=[u,v].map((s,i)=>{
      const side=i?1:-1;
      return make(to,end,[y+side*.5,y+side*span,y+side*(both?span:.5)],s,{finish:both,deck:i});
     });
     join(inputs,{plus,minus},'both',y);
     if(!both){
      const side=output==='echo+'?-1:1;
      const target=make(end,end+3,[y+side*.5,y+side*span,y+side*span],'',{finish:true});
      join([plus,minus],target,output.at(-1),y);
     }
    }
   }
   if(dual)paths[entrance].split=root;
   break;
  }
  let parents;
  const {upper,lower,port}=stage;
  if(upper!==undefined){
   maxPaths=Math.max(maxPaths,2+Number(typeof upper!=='string')+Number(typeof lower!=='string'));
   const size=s=>typeof s==='string'?len(s):len(s.lead)+Math.max(len(s.a),len(s.b))+len(s.tail);
   const end=x+Math.max(size(upper),size(lower)),root=[];
   parents=[upper,lower].map((s,i)=>{
    const d=i?1:-1,y=center+d*2.25;
    if(typeof s==='string'){
     const id=make(x,end,[center+d*.5,y,center+d*.55],s,{deck:i});
     root.push(id);return id;
    }
    const from=x+len(s.lead),to=from+Math.max(len(s.a),len(s.b));
    const overhang=s.a.includes('|')||s.b.includes('|');
    const lead=make(x,from,[overhang?y:center+d*.55,y],s.lead,{deck:i});
    root.push(lead);
    const pair=branches(lead,from,to,y,s.a,s.b,overhang?1.2:1.45);
    const tail=make(to,end,[y+(s.port==='+'?-.5:s.port==='-'?.5:0),y,center+d*.55],s.tail,{deck:i});
    join(pair,tail,s.port,y);return tail;
   });
   paths[entrance].split=root;x=end;
  }else{
   const end=x+Math.max(len(stage.a),len(stage.b));
   parents=branches(entrance,x,end,center,stage.a,stage.b,1.85);x=end;
  }
  const bridge=stage.bridge??'..',end=x+len(bridge),d=port==='+'?-1:port==='-'?1:0;
  const y=d*1.4;
  entrance=make(x,end,[center+d*.5,center+d*1.45,y],bridge,{finish:stage===last});
  join(parents,entrance,port,center);
  center=y;x=end;
 }
 return {name,theme,paths,joins,maxPaths,maze:Object.values(joins).some(j=>j.outputs),
  ...(last.weight?{loss:true,goals,minimumWeight:last.weight,maximumWeight:last.weight}:{})};
}
