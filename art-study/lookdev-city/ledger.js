'use strict';
// All IDs, prices, tuning, currency conversion and hit effects belong to the
// adventure engine. The street study keeps its own copy of that state.
const city = {
  place:'street', layer:'world', job:0, served:false, take:'', pet:false, elapsed:0, fade:0,
  tip:'', tipLife:0, near:null, step:0, page:null, dialog:null, prompt:null, cut:null,
  levelRise:0, seen:{}, gates:{}, safe:{}, fighting:null, training:null, won:[], lastDoor:null, throwDirection:null,
  passers:[], gap:0, wait:0, doorTime:0, foughtAt:-3, daylight:0, visits:{}, leftBehind:{}
};
const ledger=(()=>{
  const attackKeys=['J','K','L + J','L + K','空中 L','长按 L'];
  const origins={blink:'领过热干面后，回街找阿旗',twin:'送面后给阿旗回话',staff:'桥下连胜三人，去左边货仓',
    still:'在江汉关与陶二响对表',chord:'古琴台右侧听琴',mirror:'汉阳桥埠听船号，再回琴台听第二遍',
    sixRay:'夜擂获胜后，看黄鹤楼旧合照',wheelFire:'户部巷帮曲小灯补灯',craneKick:'戏台前打完一场，再找曲小灯'};
  const library=moveKeys.flatMap((row,s)=>row.map((id,i)=>{
    const [name,cost,about]=books[s][2][i], key=priceKey(s,i);
    const tape=tapes.findIndex(t=>t[3]===s&&t[4]===i);
    return {s,i,id,key,name,cost,about:id==='blink'?'向前穿身闪避，短暂无敌。装备时，跳起后再按空格可借力踏空一次。':about,title:bookNames[s][i], motion:motionData[id],
      keys:id==='grab'?'轻按 L':attackKeys[s],bonus:bonusBooks[key],
      origin:cost===0?'初始武学':cost>0?'翻页漫画屋':tape>=0?'录像厅 · '+tapes[tape][0]:
        origins[id]||manuals.find(row=>row[1]===id)?.[5]||'实战修行'};
  }));
  const shelves=library.filter(v=>v.cost>0);
  shelves.forEach((m,i)=>m.cover=i);
  const byKey=k=>library.find(m=>m.key===k);
  const byName=id=>library.find(m=>m.id===id);
  const worn=m=>m.id==='grab'||db.slots[m.s]===m.i;
  const learned=m=>known(m.s,m.i);
  const equipped=s=>byKey(priceKey(s,db.slots[s]));
  const present=id=>db.owned.includes(id);
  const first=i=>!db.tasted.includes(i);
  const price=(g,m=0)=>yuanPrice(g,m)+' 元宝';
  const pack=()=>({s:db.slots.slice(),a:db.acc.slice(),h:db.inner});
  const atRest=()=>!city.training&&!city.fighting&&!battleH.intro&&player.hp>0;
  function start(){
    db=blank();
    // Keep the two techniques from the HUD trial immediately playable.
    db.slots=[0,0,1,1,0,4];
    db.known=[byName('dodge').key,byName('beam').key];
    db.guidance=false;db.visits=['street'];db.place='street';
  }
  const ok=(text,data={})=>({ok:true,text,...data});
  const fail=text=>({ok:false,text});
  function sync(){
    player.max=maxHp();
    player.hp=clamp(player.hp,1,player.max);
    player.qi=clamp(player.qi,0,200);
    Object.assign(lifeH(player),{hp:player.hp,ghost:player.hp,since:-10});
  }
  function reason(i){
    if(!menuFood[i])return '食单里没有这一味';
    if(first(i))return '';
    if(menuFood[i][2]&&player.hp>=maxHp())return '生命已满，留着下次吃';
    if(menuFood[i][3]&&player.qi>=200)return '气已满，留着下次喝';
    return '';
  }
  // Payment, first taste and consumption are a single operation. Walk away or
  // skip the animation after this point and the transaction is still complete.
  function meal(i,how){
    if(!menuFood[i]||!['here','pack','bag'].includes(how))return fail('这份菜没上桌');
    const fromBag=how==='bag';
    if(fromBag?!db.food[i]:!shopItems[city.place]?.includes(i))return fail(fromBag?'行囊里没有了':'请在店内点餐');
    const [name,cost,,qi]=menuFood[i];
    if(how!=='pack'&&reason(i))return fail(reason(i));
    if(!fromBag&&!charge(name,cost))return fail(shortfall(cost));
    if(how==='pack'){
      db.food[i]++;
      return ok(name+' 已打包　·　行囊 × '+db.food[i],{food:i,how});
    }
    const hp=player.hp,q=player.qi,fresh=first(i),bonus=fresh?foodPoint[i]:null;
    if(fromBag)db.food[i]--;
    let markText='';
    if(fresh){
      db.tasted.push(i);boost(bonus);markText=foodMarks();
    }
    player.hp=Math.min(maxHp(),player.hp+effectiveHeal(i));
    player.qi=Math.min(200,player.qi+qi);sync();
    const gainText=[player.hp>hp?'生命 +'+(player.hp-hp):'',player.qi>q?'气 +'+Math.round(player.qi-q):'',
      fresh?'首尝 · '+attrs[bonus][0]+' +1':''].filter(Boolean).join('　');
    const recovery=player.hp>hp?'生命 +'+(player.hp-hp):player.qi>q?'气 +'+Math.round(player.qi-q):qi?'气已充盈':'生命已满';
    return ok(gainText+markText,{food:i,how,fresh,bonus,recovery,markText});
  }
  function book(key,buy=false){
    const m=byKey(key);
    if(!m||m.id==='grab')return fail('擒首摔常驻，轻按 L 即可');
    const fresh=!learned(m);
    if(fresh&&(!buy||city.place!=='comic'||m.cost<=0))return fail('还未习得　·　'+m.origin);
    if(buy&&!fresh)return fail('这本已经学过了');
    let plus='';
    if(fresh){
      if(!charge('漫画 · '+m.name,m.cost))return fail(shortfall(m.cost));
      db.known.push(m.key);
      if(m.bonus!=null)plus=boost(m.bonus);
    }
    db.slots[m.s]=m.i;
    return ok('已装备 '+m.name+'　·　'+m.keys+(plus?'　'+plus:''),{move:m,fresh,plus});
  }
  function wear(i,replace){
    if(!present(i)||!charms[i])return fail('行囊里没有这件饰品');
    if(has(i)){
      db.acc=db.acc.filter(v=>v!==i);
      return ok('已卸下 '+charms[i][0]);
    }
    const pos=db.acc.length<2?db.acc.length:replace;
    if(pos!==0&&pos!==1)return fail('佩饰已满，先选一件换下');
    const next=db.acc.slice();next[pos]=i;db.acc=next;
    return ok('已佩戴 '+charms[i][0]);
  }
  function trinket(i){
    const entry=stockV7.find(([id])=>i===id);
    if(!entry||city.place!=='market'||present(i))return fail('不可重复购入');
    const [,g,m]=entry;
    if(!charge(charms[i][0],g,m))return fail(shortfall(g,m));
    own(i);return ok('收入行囊　·　'+charms[i][0]);
  }
  function forge(i){
    const rank=db.ranks[i]||0;
    if(city.place!=='market'||!present(i)||!charmUps.some(([n])=>n===i)||rank>=2)return fail('这件饰品不能继续精修');
    const fee=forgeBill(rank);
    if(!charge('精修 · '+charms[i][0],...fee))return fail(shortfall(...fee));
    db.ranks[i]=rank+1;return ok(charmInfo(i).join('　'));
  }
  function tape(i){
    if(!tapes[i]||city.place!=='video')return fail('到二楼找阿南');
    const [name,,,s,j]=tapes[i];
    if(known(s,j))return fail('已经练成这招了');
    const cost=i&&!flag('t'+i)?10:0;
    if(cost&&!charge('借带 · '+name,cost))return fail(shortfall(cost));
    db.lesson=i;mark('t'+i);
    return ok('开始修习　·　'+tapes[i][1]);
  }
  function stats(next){
    const pool=db.points+db.stat.reduce((a,b)=>a+b,0);
    if(!Array.isArray(next)||next.length!==attrs.length||next.some(n=>!Number.isInteger(n)||n<0||n>10))return fail('每项至多分配十点');
    const need=next.reduce((a,b)=>a+b,0);
    if(need>pool)return fail('没有余点了');
    const delta=10*(next[2]-db.stat[2]);
    if(player.hp+delta<1)return fail('体力不足，先歇脚或吃点东西再返还体魄');
    db.points=pool-need;db.stat=next.slice();player.hp+=delta;sync();
    return ok('根基已定　·　余点 '+db.points);
  }
  function legal(plan,state=db){
    return !!plan&&Array.isArray(plan.s)&&plan.s.length===books.length&&plan.s.every((i,s)=>{
      const t=byKey(priceKey(s,i));return Number.isInteger(i)&&t&&t.id!=='grab'&&(t.cost===0||state.known.includes(t.key));
    })&&Array.isArray(plan.a)&&plan.a.length<=2&&new Set(plan.a).size===plan.a.length&&
      plan.a.every(i=>state.owned.includes(i))&&[-1,0,1,2].includes(plan.h)&&(plan.h===-1||state.master[plan.h]>=6);
  }
  function build(i,load){
    if(![0,1,2].includes(i))return fail('没有这一卷');
    if(!load){db.builds[i]=pack();return ok('配装已记入第 '+'壹贰叁'[i]+' 卷')}
    const b=db.builds[i];
    if(!legal(b))return fail('这套配装暂不可用');
    db.slots=b.s.slice();db.acc=b.a.slice();db.inner=b.h;
    return ok('换用第 '+'壹贰叁'[i]+' 卷配装');
  }
  function heart(i){
    if(![0,1,2].includes(i)||db.master[i]<6)return fail('实战命中六次后可运起');
    db.inner=db.inner===i?-1:i;
    return ok(db.inner===-1?'已收功':'正在运起 '+talentNames[i]);
  }
  // While attacks are in flight, even a paused menu cannot retrofit a new
  // damage multiplier or cooldown. Food in the bag is intentionally usable.
  function order(action,...params){
    if(city.training||!player||player.hp<=0||battleH.intro)return fail('现在无法操作');
    if(action!=='meal'&&(player.a||lab.grip||player.toss>0||player.stun>0||shots.length))return fail('等收招后再试');
    const choices={meal,book,wear,trinket,forge,tape,stats,build,heart};
    if(!Object.hasOwn(choices,action))return fail('此项不可用');
    return choices[action](...params);
  }
  return {library,shelves,byKey,byName,worn,learned,equipped,present,first,price,pack,atRest,start,order,sync,reason,legal,ok,fail};
})();

