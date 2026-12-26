// Visual-only fixtures run within the local regression browser. Kept out of the shipping page.
module.exports=async function scenes({ev,snap,key,flags,page,pause}){
  await ev(()=>{sound=false;townPlay.start()});
  const area=async(k,age=0,focus='',revive=false)=>{
    await ev(([k,age,focus,revive])=>{
      townPlay.start();
      if(revive)city.won.push('alley');
      streetFight.enter(k);
      city.fade=0;
      townPlay.show('world');
      if(age)for(let i=0;i<age;i++)townPlay.step(1/60);
      if(focus){
        const n=city.nodes.find(q=>q.id===focus);
        player.x=n.x-54;player.y=Math.max(scene.min,n.y+19);
        townPlay.refresh(true);townPlay.use();
        if(city.dialog)city.dialog.shown=city.dialog.line.text.length;
      }
      townPlay.paint();
    },[k,age,focus,revive]);
    const tag=k+(focus?'-'+focus:'')+(revive?'-after':'')+(age?'-'+age:'');
    await snap(tag,focus?365:110);
  };
  if(flags.has('--scenes')){
    for(const k of await ev(()=>Object.keys(world)))await area(k);
    await area('alley',0,'',true);
    await area('street',285);await area('market',331);await area('red',271);
    await ev(()=>{townPlay.start();city.daylight=2;streetFight.enter('street');townPlay.show('world');for(let i=0;i<250;i++)townPlay.step(1/60);townPlay.paint()});
    await snap('street-rider');
    await area('street',0,'qi');await area('foodlane',0,'lamp');await area('red',0,'qiu');
    await area('market',0,'vendor');await area('comic',0,'li');await area('soup',0,'gui');
    await area('tower',0,'seal');await area('pier',0,'yu');
  }
  if(flags.has('--props')){
    for(const k of ['wharf','tower','foodlane','noodle']){
      await area(k);
      if(k==='foodlane'||k==='noodle'){
        await ev(()=>{mark('patched');db.hung=3;townPlay.paint()});
        await snap(k+'-helped',80);
      }
    }
  }
  if(flags.has('--map')){
    await ev(()=>{townPlay.start();streetFight.enter('video');folio.open('atlas',11)});
    await snap('map-to-tower');await key('e');await snap('map-route');
    await ev(()=>{townPlay.start();folio.open('skills',5)});
    await snap('skills-all');await key('e');await snap('shelf-all');
  }
  if(flags.has('--combat')){
    await ev(()=>{townPlay.start();streetFight.enter('alley');townPlay.show('world')});
    await snap('fight-elite',2360);
    await ev(()=>{townPlay.start();streetFight.enter('tower');streetFight.open('boss');townPlay.show('world')});
    await snap('fight-intro',1240);
    await key('e');await snap('fight-tower',700);
    await ev(()=>{townPlay.start();streetFight.enter('wharf');townPlay.show('world')});
    await snap('fight-bridge',3900);
  }
  console.log('City shots ready');
};
