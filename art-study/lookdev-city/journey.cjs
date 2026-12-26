// A fresh headless browser context, on the local file. The player path uses
// keyboard events only. State reads and a Web Audio analyser are diagnostics.
const assert=require('node:assert/strict'),eq=assert.equal;
module.exports=async function journey({ev,snap,key,flags,page,pause}){
  const until=(expression,t=6500)=>page.waitForFunction(expression,null,{timeout:t});
  const down=k=>page.keyboard.down(k);
  const up=k=>page.keyboard.up(k);
  const now=()=>ev(()=>({at:city.place,layer:city.layer,page:city.page?.id,near:city.near?.id,x:Math.round(player.x),y:Math.round(player.y),
    task:city.job,hp:player.hp,food:db.food,coins:db.coins,slot:db.slots,tip:city.tip,grip:!!lab.grip,visible:!document.hidden}));
  const walk=async(k,expression)=>{
    await down(k);try{await until(expression)}finally{await up(k)}
  };
  const across=async x=>{
    const before=(await now()).x;
    if(Math.abs(x-before)<7)return;
    const right=before<x;await walk(right?'d':'a','player.x'+(right?'>=':'<=')+x);
  };
  const change=(k,dest)=>walk(k,'city.place==="'+dest+'"');
  const layer=async id=>eq((await now()).layer,id);
  const atPage=async id=>eq((await now()).page,id);
  const complete=async()=>{
    await layer('talk');
    if(await ev(()=>city.dialog.shown<city.dialog.line.text.length))await key('e');
  };
  const opt=async i=>{
    await complete();
    for(let n=0;n<i;n++)await key('s');
    await key('e');
  };
  try{
    const home=await now();eq(home.near,'qi');eq(home.coins,46);eq(home.task,0);
    await page.mouse.click(251,370);await key('ArrowLeft');await pause(155);
    eq((await now()).x,home.x);eq((await now()).y,home.y);
    await key('e');await complete();await until('mix23.master && ac.state==="running"');
    const decoded=await ev(()=>{
      const analyser=ac.createAnalyser();analyser.fftSize=1024;mix23.master.connect(analyser);
      const a=new Float32Array(1024);
      window.audioProbe={peak:0,seen:new Set()};
      const sample=()=>{
        analyser.getFloatTimeDomainData(a);
        for(let i=0;i<a.length;i++)audioProbe.peak=Math.max(audioProbe.peak,Math.abs(a[i]));
        for(const k of mix23.last.keys())audioProbe.seen.add(k);
        requestAnimationFrame(sample);
      };
      requestAnimationFrame(sample);
      return Object.entries(mix23.buffers).map(([k,b])=>[k,b.duration]);
    });
    assert(decoded.length>=8&&decoded.every(([,n])=>n>0));
    await opt(0);await complete();await key('e');await layer('world');eq((await now()).task,1);
    await across(225);await change('w','noodle');
    await down('e');await pause(290);await up('e');await layer('world');eq((await now()).task,2);
    await key('e');await opt(0);await atPage('food');await key('e');await layer('cut');
    if(flags.has('--capture'))await snap('journey-eat',470);
    if((await now()).layer==='cut')await key('e');
    await atPage('food');eq((await now()).coins,38);eq((await now()).hp,120);
    await key('k');await layer('talk');await key('k');await layer('world');
    await key('m');await key('a');await key('a');await atPage('atlas');
    eq(await ev(()=>city.page.value),'pier');
    const route=await page.locator('.mapPage .extra').innerText();
    assert(route.includes('出店')&&route.includes('街心')&&route.includes('江汉关'),route);
    if(flags.has('--capture'))await snap('journey-map');
    await key('m');await change('s','street');await across(476);await change('s','pier');
    eq((await now()).near,'yu');await key('e');eq((await now()).task,3);
    await key('e');await complete();await key('e');await complete();
    if(flags.has('--capture'))await snap('journey-pier');
    await opt(1);await complete();await key('e');await complete();await key('e');
    await layer('world');await change('w','street');await across(568);
    await key('e');eq((await now()).task,4);eq((await now()).coins,50);
    await across(223);await change('w','noodle');await key('e');eq((await now()).food[0],2);
    await change('s','street');await across(840);await change('w','comic');
    await key('e');await opt(0);await atPage('books');await key('e');await layer('ask');
    await key('s');await key('e');await atPage('compare');await key('Space');
    const t=await ev(()=>city.page.film.at);await pause(150);eq(await ev(()=>city.page.film.at),t);
    await key('l');eq(await ev(()=>city.page.film.at),Math.floor(t)+1);await key('k');
    const funds=(await now()).coins;
    await key('e');await key('e');await layer('world');await key('j');
    await until('city.training?.damage>0');await key('r');eq(await ev(()=>city.training.damage),0);
    await key('e');await atPage('books');eq((await now()).coins,funds);
    await key('e');await key('s');await key('s');await key('e');await layer('cut');await key('e');await atPage('books');
    eq((await now()).slot[0],1);eq((await now()).coins,28);
    await key('k');await key('k');await change('s','street');await across(493);
    await key('m');await key('a');await atPage('settings');
    for(let i=0;i<4;i++)await key('s');
    await key('e');assert(await ev(()=>!!bookmark.inspect()));await key('m');
    await key('j');await until('!!city.fighting');await until('!player.a');
    await key('l');await until('!!lab.grip');
    await down('w');await until('player.y<356');await up('w');
    await key('j');await key('j');await key('j');
    await down('w');await key('k');await up('w');
    await until('battleH.run.pins===1');
    if(flags.has('--capture'))await snap('journey-pin',25);
    await key('j');await until('battleH.run.breaks===1');
    await pause(170);await key('m');await atPage('hero');
    const audio=await ev(()=>({peak:audioProbe.peak,seen:[...audioProbe.seen]}));
    assert(audio.peak>.002);assert(audio.seen.includes('step')&&audio.seen.includes('jab')&&audio.seen.includes('knee')&&audio.seen.includes('elbow'));
    console.log('Web Audio',decoded.length,'decoded clips, peak',audio.peak.toFixed(3),'events',audio.seen.join(', '));
    await page.reload({waitUntil:'load'});await until('document.getElementById("overlay").hidden');
    eq((await now()).coins,46);eq((await now()).task,0);
    await key('m');await key('a');await key('w');await key('w');await key('e');await layer('ask');await key('e');
    await layer('world');eq((await now()).coins,28);eq((await now()).task,4);eq((await now()).slot[0],1);
    assert(await ev(()=>city.served&&city.take==='keep'&&db.food[0]===2&&db.tasted.includes(0)));
    eq(await ev(()=>JSON.stringify(Object.keys(localStorage))),JSON.stringify(['jiudu.study.town.v1']));
    console.log('OK · real keyboard from delivery through dining, trial, purchase, grip, wall break, refresh and explicit resume');
  }catch(e){console.log('Last observation',await now());throw e}
};
