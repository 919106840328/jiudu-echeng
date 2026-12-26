'use strict';
// Travel and directions share one graph. A note in the folio is never a travel action.
const wards=(()=>{
  const spots={
    street:['晨市','左边红布招牌是周记，右边木匾下是漫画屋。石阶通往晒衣巷。','过早时分，按 J 邀人搭手。'],
    alley:['据点','拱门通黎黄陂路。左边印铺，右边木人桩。','棍客守巷。正踢破势，见「破」可擒铁杆教头。'],
    pier:['江畔','蓝褂子的小满在栏杆边。右行到汉阳桥埠，街心往上回过早街。','驳船边有脚夫拦路，沿着栏杆能绕开。'],
    red:['街巷','照相馆在左侧。街心往下回晒衣巷，往右到黄鹤楼。','夜行擅长突进，朝他侧面错开一步。'],
    qin:['歇脚','湖边找老许歇脚，往右回过早街。','清静处。坐一坐，回满生命和气。'],
    wharf:['险地','左侧货仓学棍，船旁听笛。往左回江汉关，往上去户部巷。','对手源源不断。随时可以离开，战利品留在原地。'],
    market:['夜市','左边是桂嫂藕汤，右边绿篷下卖佩饰。中间石阶通黄鹤楼。','买卖街。想练拳，按 J 邀人搭手。'],
    foodlane:['戏台','左边找曲小灯，右边听鼓。街心往上是司门口，往下到桥埠。','腿法见长。留心青衣的回身旋踢。'],
    tower:['夜擂','月下看江景。往右走，在石栏边按 E 约战。','守楼鹤影不可擒。避开落点，抓小兵撞向她。'],
    noodle:['早点','周姨在柜台边。红绳纸袋是小满的，别吃错了。','周记三味，第一次吃下去才能长根基。'],
    comic:['书铺','阿梨在左边。右边的楼梯通往录像厅。','翻看、比较、试招都免费。'],
    video:['影厅','阿南在放映机旁。一次借一盘，换带再练也接得上。','去街上实战，木人桩不计次数。'],
    soup:['宵夜','桂嫂守着瓦罐，右边能看见江上灯火。','豆皮、糯米鸡、藕汤各有一味。']
  };
  const people={
    riderTalk:['qi',402,'和阿旗交谈','车铃没响，先见你来了。'],
    man:['yu',390,'和小满交谈','嘘，听一哈。'],
    book:['li',406,'找阿梨翻漫画','喜欢哪一本？先翻。'],
    store:['vendor',383,'逛饰品摊','合不合手，戴上才晓得。'],
    watch:['watch',381,'和陶二响对表','还差一声。'],
    studio:['qiu',390,'找邱师傅洗相片','看这边！'],
    lantern:['lamp',397,'和曲小灯交谈','小心浆糊没干。'],
    tape:['nan',398,'找阿南借录像','带子都倒回头了。'],
    xu:['xu',409,'找老许歇脚','来，坐一哈。']
  };
  Object.assign(streetBook.cast,{
    li:['阿梨','#704359','keepers',0],gui:['桂嫂','#434c78','keepers',3],
    vendor:['贺师傅','#326455','keepers',4],nan:['阿南','#9a4726','keepers',5],
    watch:['陶二响','#285e59','friends',0],lamp:['曲小灯','#9e3528','friends',1,[1,4]],
    qiu:['邱师傅','#845128','friends',2,[2,5]],xu:['老许','#285476','friends',3]
  });
  streetBook.people={li:['neighbors',1,196],gui:['neighbors',5,204],vendor:['neighbors',6,199],
    nan:['neighbors',4,199],watch:['cast',0,211],lamp:['cast',1,202],qiu:['cast',2,201],xu:['neighbors',3,204]};
  Object.assign(streetBook.places,Object.fromEntries(Object.entries(world).map(([k,o])=>[k,o.name])));
  const objects={
    post:'靠近木人桩',print:'看看印铺',ledger:'翻开赊账簿',bell:'看书摊的旧船票',
    cat:'逗逗橘猫',ticket:'翻查票根',disc:'听老唱机',staff:'挑一根竹棍',boat:'听听船号',
    steam:'掀开蒸笼',stage:'看戏台鼓谱',seal:'画中夜擂',tiles:'看地上的鹤纹',photo:'看旧合照',
    reel:'倒带看片尾',soupStory:'看看沿江夜景',strings:'听一听琴台回声'
  };
  const roomBack={noodle:'street',comic:'street',video:'comic',soup:'market'};
  const roomStart={noodle:[614,431,1],comic:[435,428,-1],soup:[396,428,-1],video:[394,430,1]};
  // One grid for the street exits, the atlas and the route finder.
  // A missing neighbour is the end of the street. Shops use their painted
  // thresholds, so they never compete with the up/down lane in the middle.
  const grid=[
    [null, 'red',   'tower'],
    [null, 'alley', 'market'],
    ['qin','street','foodlane'],
    [null, 'pier',  'wharf']
  ];
  const crossings={red:477,tower:492,alley:447,market:523,street:477,foodlane:444,pier:550,wharf:526};
  const reverse={W:'S',S:'W',A:'D',D:'A'};
  const streets=Object.fromEntries(Object.keys(world).map(id=>[id,[]]));
  function connect(from,to,k,x,where,backX,backWhere){
    const add=(a,b,key,at,part)=>streets[a].push({id:'door',to:b,k:key,x:at,label:world[b].name,where:part});
    add(from,to,k,x,where);
    add(to,from,reverse[k],backX,backWhere);
  }
  grid.forEach((row,r)=>row.forEach((key,col)=>{
    if(!key)return;
    const right=row[col+1],up=grid[r-1]?.[col];
    if(right)connect(key,right,'D',933,'走到最右',27,'走到最左');
    if(up)connect(key,up,'W',crossings[key],'街心',crossings[up],'街心');
  }));
  for(const [room,host] of Object.entries(roomBack)){
    const [fraction]=world[host].doors.find(([,,to])=>to===room);
    connect(host,room,'W',fraction*960,fraction<.35?'左侧':'右侧',480,room==='video'?'下楼':'出店');
  }
  function links(key){return streets[key].slice()}
  function route(start,target){
    const seen=new Set([start]),q=[[start,[]]];
    for(const [n,path] of q){
      if(n===target)return path;
      const exits=links(n).sort((a,b)=>'SWAD'.indexOf(a.k)-'SWAD'.indexOf(b.k));
      for(const next of exits){
        if(seen.has(next.to))continue;
        seen.add(next.to);q.push([next.to,path.concat(next)]);
      }
    }
    return [];
  }
  function arrival(dest,src,exit){
    if(!exit)return roomStart[dest]||(dest==='pier'?[561,429,1]:[world[dest].spawn*960,429,1]);
    if(exit.k==='A')return [857,429,-1];
    if(exit.k==='D')return [103,429,1];
    if(roomStart[dest]&&roomBack[dest]===src)return roomStart[dest];
    // Align with the return lane, even at a place with several W doors.
    const back=streets[dest].find(n=>n.to===src&&n.k===reverse[exit.k]);
    if(!back)throw Error('Missing return path '+dest+' → '+src);
    return [back.x,dest==='pier'?429:back.k==='W'?401:436,1];
  }
  function nodes(key){
    const result=links(key);
    for(const [f,,target,npc] of world[key].doors){
      if(world[target])continue;
      const x=Math.round(f*960);
      let data=people[target];
      if(target==='food')data=key==='noodle'?['zhou',406,'找周姨看食单','过早没？']:['gui',404,'找桂嫂点宵夜','汤还煨着。'];
      if(data){
        const [id,y,label,hello]=data;
        result.push({x,y,id,npc,label,hello});
      }else if(objects[target]){
        if(target==='cat')continue;
        result.push({id:target,x,y:348,label:objects[target]});
      }
    }
    const open=key==='alley'&&city.won.includes('alley');
    if(key==='street'||key==='alley')result.push({id:'cat',npc:open?null:7,x:key==='street'?810:652,y:open?351:434,label:objects.cat,hello:'喵。'});
    if(open)result.push({id:'duel',x:528,y:370,label:'再会铁杆教头'});
    return result;
  }
  function ready(){
    if(city.training)return null;
    const p=player;
    let best=null,score=Infinity;
    for(const n of city.nodes){
      if(city.fighting&&(n.id==='cat'||!n.k&&n.npc==null&&n.id!=='staff'&&n.id!=='boat'))continue;
      const dx=abs(p.x-n.x),dy=abs(p.y-n.y);
      let d;
      if(n.k==='S')d=(n.to===roomBack[city.place]||dx<87)&&p.y>458?498-p.y+6:Infinity;
      else if(n.k==='W')d=dx<79&&p.y<391?Math.hypot(dx,p.y-scene.min)*.75:
        !city.fighting&&dx<70&&p.y<451?141+dx:Infinity;
      else if(n.k)d=dx<39?dx*1.23:Infinity;
      else{
        const hand=streetBook.handoff(city,n.id);
        d=Math.hypot(dx,dy*1.23);
        if(d>(n.id==='cat'?72:n.npc!=null?140:106))continue;
        if(hand)d-=150;
      }
      if(d<score){score=d;best=n}
    }
    return best;
  }
  function threshold(dx,dy){
    if(city.training||!dx&&!dy)return;
    let found,near=Infinity;
    for(const n of city.nodes){
      if(!n.k||n.k===city.throwDirection)continue;
      const gap=abs(n.x-player.x);
      const valid=n.k==='W'?dy<0&&player.y<=scene.min+3&&gap<79:
        n.k==='S'?dy>0&&player.y>=490&&(gap<87||scene.room!=null):
        n.k==='A'?dx<0&&player.x<=30:dx>0&&player.x>=930;
      if(valid&&gap<near){near=gap;found=n}
    }
    return found;
  }
  function hint(n){
    if(!n)return '';
    if(n.k)return (n.k==='W'&&world[n.to].room!=null?'进':'去')+n.label;
    if(n.id==='print'&&city.won.includes('alley'))return flag('print')?'看新印的画':'领取印铺谢礼';
    if(n.id==='qi'&&city.served&&!ledger.learned(ledger.byName('blink')))return '向阿旗学穿巷步';
    if(n.id==='seal'&&city.won.includes('tower'))return '再会守楼鹤影';
    if(n.id==='staff')return ledger.learned(ledger.byName('staff'))?'看看旧竹棍':city.won.includes('wharf')?'学桥头拦江棍':'看货仓的竹棍';
    if(n.id==='boat')return flag('ship')?'再听一次船笛':'听一听船笛';
    if(n.id==='photo'&&city.won.includes('tower')&&!ledger.learned(ledger.byName('sixRay')))return '从合照中悟招';
    return streetBook.handoff(city,n.id)?.label||n.label;
  }
  function greet(n){
    if(!n?.hello)return '';
    if(n.id==='qi'&&city.served&&!ledger.learned(ledger.byName('blink')))return '哎，我教你一招穿巷的步子！';
    if(n.id==='qi')return city.won.includes('alley')?'巷里安静了，我能抄近道啦。':
      ['哎，沈砚！','面在周记。','别让面坨了。','送到了？','辛苦啦！'][city.job];
    if(n.id==='zhou')return city.job===1?'小满的面好啦！':city.job===2?'小心拿，别洒了。':city.served?'还添点么事？':n.hello;
    if(n.id==='yu'&&city.job===3)return '替我谢谢阿旗！';
    if(n.id==='cat'&&city.pet)return '呼噜噜……';
    return n.hello;
  }
  // One current, useful clue on the open page. No checklist over the road.
  function localNote(place){
    const knows=id=>ledger.learned(ledger.byName(id));
    const won=city.won.includes(place);
    const tastes=shopItems[place]?.filter(i=>!ledger.first(i)).length;
    switch(place){
      case 'street':return city.served&&!knows('blink')?'阿旗还有一招穿巷的身法想教你。':
        !city.served?'阿旗的托付　·　'+(city.job===4?'找周姨领碗热干面':streetBook.tasks[city.job]):
        !city.pet?'漫画屋门口的橘猫还在等人。':'过早街　·　阿旗又蹬上了车。';
      case 'noodle':
        if(city.job===1||city.job===4&&!city.served)return city.job===1?'周姨备好了小满的面，走近按 E 取走。':'周姨给你留了碗热干面，走近按 E 领取。';
        return '早点尝过 '+tastes+' / 3 味　·　给后来的人留了 '+db.hung+' 碗面';
      case 'soup':return '夜宵尝过 '+tastes+' / 3 味　·　昼夜共尝 '+db.tasted.length+' / 6 味';
      case 'comic':return '书架上已学 '+ledger.shelves.filter(ledger.learned).length+' / '+ledger.shelves.length+' 招　·　右边楼梯上二楼';
      case 'video':return db.lesson>=0?'修习「'+tapes[db.lesson][0]+'」　'+db.practice[db.lesson]+' / '+tapes[db.lesson][2]:
        '已练成 '+tapes.filter(t=>known(t[3],t[4])).length+' / 3 盘　·　第一盘免费';
      case 'market':return '找贺师傅精修佩饰　·　每件最多两次';
      case 'red':return flag('film')?'邱师傅送的定影镜，能延长连击时间。':'照相馆门口的邱师傅想拍一张街景。';
      case 'foodlane':return !flag('patched')?'曲小灯缺一片红纸。':!won?'戏台要开锣了，先让门前清静些。':
        !knows('craneKick')?'再找曲小灯走一遍台步。':'戏台灯火通明，鼓点记在台边。';
      case 'alley':return !won?'巷子静下来，印铺才敢重新开张。':!flag('print')?'印铺开门了，左边绿门里有份谢礼。':'拱门右边的战帖可以约教头单练。';
      case 'pier':return city.job===2?'小满在江边等你，按 E 递上热干面。':!knows('still')?'跟陶二响对对表，听第二声钟。':'小满的录音机里，留着江上的声音。';
      case 'wharf':return !won?'桥下击倒三人，货仓师傅就肯教棍。':!knows('staff')?'去左边货仓，找红绳绑着的竹棍。':
        !flag('ship')?'在货船边按 E 听一声船笛。':'往左到江汉关，往上到户部巷。';
      case 'qin':return !knows('chord')?'靠近右边的琴，听一段知音破阵曲。':knows('mirror')?'老许身旁的长凳还空着。':
        flag('ship')?'带着船笛的回声，去听第二遍琴。':'江汉关往右走，去桥埠听一声船笛。';
      case 'tower':return !won?'夜擂随时可约，按 E 登擂。':!knows('sixRay')?'石板上落了张合照，站到跟前看看。':'落羽又聚拢了，守楼人还在等你。';
    }
    return '';
  }
  const say=(who,face,text,next=null)=>({who,face,text,next});
  const answer=(title,next,action)=>({title,next,action});
  const bye=answer('先走了','exit');
  const sh=(text,next=null)=>say('shen',1,text,next);
  const line=(id)=>{
    const won=city.won.includes('alley');
    switch(id){
      case 'zhou':{
        const l=streetBook.start('zhou',city);
        if(won)l.text='巷口那家印铺又开张了。\n早上还拿了一沓新食单来。';
        l.next[0]=answer('看看食单','food');
        l.next.splice(1,0,answer('给后来的人留碗面','share'));
        return l;
      }
      case 'qi':{
        const l=streetBook.start(id,city);
        if(city.served&&!ledger.learned(ledger.byName('blink')))l.next.unshift(answer('教我那步穿巷的身法','footwork'));
        if(won&&city.job===4)l.text='我从巷子穿过来的。你听，\n现在连我这只破车铃都听得见了。';
        return l;
      }
      case 'li':return say('li',0,flag('bought')?'书角都卷了。上回那招，练成没有？':
        '想看哪一本？这儿能试。\n先说好，打木人可以，碰倒书架你来码。',[
        answer('翻翻武侠漫画','books'),answer('哪本最适合近身？',say('li',1,'《铁肩担月》。人多了，低头，沉肩。\n别对着书架。',[answer('翻到《铁肩担月》','shoulder'),bye])),
        answer('说说这张旧船票',say('li',2,'夹在旧书里的。背面写着江汉关。\n我没舍得扔，万一还有人回来找呢。')),bye]);
      case 'gui':return say('gui',0,'汤是天没亮就上了火的。\n你想喝头一勺，还是捞底下的藕？',[
        answer('看看夜市食单','food'),answer('先来碗汤','ribs'),bye]);
      case 'vendor':return say('vendor',0,'挑两件趁手的就够了。戴多了，\n隔三条街都听得见你叮当响。',[
        answer('看看佩饰','charms'),answer('精修手里这件','forge'),bye]);
      case 'nan':return say('nan',0,'柜子上那三盘是教学带。\n挑一盘出去练。换带子，学过的也还算。',[answer('选一盘带子','tapes'),bye]);
      case 'watch':return say('watch',0,'你听。大钟敲一下，桥底下还回一声。\n我这表快了，还是桥慢了？',[
        answer('闭上眼，数一数','listen'),bye]);
      case 'lamp':return say('lamp',flag('patched')?1:0,flag('patched')?
        '你补的那盏亮了。师傅说，今晚能开锣。':'纸都糊好了。偏偏最高那盏，差一块红的。',[
          answer(flag('patched')?'陪我走一遍台步':'帮忙糊上灯纸',flag('patched')?'playhouse':'patch'),bye]);
      case 'qiu':return say('qiu',flag('film')?1:0,flag('film')?'刚才你站过的地方，光正好。':'我喊一、二，你别急着笑。\n往巷子那头看。对，就这样。',[answer('拍张街景照','photo'),bye]);
      case 'xu':return say('xu',0,'船上坐一路，下来还在晃。\n这儿有张长凳，坐到不晃了再走。',[answer('歇一歇','rest'),answer('问问桥下货仓',say('xu',0,'往右到过早街，街心往下到江汉关。\n再往右就是桥下。打累了，原路回来歇。')),bye]);
      case 'cat':case 'yu':return streetBook.start(id,city);
      case 'post':return sh('桩上有三道浅印，正好到我肩膀。',[answer('对木人练招','dummy'),answer('翻开武学','skills'),bye]);
      case 'print':return sh(won?'门开了。刚印的门神还泛着油光。':'门闩从里面插着。巷子里一响棍声，\n里头的滚筒就停了。',won?[answer(flag('print')?'看看新画':'收下谢礼','print'),bye]:null);
      case 'duel':return sh('铁杆倚在墙边，教头拿下巴点了点空地。',[answer('单练一场','duel'),bye]);
      case 'seal':return sh('楼前一圈白羽，风这么大，一根都没飞走。',[answer('登擂会一会鹤影','boss'),bye]);
      case 'ledger':return sh('账本压在盐罐下。靠窗那页，\n多画了 '+db.hung+' 只碗。',[answer('看我的收支','cash'),bye]);
      default:return null;
    }
  };
  return {spots,grid,links,localNote,roomBack,roomStart,route,arrival,nodes,ready,threshold,hint,greet,line};
})();
