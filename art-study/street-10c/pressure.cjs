'use strict';
// No changes to resources, buttons or actors. One deliberately poor input
// policy, held J and no aiming, to compare versions of the starting bouts.
const probe=require('./probe.cjs');
probe(async({ev,advance,down,up,key,assert,snap})=>{
 await advance(14); await snap('street');await key('m');await snap('menu'); await key('e');
 for(const i of [0,1]){
 if(i)await key('b');
 for(const id of [1,2,3]){
   await key(String(id));await advance(5);await key('e');await down('j');
   const s=await ev(`(()=>{
      const hp=player.hp,seen=new Set(),hurt=new Set(),total=foes.length;
      const start=foes.reduce((s,f)=>s+f.hp,0);
      let t=0,peak=0,score=0,life=hp;
      for(;t<600&&player.hp>0&&mode==='play'&&yard.stage==='fight';t++){
        window.stepT+=1000/60;
        for(const fn of queueFrames.splice(0))fn(window.stepT);
        const a=foes.filter(f=>!f.dying&&f.a);
        for(const f of a)seen.add(f.a);
        peak=Math.max(peak,a.length);
        if(player.hp<life)hurt.add(t);
        life=player.hp;
        score=Math.max(score,start-foes.reduce((v,f)=>v+Math.max(0,f.hp),0));
      }
      return {sec:+(t/60).toFixed(2),wave:total,response:seen.size,peak,received:hurt.size,taken:hp-player.hp,removed:score,enemyLife:start,won:yard.stage!=="fight",eff:forge.modern(),events:streetStall.state.aiEvents.map(e=>e.kind)};
   })()`);
   await up('j');assert(s.sec>0);assert.equal(s.eff,!i);assert.equal(s.wave,id===1?1:2);
   if(id===1)assert(s.won&&!s.received,'The first opponent should still be approachable');
   if(id===2)assert(i?s.won&&!s.received:s.received>0,'Second wave must distinguish the two tactics');
   if(!i&&id===3)assert(s.events.includes('take')&&s.received>0,'Uncontested bench');
   console.log(id,JSON.stringify(s));
 }
 }
},{offline:process.argv.includes("--offline"),w:960,h:540}).catch(e=>{console.error(e.message);process.exitCode=1});
