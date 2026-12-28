// Native encounters shared by adventure, the printing house and the title practice room.
const wards08=(()=>{
  const rests={pier:44,street:40,market:40,red:27,foodlane:27};
  let trip=freshTrip(), practice=null;
  function freshTrip(){return {time:0,until:{},clearedHere:false,left:{},merging:0}}
  const training=()=>!!practice;
  function leave(reset){
    if(practice||journey93.active){drops=[];return}
    if(reset)trip=freshTrip();
    else {
      const floor=drops.filter(d=>!d.got);
      merge(floor);trip.left[zone]=floor;
    }
    drops=[];
  }
  function arrive(){
    if(training()||journey93.active)return;
    trip.clearedHere=false;
    drops=trip.left[zone]||[];delete trip.left[zone];
    if(zone==='alley'&&flag('shopReopened'))decorate();
  }
  function merge(floor){
    const list=floor.filter(d=>!d.got&&d.rest&&!d.squash);
    while(list.length>24){
      let a,b,min=Infinity;
      for(let i=0;i<list.length;i++)for(let j=i+1;j<list.length;j++){
        const p=list[i],q=list[j];
        if(p.kind!==q.kind || p.food!==q.food)continue;
        const dist=(p.x-q.x)**2+(p.y-q.y)**2;
        if(dist<min){a=p;b=q;min=dist}
      }
      if(!b)return;
      if(a.kind==='yuan')a.yuan+=b.yuan;
      else a.n=(a.n||1)+(b.n||1);
      floor.splice(floor.indexOf(b),1);list.splice(list.indexOf(b),1);
    }
  }
  function decorate(){
    if(zone!=='alley')return;
    const shop=doors.find(d=>d.target==='print');
    if(shop)shop.name=flag('shopThanks')?'印铺 · 查旧账':'印铺 · 领谢礼';
    if(!doors.some(d=>d.target==='rematch08'))doors.push({x:Math.round(scene.width*.558),y:scene.min+10,name:'战帖 · 再会教头',target:'rematch08',index:doors.length});
  }
  function downed(f,byTraffic){
    if(practice||journey93.active||dojo||schoolPracticing()||phase!=='street')return;
    if(!byTraffic&&zone==='alley'&&f.rank==='elite'&&!flag('shopReopened')){
      mark('shopReopened');decorate();placeLabels();
      note('印铺复业　·　左侧领谢礼，拱门右边看战帖',4);
    }
    if(rests[zone]&&!foes.some(v=>v!==f&&!v.dying&&!v.gone&&v.hp>0)){
      trip.until[zone]=trip.time+rests[zone];trip.clearedHere=true;
      if(zone==='street'||zone==='market')note('街坊歇脚　·　'+rests[zone]+' 秒后按 J 再约战',2.5);
    }
  }
  function wait(){
    if(practice)return true;
    if(phase!=='street'||journey93.active)return false;
    if(zone==='alley'&&flag('shopReopened'))return true;
    if(zone==='pier'&&race)return true;
    if(!trip.until[zone])return false;
    if(trip.clearedHere)return true;
    if(trip.time<trip.until[zone]||zone==='street'||zone==='market')return true;
    delete trip.until[zone];nextSpawn=live;return false;
  }
  function invite(){
    if(training()||phase!=='street'||!['street','market'].includes(zone)||!trip.until[zone]||dojo||schoolPracticing()||journey93.active)return;
    const n=Math.ceil(trip.until[zone]-trip.time);
    if(n>0){note('街坊歇脚　·　再过 '+n+' 秒可搭手',1);return}
    delete trip.until[zone];nextSpawn=live;trip.clearedHere=false;
  }
  function update(dt){
    if(practice){
      if(!practice.done&&!foes.some(f=>!f.dying&&!f.gone&&f.hp>0)){
        practice.done=true;practiceMenu('胜负已分');
      }
      return;
    }
    trip.time+=dt;
    if(drops.length>24&&(trip.merging-=dt)<=0){merge(drops);trip.merging=.25}
  }
  function printAction(target){
    if(zone!=='alley'||!flag('shopReopened')||training()||journey93.active)return false;
    if(target==='rematch08'){
      if(phase==='boss'||dojo||adventureGrip?.grip||player.a||player.held||player.flight){note('收招离开试练后再接战帖');return true}
      if(foes.some(f=>!f.dying&&f.rank==='elite')){note('教头还在等你出招');return true}
      panel='invite08';
      modal('晒衣巷 · 铁杆战帖','<p>印铺开了门。要再试试我这根棍子吗？</p><div class="row">'+btn('接帖再战','rematchAccept','primary')+btn('单练 · 不计进度','soloTeacher')+'</div>','back','收起战帖');
      return true;
    }
    if(target!=='print'||flag('shopThanks'))return false;
    mark('shopThanks');
    const duplicate=db.owned.includes(7);
    if(duplicate)firstStamp('printCoin','印铺谢礼',12,0);else own(7);
    decorate();write();
    panel='thanks08';
    modal('印铺复业 · 街坊谢礼','<p>“铺子能重新开张，全靠你帮忙。”</p><p class="gold">'+(duplicate?'已有旧拳缠，师傅换给你 12 元宝。':'收到旧拳缠，可在行囊中佩戴。')+'</p><div class="row">'+btn('继续查旧账','printLedger','primary')+'</div>','back','收下');
    return true;
  }
  function drawSigns(){
    if(zone!=='alley'||!flag('shopReopened')||practice)return;
    for(const d of doors){
      if(!['print','rematch08'].includes(d.target))continue;
      const shop=d.target==='print',x=proj(d.x,d.y),y=sightY(d.y)-125;
      c.save();c.translate(x,y);c.rotate(shop?-.035:.04);
      c.fillStyle=shop?'#265048':'#842d23';c.fillRect(-47,-14,94,29);
      c.strokeStyle='#ddbd80';c.strokeRect(-44,-11,88,23);
      c.fillStyle='#fff0c5';c.textAlign='center';c.font='bold 15px KaiTi,serif';
      c.fillText(shop?'印铺复业':'铁杆战帖',0,6);c.restore();
    }
  }
  function teacher(){
    streetBattle.leave();
    foes=foes.filter(f=>!(f.dying&&f.rank==='elite'));
    const f=spawn('stick',player.x>scene.width/2?210:scene.width-215,401);
    streetBattle.enlist(f);return f;
  }
  function open(stage=1,solo=false){
    if(!practice){
      if(mode!=='start'&&panel!=='invite08')return;
      practice={source:db,fromTitle:mode==='start',place:zone,hero:player,
        visits,clock,live,phase,foes,drops,trip,race,shots,cam,camY,chain,chainTime,vehicle,courier,parcel,nextSpawn,nextCar,dead};
      trip=freshTrip();
    }
    Object.assign(practice,{stage,solo:stage>1&&solo,done:false});
    db=JSON.parse(JSON.stringify(practice.source));
    db.hintSeen=db.seen=true;db.challenge=0;db.order=null;
    player=null;shots=[];foes=[];race=null;visits={};drops=[];
    travel(['','street','alley','tower'][stage],0,true);
    player.x=355;player.y=398;cam=0;player.qi=200;player.hp=maxHp();player.dir=1;
    nextCar=nextSpawn=Infinity;lock=0;fade=0;doors=[];walkTo=null;
    if(stage===2)teacher();
    if(stage===3){phase='last';streetBattle.enter(spawn('crane',740,384))}
    if(!practice.solo){spawn('paper',605,366);spawn('stick',820,435)}
    badge();
  }
  function badge(){
    if(!practice||mode!=='play')return;
    $('tools').innerHTML=btn('1 过早街','drill1')+btn('2 教头','drill2')+btn('3 鹤影','drill3')+btn('M 单练','drillMenu')+btn('退出','drillExit');
    $('sceneBtns').innerHTML='';
  }
  function practiceMenu(label='三场街斗'){
    panel='drill08';
    modal(label,'<p>试练不写入存档，不领取战利品。数字键 1、2、3 切换场地。</p><div class="row">'+btn('单练教头','soloTeacher','primary')+btn('单练鹤影','soloCrane','primary')+btn('重来 R','drillAgain')+btn('退出试练','drillExit')+'</div>', practice.done?'drillExit':'drillResume',practice.done?'返回':'继续交手');
  }
  function exit(){
    const old=practice;
    if(!old)return;
    adventureGrip?.reset();streetBattle.leave();streetScenery.leave();streetStall.leave();schoolReset();
    zone=old.place;scene=world[zone];db=old.source;trip=old.trip;
    ({clock,live,phase,foes,drops,visits,race,shots,cam,camY,chain,chainTime,vehicle,courier,parcel,nextSpawn,nextCar,dead}=old);
    player=old.hero;pending=null;freeze=shake=fade=lock=0;
    practice=null;
    if(old.fromTitle){title();return}
    buildDoors();decorate();streetScenery.enter();streetStall.enter(zone,false);
    effects=[];bits=[];labels=[];resume();
  }
  function action(v){
    if(v==='drillOpen'&&mode==='start'){open();return true}
    if(v==='soloTeacher'&&(practice||panel==='invite08')){open(2,true);return true}
    if(panel==='thanks08'&&v==='printLedger'){resume();visitPoint('print');return true}
    if(panel==='invite08'&&v==='rematchAccept'){
      resume();if(zone==='alley'&&phase==='street'&&!foes.some(f=>f.rank==='elite'&&!f.dying))teacher();
      return true;
    }
    if(!practice)return false;
    if(/^drill[123]$/.test(v))open(+v.slice(-1));
    else if(v==='drillExit')exit();
    else if(v==='drillAgain')open(practice.stage,practice.solo);
    else if(v==='soloCrane')open(3,true);
    else if(v==='drillMenu')practiceMenu();
    else if(v==='drillResume'){resume();badge()}
    else if(v==='back'){if(practice.done)exit();else{resume();badge()}}
    return true;
  }
  function input(k){
    if(!journey93.active&&mode==='start'&&k==='KeyT'){open();return true}
    if(!practice)return false;
    if(k==='Tab'||(k==='Enter'&&document.activeElement?.tagName==='BUTTON'))return false;
    if(/^Digit[123]$/.test(k))open(+k.slice(-1));
    else if(k==='KeyR')open(practice.stage,practice.solo);
    else if(k==='Escape')exit();
    else if(k==='KeyM')practiceMenu();
    else if(mode==='menu'){menuKey(k)}
    else if(['KeyJ','KeyK','KeyL','Space','KeyW','KeyA','KeyS','KeyD'].includes(k))return false;
    return true;
  }
  return {training,update,arrive,leave,wait,invite,downed,drawSigns,printAction,open,exit,input,action,
    lose(){practice.done=true;practiceMenu('这一回，承让了')},pause(){practiceMenu()},merge};
})();
