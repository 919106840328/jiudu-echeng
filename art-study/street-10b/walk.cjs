'use strict';
// Attack, drink and move through the same input handlers used by a player. Only advance time and observe state.
const probe=require('./probe.cjs');
probe(async({ev,key,snap,down,up,assert,advance})=>{
 const sim=n=>ev('(()=>{for(let i=0;i<'+n+';i++){tick(1/60);if(i%12===0)draw()}draw()})()');
 const state=()=>ev('(()=>{const p=player,s=flask.visual,f=foes.filter(f=>f.hp>0&&!f.dying&&!yard.submerged(f)).sort((a,b)=>Math.hypot(a.x-p.x,a.y-p.y)-Math.hypot(b.x-p.x,b.y-p.y))[0];return {hp:p.hp,qi:p.qi,form:db.inner,dir:p.dir,ready:!p.a&&!p.stun&&!flask.drinking,doses:s.doses,debt:s.debt,dx:f&&f.x-p.x,dy:f&&f.y-p.y,wins:yard.wins,stage:yard.stage,round:yard.round,left:foes.map(f=>f.role10+" "+f.hp)}})()');
 const superMove=async()=>{await down('l');await key('k');await up('l')};
 for(const n of [1,2,3]){
   await key(String(n));await sim(5);if(n>1)await key('h');
   await key('i');await sim(52);await key('j');
   await sim(n===2?64:78);
   await superMove();await sim(111);
   let won=0;
   for(let i=0;i<320;i++){
     const s=await state();
     if(!s.hp)break;
     if(s.stage==='between'){
       won=s.wins;console.log('cleared',n,'form',s.form,'round',won,'hp',s.hp,'debt',Math.round(s.debt));
       await sim(158);if(won===1)await snap('entrance'+n);
       await sim(80);const next=await state();
       assert(next.stage==='fight'&&next.round===won+1);
       if(won>=2)break;continue;
     }
     if(!s.dx&&s.dx!==0){await sim(9);continue}
     const x=Math.abs(s.dx),y=Math.abs(s.dy);
     if(s.hp<=65&&s.doses&&s.ready&&(x>93||y>48)){
       await key('i');await sim(50);continue;
     }
     if(x<84&&y<27&&s.dir*s.dx>0&&s.ready&&s.qi>=168){await superMove();await sim(74);continue}
     const keys=[];
     if(x>59||s.dx*s.dir<0)keys.push(s.dx>0?'d':'a');
     if(y>19)keys.push(s.dy>0?'s':'w');
     if(x<96&&y<38)keys.push(i%4===0?'k':'j');
     for(const k of keys)await down(k);
     await sim(11);
     for(const k of keys)await up(k);
   }
   console.log('street',n,'wins',won,await state());await snap('round'+n);
   assert(won>0,'normal keyboard clear '+n);
 }
 await key('4');await sim(6);await key('j');await down('d');await sim(26);await up('d');await down('j');await advance(92);await up('j');
 console.log('master',await ev('[player.hp,foes[0]?.hp,foes[0]?.master10?.lastCast,foes[0]?.master10?.casts]'));
 await snap('held-j');await key('1');await advance(16);await snap('start');await key('m');await snap('quick');
},{offline:process.argv.includes('--offline')}).catch(e=>{console.error(e);process.exitCode=1});
