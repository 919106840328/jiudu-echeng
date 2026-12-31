'use strict';
// Browser integration: operate only via the controls, never change the scenario.
const probe=require('./probe.cjs');
const offline=process.argv.includes('--offline');
async function run(){
  await probe(async({ev,key,advance,down,up,assert,snap})=>{
    await key('1');await advance(8);
    await key('i');await advance(60);
    assert.equal(await ev('flask.visual.doses'),1);
    await key('m');const t=await ev('live');await advance(60);
    assert.equal(await ev('live'),t);
    await key('e');await key('h');assert.equal(await ev('db.inner'),1);
    await key('h');await key('h');
    await key('v');await key('f');await key('n');
    assert(await ev('!forge.digits() && yard.slow && !forge.foley()'));
    await key('f');await key('n');await key('v');
    await key('r');await advance(10);assert.equal(await ev('flask.visual.doses'),2);
    await key('e');
    const held=new Set(), wins=new Set();
    // Stay on the target's row and step up after knockback. Release keys on a break.
    for(let n=0;n<250;n++){
      const [i,stage,hp,dx,dy,dir]=await ev(`(()=>{
        const f=foes.filter(f=>f.hp>0).sort((a,b)=>Math.abs(a.x-player.x)-Math.abs(b.x-player.x))[0];
        return [yard.round,yard.stage,player.hp,f?f.x-player.x:0,f?f.y-player.y:0,player.dir]
      })()`);
      assert(hp>0,'knocked out in round '+i);
      if(stage==='between')wins.add(i);
      if(stage==='done')break;
      const next=new Set();
      if(stage==='fight'){
        if(Math.abs(dx)>50||dx*dir<0)next.add(dx>0?'d':'a');
        if(Math.abs(dy)>12)next.add(dy>0?'s':'w');
        next.add('j');
      }
      for(const k of held)if(!next.has(k)){await up(k);held.delete(k)}
      for(const k of next)if(!held.has(k)){await down(k);held.add(k)}
      await advance(9);
    }
    assert.deepEqual([...wins],[1,2,3]);
    assert.equal(await ev('yard.stage'),'done');await snap('finish');
    await key('j');await advance(4);assert(await ev('yard.round===1&&yard.stage==="fight"'));
    console.log('Three rounds, return to start, switches, flask and pause OK');
  },{offline,w:960,h:540});
  await probe(async({page,ev,advance,assert,snap})=>{
    await page.locator('#tKeyJ').tap();await advance(5);
    assert(await ev('yard.stage==="fight" && !!player.a'));
    await page.locator('[data-do=yardBook]').tap();await advance(5);await snap('touch');
    await page.locator('[data-do=yard3]').tap();await advance(8);
    assert(await ev('yard.round===3&&mode==="play"'));
    console.log('Touch opening punch and round select OK');
  },{offline,touch:true,soft:true,w:844,h:390});
}
run().catch(e=>{console.error(e);process.exitCode=1});
