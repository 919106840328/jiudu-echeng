'use strict';
const probe=require('./probe.cjs');
probe(async({ev,assert,key,down,up,advance,snap})=>{
 const step=n=>ev('(()=>{for(let i=0;i<'+n+';i++)tick(1/60);draw()})()');
 const read=()=>ev('({p:[Math.round(player.x),Math.round(player.y),player.dir],a:player.a?.kind,t:Math.round(player.a?.t*60),prop:player.a?.prop71,grip:streetStall.state?.carry?.kind,shot:streetStall.state?.thrown?.map(b=>[b.a.o.kind,b.z]),foes:foes.length,stage:yard.stage,flask:flask.visual.doses})');
 const state=()=>ev('({attack:player.a?.kind,fist:player.a?.fist10?.n,steady:!player.a&&player.stun<=0,hit:player.a?.fist10?.sounded,hp:player.hp,foes:foes.map(f=>[f.role10,f.hp,f.stun>0])})');
 const load=async k=>{await key(String(k));await advance(5)};
 const hold=async(k,n)=>{await down(k);await step(n);await up(k)};
 const prop=async type=>{
   await load(1);
   if(type==='table'){await down('w');await down('a');await step(10);await up('a');await up('w')}
   if(type==='bench'){await hold('d',49)}
   console.log(type,'target',await ev('[player.x,player.y,player.dir,furniture71.nearby()?.kind]'));
   await key('l');await key('k');await step(1);const st=await read();console.log('buffered',st);
   assert.equal(st.grip,type);assert.equal(st.stage,'wait');
   await step(7);await snap(type+'L');
   await step(9);await snap(type+'M');
   let release=0;
   for(let i=0;i<42;i++){
     await step(1);
     const v=await read();
     if(i===7)await snap(type+'T');
     if(v.shot?.length){
       assert.equal(v.shot[0][0],type);assert(!v.grip);release=i+18;
       await snap(type+'K');await step(6);await snap(type+'X');break
     }
   }
   assert(release>0,type+' quick K was lost');
   console.log(type,'throw frame',release);await step(39);
   assert.equal(await ev('!streetStall.state.carry && !player.a'),true);
 };
 await key('m');await key('t');await key('e');
 for(const type of ['chair','table','bench'])await prop(type);
 await key('m');await key('t');await key('e');
 await load(1);await key('l');await key('k');await step(52);
 console.log('challenge with chair',await state());await snap('chairhit');
 assert(await ev('yard.stage==="fight"&&foes[0].hp<foes[0].max'),'opening chair should connect');
 for(const frame of [25,30,31,35]){
   await load(1);await key('l');await key('k');await step(frame);await key('j');await step(46-frame);
   assert(await ev('player.a?.fist10?.n===0 && !moves.length'),'chair followup J at '+frame);
   await step(23);assert(await ev('!player.a && !moves.length'),'only one followup');
 }
 await load(1);await key('l');await key('j');await step(23);assert.equal((await read()).prop,'smash');await snap('smash');
 await step(33);await key('Space');await step(30);assert(!(await read()).grip);
 await load(1);await key('l');await step(23);await hold('a',18);await snap('walkitem');await key('k');await step(12);console.log('reverse',await read());assert(await ev('streetStall.state.thrown[0]?.vx<0'));
 await load(1);await key('j');await step(77);await key('l');await step(12);
 assert(await ev('!!adventureGrip.grip&&!streetStall.state.carry'));await snap('gripped');
 for(let i=0;i<3;i++){
   await load(3);if(i>0)await key('h');await step(3);await key('j');await step(77);
   await down('j');
   const rows=await ev('(()=>{let rows=[],a=null,gaps=0;for(let i=0;i<80;i++){window.stepT+=1000/60;const list=queueFrames.splice(0);for(const cb of list)cb(stepT);let x=player.a;if(x!==a){if(rows.length>0&&!x&&rows.length<3)gaps++;a=x;if(x){rows.push([i,x.kind,x.fist10?.style,x.fist10?.n]);if(rows.length===3)break;}}}return {rows,gaps}})()');
   console.log('auto combo',i,rows);assert.deepEqual(rows.rows.map(r=>r[3]),[0,1,2]);assert.equal(rows.gaps,0);
   await advance(7);await snap('heavy'+i);await up('j');await advance(35);
 }
 await load(1);await key('j');await step(76);await key('j');await step(5);console.log('contact',await state());await snap('touch');
 await load(1);await key('i');await step(28);await snap('sip');await step(26);await key('i');await step(24);await snap('sip2');
 await load(1);await key('i');await step(235);await key('i');await step(26);await snap('sip1');
 await load(3);await key('j');await ev('foes=[];for(const [i,role10] of ["boxer","heavy","pole","leg","runner","ink"].entries()){const f=actor(103+i*144,424,["paper","paper","stick","shade","shade","paper"][i]);Object.assign(f,{role10,dir:1});foes.push(f)}player.x=1291;draw()');await snap('outfits');
 console.log('PASS lifts, throws, queued attacks, real grabs, three combo routes, flask, costumes.');
},{w:1184,h:666,offline:process.argv.includes('--offline')}).catch(e=>{console.error(e);process.exitCode=1});
