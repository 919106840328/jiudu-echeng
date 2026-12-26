// Optional focused checks in an isolated browser profile.
const assert=require('node:assert/strict');
module.exports=async function details({ev,snap,key,flags,page,pause}){
  if(flags.has('--comfort')){
    assert(await ev(()=>softMotion&&document.body.classList.contains('lowMotion')));
    await key('e');
    assert(await ev(()=>city.layer==='talk'&&city.dialog.shown===city.dialog.line.text.length));
    await key('k');await key('m');await key('e');
    const click=(i,d)=>page.locator('[data-row="'+i+'"] [data-adjust="'+d+'"]').click();
    await click(2,1);await click(0,1);await click(0,1);
    assert.deepEqual(await ev(()=>city.page.allocate),[2,0,1,0,0,0]);
    await click(4,1);
    assert(await ev(()=>city.page.pos===4&&document.querySelector('[data-row="4"]').getAttribute('aria-pressed')==='true'
      &&!document.getElementById('folioMessage').hidden&&getComputedStyle(document.querySelector('.colophon span')).visibility==='hidden'));
    await snap('full-stats');
    await click(2,-1);await key('k');assert(await ev(()=>db.points===3&&db.stat.every(v=>!v)));
    await key('d');await key('w');
    const cursor=()=>ev(()=>Math.floor(city.page.film.at));
    assert(await ev(()=>city.page.value.id==='grab'&&city.page.film.paused));
    assert.equal(await cursor(),85);await pause(340);assert.equal(await cursor(),85);
    await key('l');assert.equal(await cursor(),86);await key('j');assert.equal(await cursor(),85);
    await key('Space');await pause(260);await key('Space');assert(await cursor()>85);
    await key('r');assert(await ev(()=>document.querySelector('#filmRate').textContent==='原速'));
    await key('m');await key('m');await key('a');await key('s');
    const initial=await ev(()=>mix23.level);
    for(let n=0;n<15;n++)await key('j');
    assert.equal(await ev(()=>mix23.level),.1);await key('l');assert.equal(await ev(()=>mix23.level),.2);
    const before=await ev(()=>sound);await key('e');assert.equal(await ev(()=>sound),!before);
    await key('m');await ev(()=>{sound=false;townPlay.start();for(let i=0;i<900;i++)townPlay.step(1/60)});
    assert(await ev(()=>!city.traffic&&!city.passers.length&&!city.fighting));
    await ev(()=>{streetFight.enter('tower');streetFight.open('boss');townPlay.show('world')});
    assert(await ev(()=>!battleH.intro&&city.fighting?.kind==='boss'&&foes.some(v=>v.boss)));
    console.log('Comfort · reduced-motion text/film/traffic/entrance · step, speed and volume ('+initial+') · pointer stats and cancel');
  }
  if(flags.has('--meals')){
    await ev(()=>{sound=false;townPlay.start();settle('过早',100,0,0,true)});
    for(let i=0;i<6;i++){
      await ev(i=>{
        const k=i<3?'noodle':'soup';
        if(city.place!==k)streetFight.enter(k);
        townPlay.show('world');folio.open('food',i%3);
      },i);
      await key('e');
      const text=await ev(()=>city.cut?.result?.text);
      assert(text&&text.includes('首尝'));
      if(i===2||i===5)assert(await ev(()=>!!city.cut.result.markText));
      await snap('dish-'+i,flags.has('--comfort')?170:630);
      if(await ev(()=>city.layer==='cut'))await key('e');
      assert(await ev(()=>city.layer==='desk'&&city.page.id==='food'));
    }
    assert.equal(await ev(()=>db.tasted.length),6);
    await snap('meal-6-balance',80);
    await ev(()=>{streetFight.enter('comic');townPlay.show('world');folio.open('books',ledger.shelves.indexOf(ledger.byName('shoulder')))});
    await key('e');await key('s');await key('s');await key('e');
    assert(await ev(()=>city.cut?.result?.move?.id==='shoulder'));
    await snap('book-shoulder',flags.has('--comfort')?165:736);
    console.log('Six first-taste receipts and the shoulder technique');
  }
};
