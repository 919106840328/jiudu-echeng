// The adventure owns the persistent character. A challenge suspends the world
// by reference and runs its own actors. Only explicit lessons, cleared bouts
// and chosen, already learned scrolls cross this boundary.
const native94=(()=>{
  const A=alley09,J=journey93,S=J.book;
  const origins={
    hundred:'翻页漫画屋买《百步入巷》 · 14 元宝',lowSlide:'翻页漫画屋买《青石路》 · 18 元宝',
    uproot:'晒衣巷 · 学开门炮或过两阵请教教头',ramgate:'Q 巷口擂台 · 第二阵首胜',
    windmill:'漫画屋二楼 · 学成天台飞脚',cloudkick:'户部巷 · 向曲小灯学艺',
    echocharge:'古琴台 · 向老许学艺',skimwave:'过早街 · 面铺奇遇或准时送面'
  };
  const attached={gate:'uproot',swallow:'cloudkick',returning:'echocharge',twin:'skimwave',rider:'windmill'};
  let w=null,row=0,carry=0,changed=false;
  const liveGame=()=>!J.active&&mode==='play'&&!!player&&!schoolIsTrial()&&!lake;
  // Introduce squad tactics after the first exhibition and the new tower phases after the third.
  const street=()=>liveGame()&&(zone==='alley'&&db.alleyWins>0||zone==='tower'&&phase==='last'&&db.alleyWins>=3&&foes.some(f=>f.kind==='crane'&&f.boss));
  const enemy=()=>J.active||street();
  const token=id=>{const b=J.meta.get(id);return priceKey(b.s,b.j)};
  function add(data,id){
    if(!id||data.known.includes(token(id)))return false;
    data.known.push(token(id));return true;
  }
  function link(data){
    for(const [id,extra] of Object.entries(attached))if(data.known.includes(token(id)))add(data,extra);
    if(data.alleyWins>=2)add(data,'ramgate');
  }
  function reset(){
    flow94.reset();alleyStudy.reset();
    for(const m of [alleySquad,alleyElite,alleyBoss])m.reset?.();
    A.fxMarks=[];A.call=A.flourish=A.drill=null;A.stats=A.makeStats();
  }
  function sync(){
    if(!liveGame())return;
    if(A.form!==Math.max(0,db.inner)){flow94.reset();A.form=Math.max(0,db.inner)}
    A.round=street()?(foes.some(f=>f.kind==='crane'&&f.boss)?2:foes.some(f=>f.rank==='elite')?1:0):0;
    if(A.fxMarks.length)A.fxMarks=A.fxMarks.filter(e=>live-e.at<.46);
  }
  const formName=()=>J.native&&!J.dojo&&w.rank<0?'未入门':talentNames[A.form];
  const rank=()=>Math.max(0,w?.rank??0);
  function loadout(){
    const d=w.db;
    Object.assign(db,{inner:d.inner,level:d.level,schools:d.schools.slice(),master:d.master.slice(),
      originalArts:d.originalArts.slice(),stat:d.stat.slice(),extra:d.extra.slice(),known:d.known.slice(),
      slots:S.slots.map(id=>J.meta.get(id).j),owned:d.owned.slice(),acc:d.acc.slice(),lesson:-1,guidance:false});
    A.form=J.form;player.hp=player.max=maxHp();player.qi=150;schoolClearLesson();
  }
  const ledger=()=>J.active?(J.native&&!J.dojo?w.db.alleyStudy:null):db.alleyStudy;
  function commit(){changed=true;persistCharacter(w.db)}
  function studyChanged(){
    if(!J.active)write();
    else if(J.native&&!J.dojo)commit();
  }
  function lesson(id,extra){
    if(!w||J.dojo||!extra||attached[id]!==extra)return;
    if(add(w.db,extra))commit();
  }
  function award(){
    if(J.dojo||J.tape||A.drill||A.round!==S.wins||S.wins===3)return;
    w.db.alleyWins=++S.wins;
    if(S.wins===2){add(w.db,'ramgate');S.skills.add('ramgate')}
    J.payout={first:true};commit();
  }
  function open(free){
    if(w||J.active||!(mode==='start'&&free||liveGame()))return false;
    if(mode==='play'&&(shots.length||tideC.pending()||foes.some(f=>f.held||f.flight)||player.a||player.z||player.toss||player.stun>0||player.knock>0||
      player.cargo||player.hp<=0||down.KeyL||heldQi||adventureGrip.grip||streetBattle.state.intro||pending))return false;
    w={...schoolCapture(),dead,ambient,softMotion,rank:schoolRank(),hidden:ov.hidden,
      schoolFistTarget,schoolCatchUntil,schoolWaveUntil,
      street:{...streetBattle.state},scenery:streetScenery.state,rack:streetRack.capture(),
      display:['tools','hint','touch'].map(id=>$(id)).filter(el=>el?.style).map(el=>[el,el.style.display])};
    for(const [el] of w.display)el.style.display='none';
    changed=false;row=0;carry=0;
    J.form=A.form=Math.max(0,db.inner);
    J.original=[0,2,4].map(i=>!!db.originalArts[i]);
    Object.assign(S,{wins:db.alleyWins,skills:new Set(),events:[],seals:new Set(),money:db.coins,
      slots:db.slots.map((j,s)=>moveKeys[s][j]),steps:db.master[J.form]});
    for(const [id,b] of J.meta)if(known(b.s,b.j))S.skills.add(id);
    J.active=J.native=A.ready=true;J.dojo=J.tape=J.swap=J.unit=null;
    A.tutorial=true;A.slow=false;
    schoolSetup({form:J.form,rank:0,teacher:false,auto:false});
    J.enter('station',true);
    if(free)school94.enter('originNative');
    return true;
  }
  function leave(){
    if(!w)return;
    const saved=w;
    J.wipe();flow94.reset();adventureGrip.reset();streetScenery.leave();
    J.active=J.native=false;J.dojo=J.tape=J.unit=J.swap=null;
    A.page='home';A.intro=0;A.slow=false;A.choice=0;
    schoolRestore(saved);
    ({dead,ambient,softMotion,schoolFistTarget,schoolCatchUntil,schoolWaveUntil}=saved);
    Object.assign(streetBattle.state,saved.street);
    streetScenery.restore(saved.scenery);streetRack.restore(saved.rack);
    ov.hidden=saved.hidden;
    for(const [el,display] of saved.display)el.style.display=display;
    clearKeys();reset();w=null;sync();
    if(mode==='play'){
      S.slots.forEach((id,s)=>{
        const b=J.meta.get(id);
        if(b?.s===s&&known(s,b.j)&&db.slots[s]!==b.j){db.slots[s]=b.j;changed=true}
      });
      if(changed)write();
    }
    changed=false;
  }
  function options(){
    const n=S.wins;
    const rows=[
      ['八卷拾遗','查看招式来路，换上已学新招',()=>{J.prevLeaf='station';J.leaf=J.leaf||0;J.page('notesC')}],
      ['巷口擂台','晒衣巷 · '+(n===3?'三阵已破，可再战':('已过 '+n+' / 3 阵，第二阵得撞城门')),()=>J.visit(J.places.alley[1])],
      ['拆招录像','看清起手，化解后再亲手命中',()=>J.reels()],
      ['百家演武','满境试招，自由搭配六个位置',()=>school94.enter('station')]
    ];
    const site=({street:J.places.street[0],alley:J.places.alley[2],foodlane:J.places.foodlane[0],qin:J.places.qin[1]})[w.zone];
    if(site){
      const id=site[0]==='secret'?'twin':J.masters[site[1]];
      rows.push([site[4],(site[0]==='secret'?'面铺奇遇':'师傅拆招')+' · '+J.name(attached[id]),()=>J.visit(site)]);
    }
    return rows;
  }
  function key(k,on){
    if(!J.active)return on&&(k==='KeyV'||k==='KeyQ')&&open(k==='KeyV');
    if(J.native&&A.page==='station'){
      if(!on)return true;
      const rows=options(),n=rows.length;
      if(['Escape','KeyM','KeyQ'].includes(k))leave();
      else if(k==='KeyV')school94.enter('station');
      else if(k==='KeyW'||k==='KeyS'){row=(row+(k==='KeyS'?1:n-1))%n;cue23('cloth',.23,.81)}
      else if(k==='KeyE'||k==='Enter')rows[row][2]();
    }else A.control(k,on);
    return true;
  }
  function draw(){
    const {panel,rule,select,mid,sub,title}=journeyView;
    panel(109,30,742,479);
    title(480,83,'九 渡 学 艺',34);rule(157,122,646);
    options().forEach(([name,detail],i)=>{
      const y=145+i*55;
      select(164,y,171,44,row===i,name,21);
      sub(360,y+22,detail,17,row===i?'#942b1b':'#443e31');
    });
    rule(157,429,646);mid(480,463,'W S 选页　　E 展开　　V 满境试招　　Q 回街',18);
  }
  function result(win,reward){
    const {mid}=journeyView;
    mid(480,278,win?(reward?'首胜 · '+A.label():'温故切磋'):'退一步，再看他的起手。',19,'#9b3123');
    mid(480,319,win&&reward&&A.round===1?'撞城门已入手 · 回街按 Q 查八卷':'擂台留招，不耗街上的体力与钱。',17);
  }
  function hud(){
    if(!liveGame()||!db.guidance||streetBattle.state.intro)return;
    const el=$('hint');
    if(el&&!el.textContent&&!player.a&&!foes.length)el.textContent='Q 学艺　·　V 百家演武';
  }
  function blur(){
    if(A.page==='fight'&&!J.swap)A.pause();
    if(A.page==='reels'&&!alleyReels.status().paused)alleyReels.control('Space');
    J.blur();quiet23();carry=0;
  }

 // Reel foley is tied to playback, not to the render count or to manual scrubbing.
 const marks=[
   [[64,'cloth'],[78,'kick']],[[32,'wood'],[69,'swing'],[78,'wood'],[89,'wood']],[[70,'cloth'],[78,'elbow']],
   [[55,'step'],[74,'swing'],[83,'kick']],[[69,'swing'],[78,'kick'],[83,'slam']],[[74,'cloth'],[79,'elbow'],[108,'jab']]
 ];
 function hearTape(last){
   const {hero,index,frame,frames,paused,slow}=alleyReels.status();
   if(paused||frame===last||!sound)return;
   for(const [at,key] of marks[index+(hero?3:0)]){
     if((at-last+frames)%frames>0&&(at-last+frames)%frames<=(frame-last+frames)%frames)
       cue23(key,.21,slow?.78:1);
   }
 }
  function frame(dt){
   A.menuAge+=dt;journey93.tick(dt);
   if(A.page==='fight'){
     const rate=A.slow?.42:1;
     carry+=dt*rate;ambient+=dt*rate;
     while(carry>=1/60&&A.page==='fight'){carry-=1/60;A.step()}
   }else{
     carry=0;
     if(A.page==='home'&&!softMotion){ambient+=dt;streetRack.tick(dt)}
   }
   const tape=A.page==='reels'?alleyReels.status().frame:null;
   alleyView.drawFrame(dt);
   if(tape!=null)hearTape(tape);
  }
  return {live:liveGame,combat:()=>liveGame()||(!J.active&&mode==='play'&&!!dojo&&!schoolPracticing()),street,enemy,reset,sync,ledger,studyChanged,lesson,link,award,open,leave,loadout,rank,formName,
    key,draw,result,hud,frame,blur,source:id=>origins[id]||''};
})();
