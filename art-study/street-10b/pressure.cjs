'use strict';
// No changes to resources, buttons or actors. One deliberately poor input
// policy, held J and no aiming, to compare versions of the starting bouts.
const probe=require('./probe.cjs');
probe(async({ev,advance,down,up,key,assert})=>{
 for(const id of [1,2,3,5,4]){
   await key(String(id));await advance(5);await key('j');await down('j');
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
      return {sec:+(t/60).toFixed(2),wave:total,response:seen.size,peak,received:hurt.size,taken:hp-player.hp,removed:score,enemyLife:start,won:yard.wins};
   })()`);
   await up('j');assert(s.sec>0);console.log(id,JSON.stringify(s));
 }
},{offline:true,w:960,h:540}).catch(e=>{console.error(e.message);process.exitCode=1});
