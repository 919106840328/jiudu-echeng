// Exercise the live overlay in the same VM as street travel, with the original
// move IDs and a real revision-8 profile. No artificial victories or invulnerability.
(()=>{
 const J=journey93,A=alley09;
 const hold09=(k,on=true)=>native94.key(k==='Space'||k==='Escape'?k:'Key'+k,on);
 const tap09=k=>{hold09(k);hold09(k,false)};
 const rest=(n=1)=>{for(let k=0;k<n;k++){J.tick(1/60);A.step()}};
 const go=(k,n)=>{hold09(k);rest(n);hold09(k,false)};
 const until09=pred=>{for(let k=0;k<600;k++){if(pred())return;rest()}throw Error(String(pred))};
 const owns=id=>{const b=J.meta.get(id);return known(b.s,b.j)};
 const sequence=(...cmds)=>cmds.forEach(tap09);
 const savedGame=()=>JSON.parse(localStorage.getItem(storeKey));
 const original=blank();delete original.alleyWins;delete original.alleyStudy;
 original.known=['2-8','3-4','4-4','4-5','5-11'];original.slots=[0,0,8,4,5,11];
 localStorage.setItem(storeKey,JSON.stringify(original));read();
 assert.deepEqual(db.slots,original.slots);assert.deepEqual(db.alleyStudy,[0,0,0]);
 for(const id of ['uproot','cloudkick','windmill','skimwave','echocharge'])assert(owns(id),id);
 assert(!owns('ramgate'));write();read();assert.equal(db.known.length,10);
 for(const sample of [{alleyStudy:[0,1]},{alleyStudy:[4,0,0]},{alleyWins:-1},{alleyWins:4}])
   assert.throws(()=>normalizeSave({...original,...sample}));
 reset('comic');still();inventory('book');
 for(slot of [0,1]){inventoryAction('buy',2);inventoryAction('buy',2)}
 assert.equal(db.coins,14);assert.deepEqual(db.slots.slice(0,2),[2,2]);
 console.log('PASS 8-save · 5 linked scrolls without duplicates · 2 purchases');
 for(let n=0;n<3;n++)for(const d of [1,-1])for(const [keys,route] of strings94.routes){
   reset();still();db.schools[n]=true;db.inner=n;db.master[n]=24;
   db.known.push('0-2','1-2');db.slots[0]=db.slots[1]=2;
   player.x=512;player.dir=d;
   const f=freshF('stick',d*53,700);
   for(const k of keys){key('Key'+k);sim(13/60)}
   sim(.2);
   assert(flow94.log.some(m=>m.name===route),[n,d,keys,JSON.stringify(flow94.log)].join('/'));
   assert(f.hp<700);if(keys==='JJK')assert(f.z>25);
 }
 reset();still();db.slots[5]=moveKeys[5].indexOf('echocharge');player.qi=150;
 const target=freshF('stick',210,500);
 holdShot(.3);sim(.43);
 assert(tideC.pending());assert(!native94.open(true));const afterMark=target.hp;
 sim(.85);assert(target.hp<afterMark&&!tideC.pending());
 console.log('PASS five routes · three schools · both facings · 30 live custom strings');
 const runPilot=(()=>{const key=(k,on=true)=>A.control(k==='Space'?k:'Key'+k,on);
     const tap=k=>{key(k);key(k,false)};
     const pair=k=>{key('L');tap(k);key('L',false)};
     const steer=(x,y)=>{for(const [k,v] of [['W',y<0],['S',y>0],['A',x<0],['D',x>0]])if(v!==!!down['Key'+k])key(k,v)};
     const run09=(limit=9000)=>{
       let at=-1,hits=0,turn=0,red=false;
       let seen=null,dodge=0;
       const rounds=[];
       for(let i=0;i<limit&&A.page==='fight';i++){
         if(A.round!==at){at=A.round;rounds.push([at,foes.length,player.hp,player.qi]);hits=0}
         if(A.intro||streetBattle.state.intro)tap('E');
         const p=player;
         if(i%4===0&&!A.post){
           const f=foes.filter(f=>!f.dying&&!f.gone&&!f.held&&!f.flight&&!f.embed)
             .sort((a,b)=>Math.hypot(a.x-p.x,(a.y-p.y)*1.3)-Math.hypot(b.x-p.x,(b.y-p.y)*1.3))[0];
           if(f){
             const dx=f.x-p.x,dy=f.y-p.y,dir=sign(dx),ok=p.dir===dir,x=abs(dx),y=abs(dy);
             if(f.boss){
               if(f.red3)red=true;
               const a=f.a;
               if(a!==seen){seen=a;dodge=0}
               if(a){
                 if(a.wind-a.t<.45&&!dodge)dodge=p.y>420?-1:1;
                 if(!dodge)steer(x>86?dir:0,0);
                 else{
                   const line=a.id==='skim'?a.row:a.lane;
                   steer(0,abs(p.y-line)<a.move.lane+7?dodge:0);
                 }
               }else{
                 steer(x>50||!ok?dir:0,y>8?sign(dy):0);
                 if(A.remaining(f)>.16&&ok&&x<67&&y<19&&!p.a&&p.stun<=0)tap(++hits%3===0?'K':'J');
               }
             }else{
               steer(x>49||!ok?dir:0,y>11?sign(dy):0);
               if(!p.a&&p.stun<=0&&ok&&p.z<1){
                 if(x<205&&y<21&&p.qi>=200)pair('K');
                 else if(A.form===0&&x<64&&y<18&&p.qi>=100)pair('J');
                 else if(x<68&&y<23)tap(++hits%3===1?'K':'J');
               }
             }
           }
         }
         A.step();ambient+=1/60;
         if(i%85===0)draw();
       }
       draw();
       return {form:A.form,rounds,red,result:A.page,stats:A.totals()};
     };
return run09})();
 for(const form of [0,1,2]){
   reset('alley');still();db.schools[form]=true;db.inner=form;db.master[form]=6;
   write();const old=JSON.stringify(db),pc=player,rope=streetScenery.state;
   const hp=player.hp-=9;player.qi=33;
   sequence('V','K','R','E');rest(6);tap09('L');rest(14);tap09('M');
   assert(!adventureGrip.grip);tap09('V');
   assert.equal(player,pc);assert.equal(player.hp,hp);assert.equal(player.qi,33);
   assert.equal(streetScenery.state,rope);assert.equal(JSON.stringify(db),old);
   assert.equal(JSON.stringify(savedGame()),old);
   for(let i=0;i<3;i++){
     sequence('Q','S','E','E');assert.equal(A.page,'fight');
     const fight=runPilot();
     assert.equal(fight.result,'won',JSON.stringify(fight));
     assert.equal(fight.form,form);assert.equal(A.round,i);assert.equal(savedGame().alleyWins,i+1);
     tap09('E');assert(!J.active);
     assert.equal(db.alleyWins,i+1);assert.equal(owns('ramgate'),i>=1);
     assert.equal(db.coins,46);assert.equal(db.xp,0);assert.equal(db.master[form],6);
     assert.equal(player,pc);assert.equal(player.hp,hp);assert.equal(player.qi,33);
   }
   assert.equal(db.known.length,1);assert.equal(db.slots[2],0);
   sequence('Q','E');for(let i=0;i<8&&J.leaf!==3;i++)tap09('S');sequence('E','Q','Q');
   assert.equal(db.slots[2],10);read();assert.equal(db.slots[2],10);
   console.log('PASS',talentNames[form],'· adventure 3 bouts · on-save reward · loadout · no trial leakage');
 }
 sequence('Q','S','S','E');
 for(let i=0;i<3;i++){
 assert.equal(A.page,'reels');
 while(alleyReels.index()!==i)tap09('S');
 tap09('E');
 if(A.drill.part==='read'){
   until09(()=>i===1?foes[0].a?.hook09:alleyStudy.watch(foes[0].a)===i);
   rest(7);go('W',24);until09(()=>A.drill.part==='copy');
 }
 rest(62);
 if(i===0){tap09('Space');rest(6)}
 const held=i?'S':'D';hold09(held);rest(2);tap09(i===2?'J':'K');hold09(held,false);rest(45);
 assert(A.drill.done);assert.equal(savedGame().alleyStudy[i],3);assert.equal(alleyReels.stage(i),3);
 console.log('PASS enemy film',i,alleyBorrow.books[i].name,A.drill.part,J.coins());
 tap09('M');
}

 tap09('M');assert(!J.active);read();assert.deepEqual(db.alleyStudy,[3,3,3]);
 assert.equal(db.known.length,1);
 travel('street');still();sequence('Q','W','E');assert.equal(J.unit,citySecrets);
 tap09('E');
 for(let i=0;i<450&&citySecrets.status().phase!=='done';i++){
    native94.frame(1/60);if(citySecrets.status().catchable)tap09('E');
 }
 assert.equal(citySecrets.status().phase,'done');for(let i=0;i<24;i++)native94.frame(1/60);tap09('E');
 assert(!J.active);assert(owns('skimwave'));assert(!owns('twin'));assert.equal(db.coins,46);
 travel('alley');sim(5.2);assert(native94.enemy());assert(foes.some(f=>f.rank==='elite'));
 for(let i=0;i<180;i++){sim(1/60);if(i%10===0)draw()}
 travel('tower');still();phase='test';tSpawn=2;nextSpawn=0;summon();assert(native94.enemy());
 key('KeyE');for(let i=0;i<135;i++){sim(1/60);if(i%10===0)draw()}
 console.log('PASS noodle encounter · upgraded alley squad and tower · old IDs intact');
})();
