'use strict';
// Test actual L release events and the in-game repeat driver in the shipped adventure.
require('./browser-core.cjs')(async({page,press,ev,freezeFrame,snap,assert})=>{
  for(const k of ['e','e','Escape'])await press(k);
  await freezeFrame();
  assert(await ev("mode==='play' && zone==='street'"));
  const tick=n=>ev('advanceTicks('+n+');draw();true');
  const set=async (x,y,dir,school=0,arrival=0)=>{
    await ev(`db.inner=${school};db.schools[db.inner]=true;
    travel('street',0,true);foes=[];nextSpawn=nextCar=Infinity;vehicle=null;advanceTicks(27);
    Object.assign(player,{x:${x},y:${y},dir:${dir}});cam=camY=0;
    if(${arrival})Object.assign(spawn('paper',player.x+${arrival},player.y),{hp:320,max:320,cd:12});draw();true`);
  };
  for(const kind of ['chair','table','bench']){
    const [x,y,d]=kind==='table'?[440,408,-1]:kind==='chair'?[466,426,1]:[644,426,1];
    await set(x,y,d,0,191);
    await press('l');await page.keyboard.down('d');await press('k');await page.keyboard.up('d');
    assert.equal(await ev('streetStall.state.carry?.kind'),kind);
    await tick(kind==='table'?31:13);await snap('motion-'+kind);
    const release=await ev('(()=>{for(let i=0;i<40;i++){advanceTicks(1);const o=streetStall.state.events.find(e=>e.kind==="throw");if(o)return o.x-player.x}return 0})()');
    assert(release>0);await press('j');await tick(20);
    assert(await ev('player.a?.fist10?.n===0 && !streetStall.state.carry && foes[0].hp<320'));
    await tick(30);assert(await ev('!player.a && !moves.length'));
  }
  for(let i=0;i<3;i++){
    await set(464,400,1,i,54);
    await page.keyboard.down('j');
    const input=await ev(`(()=>{let last=null,rows=[],gaps=0,hit=[],at=performance.now();then=at;accum=0;
      for(let n=0;n<95;n++){
        frame(at+(n+1)*1000/60);const a=player.a;
        if(a!==last){if(!a&&rows.length&&rows.length<3)gaps++;last=a;
          if(a?.fist10)rows.push([n,a.fist10.style,a.fist10.n]);
        }
        if(a?.fist10?.sounded&&!hit.some(r=>r[0]===a.fist10.n))hit.push([a.fist10.n,Math.round(freeze*1000),Math.round(foes[0].stun*1000),Math.round(foes[0].vx)]);
        if(hit.length===3||rows.length>3)break;
      }
      draw();return {rows,gaps,hit};
    })()`);
    await page.keyboard.up('j');console.log('school',i,JSON.stringify(input));
    assert.deepEqual(input.rows.map(r=>r.slice(1)),[[i,0],[i,1],[i,2]]);assert.equal(input.gaps,0);
    assert.equal(input.hit.length,3);await snap('motion-combo'+i);
  }
  console.log('PASS direction change, throw, hit, one follow-up punch and three held-J routes.');
}).catch(e=>{console.error(e);process.exitCode=1});
