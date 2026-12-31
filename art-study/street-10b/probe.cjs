'use strict';
const path=require('node:path'),fs=require('node:fs'),{pathToFileURL}=require('node:url');
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
async function probe(run,opts={}){
 const errors=[], local=path.resolve(__dirname,'../../qa/street-10b');
 fs.mkdirSync(local,{recursive:true});
 const browser=await chromium.launch({executablePath:process.env.BROWSER_PATH||undefined,headless:true,env:{...process.env,TEMP:local,TMP:local}});
 try{
 const page=await browser.newPage({viewport:{width:opts.w||1200,height:opts.h||675},hasTouch:!!opts.touch,isMobile:!!opts.touch,reducedMotion:opts.soft?'reduce':'no-preference'});
 page.on('pageerror',e=>{console.log('PAGE ERROR',e.stack?.slice(0,550));errors.push(String(e))});
 page.on('console',msg=>{if(msg.type()==='error'){console.log('CONSOLE',msg.text().slice(0,420));errors.push(msg.text().slice(0,120))}});
 await page.addInitScript(live=>{
   if(!live){window.queueFrames=[];window.requestAnimationFrame=fn=>queueFrames.push(fn)}
   window.records=[];
   for(const k of ['getItem','setItem','removeItem','clear']){
    const orig=Storage.prototype[k];Storage.prototype[k]=function(...args){records.push([k,args[0]]);return orig.apply(this,args)}
   }
 },!!opts.live);
 const addr=opts.offline?'../../dist/三街问拳-动作精修试映.html':'play.html';
 await page.goto(pathToFileURL(path.resolve(__dirname,addr)).href);
 const ev=code=>page.evaluate(code);
 await page.waitForFunction(()=>document.querySelector('#stage[data-yard]')||document.querySelector('#webBoot')?.textContent.includes('有误'),null,{polling:50,timeout:20000});
 if(errors.length)throw Error(errors[0]);
 const advance=n=>ev('(()=>{for(let i=0;i<'+n+';i++){window.stepT=(window.stepT||100)+1000/60;const list=queueFrames.splice(0);for(const cb of list)cb(stepT)}return true})()');
 const key=k=>page.keyboard.press(k);
 const down=k=>page.keyboard.down(k),up=k=>page.keyboard.up(k);
 const snap=async(name,clip)=>{await page.screenshot({path:path.join(local,name+'.jpg'),quality:94,clip,timeout:3500})};
 const report=()=>ev('({mode,panel,zone,life:player.hp,act:player.a?.kind,hero:[Math.round(player.x),Math.round(player.y)],foes:foes.map(f=>[f.kind,f.rank,Math.round(f.x),Math.round(f.y),f.hp]),car:vehicle?.type,rank:db.inner,flask:flask.visual,hint:$("hint").textContent,storage:window.records})');
 if(!opts.live)await advance(3);
 await run({page,ev,advance,key,down,up,snap,report,assert,local});
 assert.deepEqual(await ev('window.records'),[],'No browser saves may be read or written');
 assert.deepEqual(errors,[]);
 }finally{await browser.close()}
}
module.exports=probe;
