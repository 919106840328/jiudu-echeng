// A real layout engine is required for these checks. Only local fixtures are loaded.
const assert=require('node:assert/strict');
module.exports=async function layout({ev,snap,key,flags,page,pause,warnings}){
  const issues=[];
  const state=()=>ev(()=>[city.layer,city.page?.id,city.page?.pos,city.page?.film?.paused,city.page?.film?.at]);
  await ev(()=>{sound=false;townPlay.start()});
  await key('m');await key('d');await key('w');
  assert.equal((await state())[2],6);
  await key('Space');const a=await state();assert.equal(a[3],true);await pause(200);assert.deepEqual(await state(),a);
  await key('l');assert.equal((await state())[4],Math.floor(a[4])+1);
  await key('j');assert.equal((await state())[4],Math.floor(a[4]));
  await key('r');assert(!(await state())[3]);await key('Space');
  if(flags.has('--capture')){
    for(const frame of [36,85,132,155,196]){
      await ev(n=>{city.page.film.at=n;folio.tick(.016)},frame);
      await snap('grab-'+frame,80);
    }
    await ev(()=>{folio.open('skills',5)});await snap('skill-ink');
    await ev(()=>{streetFight.enter('comic');folio.open('books',10)});await snap('comic-ink');
    await key('e');await key('s');await key('e');await snap('compare-ink');
    await ev(()=>{townPlay.start();streetFight.enter('alley');city.fade=0;townPlay.show('world')});await snap('doors-closed');
    await ev(()=>{city.won.push('alley');streetFight.enter('alley');city.fade=0;townPlay.show('world')});await snap('doors-open');
    await ev(()=>{townPlay.start();folio.home()});await snap('hero-ink');
  }
  const widths=[[1440,810],[1080,720],[844,390],[640,360],[480,854]];
  for(const [width,height] of widths){
    await page.setViewportSize({width,height});
    await ev(()=>{townPlay.start();sound=false});
    const results=await ev(()=>{
      const issues=new Set();
      let count=0;
      const put=(where,detail)=>issues.add(where+': '+detail);
      const check=(where)=>{
        count++;
        const popup=city.layer==='ask',root=$(popup?'request':'desk');
        const wrap=root.querySelector(popup?'.petition':'.booklet'),rect=wrap.getBoundingClientRect();
        const leaf=wrap.querySelector('.leaf')?.getBoundingClientRect();
        const border=$('stage').getBoundingClientRect();
        const inside=(p,b,g=3)=>p.left>=b.left-g&&p.top>=b.top-g&&p.bottom<=b.bottom+g&&p.right<=b.right+g;
        if(!inside(rect,border))put(where,'outer frame');
        for(const e of wrap.querySelectorAll('button, h2, p, .noteBox, .techLine, .priceTag, .thin, .extra, .stripe, .money, .colophon>span, .transport, .goods, .covers .volume span, .attrGrid .row, .accounts>div')){
          if(!e.offsetWidth)continue;
          const r=e.getBoundingClientRect();
          if(e.closest('.compact')&&e.getAttribute('aria-pressed')!=='true')continue;
          const name=e.tagName+'.'+e.className+' '+e.innerText.slice(0,10).replace(/\n/g,' ');
          if(!inside(r,rect))put(where,name+' outside book');
          if(e.closest('.leaf')&&!inside(r,leaf))put(where,name+' outside inner page');
          if(e.scrollWidth>e.clientWidth+3)put(where,name+' too wide +'+(e.scrollWidth-e.clientWidth));
          if(e.scrollHeight>e.clientHeight+3)put(where,name+' too tall +'+(e.scrollHeight-e.clientHeight));
        }
        for(const strip of wrap.querySelectorAll('canvas.strip')){
          if(strip.offsetHeight<.122*border.width)put(where,'short film '+(100*strip.offsetHeight/border.width).toFixed(1));
        }
      };
      function leaf(id,pos,data={}){
        folio.open(id,pos,{back:null,...data});check(id+' '+pos);
      }
      for(const id of ['hero','stats','controls','cash','heart','skills','settings','jewels','outfits','forge','charms','snack','tapes','bag']){
        leaf(id,0);
        const n=city.page.count;
        for(let j=1;j<n;j++)leaf(id,j);
      }
      for(const key of ['noodle','soup']){
        streetFight.enter(key);for(let j=0;j<3;j++)leaf('food',j);
      }
      streetFight.enter('comic');
      for(const [j,m] of ledger.shelves.entries()){
        leaf('books',j);
        folio.input('KeyE');check('offer '+j);folio.askKeys('KeyK');
        leaf('compare',0,{move:m});
      }
      for(let slot=0;slot<6;slot++){
        const n=ledger.library.filter(m=>m.s===slot&&m.id!=='grab').length;
        for(let j=0;j<n;j++)leaf('shelf',j,{slot});
      }
      for(const k of ['video','soup','qin']){
        streetFight.enter(k);
        for(let j=0;j<13;j++){
          leaf('atlas',j);leaf('guide',0,{target:city.page.value});
        }
      }
      city.won=Object.keys(world);
      city.job=4;city.served=true;
      for(const f of ['ship','film','patched'])mark(f);
      db.lesson=2;db.practice[2]=2;
      leaf('skills',5);
      db.slots[5]=0;leaf('skills',5);
      for(let j=0;j<13;j++){leaf('atlas',j);leaf('guide',0,{target:city.page.value})}
      settle('试映检查',305,342,0,true);
      for(let i=0;i<17;i++)charge('饰品精修收费明细',1);
      leaf('cash',0);leaf('cash',1);leaf('cash',2);
      ledger.order('build',0,false);leaf('outfits',0);
      return {count,issues:[...issues]};
    });
    console.log(width+'×'+height,'checked',results.count,'layouts, issues',results.issues.length);
    if(results.issues.length){
      console.log(results.issues.slice(0,8));
      issues.push(...results.issues.map(s=>width+' '+s));
    }
    if(flags.has('--capture')&&(width===844||width===640)){
      await ev(()=>{townPlay.start();streetFight.enter('comic');folio.open('books',5)});await snap('narrow-books-'+width);
      await ev(()=>{folio.home(3)});await snap('narrow-map-'+width);
      await ev(()=>{folio.close();streetFight.enter('street');city.fade=0;townPlay.show('world')});await snap('narrow-street-'+width);
    }
  }
  if(issues.length)throw Error(issues.length+' layout issues, first '+issues[0]);
};
