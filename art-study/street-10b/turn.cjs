'use strict';
const probe=require('./probe.cjs');
probe(async({ev,key,snap,down,up,assert,advance})=>{
 const sim=n=>ev('(()=>{for(let i=0;i<'+n+';i++)tick(1/60);draw()})()');
 const trace=()=>ev('(()=>{const s=streetStall.state;if(!s.carry)return [null,0,s.thrown[0]?.vx]; const a=player.a?.prop71?player.a:null;const r=furniture71.furnish10.path(player,a,s.carry);return [Math.round(r.center[0]*r.side10),r.visible,s.carry.kind]})()');
 await key('m');await key('t');await key('e');
 for(const obj of ['chair','table']){
  for(const quick of [false,true]){
   await key('1');await advance(4);const dir=obj==='table'?'d':'a';
   if(dir==='d'){await down('w');await down('a');await sim(10);await up('w');await up('a')}
   await key('l');await sim(quick?5:30);await down(dir);
   if(quick)await key('k');
   const history=[];
   for(let i=0;i<(quick?43:18);i++){
     await sim(1);const [x,visible,name]=await trace();
     if(x===null){assert((dir==='d'?name>0:name<0),'release direction');break}
     if(visible)history.push(x);
     if(!quick&&[2,5,6,8,11].includes(i))await snap(obj+'Turn'+i);
   }
   await up(dir);
   console.log(obj,quick?'quick reversal':'walk',history);
   if(!quick){
     assert(history[0]*history.at(-1)<0);
     assert(Math.max(...history.map((x,i)=>i?Math.abs(x-history[i-1]):0))<19);
     await key('Space');await sim(26);
     assert(await ev('!streetStall.state.carry && !player.a'));
   }
  }
 }
 await key('m');await key('t');await key('e');
 await key('1');await sim(5);
 await down('w');await down('a');await sim(10);await up('w');await up('a');await key('l');await sim(32);
 await down('d');await key('k');await up('d');await sim(17);await key('j');await sim(17);await snap('tableForward');
 console.log('cross table',await ev('[yard.stage,foes[0]?.hp,foes[0]?.max,player.a?.kind,player.a?.fist10?.n]'));
 assert(await ev('yard.stage==="fight"&&foes[0].hp<foes[0].max&&player.a?.fist10?.n===0'));
 console.log('PASS pivot, immediate reversal, set down, table hit and follow-up J');
},{offline:true}).catch(e=>{console.error(e);process.exitCode=1});
