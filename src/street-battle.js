// Named opponents stay in the native actor list and share lane physics,
// damage, death and save paths with the rest of the street.
const streetBattle=(()=>{
const {diamondH,gradientH,typeH,streakH,randomH,faceFont,poly}=streetHud;
const state={intro:null,nextTell:0,nextTeacher:0,hitAt:-10};
const leader=()=>foes.find(f=>f.boss&&!f.gone)||foes.find(f=>f.rank==='elite'&&!f.gone);
const groundH=f=>f&&f.hp>0&&!f.dying&&!f.gone&&!f.held&&!f.flight&&!f.embed&&f.z<12&&f.knock<=0;
const openHoldsH=f=>f?.rank==='elite'&&groundH(f)&&live<f.opening;
const guardRule={frontHits:2,reset:1.08,reply:.57};
const raisedStaff=f=>f.rank==='elite'&&groundH(f)&&!openHoldsH(f)&&(f.cover>live||f.a?.reply&&!f.a.did);
function enlist(f){
  if(zone!=='alley'||phase!=='street'||dojo||f.boss||live<state.nextTeacher||leader())return;
  const hp=Math.round(208*[1,1.28,1.6][f.streetTier||0]);
  Object.assign(f,{kind:'stick',rank:'elite',hp,max:hp,cd:.87,turn3:0,recover3:0,
    opening:0,cover:0,reply:false,strings:0,lastFist:-10,dir:sign(player.x-f.x)||-1});
  state.nextTeacher=live+36;
}
function leave(){
  state.nextTeacher=state.nextTell=0;state.hitAt=-10;
  state.intro=null;
}
function rankNote(f){
  if(f.dying)return '已击破';
  if(f.held)return '被擒';
  if(f.flight)return '摔出';
  if(f.embed)return '嵌墙 · 可补击';
  if(openHoldsH(f))return f.exposedBy.slice(0,2)+' · L 可擒';
  if(master10.is(f)&&f.a?.answer10)return master10.note(f.a);
  if(raisedStaff(f))return f.a?'反手 · 铁闩':'架棍 · K 破势';
  if(!f.boss&&(f.z>2||f.knock>0))return f.z>2?'浮空':'倒地';
  if(!f.boss&&f.stun>0)return '受击';
  const a=f.a;
  if(a?.form3)return a.id==='wheel'&&a.beat?'回身上扫':a.move.name;
  if(f.recover3>live)return '收势';
  if(a&&!a.did)return a.fan?'鹤羽三叠':a.long?'裁纸冲':a.ring?'震地':'探掌';
  return f.boss?'不可擒拿':'K 正踢破势';
}
function breakStaff(f){
  f.reply=false;f.strings=0;f.cover=0;
}
function exposeH(f,why,extra=0){
  if(!groundH(f)||f.rank!=='elite'||openHoldsH(f))return;
  breakStaff(f);f.roll=f.a=null;
  f.openDuration=1.5+extra;
  f.opening=live+f.openDuration;f.exposedBy=why;
  f.cd=Math.max(f.cd,f.openDuration+.26);
  burst(f.x,f.y-78,'#ffd072',11,114);
  cue23('wood',.36,1.53);
  tone(1160,.16,'sine',.085,524);
}
function blockContact(f,a,braced10=false){
  const d=f.dir;
  cue23('wood',.51,1.27);tone(467,.105,'triangle',.19,157);
  freeze=Math.max(.052,freeze);
  kickCam(d,2.5,.082);
  player.vx=d*118;player.combo=0;
  burst(f.x+31*d,f.y-62,'#ffdb99',9,91);
  if(!braced10&&!raisedStaff(f)){
    f.a=f.reacting=null;
    f.stun=0;f.vx=0;f.cover=live+.26;f.reply=true;f.strings=0;
    f.cd=0;state.nextTell=Math.max(state.nextTell,live+.75);
  }
  // A guarded swing is a spent attack. No hit, meter gain, stagger or XP.
  a.blocked=true;
}
// Defence runs before hurtF, so a parried swing can never pay qi, set a
// lesson flag or register an attack in the school journal.
const directContact=hurtF;
hurtF=function(f,dmg,a,force,up,kd,d=player.dir){
  if(f.rank!=='elite'||!a||f.dying||f.flight||f.held||f.embed)
    return directContact(f,dmg,a,force,up,kd,d);
  const front=(player.x-f.x)*f.dir>=-5,standing=groundH(f),open=openHoldsH(f);
  const fist=['jab','jab2','hammer'].includes(a.kind)&&!a.counter&&!a.rush;
  const kick=['kick','backheel'].includes(a.kind)&&!a.rush;
  if(f.roll&&f.knock>0&&f.z<13&&a.normal&&!a.fromAir&&!a.rush)return;
  if(f.roll&&kick&&!a.counter&&front&&standing){
    if(!raisedStaff(f))f.roll=null;
    return blockContact(f,a);
  }
  if(standing&&!open&&front&&master10.is(f)&&master10.brace(f,a)){
    a.braked=true;return blockContact(f,a,true);
  }
  if(standing&&!open&&front&&fist){
    if(live-f.lastFist>guardRule.reset)f.strings=0;
    f.lastFist=live;
    if(raisedStaff(f)||++f.strings>=guardRule.frontHits)return blockContact(f,a);
  }else breakStaff(f);
  const hp=f.hp;
  if(open&&kick){
    directContact(f,dmg,a,320,226,true,d);
    f.opening=0;f.roll={left:.24,dir:f.y<409?1:-1};return;
  }
  const brace10=standing&&open&&master10.is(f)&&a.style===0&&a.rank>=1&&
    a.rush==='shoulder'&&f.master10?.plan==='rush'?[f.stun,f.cd]:null;
  directContact(f,dmg,a,force,up,kd,d);
  if(f.hp>=hp||!f.hp||f.embed)return;
  if(brace10){
    // Repeated shoulders still deal their entire hit. Keep the full existing
    // punish window and ordinary hitstun, but don't reapply the school bonus.
    f.stun=Math.max(brace10[0],.27);f.cd=Math.max(brace10[1],.33);
  }
  if(!open)f.roll=null;
  const shoulder=a.style===0&&a.rush==='shoulder',elbow=a.style===0&&a.kind==='elbow';
  if(standing&&(kick||shoulder||elbow||a.counter&&a.kind==='jab'||open&&a.kind==='hammer')){
    Object.assign(f,{z:0,vz:0,knock:0,wallKick:false,fallSound:false,vx:d*(shoulder?30:elbow?0:46)});
    if(!open)exposeH(f,shoulder?'冲肩破势':elbow?'顶肘破势':'重击破势',shoulder&&a.rank>=1?.6:0);
  }else if(!groundH(f)||kd||up>0)f.opening=0;
};

// A single fixed-step clock owns both the attack and its warning. Distances
// are ground coordinates. A form never tracks the player after commitment.
const strokes3={
  anvil:{name:'沉山砸',wind:.76,active:.085,recover:.52,reach:91,lane:25,step:27,high:130,hit:15},
  ram:{name:'铁闩破门',wind:.64,active:.10,recover:.46,reach:105,lane:20,step:76,high:65,hit:12},
  wheel:{name:'盘龙双扫',wind:.61,active:.09,recover:.51,reach:102,lane:37,step:13,high:36,hit:9,second:.56},
  skim:{name:'掠江穿云',wind:.73,active:.35,recover:.62,reach:72,lane:27,step:275,high:68,hit:16},
  dive:{name:'鹤落惊汀',wind:1.04,active:.085,recover:.76,reach:84,lane:46,high:44,hit:19},
  rain:{name:'飞羽封江',wind:.96,active:.09,recover:.67,reach:49,lane:34,high:155,hit:14}
};
const safeX3=x=>clamp(x,35,scene.width-35);
const busy3=()=>live<state.nextTell||foes.filter(g=>g.a&&!g.dying).length>=2;
const high3=a=>a.beat?105:a.move.high;
const aim3=(a,x,y)=>((x-a.mark)/a.move.reach)**2+((y-a.lane)/a.move.lane)**2<=1;
function begin3(f,p,id){
  const m=strokes3[id],d=sign(p.x-f.x)||f.dir;
  const advance=id==='skim'?Math.min(m.step,Math.max(133,abs(f.x-p.x)+52)):
    Math.min(m.step||0,Math.max(0,abs(p.x-f.x)-47));
  const lane=clamp(p.y,scene.min,502);
  const mark=safeX3(p.x);
  const a=f.a={kind:'jab',form3:true,id,move:m,t:0,wind:m.wind,dur:m.wind+(m.second||0)+m.active,
    dir:d,from:f.x,row:f.y,to:safeX3(f.x+d*advance),lane,mark,beat:0,
    did:false,read:false,hit:false,connected:false,sounded:false,previous:f.x};
  if(id==='dive')a.to=safeX3(mark-32*d);
  if(id==='rain')a.marks=[mark-121,mark,mark+121].filter(x=>x>=26&&x<=scene.width-26);
  f.dir=d;f.vx=0;f.walking=false;
  state.nextTell=live+(f.boss?a.dur+.10:.56);
  cue23(f.boss?'cloth':'wood',.2,f.boss?1.16:.76);
}
function touches3(f,p,a,ahead=false){
  if(p.z>=high3(a))return false;
  const m=a.move;
  if(a.id==='dive')return aim3(a,p.x,p.y);
  if(a.id==='rain')return a.marks.some(x=>((p.x-x)/m.reach)**2+((p.y-a.lane)/m.lane)**2<=1);
  if(abs(p.y-a.row)>m.lane)return false;
  if(a.id==='skim'){
    const left=Math.min(a.previous,f.x),right=Math.max(a.previous,f.x);
    return p.x>=left+(a.dir<0?-m.reach:-12)&&p.x<=right+(a.dir>0?m.reach:12);
  }
  const dx=(p.x-(ahead?a.to:f.x))*a.dir;
  return dx<=(a.beat?m.reach+7:m.reach)&&dx>=(a.beat?-m.reach:-14);
}
const ordinaryWind3=imminentHit;
imminentHit=function(p,f){
  const a=f.a;
  if(!a?.form3)return ordinaryWind3(p,f);
  return !f.boss&&!a.did&&!a.read&&!f.dying&&a.wind>a.t&&a.wind-a.t<=windWindow+1e-8&&touches3(f,p,a,true);
};
function strike3(f,a){
  const smash=a.id==='anvil'||a.id==='dive';
  if(smash){
    const x=f.boss?a.mark:safeX3(f.x+a.dir*76);
    dust(x,f.y,a.dir,'#ffdda0',13);
    effects.push({type:'ring',t:0,life:.25,x,y:f.y,z:4,color:f.boss?'#98efff':'#ffb74e'});
    if(!softMotion)shake=Math.max(shake,3.8);
  }
  cue23(smash?'slam':a.id==='rain'?'throw':'swing',smash?.48:.35,f.boss?1.12:a.beat?1.06:.79);
  if(!f.boss)cue23('wood',.24,a.beat?1.15:.72,.028);
}
function stepForm3(f,p,dt){
  const a=f.a,m=a.move;
  a.t+=dt;
  const elapsed=a.t-a.wind;
  a.previous=f.x;
  if(a.id==='skim'){
    f.x=mix(a.from,a.to,clamp(elapsed/m.active,0,1));
  }else if(a.id==='dive'){
    const q=portionH(a.t,.20,a.wind);
    f.x=mix(a.from,a.to,q);f.y=mix(a.row,a.lane,q);
    const flight=clamp((a.t-.22)/(a.wind-.22),0,1);
    f.z=4*flight*(1-flight)*Math.min(109,Math.max(55,(f.y-262)*.9));f.vz=0;
  }else if(!f.boss){
    f.x=mix(a.from,a.to,portionH(a.t,m.wind-(a.id==='ram'?.18:.12),m.wind));
  }
  if(elapsed>=0){
    if(!a.sounded){strike3(f,a);a.sounded=true}
    if(!a.hit&&!a.read&&elapsed<m.active&&touches3(f,p,a)){
      a.hit=true;
      const hp=p.hp;
      hurtP(m.hit+(a.beat?3:0),f.x,false,f.streetTier);
      if(p.hp<hp){
        a.connected=true;
        cue23(f.boss?'kick':'elbow',.48,f.boss?1.19:.82);
        if(!a.beat&&m.second){p.guard=.43;p.stun=.135;p.vx*=.45}
      }
    }
    if(elapsed+1e-7>=m.active){
      if(m.second&&!a.beat){
        // The returning end has its own warning and can be dodged independently.
        a.beat=1;a.wind=m.wind+m.second;a.read=a.hit=a.sounded=false;
        return;
      }
      f.a=null;f.z=f.vz=0;
      f.coolPose3=a.id;f.recover3=live+m.recover;f.cd=m.recover+.48;
      if(!f.boss&&!a.connected)exposeH(f,a.read?'借风破势':'棍招落空');
    }
  }
}
function moveCloser3(f,p,dt,speed,goal){
  const dx=p.x-f.x,dy=p.y-f.y;
  const x=abs(dx)>goal?sign(dx):abs(dx)<31?-sign(dx):0,y=abs(dy)>7?sign(dy):0;
  f.dir=sign(dx)||f.dir;
  if(x||y){
    f.walking=true;f.walk+=dt*9.5;
    f.x=safeX3(f.x+x*dt*speed);f.y=clamp(f.y+y*speed*dt*.79,scene.min,502);
  }
}
function teacher3(f,p,dt){
  physics(f,dt);f.x=safeX3(f.x);f.y=clamp(f.y,scene.min,502);f.wallKick=false;
  if(f.stun>0||f.knock>0||f.z>0)return;
  if(f.a)return stepForm3(f,p,dt);
  if(openHoldsH(f)||f.recover3>live)return;
  if(master10.is(f)&&master10.tryCast(f,p,false))return;
  const id=['anvil','ram','wheel'][f.turn3%3],m=strokes3[id];
  const range=m.reach+m.step-10;
  if(!busy3()&&f.cd<=0&&abs(p.x-f.x)<range&&abs(p.y-f.y)<Math.min(20,m.lane)){
    f.turn3++;begin3(f,p,id);return;
  }
  moveCloser3(f,p,dt,71,range-19);
}
function guardian3(f,p,dt){
  const a=f.a;
  // The dive uses its own arc and contact height. Normal physics resumes on landing.
  if(a?.id==='dive'){f.glow-=dt;f.cd-=dt;}
  else physics(f,dt);
  f.x=safeX3(f.x);f.y=clamp(f.y,scene.min,502);
  if(a)return stepForm3(f,p,dt);
  if(f.dying||f.stun>0||f.z>0||f.recover3>live)return;
  const dx=p.x-f.x,dy=p.y-f.y;
  f.dir=sign(dx)||f.dir;
  const low=f.hp<=f.max/2;
  const list=['fan','skim','dive','palm','ring','skim','palm','dive'];
  let id=list[f.turn3%list.length];
  const rain=low&&(!f.red3||f.turn3>=f.nextRain3);
  if(rain)id='rain';
  if(id==='palm'&&abs(dx)>153)id='skim';
  if(id==='ring'&&abs(dx)>183)id='dive';
  if(id==='fan'&&abs(dx)<115)id='ring';
  const aimed=id==='dive'||id==='rain';
  const reach=({fan:455,skim:315,palm:108,ring:142,dive:391,rain:470})[id];
  const width=({fan:43,skim:24,palm:28,ring:49})[id];
  if(f.cd>0||busy3()||abs(dx)>reach||(!aimed&&abs(dy)>width)){
    moveCloser3(f,p,dt,92,Math.min(81,reach-20));return;
  }
  if(rain){f.red3=true;f.nextRain3=f.turn3+3}
  else f.turn3++;
  if(strokes3[id])return begin3(f,p,id);
  const fan=id==='fan',ring=id==='ring',wind=fan?.77:ring?.83:.53;
  f.a={t:0,wind,dur:fan?1.51:wind+.52,long:fan,fan,ring,kind:fan?'feather':ring?'spin':'jab'};
  state.nextTell=live+.54;

}
// 铁杆教头 · 识起手。Runs inside streetBattle, using its native forms,
// pose atlas, ground tell, wind-read hit test, damage and missed-form opening.
const master10=(()=>{
  const is=f=>f.rank==='elite'&&!native94.enemy()&&f.kind==='stick'&&!f.boss&&!f.spar&&!f.schoolDummy;
  const book={
    fist:{id:'wheel',wind:.51,range:117,lane:33,remember:1.22,ttl:1.12,note:'截拳 · 跳避',color:'#ffe49c',pitch:1.33},
    rush:{id:'ram',wind:.64,range:181,lane:27,remember:4.7,ttl:2.9,note:'架冲 · 换线',color:'#a0eadb',pitch:.77},
    jump:{id:'anvil',wind:.445,range:118,lane:26,remember:2.84,ttl:.82,note:'封空 · 换线',color:'#e0f6ff',pitch:1.56},
    grab:{id:'wheel',wind:.5,range:108,lane:34,remember:1.65,ttl:1.2,note:'防擒 · 双扫',color:'#ffab70',pitch:1.04}
  };
  function watch(f,p){
    const s=f.master10??={last:'',at:-10,count:0,plan:'',ready:0,until:0,cool:0,
      hand:null,air:false,casts:0,blocks:0};
    if(s.last&&live-s.at>book[s.last].remember){s.last='';s.count=0;}
    if(s.plan&&live>=s.until)s.plan='';
    const a=p.a;
    // One take-off per landing. Never count a launch, a vault from a
    // grounded rush or the second aerial attack of the same jump.
    if(p.z<=1&&!p.stand)s.air=false;
    const airborne=!s.air&&p.z>=10&&p.vz>170&&!p.stand;
    if(p.z>=10||p.stand)s.air=true;
    if(!a)s.hand=null;
    const started=a&&s.hand!==a&&a.t>=.047;
    if(started)s.hand=a;
    if(!started&&!airborne)return;
    if(p.hp<=0||p.stun>0||p.toss>0||adventureGrip.grip||abs(p.y-f.y)>42||abs(p.x-f.x)>245)return;
    let kind='';
    if(airborne&&!a?.rush&&!a?.qi&&!a?.counter)kind='jump';
    else if(started&&!a.counter&&!a.indirect&&!a.fromAir&&a.borrow==null&&p.z<2){
      if(a.rush==='shoulder')kind='rush';
      else if(a.kind==='grab'&&!a.finish&&!a.prop71)kind='grab';
      else if(a.normal&&!a.rush&&['jab','jab2','hammer'].includes(a.kind))kind='fist';
      else if(a.normal||a.rush||a.qi){s.last='';s.count=0;}
    }
    if(!kind)return;
    const m=book[kind],dx=p.x-f.x;
    if(abs(dx)>m.range+(kind==='rush'?58:kind==='jump'?120:9)||
       (kind!=='jump'&&dx*(a.dir||p.dir)>12))return;
    // A feint can earn the same reply as a hit. Two separate, visible
    // starts are required. A queued read cannot be rewritten by a third.
    if(s.plan||live<s.cool)return;
    s.count=s.last===kind?s.count+1:1;s.last=kind;s.at=live;
    if(s.count<2)return;
    s.plan=kind;s.ready=live+.105;s.until=live+m.ttl;
    s.last='';s.count=0;
  }
  function tryCast(f,p,reply){
    const s=f.master10,k=s?.plan;
    // Hold neutral for the last part of a familiar jump. A single jump can
    // bait this hesitation, but on its own can never call the high strike.
    if(!k&&s?.last==='jump'&&!reply&&f.cd<=0&&live-s.at>.39&&live-s.at<1.13&&
       abs(p.x-f.x)<=118&&abs(p.y-f.y)<=26)return true;
    if(!k||f.dying||f.a||f.roll||f.stun>0||f.recover3>live||!groundH(f)||openHoldsH(f))return false;
    if(reply&&k!=='fist')return false;
    // Draw the guard during the last quarter second of cooldown. The ram
    // hits well after it, and never starts inside a punishable opening.
    if(!reply&&(f.cd>(k==='rush'?.26:0)||busy3()))return false;
    const m=book[k];
    if(abs(p.x-f.x)>m.range||abs(p.y-f.y)>m.lane||p.stun>0||p.hp<=0)return false;
    if(live<s.ready)return !reply;
    const facing=f.dir;
    begin3(f,p,m.id);
    const a=f.a;
    // Preserve the facing of a guard that was already on screen. The
    // native step, aim, and collision run unmodified after commitment.
    if(reply){
      a.dir=f.dir=facing;
      a.to=safeX3(a.from+facing*clamp((p.x-a.from)*facing-47,0,a.move.step));
    }
    const move=a.move={...a.move,wind:m.wind};
    if(k==='fist'){move.second=0;a.reply=true;}
    if(k==='grab')move.second=.56;
    a.answer10=k;a.wind=move.wind;a.dur=a.wind+move.active+(move.second||0);
    s.plan='';s.casts++;s.cool=live+a.dur+1.02;
    s.lastCast=k;
    state.nextTell=Math.max(state.nextTell,live+a.dur);
    cue23('wood',.29,m.pitch,.077);
    if(k==='grab')cue23('wood',.22,1.31,.163);
    if(k==='jump')cue23('cloth',.26,1.21,.136);
    return true;
  }
  function brace(f,incoming){
    const a=f.a;
    if(a?.answer10!=='rush'||incoming.rush!=='shoulder'||a.braced10||a.read||
       a.t<.115||a.t>=a.wind||incoming.dir!==-a.dir||abs(player.y-a.row)>a.move.lane)return false;
    a.braced10=true;f.master10.blocks++;
    return true;
  }
  function note(a){
    if(a.beat)return '回棍 · 换线';
    if(a.read)return '借风看破';
    return book[a.answer10].note;
  }
  function ink(a,frame){
    if(a.t>=a.wind-.06||a.read)return;
    const k=a.answer10,m=book[k],left=a.wind-a.t;
    const at=frame===2?[33,-53]:frame===4?[-54,-112]:frame===6?[44,-58]:
      frame===9?[89,-18]:frame===10?[-51,-98]:[-59,-70];
    const q=clamp((a.t-(a.beat?a.move.wind+a.move.active:0))/.14,0,1);
    c.save();
    c.translate(...at);
    c.globalAlpha=(softMotion?.76:.52+.38*q)*clamp((left-.06)/.043,0,1);
    c.rotate(k==='jump'?-1.15:k==='rush'?-1.48:k==='grab'?.29:-.17);
    const span=softMotion?24:10+15*q+4*clamp(1-left/.13,0,1);
    for(let n=0;n<(k==='grab'?2:1);n++){
      const h=n*8;
      poly([-span,h+2,-4,h-3,span,h-2,5,h+1,-8,h+3],m.color);
      line(-span*.74,h+3,span*.58,h+1,'#fff2c8',1.15);
    }
    if(k==='rush'&&a.t>=.115&&!a.braced10){
      c.strokeStyle=m.color;c.lineWidth=2.15;c.beginPath();c.arc(-21,0,28,-1.02,.95);c.stroke();
    }
    c.restore();
  }
  return {is,watch,tryCast,brace,note,ink};
})();

const ordinaryTeacher=teacher3;
teacher3=function(f,p,dt){
  if(f.roll&&f.knock<=0&&!f.a&&!f.reply){
    physics(f,dt);f.walking=true;f.walk+=dt*17;
    f.dir=sign(p.x-f.x)||f.dir;f.y=clamp(f.y+f.roll.dir*218*dt,scene.min,502);
    if((f.roll.left-=dt)<=0){f.roll=null;f.cd=0;f.turn3=1}
    return;
  }
  if(!f.reply)return ordinaryTeacher(f,p,dt);
  physics(f,dt);f.x=safeX3(f.x);
  if(f.cover>live)return;
  // Commit to the opponent's last position once. Stepping behind or changing
  // lanes during this wind-up makes him whiff and gives the usual opening.
  f.reply=false;
  if(master10.is(f)&&master10.tryCast(f,p,true))return;
  const direction=f.dir;
  begin3(f,p,'ram');
  const a=f.a;
  a.reply=true;a.dir=f.dir=direction;
  a.to=safeX3(a.from+direction*clamp((p.x-f.x)*direction-46,0,76));
  a.move={...a.move,wind:guardRule.reply};
  a.wind=guardRule.reply;a.dur=a.wind+a.move.active;
};
function think(f,p,dt){
  if(f.dying||f.spar||f.schoolDummy||dojo||(f.a&&!f.a.form3))return false;
  if(f.rank==='elite'){if(master10.is(f))master10.watch(f,p);teacher3(f,p,dt);return true}
  if(f.kind==='crane'){
    f.turn3??=0;guardian3(f,p,dt);return true;
  }
  return false;
}

// Each registration is [left,top,right,bottom,pivotX,pivotY,scale].
// The elite is grounded at the heel line. In a clinch the registration
// moves to the brow, then to the mass centre when the throw goes free.
const iron3=[
  [20,1,307,359,166,350,.383],[372,1,659,359,515,347,.378],
  [740,38,1051,358,895,346,.396],[1121,34,1413,357,1236,347,.366],
  [13,362,338,718,177,708,.406],[343,415,715,717,493,707,.397],
  [721,409,1028,718,869,709,.402],[1039,403,1448,716,1198,707,.403],
  [0,723,332,1085,175,1070,.39],[333,784,730,1085,481,1068,.40],
  [716,723,1016,1085,872,1070,.384],[1034,728,1448,1085,1189,1070,.39]
];
const fallen3=[
  [8,17,383,435,205,421,.273],[417,0,782,402,478,162,.262],
  [738,45,1326,385,1013,209,.271],[1321,14,1774,438,1542,192,.27],
  [2,458,391,864,75,846,.266],[408,441,782,868,479,846,.255],
  [785,505,1196,859,875,838,.273],[1205,651,1773,870,1504,848,.272]
];
const wings3=[
  [12,104,371,384,206,363,.346],[422,37,826,380,638,360,.35],
  [843,62,1361,330,1080,304,.34],[1309,66,1753,384,1510,364,.35],
  [5,418,387,861,198,849,.35],[433,404,831,841,645,823,.353],
  [862,420,1302,798,1081,780,.35],[1317,570,1764,866,1543,846,.356]
];
const sourceKey3=key22;
function sheet3(name,atlas,n,x=0,y=0,roll=0,anchor){
  const k=atlas[n],s=k[6];
  c.save();c.translate(x,y);
  if(roll)c.rotate(roll);
  c.scale(s,s);c.translate(-(anchor??k[4]),-k[5]);
  // The neighbouring figure's sleeve, boot or fingertips can cross a square.
  if(name==='react'&&(n===1||n===2)){
    pathA2(n===1?[417,0,782,0,782,250,702,348,702,403,417,403]:
      [788,42,1326,42,1326,390,738,390,738,267,788,249]);c.clip();
  }
  if(name==='trainer'&&(n===9||n===10)){
    pathA2(n===9?[333,784,695,784,695,894,730,894,730,1086,333,1086]:
      [716,723,1016,723,1016,1086,743,1086,743,900,716,900]);c.clip();
  }
  if(name==='boss'&&(n===2||n===3)){
    pathA2(n===2?[843,62,1361,62,1361,198,1318,252,1318,333,843,333]:
      [1373,66,1753,66,1753,384,1309,384,1309,267,1346,249,1361,199]);c.clip();
  }
  const src=images[{trainer:'ironTrainer',react:'ironReact',boss:'craneBoss'}[name]];
  const [l,t,r,b]=k;
  if(src)c.drawImage(src,l,t,r-l,b-t,l,t,r-l,b-t);
  c.restore();
}
const oldReceive3=foe22;
foe22=function(f,i,x,y,angle=0){
  if(f.rank!=='elite')return oldReceive3(f,i,x,y,angle);
  sheet3('react',fallen3,i,x,y,angle);
};
key22=function(name,k,x,y,s,angle,actor10){
  if(grappleState.grip?.f.rank==='elite'&&(name==='hurt23'||name==='drag23')){
    const walking=name==='drag23';
    const variant=(walking?drag23:hurt23).indexOf(k)%4;
    const i=walking?[4,0,5,0][variant]:[0,4,5,6][variant];
    const anchor=i===0?86:undefined;
    sheet3('react',fallen3,i,x,y,0,anchor);return;
  }
  sourceKey3(name,k,x,y,s,angle,actor10);
};
function ironPose3(f){
  if(raisedStaff(f)&&!f.a){
    c.scale(f.dir,1);sheet3('trainer',iron3,2);
    for(const [r,w] of [[48,3],[54,1]]){
      c.strokeStyle='#ffdb8b';c.lineWidth=w;c.beginPath();c.arc(5,-65,r,-1.23,.96);c.stroke();
    }
    return;
  }
  const a=f.a;
  if(f.dying||f.z>2||f.knock>0){
    c.scale(f.recoil||-f.dir,1);
    if(f.z>2)sheet3('react',fallen3,3,0,-f.z-49,-.18);
    else sheet3('react',fallen3,7);
    return;
  }
  if(f.reacting){
    const why=f.reacting.kind,t=f.reacting.t/f.reacting.life;
    c.scale(f.reacting.d,1);
    if(why==='gut')sheet3('react',fallen3,0);
    else sheet3('react',fallen3,3,3,-60,-.27*Math.sin(t*Math.PI));
    return;
  }
  c.scale(f.dir,1);
  if(!a){
    const low=openHoldsH(f);
    const rest=f.recover3-live;
    let key=low?3:f.walking&&Math.sin(f.walk)>0?1:0;
    if(rest>0&&!low)key=rest>.29?({anvil:5,wheel:11,ram:7}[f.coolPose3]??2):2;
    sheet3('trainer',iron3,key,0,low?1.3*Math.sin(live*8):Math.sin(ambient*4));
    return;
  }
  const edge=a.t-a.wind,u=clamp((edge+.085)/.17,0,1);
  let frame=0;
  if(a.id==='anvil')frame=a.t<.15?2:edge<-.043?4:5;
  if(a.id==='ram')frame=a.t<.15?2:edge<-.045?6:7;
  if(a.id==='wheel'){
    if(a.beat)frame=edge<-.35?9:edge<-.06?10:11;
    else frame=a.t<.14?2:edge<-.05?8:9;
  }
  sheet3('trainer',iron3,frame);
  if(a.answer10&&master10.is(f))master10.ink(a,frame);
  if(edge<-.025){
    const pos={2:[33,-53],4:[-54,-112],6:[44,-58],8:[-59,-70],10:[-51,-98],9:[89,-18]}[frame];
    if(pos){c.save();c.globalAlpha=.35+.6*clamp(a.t/a.wind,0,1);
      pool(...pos,edge<-.15?10:19,'#ffb34d');diamondH(...pos,edge<-.15?4:9,'#ffedab');c.restore()}
  }
  if(!softMotion&&edge>=-.085){
    c.save();c.globalAlpha=Math.sin(u*Math.PI);
    if(a.id==='ram'){
      poly([11,-49,110,-69,47,-70],'#ffbc5dbe');line(52,-65,110,-68,'#ffecb3',3);
    }else{
      const smash=a.id==='anvil',arc=smash?-1.35+u*2.35:-1.6+u*3.1;
      const ratio=smash?.92:a.beat?.45:.26;
      const h=smash?-73:a.beat?-82:-22;
      ribbon(2,h,105,arc,1.77,12,ratio,'#ff9b37cf');
      ribbon(2,h,109,arc,1.41,3,ratio,'#ffefa9');
    }
    c.restore();
  }
}
function wingPose3(f){
  const a=f.a,d=f.dir,rest=f.recover3-live;
  const id=a?.id||f.coolPose3;
  const edge=a?a.t-a.wind:0;
  c.scale(d,1);
  if(!a){
    if(id==='rain'||rest<.15)return sheet3('boss',wings3,0);
    return sheet3('boss',wings3,id==='dive'?7:3);
  }
  let frame;
  if(id==='skim'){
    frame=edge<-.19?0:edge<-.012?1:edge<.293?2:3;
    if(frame===2&&!softMotion){
      for(let j=2;j>0;j--){
        c.save();c.globalAlpha=.12/j;sheet3('boss',wings3,2,-j*24,-16);c.restore();
      }
      ribbon(-13,-52,92,0,2.1,8,.35,'#cfffffd5');
    }
  }else if(id==='dive')frame=a.t<.24?4:edge<-.32?5:edge<-.025?6:7;
  else frame=edge<-.62?4:edge<-.08?5:3;
  sheet3('boss',wings3,frame,0,-f.z-(frame===2?16:0));
}
function poseActor(f){
  if(f.rank==='elite'&&!f.flight&&!f.exit21){
    c.save();ironPose3(f);c.restore();return true;
  }
  if(f.kind==='crane'&&!f.dying&&(f.a?.form3||(!f.a&&f.coolPose3&&f.recover3>live))){
    c.save();wingPose3(f);c.restore();return true;
  }
  return false;
}
// The ground trace and collision read the same locked origin, end and lane.
// Draw under every actor, before depth sorting, so a lane never hides feet.
function telegraph3(f){
  const a=f.a,m=a.move,d=a.dir;
  const q=clamp((a.t-(a.beat?m.wind+m.active:0))/(a.wind-(a.beat?m.wind+m.active:0)),0,1);
  const close=a.wind-a.t<=.16,detail=close?'#fff5b9':f.boss?'#93fffc':'#ffb871';
  const base=f.boss?'#0c4a60a6':'#6d21158c';
  c.save();
  if(a.id==='dive'||a.id==='rain'){
    for(const mark of a.marks||[a.mark]){
      const u=proj(mark,a.lane),v=sightY(a.lane);
      ellipse(u,v,m.reach,m.lane,base);
      ellipse(u,v,m.reach,m.lane,'#ffe7a4',false,1.55);
      ellipse(u,v,m.reach*(1-q),m.lane*(1-q),detail,false,2);
      diamondH(u,v,7,detail);
      if(a.id==='rain'){
        const z=16+150*(1-portionH(q,.56,1));
        line(u,v-z,u,v-5,'#ffdb956f',1.25);
        plumeH(u,v-z,.84,Math.PI*.52,.97);
      }
    }
  }else{
    const sweep=a.id==='skim';
    const left=a.beat?-m.reach:sweep?-12:-14;
    const right=(sweep?abs(a.to-a.from):0)+m.reach+(a.beat?7:0);
    const origin=sweep?a.from:a.to;
    const l=proj(clamp(origin+d*left,15,scene.width-15),a.row);
    const r=proj(clamp(origin+d*right,15,scene.width-15),a.row);
    c.translate(l,sightY(a.row));c.scale(d,1);
    const w=abs(r-l),h=m.lane;
    poly([0,-h,w-9,-h,w,0,w-9,h,0,h],base);
    for(const side of [-1,1]){
      line(0,side*h,w-9,side*h,detail,1);
      line(w-9,side*h,w,0,detail,1.35);
    }
    line(0,0,w*q,0,detail,2);
    for(let i=1;i<=3;i++){
      const n=(w-14)*i/4;
      line(n,-5,n+6,0,detail,1.5);line(n,5,n+6,0,detail,1.5);
    }
  }
  c.restore();
}
function rankAuraH(f,x,y,s){
  c.save();c.translate(x,y);
  const warm=openHoldsH(f);
  if(!f.boss){
    ellipse(0,-2,32*s,7,warm?'#ffb32d59':'#39140fa1');
    ellipse(0,-2,34*s,7,warm?'#ffdf72':'#e59742',false,warm?2:1);
    if(warm){
      const offset=softMotion?0:(live*33)%46;
      for(let i=0;i<7;i++){
        const z=(offset+i*17)%46;
        diamondH((i%2?1:-1)*(24+i*2.7),-z-4,2+i%3,'#ffda78');
      }
    }
  }else{
    ellipse(0,-2,44*s,9*s,'#7cdaff38');
    ellipse(0,-2,44*s,9*s,'#fad893b5',false,1.1);
    const a=f.a;
    if(a&&!a.form3&&!a.did){
      const q=clamp(a.t/a.wind,0,1);
      if(a.ring){
        ellipse(0,0,156,67,'#ff302e55');
        ellipse(0,0,156*q,67*q,'#ffcc7c',false,2.4);
      }else if(a.fan){
        for(const slope of [-.24,0,.24]){
          const d=f.dir*465;
          line(0,0,d,465*slope,'#c43c3796',6);
          line(0,0,d*q,465*slope*q,'#ffde92',1.9);
        }
      }else{
        ellipse(f.dir*56,0,70,37,'#e3494046');
        line(0,0,126*f.dir*q,0,'#ffe491',2.4);
      }
    }
  }
  c.restore();
}
function ground(){
  if(schoolPracticing()||dojo||state.intro)return;
  for(const f of foes){
    if(f.dying||f.embed||f.held||f.flight)continue;
    if(f.rank==='elite'||f.kind==='crane')rankAuraH(f,proj(f.x,f.y),sightY(f.y),depth(f.y));
    if(f.a?.form3)telegraph3(f);
  }
}

// A separate clock for the illustrated interlude. No combat time elapses
// behind the painting. All cues are bound to crossings on that clock.
const introLengthH=5.04;
const portionH=(t,a,b)=>easeA2((t-a)/(b-a));
function enter(f){
  if(f.kind!=='crane'||dojo)return;
  // summon() has just confirmed that the previous wave has no survivors.
  // Its rewards were paid by kill(). Do not freeze four falling bodies
  // under the entrance painting or bring them back after the cut.
  foes=foes.filter(g=>!g.dying);
  f.turn3=0;f.recover3=0;f.dir=sign(player.x-f.x)||-1;
  state.intro={actor:f,t:0};
  clearKeys();
}
function endEntranceH(skipped=false){
  if(skipped)quiet23();
  state.intro=null;clearKeys();
}
function step(dt){
  if(!state.intro||schoolPracticing())return false;
  const f=state.intro.actor;
  if(f.dying||f.gone||!foes.includes(f)){state.intro=null;return false}
  runEntranceH(dt);return true;
}
function intercept(k){
  if(!state.intro||schoolPracticing())return false;
  if(['KeyE','KeyJ','Space','Enter','Escape'].includes(k))endEntranceH(true);
  return true;
}
function landing(f){
  const film=state.intro;
  if(film?.actor!==f)return false;
  if(film.t>=3.98)descendH(f,proj(f.x,f.y),sightY(f.y),depth(f.y),film.t);
  return true;
}
function entrance(){
  const t=state.intro?.t;
  if(t==null)return false;
  drawEntranceH(t);
  $('hint').textContent=touchHints?'轻点「拳」跳过':'E  跳过登场';
  return t<4.16;
}
function runEntranceH(dt){
  const film=state.intro;
  const from=film.t;film.t+=dt;
  const cue=t=>from<t&&film.t>=t;
  if(cue(.08))cue23('cloth',.43,.68);
  if(cue(.47))cue23('throw',.27,.77);
  if(cue(1.05)){cue23('slam',.54,.72);cue23('wood',.21,.85)}
  if(cue(3.43))cue23('swing',.44,.78);
  if(cue(3.86))cue23('cloth',.22,.93);
  if(cue(4.44)){cue23('slam',.35,.86);cue23('cloth',.22,1.12)}
  if(film.t>=introLengthH)endEntranceH();
}
function plumeH(x,y,size,rot,alpha){
  c.save();c.translate(x,y);c.rotate(rot);c.scale(size,size);
  c.globalAlpha*=alpha;
  c.beginPath();c.moveTo(-28,5);
  c.quadraticCurveTo(-5,-12,21,0);
  c.quadraticCurveTo(4,10,-16,4);
  c.lineTo(-11,1);c.closePath();c.fillStyle='#ffedc8';c.fill();
  c.beginPath();c.moveTo(-23,4);c.quadraticCurveTo(-2,-3,28,2);
  c.strokeStyle='#c19a5e';c.lineWidth=.85;c.stroke();
  c.restore();
}
// Draw a fall and landing with three of the guardian's original poses.
// The cinematic never mutates the hitbox, position, or enemy cooldowns.
function descendH(f,x,y,s,t){
  const u=clamp((t-3.98)/.46,0,1),after=t-4.44;
  const above=148*(1-u*u),travel=48*(1-u);
  c.save();c.translate(x+travel,y-above);c.scale(s,s);
  const cell=after<0?14:after<.135?13:12;
  fighterPose(f,['duel',cell,actorHeight.crane/292,0,1]);
  c.restore();
  if(after<0)return;
  const phase=clamp(after/.6,0,1);
  c.save();c.translate(x,y);c.globalAlpha=1-phase;
  ellipse(0,0,26+106*Math.sqrt(phase),6+phase*21,'#ffe4a3',false,2.4);
  for(let i=0;i<12;i++){
    const side=i%2?1:-1;
    const v=randomH(i+11);
    plumeH((24+phase*(66+76*v))*side,-6-(.3+v)*97*phase*(1.55-phase),
      .19+v*.28,side*(v+phase*2),.93);
  }
  c.restore();
}
function drawEntranceH(t){
  if(t>4.27)return;
  const still=softMotion;
  const lit=portionH(t,0,.39),out=portionH(t,3.44,4.27);
  c.save();
  if(still)c.globalAlpha=1-out;
  else if(out>0){
    // Dry-brush edge, sliding diagonally off the fight.
    const edge=-244+1420*out;
    c.beginPath();c.moveTo(960,0);c.lineTo(960,540);
    for(let i=72;i>=0;i--)c.lineTo(edge+120-i*2.7+randomH(i)*92,i*7.5);
    c.closePath();c.clip();
  }
  rect(0,0,960,540,'#0a1422');
  c.save();
  c.globalAlpha*=.25+.75*lit;
  const zoom=still?1:1+.055*(1-portionH(t,0,3.75));
  c.translate(670,135);c.scale(zoom,zoom);c.translate(-670,-135);
  if(images.craneArt)c.drawImage(images.craneArt,0,0,960,540);
  c.restore();
  rect(0,0,960,540,gradientH(0,0,0,540,'#050a1740','#1b172600','#09152300','#0a112349'));
  for(let i=0;i<42;i++){
    const u=randomH(i+1),v=randomH(i+34),w=randomH(i+97);
    const drift=still?0:t*(15+w*24);
    const py=(570+550*v-drift)%570;
    c.save();c.globalAlpha*=(.22+w*.52)*lit;
    diamondH((u*1020-drift*.5+1020)%1020-30,py,.7+w*1.9,'#ffde9a');c.restore();
  }
  c.save();c.translate(58,90);
  c.globalAlpha*=portionH(t,.18,.5);
  typeH(3,0,'黄 鹤 楼　·　夜 擂',16,'#f8cb82');
  line(176,0,323,0,gradientH(176,0,323,0,'#f2c07f','#e9c18200'),1);
  diamondH(176,0,5,'#ffda88');
  c.restore();
  for(let i=0;i<4;i++){
    const u=portionH(t,.36+i*.14,.67+i*.14);
    c.save();c.globalAlpha*=u;
    c.translate(91+i*78,157-(i%2)*5+(still?0:(1-u)*18));
    c.rotate([-.085,.02,-.05,-.03][i]);
    c.shadowColor='#080a15';c.shadowBlur=6;c.shadowOffsetY=3;
    typeH(0,0,'守楼鹤影'[i],i===2?89:83,gradientH(0,-38,0,41,'#fff6d5','#ffe6ab','#e9a754'),'center',faceFont,false);
    c.restore();
  }
  const stamp=portionH(t,.95,1.14);
  c.save();c.globalAlpha*=stamp;
  c.translate(395,138);c.rotate(.065);
  const k=still?1:1+(1-stamp)*1.24;c.scale(k,k);
  rect(-14,-24,28,48,'#a32a1e');c.strokeStyle='#f6cc89';c.lineWidth=.85;c.strokeRect(-12,-22,24,44);
  for(let i=0;i<2;i++)typeH(0,-10+i*20,'首领'[i],18,'#fff2be','center');
  c.restore();
  c.save();c.globalAlpha*=portionH(t,1.05,1.51);
  streakH(56,213,284,1,gradientH(55,0,340,0,'#ffd680','#ffd68000'));
  typeH(59,235,'「想上楼，先接我三羽。」',17.5,'#ffebc6');
  c.restore();
  if(!still)for(let i=0;i<8;i++){
    const u=(t-.36-i*.23)/2.02;
    if(u<0||u>1)continue;
    const a=randomH(i+502);
    plumeH(248+i*84-335*u,255+a*204+46*u+23*Math.sin(u*6+i),.35+a*.61,
      u*1.5+Math.sin(7*u+i)*.44-.8,Math.sin(u*Math.PI)*.78);
  }
  c.restore();
}
return {
  begin3,stepForm3,moveCloser3,busy3,exposeH,teacher3,guardian3,strokes3,state,groundH,raisedStaff,breakStaff,touches3,telegraph3,
  leader,rankNote,enter,enlist,leave,step,think,ground,intercept,landing,entrance,
  poseActor,open:openHoldsH,plume:plumeH,hit(){state.hitAt=clock},
  lastHit:()=>state.hitAt,fill:()=>state.intro&&!softMotion?portionH(state.intro.t,4.16,4.9):1
};
})();
adventureGrip.street=streetBattle;
