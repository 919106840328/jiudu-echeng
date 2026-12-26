'use strict';
// Supply the previous (0.7) and new (0.8) standalone HTML files. Neither file
// is opened in the player's profile. The simulated upgrade reuses a single URL.
const fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url');
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const [old,current]=process.argv.slice(2);
if (!old||!current) throw Error('node tests/resume-v07.cjs <old.html> <new.html>');
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.BROWSER_PATH||undefined,headless:true});
  const dir=fs.mkdtempSync(path.resolve(require('node:os').tmpdir(),'jiudu-upgrade-'));
  const entry=path.join(dir,'echeng-unified.html');
  try {
    const page=await browser.newPage();
    const logs=[];
    page.on('pageerror',err=>logs.push(err.message));
    page.on('request',r=>{if(/^https?:/.test(r.url()))logs.push('Remote request')});
    const ev=expr=>page.evaluate(expr);
    const open=async(file,v)=>{
      fs.copyFileSync(file,entry);
      await page.goto(pathToFileURL(entry).href);
      await page.locator('[data-do=begin]').waitFor({timeout:20000});
      assert.ok((await page.title()).includes(v));
      await ev('new Promise(done=>{let raf=requestAnimationFrame.bind(window);window.requestAnimationFrame=()=>0;raf(()=>raf(()=>done(true)))})');
    };
    await open(old,'v0.7');
    await page.keyboard.press('e');await page.keyboard.press('e');await page.keyboard.press('Escape');
    assert.equal(await ev('mode'),'play');
    // Build an order with the old version's normal billing and save routine.
    await ev(`travel('pier',0,true);db.menus=['noodle'];db.stat[3]=2;db.points=1;
      db.master=[11,2,24];db.schools=[true,true,true];db.inner=2;
      db.coins=134;db.jumped=[0,3];db.delivered=4;orderFood(0);write();true`);
    const fields='[storeKey,db.schema,db.level,db.coins,db.stat,db.points,db.known,db.slots,db.food,db.master,db.inner,db.schools,db.owned,db.acc,db.place,db.menus,db.order,db.delivered,db.jumped]';
    const expected=await ev(fields);
    assert.ok(await ev('db.order.item===0&&db.coins<134&&db.seen'));
    await page.goto('about:blank');
    await open(current,'v0.8');
    assert.deepEqual(await ev(fields),expected);
    await page.keyboard.press('e');assert.equal(await ev('zone'),'pier');
    await ev("nextCar=nextSpawn=Infinity; for(let i=0;i<500;i++) tick(1/60);travel('noodle');true");
    assert.ok(await ev('!!db.order'));
    await page.reload();await page.locator('[data-do=begin]').waitFor();
    await page.keyboard.press('e');
    await ev("for(let i=0;i<280;i++) tick(1/60);true");
    assert.deepEqual(await ev('[db.food[0],db.delivered,db.coins,db.order]'),[expected[8][0]+1,5,expected[3],null]);
    assert.deepEqual(logs,[]);
    console.log('Same URL v0.7 to v0.8, progression and paid order roundtrip OK');
  } finally {
    await browser.close();
    if(fs.existsSync(entry))fs.unlinkSync(entry);
    fs.rmdirSync(dir);
  }
})().catch(err=>{console.error(err);process.exitCode=1});
