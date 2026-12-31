'use strict';
// Real keyboard inputs. Advance scene time without moving the actors by hand.
const probe=require('./probe.cjs');
probe(async({ev,key,down,up,advance,snap,assert})=>{
  const battle=async i=>{await key(String(i));await advance(8);await key('e')};
  const until=async(expr,n=150)=>{
    const ticks=await ev(`(()=>{let i=0;for(;i<${n}&&!(${expr});i++){
      stepT+=1000/60;for(const fn of queueFrames.splice(0))fn(stepT);
    }return i})()`);
    assert(ticks<n,'Timed out waiting for '+expr);
  };
  const grip=async()=>{
    await until("foes[0]?.weight10c?.type==='gut'");
    await up('j');assert(Math.abs(await ev('foes[0].vx'))<=14);
    await advance(7);await snap('gut');await key('l');await advance(17);
    assert(await ev('!!adventureGrip.grip'));
  };
  await battle(1);await until('foes[0].x-player.x<74',45);await down('j');
  await until("foes[0]?.weight10c?.type==='face'");
  assert(Math.abs(await ev('foes[0].vx'))>14);
  await advance(4);await snap('face');await grip();await snap('grip');

  await battle(2);await down('j');await grip();
  const before=await ev('foes.map(f=>f.hp)');
  await down('d');await key('k');await up('d');await advance(35);
  const after=await ev('foes.map(f=>f.hp)');
  assert.equal(after.length,2);assert(after.every((hp,i)=>hp<before[i]));
  assert(await ev('foes.every(f=>f.stun>0)&&!adventureGrip.grip'));
  await snap('crash');

  await battle(3);await advance(5);await key('l');await key('k');
  await advance(33);await snap('throw');await advance(37);
  const events=await ev('streetStall.state.aiEvents.map(a=>a.kind)');
  assert(events.includes('reach')&&events.includes('interrupted')&&!events.includes('take'));
  await battle(2);const life=await ev('player.hp');await down('j');
  await until("foes.some(f=>f.a?.waist10&&!f.a.did)");await up('j');
  await advance(15);await snap('point');await down('w');await advance(22);
  await up('w');await advance(12);assert.equal(await ev('player.hp'),life);
  await battle(1);await until("foes[0]?.a?.id10==='lead'",85);
  await advance(3);await key('j');await advance(9);await snap('guard');
  assert(await ev("foes[0].a?.blocked10&&foes[0].weight10c?.type==='guard'&&foes[0].hp===foes[0].max"));
  await battle(3);await advance(58);await snap('reach');await advance(30);await snap('taken');
  console.log('Face, gut, grip, two-target throw, chair interrupt, sidestep and block OK');
},{offline:process.argv.includes('--offline'),w:1152,h:648}).catch(e=>{console.error(e);process.exitCode=1});
