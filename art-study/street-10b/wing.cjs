const probe=require('./probe.cjs');
probe(async({ev,snap,key,assert,advance,down,up})=>{
  const step=n=>ev('(()=>{for(let i=0;i<'+n+';i++)tick(1/60);draw()})()');
  for(const zone of [5,3,1]){
    await key(String(zone));await step(8);await key('j');
    const id=await ev('yard.round');assert.equal(id,zone===5?4:1);
    const result=await ev('(()=>{for(let i=0;i<400;i++){tick(1/60);if(foes.some(f=>f.crew10?.post==="feint")){draw();return [i,foes.map(f=>f.role10+":"+f.crew10?.post)]}}return null})()');
    console.log('feint',zone,result);
    if(zone===5)assert(result,'Bridge feint not started');if(!result)continue;
    await step(16);await snap('feint'+zone);
    const rear=await ev('(()=>{for(let i=0;i<140;i++){tick(1/60);if(foes.some(f=>f.a?.ambush10)){draw();return [i,foes.filter(f=>f.a).map(f=>[f.role10,f.a.id10]),player.hp]}}return null})()');
    console.log('rear',zone,rear);
    if(zone===5){assert(rear&&rear[1].length===1&&rear[2]===66);await step(23);await snap('rear5')}
  }
  await key('5');await step(4);await key('j');
  const many=await ev('(()=>{let max=0;for(let i=0;i<1250&&player.hp>0;i++){tick(1/60);max=Math.max(max,foes.filter(f=>f.a?.crew10&&!f.a.did).length)}return max})()');
  assert.equal(many,1);console.log('PASS simultaneous positioning, 1 real attacker');
},{offline:process.argv.includes('--offline')}).catch(e=>{console.error(e);process.exitCode=1});
