'use strict';
// Browser smoke including the real keyboard handlers. No profile is shared.
require('./browser-core.cjs')(async({ev,page,press:p,snap,assert,freezeFrame,url})=>{
 await freezeFrame();
 const pair=async k=>{await page.keyboard.down('l');await p(k);await page.keyboard.up('l')};
 const step=n=>ev('for(let i=0;i<'+n+';i++)native94.frame(1/60);true');
 const tap=async(...keys)=>{for(const k of keys)await p(k)};
 const show=async n=>ev('for(let i=0;i<'+n+';i++){journey93.tick(.05);alleyView.drawFrame(.05)}true');
 const status=async()=>ev('[alley09.page,rackC.kit(),db.slots,flow94.log.map(v=>v.name)]');
 const check=async k=>{const s=await status();console.log(k,s[3]);assert(s[3].includes(k),k)};
 await tap('v','k','r');await show(10);await snap('listC');assert(await ev('getComputedStyle(ov).display==="none"'));await tap('s');await show(10);await snap('slideC');await tap('s');await show(15);await snap('riverC');
 await tap('e','j');await step(12);await check('百步连环拳');await tap('r','k');await step(9);await snap('lowC');await check('贴地铲');
 await p('r');await pair('j');await step(67);await check('撞城门');
 await tap('m','k','a');await show(19);await snap('throwC');await tap('e');await pair('j');await step(73);await check('倒拔垂杨柳');
 await tap('m','k','2','r','s');await show(15);await snap('millC');await tap('s');await show(16);await snap('cloudC');await p('e');await pair('k');await step(60);await check('风车破阵腿');
 await tap('r','Space');await step(10);await p('l');await step(54);await check('穿云连环踢');
 await tap('m','k','3','r','s');await show(17);await snap('echoC');
 for(const name of ['隔岸听雷','贴水行舟']){
   if(name==='贴水行舟'){await tap('m','k','d');await show(13);await snap('skimC')}
   await p('e');await page.keyboard.down('l');await page.waitForTimeout(425);await step(28);await page.keyboard.up('l');await step(95);await check(name);
 }
 await tap('m','k','q');await show(9);assert.equal((await status())[1][0],'jab');

 await p('v');await ev('draw();true');
 assert(await ev('mode==="start"&&!journey93.active&&!localStorage.getItem(storeKey)'));
 await tap('Enter','e','Escape');await ev('advanceTicks(10);draw();true');
 assert.equal(await ev('zone'),'street');
 const before=await ev('JSON.stringify([zone,player.x,player.y,player.hp,db,localStorage.getItem(storeKey)])');
 await p('q');await step(3);assert.equal(await ev('alley09.page'),'station');await snap('station94');
 await p('e');await step(2);await snap('scrolls94');await tap('v');await step(16);await tap('v','q','s','s','e');
 await step(18);assert.equal(await ev('alley09.page'),'reels');await snap('study94');
 await p('m');await ev('draw();true');
 assert.equal(await ev('JSON.stringify([zone,player.x,player.y,player.hp,db,localStorage.getItem(storeKey)])'),before);
 await tap('q','s','e','e');await step(95);await snap('bout94');
 assert(await ev("alley09.page==='fight'&&foes.length===3"));
 await tap('Escape','m');await ev('draw();true');
 assert(await ev('!journey93.active&&mode==="play"'));
 assert.equal(await ev('JSON.stringify([zone,player.x,player.y,player.hp,db,localStorage.getItem(storeKey)])'),before);
 const saved=await ev('localStorage.getItem(storeKey)');
 await page.goto(url+'#jiudu-study');await page.reload();
 await page.waitForFunction(()=>typeof journey93!=='undefined'&&journey93.active&&alley09.ready);
 await p('v');await p('k');await p('r');await page.waitForTimeout(340);
 await snap('studyHash');
 assert(await ev('journey93.dojo.equip && !journey93.native && getComputedStyle(ov).display==="none"'));
 await tap('v','e');assert(await ev('alley09.page==="street"&&journey93.book.money===22'));
 await ev('write()');assert.equal(await ev('localStorage.getItem(storeKey)'),saved);
 console.log('PASS #jiudu-study · separate playthrough · no writes');
 console.log('PASS 8 moves · title · native notebook, dojo, reels, first bout and suspended game');
},{viewport:{width:960,height:540}}).catch(e=>{console.error(e);process.exitCode=1});