// Manual bookmark for this prototype only. Starting the page never loads an
// adventure save, and no input, current attack, enemy or cooldown is serialized.
const bookmark=(()=>{
  const trialShelf='jiudu.study.town.v1';
  const count=(v,max=1e8)=>Number.isInteger(v)&&v>=0&&v<=max;
  const list=(a,f,n)=>Array.isArray(a)&&(n===undefined||a.length===n)&&a.every(f);
  const setOf=(a,f)=>list(a,f)&&a.length===new Set(a).size;
  const keys=['level','xp','carry','points','stat','extra','food','tasted','acc','owned','ranks','stamps',
    'coins','known','slots','flags','lesson','practice','master','inner','visits','builds','trainingWins',
    'cashbook','lifetime','streetKills','topChain','record','combos','storyKill','hung','bento','precise'];
  const fields=['job','served','take','pet','won'];
  const subset=(obj,keys)=>Object.fromEntries(keys.map(k=>[k,obj[k]]));
  function make(){
    return {v:1,where:city.place,hp:player.hp,qi:player.qi,trip:subset(city,fields),data:subset(db,keys)};
  }
  const town=p=>typeof p==='string'&&Object.hasOwn(world,p);
  function valid(b){
    const d=b?.data,t=b?.trip;
    if(b?.v!==1||!d||!t||!town(b.where))return false;
    if(!count(t.job,4)||typeof t.served!=='boolean'||(t.served&&t.job!==4)||typeof t.pet!=='boolean'||
      !['','guard','keep'].includes(t.take)||!setOf(t.won,town))return false;
    const plain=s=>typeof s==='string'&&s.length<100&&!/[<>&"']/.test(s);
    if(!setOf(d.known,k=>typeof k==='string'&&ledger.byKey(k))||!setOf(d.owned,i=>count(i,charms.length-1))||
      !setOf(d.visits,town)||!setOf(d.flags,plain)||!setOf(d.stamps,plain)||!setOf(d.tasted,n=>count(n,5)))return false;
    if(!list(d.stat,n=>count(n,10),6)||!list(d.extra,n=>count(n,100),6)||!list(d.food,n=>count(n),6)||
      !list(d.practice,n=>count(n,5),3)||!list(d.master,n=>count(n,42),3)||!list(d.trainingWins,n=>count(n),3)||
      ![-1,0,1,2].includes(d.lesson))return false;
    if(!count(d.level,maxLevel)||!d.level||!count(d.xp,expGoal(d.level)-1)||!count(d.carry,159)||
      !count(d.points,36)||d.stat.reduce((sum,n)=>sum+n,d.points)!==d.level*3||
      !count(b.hp,110+(d.stat[2]+d.extra[2])*10)||!b.hp||!Number.isFinite(b.qi)||b.qi<0||b.qi>200)return false;
    if(!ledger.legal({s:d.slots,a:d.acc,h:d.inner},d)||!list(d.builds,v=>v===null||ledger.legal(v,d),3))return false;
    if(!d.ranks||typeof d.ranks!=='object'||Array.isArray(d.ranks)||!Object.keys(d.ranks).every(k=>String(+k)===k&&d.owned.includes(+k)&&count(d.ranks[k],2))||
      !d.lifetime||!Object.keys(blank().lifetime).every(k=>count(d.lifetime[k]))||
      !['coins','streetKills','topChain','record','combos','storyKill','hung','bento','precise'].every(k=>count(d[k])))return false;
    return d.cashbook?.length<=26&&list(d.cashbook,r=>Array.isArray(r)&&r.length===6&&plain(r[0])&&r.slice(1).every(Number.isSafeInteger));
  }
  function inspect(){
    try{
      const json=localStorage.getItem(trialShelf);
      if(!json||json.length>200000)return null;
      const entry=JSON.parse(json);
      return valid(entry)?entry:null;
    }catch{return null}
  }
  function save(){
    if(!ledger.atRest()||player.a||player.z||player.stun>0||lab.grip||shots.length)return ledger.fail('收招站稳，到安全处再记下行程');
    const b=make();
    if(!valid(b))return ledger.fail('这趟行程没有通过核对，原记录未变');
    try{localStorage.setItem(trialShelf,JSON.stringify(b))}
    catch{return ledger.fail('浏览器没有开放本地储存，本次仍可继续游玩')}
    return ledger.ok('已记到试映专页　·　'+world[b.where].name);
  }
  function restore(){
    const b=inspect();
    if(!b||!ledger.atRest())return false;
    db=Object.assign(blank(),subset(b.data,keys));
    city.won=[];Object.assign(city,subset(b.trip,fields));
    return b;
  }
  return {save,restore,inspect,valid,make};
})();
