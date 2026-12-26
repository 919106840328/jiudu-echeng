// Standalone browser regression. Enter the first chain on foot. The second
// fixture starts in the wharf, then all the street changes use real keys.
const assert=require('node:assert/strict');
module.exports=async function crossroads({ev,key,page,flags,snap}){
  const wait=(check,arg)=>page.waitForFunction(check,arg,{timeout:4800});
  const hold=async(k,check,arg)=>{
    await page.keyboard.down(k);
    try{await wait(check,arg)}finally{await page.keyboard.up(k)}
  };
  const go=async(k,to)=>{
    const from=await ev(()=>city.place);
    await hold(k,id=>city.place!==id,from);
    assert.equal(await ev(()=>city.place),to,k+' from '+from+' should lead to '+to);
  };
  const shot=async(name,delay=80)=>{if(flags.has('--capture'))await snap(name,delay)};
  const anchored=()=>ev(()=>{const q=doors.find(n=>n.id==='qi');return [q.x,q.y]});
  await wait(()=>city.fade<=0);
  await go('w','alley');await go('w','red');await go('s','alley');await go('s','street');
  await go('s','pier');await go('w','street');
  await ev(()=>{townPlay.start();streetFight.enter('wharf')});
  await hold('d',()=>player.x>=518);
  await go('w','foodlane');await go('w','market');await go('w','tower');
  await go('s','market');await go('s','foodlane');await go('s','wharf');
  await ev(()=>townPlay.start());
  await wait(()=>city.fade<=0);
  const baseline=await anchored();
  await hold('d',()=>player.x>=606);
  await shot('fixed-standing');
  assert.deepEqual(await anchored(),baseline);
  await key('e');await wait(()=>city.layer==='talk');await shot('fixed-speaking',370);
  assert.deepEqual(await anchored(),baseline);
  await key('k');await wait(()=>city.layer==='world');
  await ev(()=>{
    collectDrop({kind:'yuan',yuan:8});
    settle('街斗',0,expGoal());
  });
  await wait(()=>city.levelRise>0&&city.levelRise<1.45);
  assert(await ev(()=>db.level===2&&db.coins===54&&db.points===6&&!document.querySelector('#dispatches')));
  await shot('level-arrow');
  await wait(()=>city.levelRise===0);
  await key('j');await wait(()=>doors.find(n=>n.id==='qi').veil>.8);
  await shot('fixed-combat',45);assert.deepEqual(await anchored(),baseline);
  console.log('OK · both vertical routes in reverse, stable NPC, E conversation, fading under attack, XP with only the level mark');
};
