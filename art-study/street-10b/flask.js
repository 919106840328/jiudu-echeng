// Isolated, simulation-timed state. Never serialized into character data.
const flask=(()=>{
  const length=.78, swallow=.45, maxSips=2, charge=50;
  let flow, credited, s, marked, rebate, lastPulse=0;
  const active=()=>!!s&&!!player&&!journey93.active&&!schoolIsTrial()&&!wards08.training()&&!lake;
  const hostile=f=>f.hp>0&&!f.spar&&!f.schoolDummy&&!f.dying&&!f.gone;
  // The bottle only moves on world ticks. A pending sip owns no wine until the swallow.
  function pour(to,span){
    const dir=to>0&&to>s.fill?1:-1;
    Object.assign(flow,{from:s.fill,to,span,t:0,velocity:dir*22});
  }
  function liquid(dt){
    const quiet=typeof softMotion!=='undefined'&&softMotion;
    if(flow.t<flow.span){
      flow.t=Math.min(flow.span,flow.t+dt);
      const u=flow.t/flow.span;
      s.fill=u>=1?flow.to:flow.from+(flow.to-flow.from)*(u*u*(3-2*u));
    }
    const run=player.walking?(player.dir||1):0;
    if(quiet||!s.fill){
      s.slosh=flow.velocity=0;
    }else{
      // Acceleration tips the free surface, then the meniscus settles back to level.
      flow.velocity+=(flow.run-run)*3.6;
      flow.velocity-=(s.slosh*458+flow.velocity*9.6)*dt;
      s.slosh=Math.max(-1,Math.min(1,s.slosh+flow.velocity*dt));
      if(Math.abs(flow.velocity)+Math.abs(s.slosh)<.0001)s.slosh=flow.velocity=0;
    }
    flow.run=run;
  }
  function reset(){
    flow={from:1,to:1,span:0,t:0,run:0,velocity:0};
    s={time:0,idle:true,stride:0,form:0,base:0,poise:0,second:false,fill:1,slosh:0,doses:maxSips,debt:0,drunk:0,p:-1,elapsed:0,swallowed:false,
      hit:0,sip:0,blocked:0,refill:0,inCombat:false,wait:0,reason:'',change:0,heal:0};
    credited=new WeakSet(); marked=new WeakMap(); rebate=new WeakMap(); lastPulse=-1;
  }
  function classify(a,f){
    if(a.wallBreak || a.kind==='grab' && f.crater?.fade!=null)return 20;
    if(a.kind==='grab')return a.beat!=null||f.held?8:15;
    if(a.kind==='riposte'||a.tideCounter||a.counter||a.windFollow)return 20;
    if(a.ultimate||a.schoolArt||a.qi)return 20;
    if(a.rush)return 10;
    if(a.kind==='airK'||a.kind==='airJ'||a.fromAir)return player.airCount>=3||a.kind==='airK'?18:9;
    if(a.kind==='hammer'||a.kind==='round'||a.kind==='backheel'||a.finisher||a.kind==='launch')return 12;
    if(a.ranged)return 9;
    return a.leg?8:6;
  }
  function sober(n,manual){
    if(s.debt<=0||n<=0)return;
    const was=s.debt;
    s.debt=Math.max(0,was-n);
    if(s.debt<1e-6)s.debt=0;
    s.drunk=s.debt/100;
    if(manual){
      s.hit=1;s.change=Math.ceil(was-s.debt);
      if(s.time-lastPulse>.14&&s.debt>0){flaskSound('drop'); lastPulse=s.time}
    }
    if(!s.debt){
      s.doses=maxSips;s.refill=1;s.blocked=0;pour(1,.52);
      flaskSound('full');
    }
  }
  function connect(a,f,n){
    if(!active()||!a||a.demo||!(n>0)||!hostile(f)||!foes.includes(f))return;
    // 回澜 uses indirect to prevent its *primary* wave/counter from re-arming.
    // Derivative waves, spill damage, props and traffic earn nothing.
    if(a.indirect&&!(a.river||a.tideCounter||a===player.a&&a.counter))return;
    // The action, rather than each victim, owns its one award. This includes the
    // two halves of a throw and the several contacts of a channelled special.
    if(credited.has(a))return;
    credited.add(a);
    let value=classify(a,f);
    const call=alley09.call;
    const opening=call?.f===f&&!call.paid&&live-call.start<=call.span?call:f.opening>live?f.opening:0;
    if(opening&&marked.get(f)!==opening){marked.set(f,opening);value=25}
    if(a.schoolArt&&player.a?.schoolArt){
      const parent=player.a;
      if(rebate.has(parent))return;rebate.set(parent,true);
    }
    sober(value,true);
  }
  function deny(text){s.blocked=1;s.reason=text;flaskSound('dry')}
  function use(){
    if(mode!=='play'||!active()||streetBattle.state.intro||player.hp<=0||s.p>=0)return;
    if(!s.doses){deny(s.inCombat?'击中对手解酒':'静候酒醒');return}
    if(player.hp>=maxHp()){deny('气血已足');return}
    if(player.stun>0||player.a||player.toss>0||player.cargo||player.z>.01||player.stand||
       player.knock>0||player.qiHold||grappleState.input||adventureGrip.grip||down.KeyL||heldQi||streetStall.state?.carry){
      deny('先收势');return;
    }
    // 记录起手前最后一步的屈膝方向，仅供本次饮酒姿势收步。
    const last=player.walking&&typeof pose==='function'?pose(player):null;
    s.stride=last?.[1]||0;
    moves=[];walkTo=null;player.wind=null;player.combo=0;player.vx=0;
    adventureGrip.cancel();player.walking=false;
    // Capture the performance at the press, before the sip adds its own debt.
    s.base=s.poise;
    s.form=s.drunk<=0?0:s.drunk<.35?1:2;
    s.second=s.doses===1;s.sip=0;
    s.p=s.elapsed=0;s.swallowed=false;s.blocked=0;s.refill=0;s.reason='';
    flaskSound('draw',s.form);
  }
  function injury(){
    if(!active()||s.p<0)return;
    s.p=-1;
    if(!s.swallowed){s.reason='饮酒被打断';s.blocked=1;flaskSound('cut')}
  }
  function tick(dt){
    if(!active())return;
    s.time+=dt;liquid(dt);
    s.hit=Math.max(0,s.hit-dt/.38);s.sip=Math.max(0,s.sip-dt/.92);
    s.refill=Math.max(0,s.refill-dt/1.12);s.blocked=Math.max(0,s.blocked-dt/.88);
    const busy=foes.some(hostile)||phase==='test'&&tSpawn<3;
    if(busy){s.inCombat=true;s.wait=1.6}
    else{
      s.inCombat=false;
      if(s.wait>0)s.wait=Math.max(0,s.wait-dt);
      else if(s.p<0)sober(12.5*dt,false);
    }
    if(s.p<0){
      s.poise+=(s.drunk-s.poise)*(1-Math.exp(-13*dt));
      if(Math.abs(s.drunk-s.poise)<.0002)s.poise=s.drunk;
      return;
    }
    if(player.stun>0||player.hp<=0){injury();return}
    const prev=s.elapsed;s.elapsed+=dt;
    s.p=Math.min(1,s.elapsed/length);
    if(prev<.18&&s.elapsed>=.18)flaskSound('lift',s.form);
    if(!s.swallowed && s.elapsed>=swallow-1e-6){
      const before=player.hp;
      player.hp=Math.min(maxHp(),before+Math.round(.3*maxHp()));
      s.heal=player.hp-before;
      s.doses--;pour(s.doses/maxSips,.27);
      s.debt=Math.min(100,s.debt+charge);s.drunk=s.debt/100;
      s.swallowed=true;s.sip=1;s.wait=1.6;s.hit=0;s.refill=0;
      s.poise=s.drunk;flaskSound('gulp',s.form);
    }
    if(prev<.66&&s.elapsed>=.66)flaskSound('tie',s.form);
    if(s.elapsed>=length-1e-6)s.p=-1;
  }
  function state(){
    const f=player;
    s.idle=!f.a&&!f.walking&&!f.z&&!f.stand&&!f.cargo&&!f.dying&&!f.qiHold&&!f.wind&&
      !(f.toss>0||f.stun>0||f.knock>0||f.glow>0)&&!grappleState.input&&!adventureGrip.grip&&!streetStall.state?.carry;
    return s;
  }
  // The 60 Hz combat clock still owns interruption, recovery and the swallow.
  // Sample the continuous curves at presentation time for 0.35x studies and fast screens.
  function sample(){
    const pose=state();
    const fraction=typeof accum==='number'&&mode==='play'?Math.max(0,Math.min(accum,1/60)):0;
    const out={...pose,time:pose.time+fraction};
    if(pose.p>=0){
      const sec=Math.min(pose.swallowed?length:swallow-1e-7,pose.elapsed+fraction);
      out.p=sec/length;
    }
    return out;
  }
  function figure(f,info){
    if(f!==player||!active())return fighterPose(f,info);
    const visual=sample();
    visual.guardIdle=info?.[0]==='hero'&&info[1]===0;
    // 酒意的薄雾留在人物后面，不盖住提膝时后移的脸和落在腰间的手。
    c.save();drinkInk.actor(c,f,visual);c.restore();
    c.save();drinkSplash.back(c,f,visual);c.restore();
    c.save();const drawn=drinkPose.draw(c,f,visual);c.restore();
    if(!drawn)fighterPose(f,info);
  }
  function aura(f){
    if(f!==player||!active())return;
    const visual=sample();
    c.save();drinkSplash.front(c,f,visual);c.restore();
  }
  function leave(){
    if(s){s.p=-1;s.hit=s.sip=s.refill=s.blocked=0;s.inCombat=false}
  }
  reset();
  return {reset,active,connect,use,injury,tick,figure,aura,state,leave,
    sample,get drinking(){return s.p>=0&&active()},get combat(){return active()&&s.inCombat},
    get visual(){return s}};
})();
