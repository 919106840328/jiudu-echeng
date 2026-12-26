'use strict';
// Every folio leaf keeps its cursor. K returns to the exact page, option and
// scroll position from which a purchase, preview or drill was started.
const folio=(()=>{
  const itinerary=['street','noodle','comic','alley','pier','red','wharf','qin','market','soup','foodlane','tower','video'];
  const pages=['hero','skills','bag','atlas','settings'],labels=['人物','武学','行囊','鄂城志','设置'];
  const titles={food:'周记食单',books:'翻页漫画屋',shelf:'我的武学',compare:'同门对照',snack:'随身吃食',
    jewels:'随身佩饰',charms:'司门口饰品摊',forge:'佩饰精修',training:'练武场',stats:'根基分配',heart:'实战修行',
    outfits:'配装三卷',cash:'收支簿',tapes:'二楼录像厅',guide:'街坊问路',controls:'走街与交手'};
  const foodNotes=[...streetBook.foodNotes,'薄薄一层蛋皮，裹着糯米、鲜肉和笋丁。锅底那面最香。',
    '荷叶解开，米粒沾着鸡汁。小心里头那一口热气。','洪湖的藕，煨到筷子一碰就断。先舀一勺汤。'];
  const stamps={food:'味',snack:'食',books:'武',compare:'合',jewels:'佩',charms:'玉',forge:'琢',
    outfits:'卷',stats:'修',heart:'心',shelf:'拳',tapes:'影',cash:'账',controls:'行'};
  let films=[],message='',remaining=0,gripFilm=null,filmSpeed=1;
  const $desk=$('desk'),$ask=$('request');
  const card=(kind,id,w=244,h=w,cls='')=>'<canvas class="art '+cls+'" aria-hidden="true" width="'+w+'" height="'+h+'" data-ink="'+kind+'" data-idx="'+id+'"></canvas>';
  const item=(i,html,cls='')=>'<button class="row '+cls+'" data-row="'+i+'" aria-pressed="'+(i===city.page.pos)+'">'+html+'</button>';
  const key=(k,t)=>'<kbd>'+k+'</kbd> '+t;
  const action=(label,call,cls='')=>'<button data-go="'+call+'" class="'+cls+'">'+label+'</button>';
  const movePreview=(move,w=768,h=332)=>'<canvas class="strip" data-move="'+move.id+'" width="'+w+'" height="'+h+'" aria-label="'+move.name+'演示"></canvas>';
  const coins=()=>'<span class="money"><i></i>'+db.coins+' <small>元宝</small></span>';
  const bookName=m=>m.name.replace('八极 · ','');
  const redSeal=text=>'<em class="stamp">'+text+'</em>';
  const cue=()=>cue23('cloth',.22,1.26);
  const bump=()=>cue23('step',.16,1.24);
  const offset=(n,d,size)=>(n+d+size)%size;
  const health=()=>'<span>生命 '+player.hp+' / '+maxHp()+'</span><span>气 '+Math.floor(player.qi)+' / 200</span>';
  const foodEffect=i=>menuFood[i][2]?'生命 +'+effectiveHeal(i):'气 +'+menuFood[i][3];
  const foodBonus=i=>attrs[foodPoint[i]][0]+' +1';
  const over=(i,max)=>Math.max(0,i-max+1);
  // One playhead drives both canvases. Frame stepping never starts a new
  // combat soundtrack, steals an attack key, or advances the street simulation.
  function transport(){
    return '<div class="transport" role="group" aria-label="招式演示">'+
      action(key('空格','<span id="watchState">暂停</span>'),'play')+
      action(key('J','上一帧'),'prev')+action(key('L','下一帧'),'next')+
      action(key('R','<span id="filmRate">半速</span>'),'rate')+'</div>';
  }
  function updateTransport(){
    const v=city.page.film;if(!v)return;
    $('watchState').textContent=v.paused?'继续':'暂停';
    $('filmRate').textContent=filmSpeed===1?'半速':'原速';
  }
  function filmControl(action){
    const v=city.page?.film;if(!v||!films.length)return;
    if(action==='play')v.paused=!v.paused;
    if(action==='rate'){filmSpeed=filmSpeed===1?.5:1;v.paused=false}
    if(action==='prev'||action==='next'){
      v.paused=true;
      v.at=offset(Math.min(v.end,Math.floor(v.at)),action==='prev'?-1:1,v.end+1);
    }
    updateTransport();animate(0);
  }
  function animate(dt){
    const v=city.page.film;if(!v||!films.length)return;
    if(!v.paused)v.at=(v.at+dt*filmSpeed*v.fps)%(v.end+1+v.fps*.35);
    for(const f of films){
      const n=Math.min(f.end,Math.floor(v.at));
      if(n!==f.last)f.draw(n);
    }
  }
  function drawings(el){
    el.querySelectorAll('canvas[data-ink]').forEach(canvas=>woodcuts.art(canvas,canvas.dataset.ink,canvas.dataset.idx));
    films=[];
    el.querySelectorAll('canvas[data-move]').forEach(canvas=>{
      const v=ledger.byName(canvas.dataset.move);
      const grab=v.id==='grab',seq=v.motion.frames;
      const f={id:v.id,end:grab?234:seq.length-1,last:-1,hit:grab?85:seq.findIndex(q=>q[4]>0)};
      if(grab){
        if(!gripFilm){
          const buffer=document.createElement('canvas');buffer.width=960;buffer.height=540;
          gripFilm=createGripFilm(images,buffer);
        }
        f.draw=n=>{gripFilm(canvas,n,softMotion);f.last=n};
      }else{
        const preview=comicMotion(canvas,v.id,{...v.motion,keys:v.keys},images,rects,false);
        f.last=0;
        f.draw=n=>{preview.step(n-f.last);f.last=n};
      }
      films.push(f);
    });
    if(!films.length)return;
    const id=films.map(f=>f.id).join('+'),pg=city.page;
    if(pg.film?.id!==id){
      const end=Math.max(...films.map(f=>f.end));
      const contact=films.at(-1).hit;
      pg.film={id,at:softMotion?(contact<0?9:contact):0,paused:softMotion,end,fps:id==='grab'?60:30};
    }
    updateTransport();animate(0);
  }
  function buttonMode(b){return b.closest('button')}
  function leaf(id,pos=0,data={}){
    return {id,pos,side:0,count:1,step:1,labels:[],...data};
  }
  function open(id='hero',pos=0,data={}){
    const back=city.layer==='desk'?city.page:null;
    city.page=leaf(id,pos,{back,...data});
    if(id==='stats')city.page.allocate=db.stat.slice();
    if(id==='food'&&ledger.reason(shopItems[city.place][pos]))city.page.side=1;
    status('');townPlay.show('desk');render();cue();
  }
  function home(i=0){
    const target=city.job&&!city.served?townPlay.taskTarget():city.place;
    city.dialog=null;city.page=null;open(pages[i],pages[i]==='atlas'?itinerary.indexOf(target):0,{back:null});
  }
  function close(){
    message='';remaining=0;city.page=null;city.prompt=null;city.dialog=null;films=[];
    townPlay.show('world');cue();
  }
  function back(){
    const pg=city.page;status('');
    if(pg?.back){city.page=pg.back;render();cue()}
    else if(city.dialog){city.page=null;films=[];townPlay.recall()}
    else close();
  }
  function msg(text){
    const node=$('folioMessage');
    if(node){node.hidden=!text;node.textContent=text;node.parentElement?.classList.toggle('hasMessage',!!text)}
    if(text)$('announcement').textContent=text;
  }
  function status(text,seconds=2.5){
    remaining=seconds;message=text;msg(text);
  }
  function popup(title,description,choices,pos=0){
    city.prompt={title,description,choices,pos,base:city.layer};
    townPlay.show('ask');drawPrompt();cue();
  }
  function drawPrompt(){
    const a=city.prompt;
    $ask.innerHTML='<div class="petition"><div class="requestTitle">'+a.title+'</div><p>'+a.description+'</p><div class="picks">'+
      a.choices.map(([title],i)=>'<button data-ask="'+i+'" aria-pressed="'+(i===a.pos)+'">'+title+'</button>').join('')+
      '</div><div class="help">↑ ↓ 选择　'+key('E','确定')+(player.hp?'　'+key('K','返回'):'')+'</div></div>';
    $('announcement').textContent=a.title+'　'+a.description+'　'+a.choices[a.pos][0];
  }
  function cancel(){
    const a=city.prompt;city.prompt=null;
    townPlay.show(a.base);cue();
  }
  function accept(i=city.prompt.pos){
    const a=city.prompt,choice=a.choices[i];
    if(!choice)return;
    cancel();choice[1]();
  }
  function askKeys(k){
    const a=city.prompt,d=direction(k);
    if(k==='KeyK'||k==='Escape'||k==='KeyM')return cancel();
    if(d){a.pos=offset(a.pos,d,a.choices.length);drawPrompt();bump()}
    if(k==='KeyE'||k==='Enter')accept();
  }
  function confirm(title,text,label,yes){
    popup(title,text,[[label,yes],['再想想',()=>{}]]);
  }
  function choice(title,desc,items,pos=0){
    popup(title,desc,items.concat([['返回',()=>{}]]),pos);
  }
  function outcome(result){
    if(!result.ok){status(result.text);tone(143,.13,'sine',.07,97);return}
    if(result.food!=null||result.fresh&&result.move){
      if(result.move)mark('bought');
      city.cut={result,t:0,end:softMotion?.84:result.how==='pack'?.93:result.move?1.63:1.53};
      townPlay.show('cut');woodcuts.celebrate(city.cut);
      cue23('cloth',.28,1.14);if(result.fresh)chime();
      $('announcement').textContent=result.text;return;
    }
    if(city.layer==='desk')render();
    status(result.text);cue23('catch',.19,1.24);
  }
  function finishCut(){
    const text=city.cut.result.text;
    city.cut=null;
    townPlay.show('desk');render();status(text);
  }
  function tickUI(dt){
    if(city.layer==='cut'){
      const film=city.cut,prev=film.t;film.t+=dt;
      if(!softMotion&&prev<.39&&film.t>=.39&&film.result.food!=null&&film.result.how!=='pack'){
        const drink=[2,5].includes(film.result.food);
        if(drink){tone(205,.105,'sine',.058,119);tone(191,.10,'sine',.058,121,.13)}
        else{cue23('cloth',.19,1.46);tone(765,.105,'sine',.025,880,.35)}
      }
      if(film.t>=film.end)finishCut();else woodcuts.celebrate(film);
    }else if(city.layer==='desk'){
      if(message&&(remaining-=dt)<=0)status('');
      animate(dt);
    }
  }
  const group=(pg,arr,columns=1)=>{pg.count=arr.length;pg.step=columns;return arr[pg.pos]};
  const regular=(list,cls='')=>'<div class="rows '+cls+'">'+list.map((content,i)=>item(i,content)).join('')+'</div>';
  const noteBox=(title,text,extra='')=>'<div class="noteBox"><h2>'+title+'</h2><p>'+text+'</p><div class="extra">'+extra+'</div></div>';
  const afterPrice=n=>n<=db.coins?'付后余 '+(db.coins-n)+' 元宝':'还差 '+(n-db.coins)+' 元宝';
  const stateInfo=(name,value,k)=>'<div class="stripe"><span>'+name+'</span><b>'+value+'</b><i><u style="width:'+clamp(k*100,0,100)+'%"></u></i></div>';
  function meals(pg){
    const bag=pg.id==='snack',soup=city.place==='soup';
    const list=bag?menuFood.map((_,i)=>i):shopItems[city.place],i=group(pg,list);
    const [name,cost]=menuFood[i],fresh=ledger.first(i),reason=ledger.reason(i);
    const entries=list.map((n,j)=>item(j,card('dish',n,158,146)+
      '<strong>'+menuFood[n][0]+'</strong><small>'+(bag?'× '+db.food[n]:menuFood[n][1]+' 元宝')+'</small>'+
      (ledger.first(n)?'<b class="dots">初</b>':'')));
    const left='<div class="dishList '+(bag?'bagList':'')+'">'+
      (!bag?'<div class="chef">'+card('keeper',soup?'gui':'zhou',318,295)+'<div><h3>'+(soup?'桂嫂':'周姨')+'</h3><p>'+(soup?'汤是慢火煨的。':'面要趁热拌。')+'</p></div></div>':'')+
      entries.join('')+'</div>';
    const picture='<div class="dishImage">'+card('dish',i,722,649)+'<b class="flavor">'+
      (fresh?'首尝有益':'尝过')+'</b></div>';
    const eat=bag?'<div class="bagSummary">'+(db.food[i]?reason||'行囊里还有 '+db.food[i]+' 份':'还没备下　·　'+(i<3?'过早街周记':'司门口桂嫂'))+'</div>':
      '<div class="pair">'+['堂食','打包'].map((label,o)=>action(label,'mode'+o,pg.side===o?'hot':'')).join('')+
      '<small>'+afterPrice(cost)+'</small></div>';
    const right='<div class="dishMain">'+picture+'<div class="description"><h2>'+name+'</h2><p>'+foodNotes[i]+'</p>'+
      '<div class="receipts"><b>'+foodEffect(i)+'</b><span>'+(fresh?'首尝永久 ':'已得 ')+foodBonus(i)+'</span></div>'+
      '<div class="thin">'+health()+'</div></div>'+eat+'</div>';
    pg.verb=bag?'吃一份':!pg.side&&reason?'已经吃饱':(pg.side?'打包':'堂食')+'　−'+cost+' 元宝';
    if(i===2&&bag)pg.verb='喝一瓶';
    if(i===5&&bag)pg.verb='喝一碗';
    pg.focus=name+'　'+foodEffect(i)+'　'+(fresh?'首尝 '+foodBonus(i):'已尝');
    pg.tip=bag?'↑ ↓ 选择吃食　·　'+(db.tasted.length===6?'六味齐':'首尝 '+db.tasted.length+' / '+(db.tasted.length>=3?6:3)+' 味有奖'):pg.side?'← → 堂食或打包　·　吃下时再得成长':reason||'↑ ↓ 选餐　← → 堂食或打包　·　首尝 '+db.tasted.length+' / 6 味';
    pg.value=i;
    return '<div class="menuMeal">'+left+right+'</div>';
  }
  function rack(pg){
    const shelf=pg.id==='books',list=shelf?ledger.shelves:ledger.library.filter(v=>v.s===pg.slot&&v.id!=='grab');
    const m=group(pg,list,shelf?4:1);
    const chosen=ledger.worn(m),got=ledger.learned(m);
    const lhs=shelf?'<div class="covers">'+list.map((v,i)=>item(i,
      card('cover',v.cover,258,346)+'<span>'+v.title+'</span>'+(ledger.learned(v)?'<em>'+(ledger.worn(v)?'用':'习')+'</em>':''),'volume')).join('')+'</div>':
      '<div class="bookPages"><strong>'+books[pg.slot][0]+'</strong>'+
      regular(list.map(v=>bookName(v)+'<small>'+(ledger.worn(v)?'装备':ledger.learned(v)?'已学':'未学')+'</small>'),'compact')+'</div>';
    pg.value=m;pg.focus=m.title+'　'+m.name+'　'+m.keys;
    pg.verb='翻阅与试招';
    pg.tip=shelf?'方向键选书　·　试招免费，买下即装备':'↑ ↓ 选招　·　试招不消耗元宝';
    const desc=m.about.replace(/首学筋骨 \+1。/,'');
    return '<div class="bookLayout">'+lhs+'<div class="tech">'+
      '<div class="techTitle"><div><small>《'+m.title+'》</small><h2>'+m.name+'</h2></div><b>'+m.keys+'</b></div>'+
      movePreview(m)+'<p>'+desc+'</p>'+
      '<div class="techLine"><span>起手 '+m.motion.wind+' 毫秒</span><span>'+(m.motion.energy?'耗气 '+m.motion.energy:'无耗气')+
      '</span><span>'+(m.bonus!=null?'首学 '+attrs[m.bonus][0]+' +1':'试招可看实战')+'</span></div>'+
      '<div class="priceTag"><b>'+(chosen?'已装备':got?'已习得':m.cost>0?ledger.price(m.cost):'另有来处')+
      '</b><span>'+(got?'已学换招免费':shelf?afterPrice(m.cost):m.origin)+'</span></div></div></div>';
  }
  function compare(pg){
    const m=pg.move,n=ledger.equipped(m.s);
    pg.verb='返回书页';pg.tip='同一栏的武功　·　对照演示不影响装备';
    pg.focus=m.name+' 对照 '+n.name;
    return '<div class="duet">'+[n,m].map((v,i)=>'<div class="duel">'+redSeal(i?'翻看':'现用')+'<h2>'+v.name+'</h2>'+
      movePreview(v,698,344)+'<div class="techLine"><b>'+v.keys+'</b><span>起手 '+v.motion.wind+' 毫秒</span><span>耗气 '+v.motion.energy+
      '</span></div><p>'+v.about+'</p></div>').join('')+'</div>';
  }

function hero(pg){
    const allocating=pg.id==='stats',vals=allocating?pg.allocate:db.stat;
    const free=db.points+db.stat.reduce((a,n,i)=>a+n-vals[i],0);
    const cap=110+10*(vals[2]+db.extra[2]),hp=clamp(player.hp+cap-player.max,0,cap);
    const effect=(i,n)=>['拳系伤害 +'+6*n+'%','腿系伤害 +'+6*n+'%','生命上限 +'+n*10,'受伤降低 '+n*3+'%',
      '回气 +'+n*5+'%　远程威力 +'+n*6+'%','移速 +'+n*5+'%　攻速 +'+n*4+'%　起跳 +'+n*2.5+'%'][i];
    const xp=db.level===maxLevel?db.carry/160:db.xp/expGoal();
    const rows=attrs.map(([name,desc],i)=>{
      const val=vals[i]+db.extra[i],change=vals[i]-db.stat[i],display=val?effect(i,val):'每点　'+desc;
      const text='<strong>'+name+'</strong><span>'+display+'</span><b>'+
        (change?'<em>'+(change>0?'+':'')+change+'</em>':'')+
        (allocating?'<i data-adjust="-1">−</i>':'')+val+(allocating?'<i data-adjust="1">+</i>':'')+'</b>';
      return allocating?item(i,text):'<div class="row">'+text+'</div>';
    });
    const activities=['分配根基','实战修行','配装三卷','返还点数'];
    const selected=group(pg,allocating?attrs:activities);
    pg.focus=allocating?selected.join('　')+'　'+(vals[pg.pos]+db.extra[pg.pos]):selected;
    pg.verb=allocating?'确定分配':selected;
    pg.tip=allocating?'↑ ↓ 选根基　← → 试增减　每项最多十点':'← → 翻页　↑ ↓ 选择　·　每升一级得三点';
    return '<div class="heroLeaf">'+
      '<div class="heroPrint">'+card('hero',0,810,1080)+
      '<div class="heroTag"><b>沈砚</b><i>画工</i></div></div>'+
      '<div class="heroDetails"><div class="statsTop"><b>等级　'+db.level+'</b>'+stateInfo('',''+xpText(),xp)+
      '<strong>余点 '+free+'</strong></div><div class="heroBars">'+
      stateInfo('生命',hp+' / '+cap,hp/cap)+
      stateInfo('气',Math.floor(player.qi)+' / 200',player.qi/200)+'</div>'+
      '<div class="attrGrid">'+rows.join('')+'</div>'+
      (allocating?'<div class="thin">首尝与修行所得的根基始终保留。按 K 放弃本次修改。</div>':
        '<div class="tabsMini">'+activities.map((v,i)=>item(i,v)).join('')+'</div>')+'</div></div>';
  }
  function skills(pg){
    const list=books.map((_,i)=>ledger.equipped(i)).concat(ledger.byName('grab'));
    const m=group(pg,list);pg.value=m;
    pg.focus=m.name+'　'+m.keys;pg.verb=m.id==='grab'?'练习擒首摔':'查看同栏招式';
    const reel=tapes[db.lesson];
    const advice=db.lesson===2&&!qiCost[ledger.equipped(5).id]?'换上长按 L 的气功波':
      ['近身 J','跳起 J 或 K','长按 L 蓄气，松开命中'][db.lesson];
    pg.tip=reel?'修习「'+reel[0]+'」　'+advice+'　'+db.practice[db.lesson]+' / '+reel[2]:'← → 翻页　↑ ↓ 选栏　·　闪身另可按 L + 空格';
    return '<div class="skillLeaf">'+regular(list.map(v=>'<b>'+v.keys+'</b><span>'+bookName(v)+'</span>'),'movesList')+
      '<div class="tech">'+movePreview(m,800,m.id==='grab'?450:348)+transport()+noteBox(m.name,m.about,m.id==='grab'?'初始常驻，长按 L 仍用所选气招':
        '已学 '+ledger.library.filter(v=>v.s===m.s&&v.id!=='grab'&&ledger.learned(v)).length+' 招　·　换招免费')+'</div></div>';
  }
  function bag(pg){
    const labels=['吃食','佩饰','配装三卷','收支簿'],current=group(pg,labels);
    const all=db.food.reduce((a,b)=>a+b,0);
    const img=(name,i,text)=>'<div>'+card(name,i,150)+'<small>'+text+'</small></div>';
    const title=['随身六味',db.acc.length?'随身两件':'暂未佩戴','三卷换招','近来收支'][pg.pos];
    const stuff=[menuFood.map((f,i)=>img('dish',i,f[0]+' ×'+db.food[i])).join(''),
      db.owned.slice(0,6).map(i=>img('charms',i,(has(i)?'◆ ':'')+charms[i][0])).join(''),
      db.builds.map((v,i)=>img('items',8,'卷'+'壹贰叁'[i]+(v?' · 已记':' · 空白'))).join(''),
      img('charms',14,'手头 '+db.coins+' 元宝')][pg.pos];
    const sub=[['吃食 '+all+' 份','首尝 '+db.tasted.length+' / 6'],
      ['已收 '+db.owned.length+' 件',db.acc.map(i=>charms[i][0]).join('、')||'两处空位'],
      ['记下招式、佩饰和心法','切换时保留冷却'],['收入 '+db.lifetime.in+' 元宝','花费 '+db.lifetime.out+' 元宝']][pg.pos];
    pg.focus=current;pg.verb='翻开'+current;pg.tip='← → 翻页　↑ ↓ 选择';
    return '<div class="columns">'+regular(labels)+'<div class="collection"><h2>'+title+
      '</h2><div class="goods">'+stuff+'</div><div class="thin"><span>'+sub.join('</span><span>')+'</span></div></div></div>';
  }
  function charm(pg){
    const shop=pg.id==='charms',forge=pg.id==='forge';
    const ids=shop?stockV7.map(v=>v[0]):db.owned.filter(i=>!forge||charmUps.some(([n])=>n===i));
    const id=group(pg,ids),rank=db.ranks[id]||0,isOwned=ledger.present(id);
    const [,g,m]=stockV7.find(([i])=>i===id)||[];
    const [name,description]=charmInfo(id);
    const need=shop?yuanPrice(g,m):forge?yuanPrice(...forgeBill(rank)):0;
    pg.value=id;pg.price=need;pg.focus=name;
    pg.verb=shop?(isOwned?'已收入行囊':'购入　'+need+' 元宝'):forge?(rank>=2?'精修已满':'精修　'+need+' 元宝'):has(id)?'卸下':'佩戴';
    pg.tip='↑ ↓ 选佩饰　·　已戴 '+(db.acc.map(i=>charms[i][0]).join('、')||'无');
    const start=Math.min(over(pg.pos,6),Math.max(0,ids.length-7));
    const left='<div class="charmList">'+ids.slice(start,start+7).map((v,i)=>item(i+start,card('charms',v,116)+charmInfo(v)[0]+
      '<small>'+(shop&&ledger.present(v)?'已有':has(v)?'佩戴中':'')+'</small>')).join('')+
      (ids.length>7?'<small>第 '+(pg.pos+1)+' / '+ids.length+' 件</small>':'')+'</div>';
    let effect='';
    if(forge&&rank<2)effect='精修后　'+charmUps.find(([i])=>i===id)[rank+1];
    const next=shop&&!isOwned||forge&&rank<2?afterPrice(need):has(id)?'佩戴中':'已收入行囊';
    return '<div class="columns wide">'+left+'<div class="accessory">'+card('charms',id,405)+
      noteBox(name,description+(effect?'<br>'+effect:''),next)+'</div></div>';
  }
  function styles(pg){
    const heart=pg.id==='heart',tape=pg.id==='tapes';
    const club=heart?ledgerStats:tape?tapes.map(v=>v[0]):['壹　拳路','贰　腿路','叁　气路'];
    const name=group(pg,club),i=pg.pos,record=db.builds[i];
    let title=name,description='',extra='',pic=card('items',8,330);
    if(tape){
      const [,task,n,s,j,,about]=tapes[i],complete=known(s,j),fee=i&&!flag('t'+i)?10:0;
      const skill=ledger.byKey(priceKey(s,j));pic=movePreview(skill,652,292);
      title=skill.name;description=task+'　('+db.practice[i]+' / '+n+')<br>'+about;
      extra=complete?'已经练成':db.lesson===i?'正在修习':fee?'初借 '+fee+' 元宝，续练免费':'免费借阅';
      pg.verb=complete?'已练成':'选这盘录像';
    }else if(heart){
      const count=db.master[i];
      title=talentNames[i]+'　·　'+count+' / 42';
      description=talentDescriptions[i]+'<br>命中 6 招解锁，18 招悟得「'+ledger.byName(masterArts[i]).name+'」。';
      extra=count<6?'还差 '+(6-count)+' 招':db.inner===i?'正在运起':'一次只能运起一种';
      pg.verb=db.inner===i?'收功':'运起心法';
    }else{
      title=record?'已记下这套配装':'空白卷';
      description=record?[record.s.map((v,j)=>bookName(ledger.byKey(priceKey(j,v)))).join('、'),record.a.map(v=>charms[v][0]).join('、')||'未戴佩饰'].join('<br>'):
        '把眼下的武功、佩饰和心法记在这里，以后就能整套换回。';
      extra=record?'心法　'+(talentNames[record.h]||'未运起'):'每卷独立保存';
      pg.verb=record?'选择配装':'记下配装';
    }
    pg.tip=tape?'街上实战才计次数，按 M 到武学页查进度':heart?'按实战命中的出招次数计算':'切换配装不移动根基点数';
    pg.focus=name+'　'+title;
    return '<div class="columns">'+regular(club)+'<div class="roll">'+pic+noteBox(title,description,extra)+'</div></div>';
  }
  function cash(pg){
    pg.count=Math.max(1,Math.ceil(db.cashbook.length/7));pg.verb='合上账簿';pg.tip='↑ ↓ 翻账　·　第 '+(pg.pos+1)+' 页，共 '+pg.count+' 页';
    const rows=db.cashbook.slice(pg.pos*7,pg.pos*7+7);
    return '<div class="accounts"><h2>开局盘缠　46　　收入　'+db.lifetime.in+'　　花费　'+db.lifetime.out+
      '</h2><div><b>名目</b><b>元宝</b><b>经验</b><b>结余</b></div>'+
      rows.map(([name,g,e,,bal,n])=>'<div><span>'+name+(n>1?' × '+n:'')+'</span><b class="'+(g<0?'cost':'')+'">'+
        (g>0?'+':'')+(g||'—')+'</b><span>'+(e||'—')+'</span><span>'+bal+'</span></div>').join('')+
      (!rows.length?'<p>第一笔买卖，从吃碗热干面开始。</p>':'')+'</div>';
  }

  function atlas(pg){
    const ids=itinerary;
    const list=pg.id==='guide'?[pg.target]:ids;
    const id=group(pg,list),data=wards.spots[id];
    const path=wards.route(city.place,id);
    const route=path.length?path.map(n=>n.k==='A'||n.k==='D'?n.k+' '+(n.k==='D'?'往右':'往左')+'到'+n.label:
      n.where+' '+n.k+' 到'+n.label).join('　›　'):'你就在这里';
    const task=city.job===4&&!city.served?'周姨留了碗面，回去取吧':streetBook.tasks[city.job];
    const changed=id==='alley'&&city.won.includes(id);
    pg.focus=world[id].name+'　'+route;pg.value=id;
    pg.verb=pg.id==='guide'?'合上画册':'查看去路';
    pg.tip=city.job&&!city.served&&pg.id==='atlas'?'阿旗的托付　·　'+task:wards.localNote(id);
    if(pg.id==='guide')return '<div class="routePage">'+card('place',id,1000,470)+noteBox(world[id].name+'　·　'+data[0],
      data[1]+(changed?'　印铺开门了，战帖还在墙上。':'　'+data[2]),route)+'</div>';
    const start=Math.max(0,Math.min(pg.pos-4,list.length-8));
    const options=list.slice(start,start+8).map((k,i)=>item(i+start,world[k].name+'<small>'+
      (k===city.place?'此处':db.visits.includes(k)?'去过':wards.spots[k][0])+'</small>')).join('');
    return '<div class="columns onMap"><div class="itinerary">'+options+
      '<span>已访 '+districts.filter(k=>db.visits.includes(k)).length+' / 9 街　·　↑ ↓ 查路</span></div><div class="mapPage">'+
      card('map',id,930,506)+noteBox(world[id].name+'　·　'+(changed?'印铺复业':data[0]),data[1],route)+'</div></div>';
  }
  function controls(pg){
    pg.verb='返回';pg.tip='街斗中也能按 M 暂停';
    const table=[
      ['走街与交手','WASD 走动，同一方向连按两次，第二下按住急跑。街心 W 上、S 下，A 左、D 右。按反方向返回。'],
      ['找人说话','靠近按 E。接单后取面、送面和回话各按一次。K 返回，M 打开画册。'],
      ['街头切磋','在过早街按 J 邀人搭手。J 拳，K 腿，空格跳。两拳一腿挑空后，跳起追打。'],
      ['擒首摔','轻按 L 抓头，拖行时 J 追打三下。K 摔出，靠墙用 A / D / W + K 嵌墙，走近按 J 破墙。'],
      ['闪身与必杀','长按 L 用所选气招。L + 空格闪身。L + J 或 K 放必杀，跳起按 L 用空中气。'],
      ['武学修行','找阿梨试招，或到晒衣巷木人桩。街上击倒敌人，等元宝落地后走近拾取。']
    ];
    return '<div class="controlSheet">'+table.map(([title,t])=>'<div><b>'+title+'</b><p>'+t+'</p></div>').join('')+'</div>';
  }
  function settings(pg){
    const at=bookmark.inspect();
    const saved=at?'已记　'+world[at.where].name+'　·　等级 '+at.data.level+'　·　'+at.data.coins+' 元宝':'还没有试映行程';
    const rows=[
      ['招式与走街','翻看操作','本页可查移动、交谈、抓打、摔墙和施放武学。','键盘游玩　·　鼠标只选界面'],
      ['音效　'+(sound?'开':'关'),sound?'关闭音效':'开启音效','脚步、车铃、纸页、街斗和船笛共用此开关。','当前音量 '+Math.round(mix23.level*100)+'%　　J 降低　L 提高'],
      ['减少动效　'+(softMotion?'开':'关'),'切换动效','关闭逐字、镜头推近、街上飘叶与震屏，武学演示停在命中瞬间。','保留敌人的动作预警'],
      ['全屏显示',document.fullscreenElement?'退出全屏':'开启全屏','窗口将保留画面原有的横向比例。','在显示器上横向试玩'],
      ['记下行程','记下行程','只在这台设备的当前浏览器留一份试映记录。敌人、掉落与战斗过程不记入行程。',saved],
      ['续上行程','读取试映','从上次记下的街道继续走。当前没有记下的进度会被替换。',saved],
      ['重新游历','重新开始','从清晨的过早街重新出发。手动记下的那页会保留。','无关正式冒险与正式存档']
    ];
    const [caption,verb,body,info]=group(pg,rows);pg.verb=verb;pg.focus=caption;pg.tip='← → 翻页　↑ ↓ 选择　·　离开前可手动记下行程';
    return '<div class="columns">'+regular(rows.map(v=>v[0]))+'<div class="settingPage">'+
      card('place',at&&pg.pos===5?at.where:city.place,834,325)+noteBox(caption,body,info)+'</div></div>';
  }
  const layouts={food:meals,snack:meals,books:rack,shelf:rack,compare,hero,stats:hero,skills,bag,
    jewels:charm,charms:charm,forge:charm,heart:styles,outfits:styles,tapes:styles,cash,guide:atlas,atlas,settings,controls};
  function render(){
    const pg=city.page;if(!pg)return;
    const top=pages.indexOf(pg.id),main=top!==-1;
    const content=layouts[pg.id](pg);
    const title=pg.id==='food'&&city.place==='soup'?'桂嫂食单':titles[pg.id];
    const bar=main?'<div class="titles">'+labels.map((v,i)=>action(v,'tab'+i,i===top?'active':'')).join('')+'</div>':
      '<strong>'+title+'</strong><small>'+world[city.place].name+'</small>';
    $desk.innerHTML='<div class="booklet leaf-'+pg.id+'"><div class="binding">'+
      redSeal(stamps[pg.id]||'鄂')+bar+(['books','shelf','compare','tapes'].includes(pg.id)?transport():'')+coins()+action('×','close','crossClose')+'</div>'+
      '<div class="leaf">'+content+'</div><div class="colophon"><span>'+pg.tip+'</span>'+
      action(key('K',main?'合上':'返回'),'back')+action(key('E',pg.verb),'ok','primaryAct')+
      '</div><div id="folioMessage" hidden></div></div>';
    $desk.setAttribute('aria-label',main?labels[top]:title);
    const el=$desk.querySelector('.row[aria-pressed="true"]');
    if(el?.parentElement?.classList.contains('compact'))el.parentElement.scrollTop=Math.max(0,el.offsetTop-el.parentElement.offsetTop-el.parentElement.clientHeight/2);
    drawings($desk);
    $('announcement').textContent=(labels[top]||title)+'　'+(pg.focus||pg.verb);
    if(message)msg(message);
  }
  function tryMove(m){
    if(streetFight.startPractice(m)){
      townPlay.show('world');cue();
    }else status('先收招，到安全处再试');
  }
  function offer(pg){
    const m=pg.value,equipped=ledger.worn(m),known=ledger.learned(m);
    const actions=[['入场试招',()=>tryMove(m)]];
    if(!equipped)actions.push(['和现用武功对照',()=>open('compare',0,{move:m})]);
    if(!equipped&&known)actions.push(['换上　'+m.name,()=>outcome(ledger.order('book',m.key))]);
    if(!known&&pg.id==='books')actions.push(['买下并装备　'+m.cost+' 元宝',()=>outcome(ledger.order('book',m.key,true))]);
    choice('《'+m.title+'》',known?m.keys+'　·　'+(equipped?'已装备':'已习得'):pg.id==='books'?m.name+'　·　'+afterPrice(m.cost):m.origin,actions);
  }
  function purchase(title,price,act){
    if(db.coins<price)return status(shortfall(price));
    confirm(title,'花费 '+price+' 元宝　·　'+afterPrice(price),'确定付账',act);
  }
  function choose(){
    const pg=city.page,i=pg.pos,value=pg.value;
    switch(pg.id){
      case 'food':return outcome(ledger.order('meal',value,pg.side?'pack':'here'));
      case 'snack':return outcome(ledger.order('meal',value,'bag'));
      case 'books':case 'shelf':return offer(pg);
      case 'skills':{
        if(value.id==='grab')return tryMove(value);
        const n=ledger.library.filter(m=>m.s===value.s&&m.id!=='grab');
        return open('shelf',n.indexOf(value),{slot:value.s});
      }
      case 'hero':
        if(i<3)return open(['stats','heart','outfits'][i]);
        return confirm('返还自由点','首尝和修行所得的根基会保留。','免费返还',()=>outcome(ledger.order('stats',attrs.map(()=>0))));
      case 'stats':{
        const result=ledger.order('stats',pg.allocate);
        if(result.ok)back();
        return outcome(result);
      }
      case 'heart':return outcome(ledger.order('heart',i));
      case 'tapes':{
        const fee=i&&!flag('t'+i)?10:0;
        const buy=()=>outcome(ledger.order('tape',i));
        return fee?purchase('借带　'+tapes[i][0],fee,buy):buy();
      }
      case 'outfits':
        if(!db.builds[i])return outcome(ledger.order('build',i,false));
        return choice('配装第 '+'壹贰叁'[i]+' 卷','只切换武学、饰品和心法。',[
          ['换上这套配装',()=>outcome(ledger.order('build',i,true))],
          ['重新记下配装',()=>confirm('覆盖这一卷','只会替换这卷配装。','记下眼前这套',()=>outcome(ledger.order('build',i,false)))]]);
      case 'bag':return open(['snack','jewels','outfits','cash'][i]);
      case 'charms':
        if(ledger.present(value))return status('已经有这一件了，打开行囊即可佩戴');
        return purchase('购入 '+charms[value][0],pg.price,()=>outcome(ledger.order('trinket',value)));
      case 'forge':
        if(db.ranks[value]>=2)return status('已经精修到最高一层');
        return purchase('精修 '+charms[value][0],pg.price,()=>outcome(ledger.order('forge',value)));
      case 'jewels':
        if(!has(value)&&db.acc.length===2)return choice('换上 '+charms[value][0],'选一件换下，旧饰品会留在行囊。',db.acc.map((n,j)=>
          ['换下 '+charms[n][0],()=>outcome(ledger.order('wear',value,j))]));
        return outcome(ledger.order('wear',value));
      case 'atlas':return open('guide',0,{target:value});
      case 'guide':return close();
      case 'settings':
        if(i===0)return open('controls');
        if(i===1){sound=!sound;if(sound)wake();else quiet23();volume23();return render()}
        if(i===2){softMotion=!softMotion;document.body.classList.toggle('lowMotion',softMotion);
          if(softMotion){city.passers=[];city.traffic=null}return render()}
        if(i===3)return full();
        if(!ledger.atRest())return status('交手时不能存取，请先走到安全处');
        if(i===4){
          const write=()=>outcome(bookmark.save());
          return bookmark.inspect()?confirm('记下行程','将替换本机试映专页里的上一趟行程。','记下这一趟',write):write();
        }
        if(i===5){
          if(!bookmark.inspect())return status('还没有可读的试映记录');
          return confirm('续上行程','眼前没记下的变化会丢失。','读取行程',()=>townPlay.start(true));
        }
        return confirm('重新游历','这次没有记下的事会清空，已保存的试映行程不变。','回到清晨',()=>townPlay.start(false));
      default:return back();
    }
  }
  async function full(){
    try{
      if(document.fullscreenElement)await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
      if(city.layer==='desk')render();
    }catch{status('当前窗口不支持全屏')}
  }
  const direction=k=>['KeyW','ArrowUp','KeyA','ArrowLeft'].includes(k)?-1:
    ['KeyS','ArrowDown','KeyD','ArrowRight'].includes(k)?1:0;
  function changeSide(d){
    const pg=city.page;
    if(pg.id==='stats'){
      const next=pg.allocate,v=next[pg.pos]+d;
      const balance=db.points+db.stat.reduce((a,n,i)=>a+n-next[i],0);
      if(d>0&&!balance)return status('余点已用完，可先减去别处的点数');
      if(v<0||v>10)return status(v<0?'只能收回已分配的点数':'这一项已经加满');
      next[pg.pos]=v;status('');render();bump();return;
    }
    if(pg.id==='food'){pg.side=1-pg.side;status('');render();bump();return}
    const tab=pages.indexOf(pg.id);
    if(tab>=0){home(offset(tab,d,pages.length));return}
    highlight(offset(pg.pos,d,pg.count));
  }
  function highlight(i){
    const pg=city.page;
    if(i<0||i>=pg.count)return;
    pg.pos=i;status('');
    render();bump();
  }
  function input(k){
    if(city.layer==='ask')return askKeys(k);
    if(k==='KeyK'||k==='Escape')return back();
    if(k==='KeyM')return close();
    if(city.page.id==='settings'&&city.page.pos===1&&(k==='KeyJ'||k==='KeyL')){
      mix23.level=clamp(Math.round(mix23.level*10)+(k==='KeyL'?1:-1),1,10)/10;
      volume23();render();bump();return;
    }
    const movie={Space:'play',KeyJ:'prev',KeyL:'next',KeyR:'rate'}[k];
    if(movie&&films.length)return filmControl(movie);
    if(k==='KeyE'||k==='Enter')return choose();
    const pg=city.page,d=direction(k);
    if(!d)return;
    if(['KeyA','ArrowLeft','KeyD','ArrowRight'].includes(k))return changeSide(d);
    highlight(offset(pg.pos,d*pg.step,pg.count));
  }
  $desk.onclick=e=>{
    if(city.layer!=='desk')return;
    const b=buttonMode(e.target);if(!b)return;
    b.blur();if(sound)wake();
    const {row,go}=b.dataset;
    if(row!=null){
      const d=Number(e.target.dataset?.adjust);
      if(city.page.id==='stats'&&Math.abs(d)===1){
        if(city.page.pos!==+row){city.page.pos=+row;render()}
        changeSide(d);return;
      }
      return highlight(+row);
    }
    if(['play','prev','next','rate'].includes(go))return filmControl(go);
    if(go==='ok')choose();
    else if(go==='back')back();
    else if(go==='close')close();
    else if(go?.startsWith('tab'))home(+go.slice(-1));
    else if(go?.startsWith('mode')){city.page.side=+go.slice(-1);status('');render()}
  };
  $ask.onclick=e=>{
    if(city.layer!=='ask')return;
    const b=buttonMode(e.target);if(b?.dataset.ask!=null){b.blur();if(sound)wake();accept(+b.dataset.ask)}
  };
  $('finishCut').onclick=()=>{if(city.layer==='cut')finishCut()};
  return {open,home,back,close,render,status,confirm,choice,popup,outcome,askKeys,finishCut,input,tick:tickUI};
})();
