// Optional local browser regression. Never launch with the player's profile.
const {chromium}=require('playwright'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const here=f=>path.resolve(__dirname,f);
const flags=new Set(process.argv.slice(2));
const offline=flags.has('--offline');
const target=here(offline?'../../dist/echeng-city.html':'play.html');
const out=here('out/browser');
fs.mkdirSync(out,{recursive:true});
const fails=[],warnings=[];
const go=async()=>{
  const browser=await chromium.launch({executablePath:process.env.BROWSER_PATH||undefined,headless:true});
  try{
    const page=await browser.newPage({viewport:{width:1440,height:810},locale:'zh-CN'});
    page.on('pageerror',e=>{fails.push(e.message);console.error(e.stack?.slice(0,480))});
    page.on('console',m=>{if(m.type()==='error'){fails.push(m.text());console.error(m.text().slice(0,580))}});
    page.on('request',r=>{if(/^https?:/.test(r.url()))fails.push('Network access '+r.url())});
    if(flags.has('--guide')){
      const file=here('../../dist/echeng-city-guide.html');
      await page.goto(pathToFileURL(file).href);
      for(const [width,height] of [[1440,810],[820,800],[390,844]]){
        await page.setViewportSize({width,height});
        const scene=await page.evaluate(()=>[document.images.length,[...document.images].every(i=>i.naturalWidth===1440),
          document.body.scrollWidth<=innerWidth&&[...document.querySelectorAll('a,td,p,figcaption')].every(e=>e.scrollWidth<=e.clientWidth+1)]);
        assert.deepEqual(scene,[10,true,true]);
        if(flags.has('--capture'))await page.screenshot({path:path.join(out,'guide-'+width+'.png')});
      }
      await page.setViewportSize({width:1440,height:810});
      await page.locator('a').first().click();
      await page.waitForFunction(()=>document.getElementById('overlay')?.hidden);
      await page.keyboard.press('e');
      assert(await page.evaluate(()=>city.place==='street'&&city.layer==='talk'&&city.dialog.partner==='qi'));
      assert(!fails.length,fails.join(' / '));
      console.log('OK · guide at three widths, ten captures and direct offline start with E');return;
    }
    if(flags.has('--comfort'))await page.emulateMedia({reducedMotion:'reduce'});
    await page.goto(pathToFileURL(target).href,{waitUntil:'load'});
    const ev=(fn,...args)=>page.evaluate(fn,...args);
    const key=k=>page.keyboard.press(k);
    const pause=ms=>page.waitForTimeout(ms);
    const snap=async(name,delay=240)=>{
      await pause(delay);
      await page.screenshot({path:path.join(out,name+'.png')});
      assert(!fails.length,fails.join(' / '));
    };
    await page.waitForFunction(()=>document.querySelector('#overlay').hidden||document.querySelector('#overlay').textContent.includes('未能'),null,{timeout:12000});
    const msg=await ev(()=>document.querySelector('#overlay').hidden?'':document.querySelector('#overlay').textContent);
    if(msg)throw Error(msg);
    if(flags.has('--comfort')||flags.has('--meals')){
      await require('./details.cjs')({ev,snap,key,flags,page,pause});
      assert(!fails.length,fails.join(' / '));return;
    }
    if(flags.has('--crossroads')){
      await require('./crossroads-browser.cjs')({ev,key,page,flags,snap});
      assert(!fails.length,fails.join(' / '));return;
    }
    if(flags.has('--sprint')){
      const down=k=>page.keyboard.down(k),up=k=>page.keyboard.up(k);
      const running=()=>ev(()=>streetRun.active());
      const dash=async k=>{
        await key(k);await down(k);
        await page.waitForFunction(()=>streetRun.active()&&streetRun.pose()>=0,null,{timeout:1500});
      };
      const collect=async(name)=>{
        if(flags.has('--capture'))await snap(name,70);
        assert(await running());
      };
      await pause(360);
      if(flags.has('--capture'))await snap('01-street',120);
      await down('d');await pause(80);await down('d');await pause(70);
      assert(!await running());await up('d');await pause(280);
      const x=await ev(()=>player.x);
      await dash('a');await collect('sprint-left');await up('a');
      assert(!await running());assert(await ev(()=>player.x)<x);
      await ev(()=>{townPlay.start();city.job=2;player.x=295});
      await page.waitForFunction(()=>city.fade<=0);
      await dash('d');await collect('sprint-bag');
      const lane=await ev(()=>player.y);
      await down('w');await page.waitForFunction(y=>player.y<y,lane,{timeout:1000});
      assert(await running());
      await up('w');await key('m');await up('d');
      assert(await ev(()=>city.layer==='desk'&&!streetRun.active()));
      await key('m');await dash('a');await down('l');await key('Space');await up('l');
      await page.waitForFunction(()=>player.a?.kind==='dodge',null,{timeout:1500});
      assert(!await running());await up('a');
      assert(!fails.length,fails.join(' / '));
      console.log('OK · keyboard repeat, both sprint cycles, diagonal, menu and sprint into L + Space');return;
    }
    if(flags.has('--walk')){
      await require('./journey.cjs')({ev,snap,key,flags,page,pause});
      assert(!fails.length,fails.join(' / '));return;
    }
    if(flags.has('--layout')){
      await require('./layout.cjs')({ev,snap,key,flags,page,pause,warnings});
      assert(!fails.length,fails.join(' / '));return;
    }
    if(flags.has('--props')||flags.has('--scenes')||flags.has('--map')||flags.has('--combat')){
      await require('./scenes.cjs')({ev,snap,key,flags,page,pause});
      assert(!fails.length,fails.join(' / '));return;
    }
    await snap('01-street',510);
    console.log('Loaded',await ev(()=>({street:city.place,hp:player.hp,near:city.near?.id,book:bookmark.valid(bookmark.make())})));
    await key('m');await snap('02-hero');
    await key('ArrowRight');await snap('03-skills');
    await key('ArrowRight');await snap('04-bag');
    await key('ArrowRight');await snap('05-map');
    await key('ArrowRight');await snap('06-settings');
    await key('m');await key('e');await pause(250);await key('e');await snap('07-qi');
    if(flags.has('--quick'))return;
    const open=async(place,leaf,pos=0)=>{
      await ev(([place,leaf,pos])=>{
        townPlay.start();streetFight.enter(place);city.fade=0;townPlay.show('world');if(leaf)folio.open(leaf,pos);
      },[place,leaf,pos]);
    };
    await open('noodle','food');await snap('08-food');await key('e');await snap('09-eat',540);
    await open('comic','books');await snap('10-books');await key('e');await snap('11-options');
    await key('ArrowDown');await key('e');await snap('12-duet');
    await open('market','charms');await snap('13-charms');
    await open('soup','food',2);await snap('14-supper');
    await open('street','stats');await snap('15-stats');
    await open('street','snack');await snap('16-snack');
    await open('video','tapes');await snap('17-video');
    await open('street','controls');await snap('18-keys');
    await open('street','outfits');await snap('19-outfits');
    await open('street','heart');await snap('20-heart');
    await open('street','cash');await snap('21-cash');
    await open('alley');await snap('22-alley',2000);
    await open('wharf');await snap('23-wharf',2000);
    await open('comic','books');await key('e');await key('e');await snap('24-drill',360);
    assert.equal(await ev(()=>city.training?.m.id===ledger.shelves[0].id),true);
    await key('e');await snap('25-resume');
    console.log('Browser check complete',warnings.length,'warnings',fails.length,'errors');
    assert(!fails.length);
  }finally{await browser.close()}
};
go().catch(e=>{console.error(e.stack?.slice(-1200));process.exitCode=1});
