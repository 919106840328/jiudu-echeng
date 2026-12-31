// The adventure journal shares its data with shops, combat and the three scrolls.
// Only the allocation page owns a draft. Leaving the page discards that draft.
const journalUI = (() => {
  const pages = ['hero','skills','bag','atlas','settings'];
  const labels = ['人物','武学','行囊','鄂城志','设置'];
  const cursor = [0,0,0,0,0];
  const volumeName = i => ['甲卷','乙卷','丙卷'][i];
  let pg, parent = false, film, slow = false;
  const subtitle = () => schoolRank() < 0 ? '尚未入门' :
    talentNames[db.inner] + ' · ' + branchRanks[schoolRank()] + '　修为 ' + db.master[db.inner] + ' / ' + grindSteps[1];
  const action = (label,call,cls='') => btn(label,call,cls);
  const item = (i,html,cls='') => btn(html,'folioRow:'+i,'row '+cls,'aria-pressed="'+(i===pg.pos)+'"');
  const redSeal = text => '<em class="stamp">'+text+'</em>';
  const key = (k,t) => '<kbd>'+k+'</kbd> '+t;
  const nav = 'A D 翻页　·　W S 选择';
  const grabText = '轻点 L 抓头，方向拖行。J 连打三下，W + K 摔入后景，近身 J 破墙。';
  function fit(p,img,a,x,y,w,h,cover=false){
    const [l,t,r,b]=a,u=r-l,v=b-t,s=(cover?Math.max:Math.min)(w/u,h/v);
    p.save();p.beginPath();p.rect(x,y,w,h);p.clip();
    p.drawImage(img,l,t,u,v,x+(w-u*s)/2,y+(h-v*s)/2,u*s,v*s);
    p.restore();
  }
  function dish(p,i,x,y,w,h){
    if(i===0)return laneArt.bowl(p,0,x,y,w,h);
    const img=i<3?images.dishes:images.dinner;
    const cuts=i<3?[2,723,1450,2170]:[0,749,1440,2172],j=i%3;
    fit(p,img,[cuts[j],i<3?0:30,cuts[j+1],i<3?723:674],x,y,w,h);
  }
  function cover(p,i,x,y,w,h){
    const pic=images.covers,u=pic.width/4,v=pic.height/4;
    p.drawImage(pic,(i%4)*u+3,Math.floor(i/4)*v+3,u-6,v-6,x,y,w,h);
    const binding=p.createLinearGradient(x,y,x+w*.125,y);
    for(const [n,col] of [[0,'#241403cc'],[.17,'#8960345c'],[.35,'#ffeeae5e'],[.65,'#301e0f9a'],[1,'#2c241400']])
      binding.addColorStop(n,col);
    p.fillStyle=binding;p.fillRect(x,y,w*.126,h);
    p.fillStyle='#241a1792';p.fillRect(x,y+h-2,w,2);
  }
  function art(canvas,kind,id){
    const p=canvas.getContext('2d'),w=canvas.width,h=canvas.height;
    p.clearRect(0,0,w,h);p.imageSmoothingQuality='high';
    if(kind==='dish')dish(p,+id,0,0,w,h);
    else if(kind==='cover')cover(p,+id,0,0,w,h);
    else if(kind==='zhou'||kind==='gui'){
      const y=kind==='zhou'?0:512;
      fit(p,kind==='zhou'?images.cineLocals:images.keepers,[2,y+1,510,y+504],0,0,w,h);
    } else if(kind==='hero'){
      const im=images.portrait;
      p.drawImage(im,0,0,im.width,im.height,0,0,w,h);
    }else if(kind==='place'){
      const im=images[id]||images.rooms,k=world[id]?.room;
      const x=k%2?im.width/2:0,y=k>1?im.height/2:0;
      fit(p,im,k==null?[0,0,im.width,im.height]:[x+3,y+4,x+im.width/2-3,y+im.height/2-5],0,0,w,h,true);
    }
    else if(rects[kind]?.[+id])fit(p,images[kind],rects[kind][+id],1,1,w-2,h-2);
  }
  const card=(kind,id,w=244,h=w,cls='')=>'<canvas class="art '+cls+'" aria-hidden="true" width="'+w+'" height="'+h+'" data-ink="'+kind+'" data-idx="'+id+'"></canvas>';
  const coins=()=>'<span class="money"><i></i>'+db.coins+' <small>元宝</small></span>';
  const group=(pg,arr,columns=1)=>{pg.count=arr.length;pg.step=columns;return arr[pg.pos]};
  const regular=(list,cls='')=>'<div class="rows '+cls+'">'+list.map((content,i)=>item(i,content)).join('')+'</div>';
  const noteBox=(title,text,extra='')=>'<div class="noteBox"><h2>'+title+'</h2><p>'+text+'</p><div class="extra">'+extra+'</div></div>';
  const stateInfo=(name,value,k)=>'<div class="stripe"><span>'+name+'</span><b>'+value+'</b><i><u style="width:'+clamp(k*100,0,100)+'%"></u></i></div>';
  function hero(pg){
    const allocating=pg.id==='stats',vals=allocating?pg.allocate:db.stat;
    const free=db.points+db.stat.reduce((a,n,i)=>a+n-vals[i],0);
    const cap=maxHp()+10*(vals[2]-db.stat[2]),hp=clamp(player.hp+cap-maxHp(),1,cap);
    const effect=(i,n)=>['拳系伤害 +'+6*n+'%','腿系伤害 +'+6*n+'%','生命上限 +'+n*10,'受伤降低 '+n*3+'%',
      '回气 +'+n*5+'%　远程威力 +'+n*6+'%','移速 +'+n*5+'%　攻速 +'+Math.min(24,n*4)+'%　起跳 +'+n*2.5+'%'][i];
    const xp=db.level===maxLevel?db.carry/160:db.xp/expGoal();
    const rows=attrs.map(([name,desc],i)=>{
      const val=vals[i]+db.extra[i],change=vals[i]-db.stat[i],display=val?effect(i,val):'每点　'+desc;
      const text='<strong>'+name+'</strong><span>'+display+'</span><b>'+
        (change?'<em>'+(change>0?'+':'')+change+'</em>':'')+
        (allocating?'<i data-adjust="-1">−</i>':'')+val+(allocating?'<i data-adjust="1">+</i>':'')+'</b>';
      return allocating?item(i,text):'<div class="row">'+text+'</div>';
    });
    const activities=['分配根基','心法经络','配装三卷','练功录像'];
    const selected=group(pg,allocating?attrs:activities);
    pg.focus=allocating?selected.join('　')+'　'+(vals[pg.pos]+db.extra[pg.pos]):selected;
    pg.verb=allocating?'确定分配':selected;
    pg.tip=allocating?'W S 选项　A D 增减　·　每项十点':subtitle();
    return '<div class="heroLeaf">'+
      '<div class="heroPrint">'+card('hero',0,810,1080)+
      '<div class="heroTag"><b>沈砚</b><i>'+(schoolRank()>=0?talentNames[db.inner]:'画工')+'</i></div></div>'+
      '<div class="heroDetails"><div class="statsTop"><b>等级　'+db.level+'</b>'+stateInfo('',''+xpText(),xp)+
      '<strong>余点 '+free+'</strong></div><div class="heroBars">'+
      stateInfo('生命',hp+' / '+cap,hp/cap)+
      stateInfo('气',Math.floor(player.qi)+' / 200',player.qi/200)+'</div>'+
      '<div class="attrGrid">'+rows.join('')+'</div>'+
      (allocating?'<div class="thin">R 重新分配，三卷共用。赠点保留，K 放弃修改。</div>':
        '<div class="tabsMini">'+activities.map((v,i)=>item(i,v)).join('')+'</div>')+'</div></div>';
  }
  function bag(pg){
    const labels=['吃食','佩饰','配装三卷','收支簿'],current=group(pg,labels);
    const all=db.food.reduce((a,b)=>a+b,0);
    const img=(name,i,text)=>'<div>'+card(name,i,150)+'<small>'+text+'</small></div>';
    const title=['随身六味',db.acc.length?'随身两件':'暂未佩戴','三卷换招','近来收支'][pg.pos];
    const stuff=[menuFood.map((f,i)=>img('dish',i,f[0]+' ×'+db.food[i])).join(''),
      db.owned.slice(0,6).map(i=>img('charms',i,(has(i)?'◆ ':'')+charms[i][0])).join(''),
      db.builds.map((v,i)=>img('items',8,volumeName(i)+' · '+(talentNames[v?.h]||'空白'))).join(''),
      img('charms',14,'手头 '+db.coins+' 元宝')][pg.pos];
    const sub=[['吃食 '+all+' 份','首尝 '+db.tasted.length+' / 6'],
      ['已收 '+db.owned.length+' 件',db.acc.map(i=>charms[i][0]).join('、')||'两处空位'],
      ['记下招式、佩饰和心法','切换时保留冷却'],['收入 '+(db.lifetime.in + db.lifetime.seal*SEAL_YUAN)+' 元宝','花费 '+(db.lifetime.out + db.lifetime.paid*SEAL_YUAN)+' 元宝']][pg.pos];
    pg.focus=current;pg.verb='翻开'+current;pg.tip=nav;
    return '<div class="columns">'+regular(labels)+'<div class="collection"><h2>'+title+
      '</h2><div class="goods">'+stuff+'</div><div class="thin"><span>'+sub.join('</span><span>')+'</span></div></div></div>';
  }
  function skills(pg) {
    const list = books.map((b,s) => {
      const i = displayedArt(s);
      return {id:motionAt(s,i), name:b[2][i][0], keys:['J','K','L + J','L + K','空中 L','长按 L'][s], desc:b[2][i][2]};
    });
    list.push({id:'grab',name:'擒首摔',keys:'轻点 L',desc:grabText});
    const form=schoolBattle.state.form;
    if(form>=0) for(const part of [0,1]) {
      const v=schoolArts.entry(form,part);
      if(!v.active || v.id==='dodge')continue;
      Object.assign(list[v.slot], {name:v.name,desc:v.keys+'。'+v.desc,art:part});
    }
    const m = group(pg,list);
    pg.art=m.art;
    pg.move = m.id;
    pg.tip = 'W S 选栏　·　F 慢放　·　H 后按 V 看绝学';
    pg.verb = m.id === 'grab' ? '试练擒摔' : '同栏换招';
    return '<div class="skillLeaf">' +
      regular(list.map(v=>'<b>'+v.keys+'</b><span>'+v.name.replace('八极 · ','')+'</span>'),'movesList') +
      '<div class="tech"><canvas class="strip" width="840" height="360" aria-label="'+m.name+'演示"></canvas>'+
      noteBox(m.name,m.desc,action(slow?'恢复原速':'慢放演示','filmSpeed')+'　'+(m.id==='grab'?'初始常驻':'已装 · '+books[pg.pos][0]))+'</div></div>';
  }
  // Field notes stay in the journal. Looking up a street never travels or
  // advances its traffic, consumes an item or creates a practice enemy.
  const streetNotes = [
    ['street','过早街','一桌两用','朝左对准空桌，轻点 L 抓人，再按 A + K。也可先拿起桌凳，J 挥砸，K 抛出。','车刹稳后往车头摔人，弹回来时接 J。'],
    ['alley','晒衣巷','绷紧的晾衣绳','把对手拖到晾衣绳前，W + K 往后摔。人挂上去，贴近按 J 断绳。','铁杆教头先用 K 破势，趁「破」字亮起再抓。'],
    ['wharf','汉阳桥埠','借一只货箱','正面有敌人先抓人。转身朝箱子轻点 L，按住方向用 J 近砸、K 抛出，空格放下。','红带食笼里有过早，蓝布工具箱散出滚木。也可把对手摔上箱子。'],
    ['pier','江汉关','车到江汉关','听见长喇叭，往店檐下收一步。看清站牌和车门，等追兵让道，再收拾身边的对手。','车停时绕过车头或车尾，留心下车的棍手。'],
    ['market','司门口','警灯扫街','红蓝灯影扫过，先看自己脚下。趁两翼散开，双按同一方向，第二下按住冲出人群。','抓着人时按空格松手，别贪最后一拳。'],
    ['foodlane','户部巷','听铃接餐','看过店内菜单后按 P 点餐。听见双铃，留意来车方向的店印，见餐袋飞起按空格跳接。','堵了路，骑手会绕行。站着等也能收到餐。']
  ];
  function surroundings() {
    const [where,,title,desc,tip] = group(pg,streetNotes);
    pg.tip='W S 换景　·　A D 翻页';
    pg.verb='下一景';
    return '<div class="columns">'+regular(streetNotes.map(([id,n])=>n+(id===zone?'<small>此地</small>':'')))+
      '<div class="routePage">'+card('place',where,800,285)+noteBox(title,desc,tip)+'</div></div>';
  }
  function other(pg) {
    if(pg.id==='surroundings')return surroundings();
    const atlas = pg.id === 'atlas';
    const entries = atlas ? [
      ['行脚图','map',scene.name+'　·　'+scene.mood, scene.desc],
      ['江湖见闻','quest','眼下的事',objective()],
      ['街坊委托','stamps','走街串巷','沿街问候街坊，查一查已接的差事和未了的心愿。'],
      ['手机外卖','phone','捎些吃食','到店里看过菜单，赶路时也能叫一份。'],
      ['借景出招','surroundings','街巷六景','桌凳、晾绳、货箱和来往的车。翻开看看，手边有什么可以借力。']
    ] : [
      ['游戏设置','pause','旅途小憩','音效、震屏、难度、全屏与存档管理。'],
      ['玩法与出招','guide','拳脚入门','WASD 走街，连按同向急跑。近身 E 交谈，H 查看心法。'],
      ['存档迁移','transfer','行囊随身','可把当前进度导出，换个浏览器时再导入。'],
      ['返回标题','title','暂别鄂城','返回封面，下次可从上次停留的街区继续。']
    ];
    const [label,route,title,desc] = group(pg,entries);
    pg.tip = nav;
    pg.verb = label;
    pg.route = route;
    return '<div class="columns"><div>'+regular(entries.map(e=>e[0]))+'</div><div class="routePage">'+
      card('place',atlas?zone:'qin',800,300)+noteBox(title,desc || objective())+'</div></div>';
  }
  function open(tab=0) {
    parent = false;
    pg = {id:pages[tab],tab,pos:cursor[tab]};
    render();
  }
  function render() {
    panel = 'folio';
    film = null;
    const allocating = pg.id==='stats';
    const content = [hero,skills,bag,other,other][pg.tab](pg);
    const tabs = allocating ? '<strong>根基分配</strong><small>'+subtitle()+'</small>' :
      '<div class="titles">'+labels.map((v,i)=>action(v,'folioTab:'+i,i===pg.tab?'active':'')).join('')+'</div>';
    const keys = allocating ? action(key('R','重分'),'folioReset') : action(key('H','心法'),'path');
    show('menu','inkMenu','<article class="booklet leaf-'+pg.id+'"><div class="binding">'+
      redSeal('鄂')+tabs+coins()+action('×','folioClose','crossClose')+'</div>'+
      '<div class="leaf">'+content+'</div><div class="colophon"><span>'+pg.tip+'</span>'+keys+
      action(key('K',allocating||pg.id==='surroundings'?'返回':'合上'),'folioBack')+action(key('E',pg.verb),'folioOK','primaryAct')+
      '</div></article>');
    ov.querySelectorAll('[data-ink]').forEach(el=>art(el,el.dataset.ink,el.dataset.idx));
    if(pg.move && document.body) {
      const canvas = ov.querySelector('canvas.strip');
      if(pg.move==='grab'||pg.art!=null) {
        const demo = {form:pg.art!=null?db.inner:0,art:pg.art,rank:2,time:0,slow};
        film = {tick:ms=>schoolDemoFrame(ms/1000,demo,canvas),setSlow:on=>demo.slow=on};
      } else {
        film = comicMotion(canvas,pg.move,motionData[pg.move],images,rects,false);
        film.setSlow(slow);
      }
    }
  }
  function exit() { parent = false; pg = film = null; }
  function returnHere() {
    if (!parent || !pg) return false;
    open(pg.tab);
    return true;
  }
  function branch(v) {
    parent = true;
    film = null;
    handle(v);
  }
  function adjust(delta) {
    const i=pg.pos, vals=pg.allocate;
    const spare=db.points+db.stat.reduce((a,n,j)=>a+n-vals[j],0);
    vals[i]=clamp(vals[i]+delta,0,Math.min(10,vals[i]+spare));
    render();
  }
  function ok() {
    const n=pg.pos;
    if(pg.id==='stats') {
      const old=maxHp();
      db.points+=db.stat.reduce((a,v,i)=>a+v-pg.allocate[i],0);
      db.stat=pg.allocate.slice();
      player.hp=clamp(player.hp+maxHp()-old,1,maxHp());
      write(); chime(); open();
    } else if(pg.id==='hero') {
      if(!n) { pg={id:'stats',tab:0,pos:0,allocate:db.stat.slice()}; render(); }
      else branch(['','path','outfits','vhs'][n]);
    } else if(pg.id==='skills') {
      if(pg.move==='grab') {
        schoolHall = {form:0,rank:2,first:false,teacher:false,origin:'folio',paused:false,time:0};
        startSchoolTrial();
      } else { slot=n; branch('load'); }
    } else if(pg.id==='bag') branch(['bag','charm','outfits','till'][n]);
    else if(pg.id==='surroundings') select((n+1)%pg.count);
    else if(pg.route==='surroundings') {
      pg={id:'surroundings',tab:pg.tab,pos:Math.max(0,streetNotes.findIndex(([id])=>id===zone))};
      render();
    } else branch(pg.route);
  }
  function input(k) {
    const draft = pg.id==='stats';
    if (['Escape','KeyK'].includes(k) && pg.id==='surroundings') return open(pg.tab);
    if (['KeyM','Escape','KeyK'].includes(k)) return draft && k!=='KeyM'?open():resume();
    if (['KeyE','Enter','Space','KeyJ'].includes(k)) return ok();
    if (!draft && k==='KeyH') return branch('path');
    if (k==='KeyR' && draft) { pg.allocate.fill(0); return render(); }
    if (k==='KeyF' && film) {
      slow=!slow;
      film.setSlow(slow);
      ov.querySelector('[data-do="filmSpeed"]').textContent=slow?'恢复原速':'慢放演示';
      return;
    }
    const dx=['KeyD','ArrowRight'].includes(k)?1:['KeyA','ArrowLeft'].includes(k)?-1:0;
    if(dx) return draft?adjust(dx):open((pg.tab+dx+pages.length)%pages.length);
    const dy=['KeyS','ArrowDown'].includes(k)?1:['KeyW','ArrowUp'].includes(k)?-1:0;
    if(dy) select((pg.pos+dy+pg.count)%pg.count);
  }
  function select(i) {
    pg.pos=i;
    if(pg.id!=='stats' && pg.id!=='surroundings') cursor[pg.tab]=i;
    render();
  }
  // Keep the shop and the carried provisions on the same inventory. Only
  // inventoryAction() spends coins, applies the first taste and writes the save.
  let meal;
  function meals(which,msg='') {
    const bag = which==='bag', soup=zone==='soup';
    const list=bag?menuFood.map((_,i)=>i):shopItems[zone];
    if(!list) return false;
    if (mode!=='menu' || panel!==which || meal?.zone!==zone)
      meal={zone,pos:0,side:0};
    panel=which;
    const {pos,side}=meal;
    const i=list[pos], [name,cost,h,q]=menuFood[i], fresh=!db.tasted.includes(i);
    streetMeal.warm(i);
    const notes=['碱面烫好，浇一勺芝麻酱，趁热拌开。','边上一圈软，中间薄脆。蘸点汤，香得很。','玻璃瓶上还挂着水珠。喝一口，暑气就散了。','薄薄一层蛋皮，裹着糯米、鲜肉和笋丁。锅底那面最香。','荷叶解开，米粒沾着鸡汁。小心里头那一口热气。','洪湖的藕，煨到筷子一碰就断。先舀一勺汤。'];
    const chef=bag?'':'<div class="chef">'+card(soup?'gui':'zhou',0,318,295)+'<div><h3>'+
      (soup?'桂嫂':'周姨')+'</h3><p>'+(soup?'汤是慢火煨的。':'面要趁热拌。')+'</p></div></div>';
    const rows=list.map((n,j)=>btn(card('dish',n,158,146)+'<strong>'+menuFood[n][0]+'</strong><small>'+
      (bag?'× '+db.food[n]:menuFood[n][1]+' 元宝')+'</small>'+(!db.tasted.includes(n)?'<b class="dots">初</b>':''),
      'dishPick:'+j,'row','aria-pressed="'+(j===pos)+'"')).join('');
    const picture='<div class="dishImage">'+card('dish',i,722,649)+'<b class="flavor">'+(fresh?'首尝有益':'尝过')+'</b></div>';
    const info='<div class="description"><h2>'+name+'</h2><p>'+notes[i]+'</p><div class="receipts"><b>'+
      (h?'恢复 '+effectiveHeal(i)+' 生命':'恢复 '+q+' 气')+'</b><span>'+(fresh?'首尝永久 ':'已得 ')+attrs[foodPoint[i]][0]+
      ' +1</span></div><div class="thin">生命 '+Math.ceil(player.hp)+' / '+maxHp()+'　气 '+Math.floor(player.qi)+' / 200</div></div>';
    const choices=bag?[['吃一份','eat:'+i,!db.food[i]],['手机点餐','phone']]:
      [['堂食','dine:'+i],['打包','get:'+i],['吃存粮 ×'+db.food[i],'eat:'+i,!db.food[i]]];
    if(!bag&&!soup)choices.push(['拌面','wok'],['送面','jobs'],[db.bento?'便当 ×'+db.bento:'便当 18','bento',db.bento>0],
      ['挂面 '+db.hung+'/3','share',db.hung>=3]);
    meal.choices=choices;
    meal.count=list.length;
    const hint=bag?'首尝 '+db.tasted.length+' / 6　·　'+world[sourceShop(i)].name:
      ['趁热吃　·　'+cost+' 元宝','带在身上　·　'+cost+' 元宝','吃行囊里的存粮','掌勺，替周姨拌一碗热干面','街坊委托　·　送面换腿法','便当　·　击退敌人时恢复生命','挂一碗给街坊　·　5 元宝'][side];
    const opts=choices.map(([name,a,disabled],k)=>btn(name,a,side===k?'hot':'',disabled?'disabled':''));
    show('menu','inkMenu','<article class="booklet leaf-food"><div class="binding">'+redSeal(bag?'食':'味')+
      '<strong>'+(bag?'随身吃食':soup?'桂嫂食单':'周记食单')+'</strong><small>W S 选菜　A D 选做法　E 确认</small>'+coins()+action('×','back','crossClose')+
      '</div><div class="leaf"><div class="menuMeal"><div class="dishList '+(bag?'bagList':'')+'">'+chef+rows+
      '</div><div class="dishMain">'+picture+info+'<div class="pair">'+opts.slice(0,3).join('')+
      '</div></div></div></div><div class="colophon"><span>'+(msg||hint)+'</span>'+opts.slice(3).join('')+
      action(key('K','返回'),'back')+'</div></article>');
    ov.querySelectorAll('[data-ink]').forEach(el=>art(el,el.dataset.ink,el.dataset.idx));
    return true;
  }
  function mealKey(k) {
    if (!meal) return false;
    if(['KeyE','Enter','Space','KeyJ'].includes(k)) {
      const [,a,disabled]=meal.choices[meal.side];
      if(!disabled)handle(a);
      return true;
    }
    if(['KeyW','ArrowUp','KeyS','ArrowDown'].includes(k)) {
      const n=meal.count;
      meal.pos=(meal.pos+n+(['KeyW','ArrowUp'].includes(k)?-1:1))%n;
    } else if(['KeyA','ArrowLeft','KeyD','ArrowRight'].includes(k)) {
      const n=meal.choices.length;
      meal.side=(meal.side+n+(['KeyA','ArrowLeft'].includes(k)?-1:1))%n;
    } else return false;
    meals(panel); return true;
  }
  function dispatch(v,i) {
    if (mode==='menu' && (panel==='food'||panel==='bag') && v==='dishPick') {
      meal.pos=i;meals(panel);return true;
    }
    if (v==='path' && panel==='folio') parent=true;
    if(v==='journal') { open(); return true; }
    if(mode!=='menu' || panel!=='folio') return false;
    if(v==='folioTab') open(i);
    else if(v==='folioRow') {
      if(pg.pos===i && pg.id!=='stats') ok(); else select(i);
    } else if(v==='folioClose') resume();
    else if(v==='folioReset') input('KeyR');
    else if(v==='folioBack' || v==='back') input('KeyK');
    else if(v==='folioOK') ok();
    else if(v==='filmSpeed') input('KeyF');
    else return false;
    return true;
  }
  return {open,exit,returnHere,dish,restore:()=>open(pg?.tab||0),cover,meals,mealKey,action:dispatch,input,tick:dt=>film?.tick(dt*1000),
    adjust:(index,delta)=>{pg.pos=index;adjust(delta);}};
})();
