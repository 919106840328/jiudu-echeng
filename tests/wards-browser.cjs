const path=require('path'),fs=require('fs'),crypto=require('crypto'),{chromium}=require('playwright'),assert=require('assert/strict');
const read=p=>fs.readFileSync(path.join(__dirname,'../dist/public',p));
const url="https://game.test/";
const env=process.env;
const route=async(page,which)=>page.route('**/*',async route=>{
 const u=new URL(route.request().url());
 if(u.origin+'/'!==url)return route.abort();
 if(u.pathname.endsWith('.webp'))return route.fulfill({body:read(path.basename(u.pathname)),contentType:'image/webp'});
 if(u.pathname==='/favicon.ico')return route.fulfill({status:204});
 const html=read(which()).toString(),scripts=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>"'sha256-"+crypto.createHash('sha256').update(m[1]).digest('base64')+"'");
 return route.fulfill({body:html,contentType:'text/html; charset=utf-8',headers:{'Content-Security-Policy':"default-src 'none'; script-src "+scripts.join(' ')+"; style-src 'unsafe-inline'; img-src 'self' data: blob:; media-src 'self' blob: data:; frame-ancestors 'none'; form-action 'none'; base-uri 'none'"}});
});
async function main(){
 const browser=await chromium.launch({executablePath:env.BROWSER_PATH,headless:true});
 try{
 const page=await browser.newPage({viewport:{width:1280,height:800}});
 const live=false,errors=[];
 page.on('pageerror',e=>{if(!errors.length)console.error(e.stack);errors.push(e.message)});
 page.on('console',m=>{if(m.type()==='error'&&errors.length<2)console.log(m.text().slice(0,130))});
 if(!live)await route(page,()=> 'index.html');
 const res=await page.goto(url,{waitUntil:'domcontentloaded',timeout:65000});
 console.log('status',res.status(),'html',crypto.createHash('sha256').update(await res.body()).digest('hex'));
 const ev=s=>page.evaluate(s),key=k=>page.keyboard.press(k);
 await page.waitForFunction(()=>typeof webReady!=='undefined'&&webReady,null,{timeout:live?175000:20000});
 const state=()=>ev('[mode,panel,zone,phase,foes.map(f=>[f.kind,f.rank]),wards08.training()]');
 console.log('title',await state());
 const saved=await ev('JSON.stringify(localStorage)');
 await key('t');console.log('T',await state());
 await key('2');console.log('2',await state());
 await key('m');console.log('M',await state());
 await page.locator('[data-do=soloTeacher]').click({timeout:3000});
 console.log('solo',await state());
 assert.equal(await ev("foes.length===1&&foes[0].rank==='elite'"),true);
 await key('3');console.log('3',await state());
 await key('m');await page.locator('[data-do=soloCrane]').click({timeout:3000});
 console.log('crane',await state());
 assert.equal(await ev("foes.length===1&&foes[0].kind==='crane'"),true);
 await key('j');await page.waitForTimeout(360);
 await key('Escape');console.log('exit',await state());
 assert.equal(await ev("JSON.stringify(localStorage)"),saved);
 await ev("travel('alley',0,true);lock=0;nextSpawn=0;live=5;summon();true");
 console.log('alley',await state());
 await ev("kill(foes.find(f=>f.rank==='elite'));interact(doors.find(d=>d.target==='print'));true");
 console.log('gift',await state(),await ev('db.flags'));
 assert.ok(await ev("flag('shopThanks')"));
 await ev("handle('back');interact(doors.find(d=>d.target==='rematch08'));handle('rematchAccept');true");
 console.log('rematch',await state());
 assert.ok(await ev("foes.some(f=>f.rank==='elite'&&!f.dying)"));
 await ev("travel('comic',0,true);db.coins=999;slot=0;inventory('book');handle('leaf:'+books[slot][2].findIndex(([,cost],i)=>cost>0&&!known(slot,i)));handle('leafCompare');true");
 await key('l'); console.log('dual',await state(),await ev("$('dualCount').textContent"));
 await key('r');await key('Space');await page.waitForTimeout(300);
 await ev("handle('single08');handle('leafLearn');true");
 await page.waitForTimeout(350);
 console.log('book',await ev("[db.coins,db.slots[0],document.querySelector('#mealMoment')?.innerText]"));
 assert.equal(await ev("!!document.querySelector('#mealMoment')"),true);
 await page.waitForTimeout(2200);
 assert.deepEqual(errors,[]);
 console.log('Passed browser integration');
 }finally{await browser.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1});

