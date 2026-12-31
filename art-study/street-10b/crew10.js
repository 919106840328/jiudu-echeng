// 第十阶段 · 巷战。The yard owns admission and the engine owns physics,
// invulnerability and grip release. A feint is footwork, never a hit.
const crew10=(()=>{
  const sat=t=>clamp(t,0,1),ease=t=>sat(t)**2*(3-2*sat(t));
  const roles={
    boxer: {reach:68,hold:49,speed:126,cd:.73,ink:'#f6ad65'},
    pole:  {reach:124,hold:96,speed:112,cd:.88,ink:'#f6ca78'},
    leg:   {reach:117,hold:86,speed:130,cd:.86,ink:'#9cf3ce'},
    heavy: {reach:79,hold:55,speed:92,cd:1.06,ink:'#ff8450'},
    runner:{reach:165,hold:135,speed:162,cd:1.08,ink:'#bbdeff'}
  };
  // Times below are from the start of each beat. All motion commits before
  // contact. Height is a real clearance limit, including the low staff sweep.
  const moves={
    lead:  {kind:'jab',wind:.38,recover:.39,reach:68,width:25,height:61,drive:13,raw:6},
    cross: {kind:'jab2',wind:.235,recover:.45,reach:68,width:25,height:63,drive:16,raw:6},
    hook:  {kind:'hammer',wind:.715,recover:.52,reach:72,width:26,height:53,drive:19,raw:10},
    point: {kind:'staff',wind:.56,recover:.46,reach:111,width:22,height:60,drive:22,raw:10},
    sweep: {kind:'sweepkick',wind:.67,recover:.54,reach:108,width:32,height:31,drive:8,raw:11},
    butt:  {kind:'elbow',wind:.395,recover:.41,reach:64,width:24,height:54,drive:7,raw:7},
    help:  {kind:'staff',wind:.455,recover:.46,reach:112,width:24,height:58,drive:22,raw:8},
    heel:  {kind:'kick',wind:.56,recover:.47,reach:89,width:25,height:69,drive:39,raw:10},
    ram:   {kind:'shoulder',wind:.71,recover:.63,reach:67,width:26,height:59,drive:29,raw:15},
    dart:  {kind:'elbow',wind:.64,recover:.55,reach:64,width:24,height:52,drive:111,raw:11}
  };
  const up=f=>f&&f.hp>0&&!f.gone&&!f.dying&&!f.held&&!f.flight&&!f.embed&&
    !(f.stun>0||f.z>0||f.knock>0||f.returnLane>0||f.exit21||f.cargo||f.tactic71||f.weapon71);
  const alive=f=>up(f)&&roles[f.role10]&&!f.boss&&f.rank!=='elite';
  const width=(p,d)=>d===1?scene.width-28-p.x:p.x-28;
  const depthRoom=(p,d)=>d===1?499-p.y:p.y-scene.min-3;
  const lane=p=>depthRoom(p,1)>depthRoom(p,-1)?1:-1;
  const sideOf=(f,p)=>sign(f.x-p.x)||-f.dir||1;
  function init(f){
    return f.crew10??={turn:0,rest:0,flank:0,opening:0,plant:0,lane:0,
      side:0,seat:null,relay:null,chosen:0,post:'approach',old:null};
  }
  function advance(f,x,y,speed,dt){
    const dx=clamp(x,30,scene.width-30)-f.x,dy=clamp(y,scene.min+2,500)-f.y;
    const r=Math.hypot(dx,dy*1.18);
    if(r<=2.2)return;
    const u=Math.min(1,speed*dt/r);
    f.x=clamp(f.x+dx*u,26,scene.width-26);f.y=clamp(f.y+dy*u,scene.min,502);
    f.walk=(f.walk||0)+u*r*.087;f.walking=true;
  }
  // At most one circuit around the back. Commit to the open side lane,
  // abort at a wall or if the player follows, never pass through a torso.
  function crossLane(f,p,m,dt,group){
    if(m.flank>0){
      const at=(f.x-p.x)*m.goal;
      if(live>=m.flank||at>72||width(p,m.goal)<87||depthRoom(p,m.route)<41||
         group.some(g=>g!==f&&sideOf(g,p)===m.goal&&abs(g.x-p.x)<95)){
        m.flank=0;m.nextCross=live+2.4;m.opening=live+(at>72?.86:0);
        m.side=sideOf(f,p);return false;
      }
      const clear=(f.y-p.y)*m.route>41;
      const target=clear||at>51?96:Math.min(at,-39);
      f.dir=clear?m.goal:-m.side;
      m.post='flank';m.plant=0;
      const pace=group.length===2?(f.role10==='runner'?226:209):roles[f.role10].speed+34;
      advance(f,p.x+target*m.goal,p.y+m.route*58,pace,dt);
      return true;
    }
    const staffWing=group.length===2&&f.role10==='pole'&&abs(f.y-p.y)>34&&
      abs(f.x-p.x)>192&&group.some(g=>g.role10==='boxer');
    if((f.role10!=='runner'&&f.role10!=='leg'&&!staffWing)||group.length<2||m.rest>live||
       m.nextCross>live||width(p,-m.side)<116||abs(f.x-p.x)>(group.length===2?398:304)||
       group.some(g=>g!==f&&(g.crew10?.flank>live||sideOf(g,p)!==m.side)))return false;
    const d=sign(f.y-p.y);
    m.route=d&&depthRoom(p,d)>63?d:lane(p);m.goal=-m.side;m.flank=live+2.65;
    return crossLane(f,p,m,dt,group);
  }
  // Tactics live on the actual fighters. A partner can step in while the
  // previous swing settles, but only yard.claim may turn that step into a hit.
  function pick(group,p,rescue,from=null){
    const side=from&&sideOf(from,p);
    const fewest=Math.min(...group.map(g=>init(g).turn));
    let best=Infinity,lead=null;
    for(const g of group){
      const m=init(g),r=roles[g.role10];
      if(g===from||m.flank>live)continue;
      const dx=abs(g.x-p.x),dy=abs(g.y-p.y);
      const cost=Math.hypot(Math.max(dx-r.hold,0),1.2*dy)/r.speed;
      if(from&&(cost>1.64||m.rest>live||g.cd>.62))continue;
      const help=rescue&&g.role10==='pole'&&dx<230;
      const opposite=from&&sideOf(g,p)!==side;
      const score=cost+Math.max(0,g.cd||0,m.rest-live)+
        Math.min(1.35,(m.turn-fewest)*.64)-
        (help?2.3:0)-(m.opening>live?.38:0)-(opposite?.23:0)-
        (!from&&m.chosen>live?.39:0)-(!rescue&&m.relay?.until>live?1.45:0);
      if(score<best-.002){lead=g;best=score;}
    }
    return lead;
  }
  function relay(f,p,a){
    if(a.passed||a.aborted||a.next10||adventureGrip?.grip||p.hp<=0)return;
    a.passed=true;
    const next=pick(foes.filter(alive),p,false,f);
    if(!next)return;
    const m=init(next);
    m.relay={from:f.id,side:sideOf(next,p),start:live,until:live+a.dur-a.t+.6};
    m.plant=0;
  }
  function withdraw(f,m,read){
    // A parry or interruption buys an opening. No queued attack can
    // survive a grab, jump, a changed lane or the partner being knocked out.
    for(const g of foes){
      const n=g.crew10;if(!n||g===f)continue;
      if(n.relay?.from===f.id)n.relay=null;
      n.hesitate=Math.max(n.hesitate||0,live+(read?.32:.18));
    }
    m.relay=null;
  }
  // Keep the same off-axis place until the player crosses or an edge
  // closes it. Two partners cannot keep flipping each other's target row.
  function place(f,p,m,group){
    const usable=d=>depthRoom(p,d)>=42;
    const side=m.side;
    if(m.seat&&m.seat.side===side&&usable(m.seat.lane))return m.seat;
    const occupied=group.filter(g=>g!==f&&g.crew10?.seat?.side===side);
    const first=abs(f.y-p.y)>8?sign(f.y-p.y):m.lane||lane(p);
    for(let i=0;i<=group.length;i++)for(const d of [first,-first]){
      if(!usable(d)||occupied.some(g=>g.crew10.seat.lane===d&&g.crew10.seat.i===i))continue;
      return m.seat={lane:d,side,i};
    }
    return m.seat={lane:lane(p),side,i:0};
  }
  function cover(f,p,m,group,peel,dt){
    const seat=place(f,p,m,group);
    const reach=roles[f.role10].hold;
    const depth=Math.min(58+seat.i*8,depthRoom(p,seat.lane));
    const r=seat.i?209+(seat.i-1)*69:Math.max(108,reach+34);
    m.post=peel?'peel':'cover';
    m.lane=seat.lane;
    const x=p.x+m.side*Math.min(width(p,m.side),r);
    // Clear the centre before stepping back. The retiring opponent never
    // teleports through the one stepping in to take the next swing.
    const peeling=peel&&(f.y-p.y)*seat.lane<33;
    advance(f,peeling?f.x+m.side*12:x,p.y+depth*seat.lane,peel?153:110,dt);
  }
  function stage(f,p,m,dt){
    const r=roles[f.role10],e=m.relay;
    m.post='ready';m.plant=0;m.seat=null;
    const d=abs(f.y-p.y)>23?sign(f.y-p.y):m.lane;
    if(!e.lane)e.lane=depthRoom(p,d)>32?d:lane(p);
    const near=Math.min(width(p,m.side),r.hold+13);
    advance(f,p.x+m.side*near,p.y+e.lane*29,r.speed+16,dt);
    if(!e.step&&abs(f.x-p.x)<=near+17&&abs(f.y-p.y)<39){
      e.step=true;
      cue23('step',.18,f.role10==='heavy'?.72:1.18);
      if(!softMotion)dust(f.x+f.dir*7,f.y,-f.dir,'#c7ad81',3);
    }
  }
  // The bait is a reversible half-step, with no attack record or defensive
  // privileges. Its partner must actually run around the shoulder and still
  // win the yard's ordinary attack token. Only IDs cross the two actors.
  function bait(f,p,m,group){
    if(!['boxer','pole','heavy'].includes(f.role10)||group.length<2||p.dir!==m.side||
       p.stun>0||p.knock>0||p.z>2||p.hp<=0||f.cd>0||live<m.hesitate||
       abs(f.y-p.y)>19||Math.min(width(p,1),width(p,-1))<116)return;
    const s=m.side,d=(f.x-p.x)*s;
    if(d<46||d>roles[f.role10].reach+27||group.some(g=>g.crew10?.trickAfter>live)||
       foes.some(g=>g.a||g.tactic71?.kind==='wind'||g.cargo?.action))return;
    // Prefer the ally already passing the player. Later in the bout, a
    // flanker standing off the back shoulder can also cut in diagonally.
    const wing=group.find(g=>{
      const n=g.crew10,at=(g.x-p.x)*s;
      if(!n||n.old||n.relay||g.cd>.22||n.rest>live||n.hesitate>live||
        !['runner','leg','pole'].includes(g.role10)||abs(g.y-p.y)<37)return false;
      if(n.flank>live&&n.goal===-s)return at<(group.length===2?110:53)&&at>-82;
      if(g.role10==='pole')return false;
      return n.post==='cover'&&m.turn+n.turn>0&&at<=-69&&at>=-182;
    });
    if(!wing)return;
    const route=sign(wing.y-p.y);
    if(depthRoom(p,route)<45)return;
    const at=(wing.x-p.x)*s;
    const j={front:f.id,back:wing.id,x:p.x,y:p.y,side:s,route,d,
      began:live,turn:at<-61,fold:clamp(.4+at*.0026,.33,.73),
      id10:f.role10==='pole'?'point':f.role10==='heavy'?'ram':'lead'};
    for(const g of group){
      const n=init(g);
      n.trickAfter=live+5.8;n.relay=null;n.chosen=0;
      if(g===f||g===wing){
        n.ploy=j;n.plant=0;n.seat=null;n.flank=0;n.nextCross=live+2.5;
      }
    }
    m.fakes=(m.fakes||0)+1;
    cue23(f.role10==='pole'?'wood':'cloth',.21,.91);
    return j;
  }
  function dropBait(j,broken){
    for(const g of foes){
      const n=g.crew10;
      if(n?.ploy!==j)continue;
      n.ploy=null;n.post='peel';n.plant=0;
      n.rest=Math.max(n.rest,live+(broken?.32:.21));
      if(broken)n.hesitate=live+.44;
    }
  }
  function tandem(f,p,m,j,dt){
    const t=live-j.began,front=f.id===j.front;
    const other=foes.find(g=>g.id===(front?j.back:j.front));
    const open=proj(f.x,f.y);
    if(j.cast){
      if(t>j.cast+.41||!alive(other)||other.a?.read||!other.a?.ambush10||adventureGrip?.grip){
        dropBait(j,false);return;
      }
    }else if(!alive(other)||other.crew10?.ploy!==j||adventureGrip?.grip||
       p.hp<=0||p.stun>0||p.knock>0||abs(p.x-j.x)>57||abs(p.y-j.y)>39||
       open<23||open>937||t>1.38||foes.some(g=>g.a||g.tactic71?.kind==='wind'||g.cargo?.action)){
      dropBait(j,true);return;
    }
    const s=j.side;
    if(front){
      m.post='feint';f.dir=-s;
      const slip=ease((t-j.fold-.055)/.37),probe=ease((t-.035)/(j.fold-.08))*(1-slip);
      const lunge=clamp(j.d-(f.role10==='pole'?84:55),7,34);
      advance(f,j.x+s*(j.d-lunge*probe+18*slip),j.y-j.route*26*slip,212,dt);
      if(!j.whiff&&t>j.fold-.098){
        j.whiff=true;cue23('cloth',.32,1.33);
        if(!softMotion)dust(f.x+f.dir*13,f.y,-f.dir,'#b09a7b',3);
      }
      return;
    }
    // Both waypoints are fixed at the start. No steering through a sidestep,
    // no teleport, and no lane correction once the strike itself starts.
    const rear=(j.x-f.x)*s;
    if(!j.turn&&rear>=62){
      j.turn=true;j.pivot=t;cue23('step',.32,1.25);
      if(!softMotion)dust(f.x,f.y,-s,'#d4bd9d',4);
    }
    const runner=f.role10==='runner';
    m.post=j.turn?'cut':'circle';
    f.dir=j.turn?s:-s;
    const far=runner?102:f.role10==='pole'?99:85;
    const x=j.x-s*(j.turn?far:74);
    const y=j.y+(j.turn?0:j.route*55);
    advance(f,x,y,runner?242:218,dt);
    if(!j.turn||t<j.fold-.01||abs(f.y-j.y)>13||abs(f.x-x)>28||
       abs(f.y-p.y)>22||p.z>43||f.cd>0||(p.x-f.x)*s<24||(p.x-f.x)*s>roles[f.role10].reach)return;
    if(begin(f,p,m,false)){
      j.cast=t;m.ploy=null;m.side=-s;
      f.a.ambush10=true;f.a.from10=j.front;
    }
  }
  function select(f,m,dist,rescue){
    switch(f.role10){
      case 'boxer':return 'lead';
      case 'pole':return dist<51?'butt':rescue?'help':dist<81||dist<112&&m.turn%2?'sweep':'point';
      case 'heavy':return 'ram';
      case 'leg':return 'heel';
      case 'runner':return 'dart';
    }
  }
  // Contact is downstream of hurtP. Immunity, a clear miss and a successful
  // read do not trigger impact audio, stop time or ink on the defender.
  const contactData={
    lead:['jab',1.19, .021,65], cross:['jab',.97,.026,55],
    hook:['elbow',.88,.053,69], point:['wood',1.14,.036,61],
    sweep:['wood',.77,.042,20], butt:['wood',1.31,.032,56],
    help:['wood',1.24,.03,60], heel:['kick',1.02,.044,62],
    ram:['slam',.83,.061,55], dart:['elbow',1.21,.035,52]
  };
  function contact10(f,p,a){
    const id=a.id10,[sound,rate,stop,z]=contactData[id];
    a.connected=true;a.hits++;
    a.mark={x:p.x-9*a.dir,y:p.y,z:Math.max(z,p.z+14)};
    freeze=Math.max(freeze,softMotion?Math.min(stop,.024):stop);
    cue23(sound,stop>.04?.54:.43,rate);
    if(id==='ram'||id==='hook')cue23('knee',.21,.9,.02);
    else if(f.role10==='pole')cue23('jab',.17,.91,.014);
    if(!softMotion&&(id==='ram'||id==='sweep'))dust(p.x,p.y,a.dir,'#cba472',5);
  }
  function setBeat(f,a,id,p){
    const spec=moves[id],dist=(p.x-f.x)*a.dir;
    a.id10=id;a.kind=spec.kind;a.spec10=spec;a.start10=a.t;
    a.wind=a.t+spec.wind;a.dur=a.wind+spec.recover;
    a.did=false;a.lifted=false;a.swung=false;a.connected=false;a.mark=null;
    a.stride=Math.min(spec.drive,Math.max(0,dist-(id==='dart'?47:id==='ram'?38:41)));
    a.covered=0;a.reach=spec.reach;a.width=spec.width;
    cue23(f.role10==='pole'?'wood':id==='ram'?'step':'cloth',.24,
          id==='ram'?.72:id==='sweep'?.84:id==='cross'?1.48:1.12);
  }
  function begin(f,p,m,rescue){
    const id=select(f,m,abs(f.x-p.x),rescue);
    if(!yard.claim(f))return false;
    const a=f.a={crew10:true,t:0,dir:f.dir,read:false,hits:0,rescue10:rescue&&f.role10==='pole'};
    a.from10=m.relay?.from||null;
    m.post='strike';m.old=a;m.turn++;m.plant=0;m.chosen=0;m.relay=null;
    setBeat(f,a,id,p);return true;
  }
  function within(p,f,a,x){
    const ahead=(p.x-x)*a.dir;
    return p.hp>0&&ahead>=-9&&ahead<=a.reach&&abs(f.y-p.y)<=a.width&&p.z<a.spec10.height;
  }
  // Optional precise-reading predicate for the shared wind hook.
  function imminent(p,f){
    const a=f.a;
    if(!a?.crew10)return;
    return !!(alive(f)&&!a.did&&!a.read&&a.wind>a.t&&a.wind-a.t<=windWindow+1e-8&&
      within(p,f,a,clamp(f.x+(a.stride-a.covered)*a.dir,26,scene.width-26)));
  }
  function finish(f,m,a){
    m.old=null;m.post='peel';m.rest=live+(a.read?.69:a.hits?.38:.53);
    m.lane=depthRoom(f,-m.lane)>43?-m.lane:lane(f);
    f.cd=Math.max(f.cd,roles[f.role10].cd+(a.read?.23:0));f.a=null;
  }
  function fight(f,p,m,dt){
    const a=f.a;if(!a.crew10)return;
    const id=a.id10,spec=a.spec10;f.dir=a.dir;
    a.t+=dt;
    if(a.read&&!a.aborted){
      // A precise read stops the advance, including a queued cross or hook.
      a.did=a.aborted=true;a.next10=null;a.dur=a.t+.44;withdraw(f,m,true);
    }
    if(!a.did){
      const q=(a.t-a.start10)/spec.wind;
      // Stock 借风 checks the current tip distance. Step in before
      // its 9-frame window so the first glint is already actionable.
      const start=id==='dart'?.47:id==='point'?.32:id==='help'?.16:.56;
      const drive=a.stride*ease((q-start)/(1-start));
      f.x=clamp(f.x+(drive-a.covered)*a.dir,26,scene.width-26);a.covered=drive;
      if(q>.56&&!a.lifted){
        a.lifted=true;
        if(drive>0&&!softMotion)dust(f.x-17*a.dir,f.y,a.dir,'#c7a673',3);
        if(id==='dart'||id==='ram')cue23('step',.26,id==='ram'?.73:1.37);
      }
      if(a.wind-a.t<.058&&!a.swung){
        a.swung=true;
        cue23('swing',id==='cross'?.16:.24,id==='sweep'?.77:id==='ram'?.71:id==='heel'?.93:1.22);
      }
      if(a.t+1e-7>=a.wind){
        a.did=true;
        if(within(p,f,a,f.x)){
          const before=p.hp;
          hurtP(spec.raw,f.x,false,f.streetTier);
          if(f.a!==a)return;
          if(p.hp<before)contact10(f,p,a);
        }
        if(id==='ram'||id==='sweep'){
          if(!softMotion)dust(f.x+a.dir*36,f.y,a.dir,'#dfb77f',4);
          if(!a.connected)cue23('step',.24,.76);
        }
        // One claim pays for this fixed, interruptible string. Keep the
        // host's 0.75 / 1.35 s immunity and give the hook its own long tell.
        if(id==='lead'&&a.connected)a.next10='cross';
        if(id==='cross'&&a.hits)a.next10='hook';
      }
    }
    if(a.next10&&a.t-a.wind>=(id==='cross'?.32:.129)){
      const next=a.next10; a.next10=null;
      const dx=(p.x-f.x)*a.dir;
      if(dx>0&&dx<=85&&abs(f.y-p.y)<=28&&p.hp>0&&p.z<60){
        setBeat(f,a,next,p);return;
      }
    }
    if(a.did&&!a.aborted&&a.t-a.wind>=.075)relay(f,p,a);
    if(a.t>=a.dur)finish(f,m,a);
  }
  function step(f,p,dt){
    if(!alive(f))return;
    const m=init(f),r=roles[f.role10];
    if(f.a){fight(f,p,m,dt);return}
    // The native hurt / throw code cleared the committed attack.
    if(m.old){
      withdraw(f,m,false);m.old=null;m.plant=m.flank=0;m.rest=live+.28;
      m.lane=lane(f);f.cd=Math.max(f.cd,.38);
    }
    const dist=abs(f.x-p.x),dy=abs(f.y-p.y),grip=adventureGrip?.grip;
    const side=sideOf(f,p);
    if(!m.side||dist>9){
      if(side!==m.side)m.plant=0;
      m.side=side;
    }
    if(!m.lane||depthRoom(p,m.lane)<36)m.lane=lane(p);
    f.dir=-m.side;
    const group=foes.filter(alive);
    if(m.ploy){tandem(f,p,m,m.ploy,dt);return;}
    // Third and fourth fighters keep their lanes instead of stealing the
    // opening while the two partners are in motion.
    if(group.some(g=>g.crew10?.ploy&&!g.crew10.ploy.cast)){
      m.plant=0;cover(f,p,m,group,m.rest>live,dt);return;
    }
    const rescue=!!grip,help=rescue&&f.role10==='pole';
    const armed=group.find(g=>g.a);
    if(m.relay){
      const e=m.relay;
      if(rescue||live>=e.until||side!==e.side||dist>r.reach+139||dy>83||
        armed&&armed.id!==e.from||!foes.some(g=>g.id===e.from&&alive(g)&&(!g.crew10?.old||g.a)))
        m.relay=null;
    }
    const room=width(p,m.side);
    if(room<22){
      m.post='flank';m.seat=m.relay=null;m.plant=0;
      advance(f,dy>44?p.x-m.side*70:f.x,p.y+lane(p)*56,141,dt);
      return;
    }
    if(grip||group.length===1)m.flank=0;
    if(!grip&&!m.relay&&crossLane(f,p,m,dt,group)){m.seat=null;return;}
    if(armed&&m.relay){stage(f,p,m,dt);return;}
    const lead=armed||pick(group,p,rescue);
    const peel=m.rest>live;
    if(peel||lead!==f){
      m.plant=0;m.chosen=0;
      cover(f,p,m,group,peel,dt);return;
    }
    if(!rescue&&bait(f,p,m,group)){tandem(f,p,m,m.ploy,dt);return;}
    m.seat=null;m.chosen=live+.32;
    const sx=proj(f.x,f.y);
    const canStart=sx>=23&&sx<=937&&p.hp>0&&f.cd<=0&&dist>=15&&dist<=r.reach&&
      dy<=(help?18:16)&&p.z<56&&(!grip||grip.age>=(help?.84:1.12))&&!(live<m.hesitate);
    if(canStart){
      m.post='plant';m.plant+=dt;
      if(m.plant>=(help?.065:f.role10==='heavy'?.13:.085))begin(f,p,m,rescue);
      return;
    }
    m.plant=0;m.post=help?'help':'approach';
    advance(f,p.x+m.side*Math.min(room,help?100:r.hold),p.y,r.speed+(help?32:0),dt);
  }
  // Only the big man's conspicuously crossed forearms stop a single
  // ordinary front jab. Kicks, throws, rear and rising strikes pass through.
  const braced=f=>f.role10==='heavy'&&f.a?.id10==='ram'&&!f.a.did&&!f.a.blocked10&&
    f.a.t>=.10&&f.a.t<.41&&!f.a.read;
  function guard(f,a,dx){
    if(!a?.normal||a.indirect||a.fromAir||a.leg||a.qi||!['jab','jab2'].includes(a.kind)||
       !alive(f)||!braced(f)||dx!==-f.dir||(player.x-f.x)*f.dir<=0||player.z>2)return false;
    f.a.blocked10=true;f.a.clang10=f.a.t;
    cue23('catch',.41,1.02);cue23('wood',.27,.82,.012);
    freeze=Math.max(freeze,softMotion?.02:.04);
    return true;
  }
  function brush(x,y,h,k,u,v,w,color){
    c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(h,k-w,u,v);
    c.quadraticCurveTo(h,k+w,x,y);c.fillStyle=color;c.fill();
  }
  function rod(x,y,u,v,w,col){
    c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.lineWidth=w;c.strokeStyle=col;c.stroke();
  }
  function spark(x,y,w,col){
    c.save();c.translate(x,y);c.rotate(.22);
    brush(-w,0,0,0,w,0,w*.29,col);c.rotate(Math.PI*.5);
    brush(-w*1.28,0,0,0,w*1.28,0,w*.28,col);c.restore();
  }
  function staff(x,y,angle,left,right){
    c.save();c.translate(x,y);c.rotate(angle);
    rod(-left,0,right,0,6.2,'#241b1c');rod(-left,0,right,0,4.3,'#914120');
    rod(-left,-1,right,-1,1.3,'#ffca76');
    for(const end of [-left+1,right-2]){
      rod(end,-2,end,2,2.8,'#332528');rod(end-1,-2,end-1,2,1,'#ffda84');
    }
    c.restore();
  }
  // Clip only the moving limb, so the original wrapped boot and cuff stay
  // registered to the robe. The raised knee and extension share a hip.
  function mask(points){
    c.beginPath();c.moveTo(points[0],points[1]);
    for(let i=2;i<points.length;i+=2)c.lineTo(points[i],points[i+1]);
    c.closePath();c.clip();
  }
  function kickPose(atlas,frame,scale,hit,reach){
    c.save();
    mask([-72,-125,70,-125,70,-38,6,-37,9,-12,7,6,-72,6]);
    stamp(atlas,frame,scale,1,6);c.restore();
    c.save();
    c.translate(-3,hit?8:12);
    if(hit){
      c.scale(.65+.56*reach,1);c.rotate(.22*(1-reach));
      mask([10,-44,15,-53,23,-55,26,-61,43,-69,65,-72,68,-55,13,-39]);
      stamp('boxing',9,.405,1,6);
    }else{
      mask([7,-44,11,-59,20,-68,34,-68,34,-27,6,-23]);
      stamp('hero',8,.405,1,6);
    }
    c.restore();
    brush(-5,-36,3,-40,14,-47,7,'#164352');
    brush(-6,-36,3,-38,15,-47,1.5,'#efc884');
  }
  function stickPose(atlas,frame,scale,id,q,contact,reach){
    const low=id==='sweep',reverse=id==='butt';
    if(contact&&!low){
      stamp(atlas,frame,scale,1,6);
      // The painted handle already reaches the fist. Extend from that grip.
      if(!reverse)staff(52,-69,-.215,2,19+26*reach);
      return;
    }
    const angle=low?(contact?.26-.175*reach:.36-.23*ease(q)):reverse?-.64-.44*ease(q):-.43+.31*ease(q);
    c.save();mask([-65,-120,72,-120,72,4,-65,4,-65,-23,-42,-23,-26,-40,-31,-46,-65,-40]);
    stamp('duel',4,scale,1,6);c.restore();
    const len=contact?84+43*reach:reverse?49:79;
    staff(-28,-44,angle,reverse?28:17,len);
    c.save();
    mask([-31,-48,-23,-48,-22,-44,-27,-40,-32,-42]);
    stamp('duel',4,scale,1,6);c.restore();
    if(low){
      c.save();mask([35,-46,47,-46,47,-34,35,-34]);
      stamp('duel',4,scale,1,6);c.restore();
    }
  }
  function bigMan(frame,atlas,scale,brace){
    const crouch=atlas==='duel',sprint=frame===1;
    const x=crouch?1:sprint?0:frame===2?3:-1,y=crouch?-38:sprint?-52:-57;
    c.save();c.translate(x,y);c.rotate(crouch?.28:sprint?.38:.035);
    brush(-17,-2,0,6,15,-1,8,'#4a2026');
    brush(-15,-1,0,5,15,-1,5,'#b54328');
    brush(-15,0,0,6,14,0,1,'#ebbc6d');
    brush(-8,1,-14,10,-23,17,6,'#952a20');
    brush(-8,1,-14,10,-22,16,1.1,'#efa55c');
    c.restore();
    if(brace){
      c.save();c.translate(2,-1);c.scale(1.09,1.07);
      mask([-22,-73,-22,-83,-12,-82,0,-73,14,-82,21,-80,18,-68,12,-57,-15,-55,-22,-62]);
      stamp('motion',12,.405,1,6);c.restore();
    }
  }
  // The fox mask shares the original planted legs. Put the bent forearm,
  // tucked shoulder and straight fist on separate pivots above the belt.
  function upper(id,scale,reach){
    const ram=id==='ram',hook=id==='hook',dart=id==='dart';
    c.save();
    if(dart)mask([-70,-120,18,-120,18,-80,27,-80,27,-68,25,-45,70,-44,70,8,-70,8]);
    else if(ram)mask([-68,-125,68,-125,68,-91,26,-91,21,-68,13,-51,68,-44,68,8,-68,8]);
    else mask([-68,-120,64,-120,64,-78,23,-78,22,-65,16,-57,60,-47,60,8,-68,8]);
    stamp('masks',dart?10:2,scale,1,6);c.restore();
    c.save();
    if(ram){
      c.translate(15,-71);c.rotate(.06);c.scale(-1.1,1.16);c.translate(9,66);
      mask([-28,-48,-29,-61,-20,-72,-7,-75,0,-70,-3,-62,-15,-49]);
      stamp('duel',1,.406,1,6);
    }else if(dart){
      c.translate(21,-71);c.rotate(-.18+.46*(1-reach));c.translate(-22,68);
      mask([22,-73,31,-78,45,-80,49,-70,36,-56,26,-56,24,-62,29,-67,22,-66]);
      stamp('hero',6,.405,1,6);
      brush(17,-65,25,-75,36,-77,17,'#173646');
      brush(21,-63,26,-72,36,-75,12,'#256459');
      brush(30,-64,29,-68,34,-77,3.5,'#e7b664');
    }else if(hook){
      rod(16,-68,28,-64,12,'#1b1c30');
      rod(16,-71,28,-67,3,'#484361');
      c.translate(11,-68);c.rotate(.82-1.01*reach);c.scale(1.15,1.1);c.translate(-12,58);
      mask([10,-55,16,-62,28,-66,31,-77,42,-78,43,-66,38,-54,27,-51,17,-51]);
      stamp('duel',1,.405,1,6);
    }else{
      c.translate(18,-71);
      c.rotate(id==='cross'?.19+.25*reach:-.085+.18*(1-reach));
      c.scale(.48+.58*reach,1);c.translate(-18,71);
      mask([18,-78,63,-79,63,-62,18,-63]);
      stamp('masks',2,scale,1,6);
    }
    c.restore();
  }
  function shoulder(frame,atlas){
    const driving=frame===2,low=atlas==='duel';
    c.save();c.translate(driving?16:low?-14:-9,driving?-73:low?-59:frame===1?-72:-76);
    c.rotate(driving?.47:low?-.23:-.11);c.scale(driving?1.04:.91,1);
    for(let i=2;i>=0;i--){
      const y=i*3;
      brush(-12,y+2,1,y-11,12,y,13,'#241921');
      brush(-11,y+1,1,y-10,11,y,10,i===0?'#933625':'#63242a');
      brush(-11,y+2,1,y-3,11,y,1.65,'#d5914f');
      brush(-9,y+1,0,y-3,3,y-1,.85,'#ffe49c');
    }
    brush(-7,-6,-2,-10,4,-7,1.6,'#ffcd82');
    for(const s of [-5,0,5])rod(s,-4,s,-4,1.9,'#efc67a');c.restore();
  }
  function trail(f,a,extent,t,accent){
    const id=a.id10,arc=id==='hook'||id==='heel',low=id==='sweep';
    const z=contactData[id][3],y=-z;
    const end=(id==='hook'?50:a.reach)*(.54+.46*extent);
    const fade=1-ease((t-.025)/.14);
    const bend=id==='hook'?-20:arc?-24:low?21:id==='cross'?16:5;
    c.save();c.globalAlpha*=fade*(softMotion?.45:.86)*ease((t+.072)/.072);
    if(id==='ram'||id==='dart'){
      // Ink folds around the shoulder. Leave the leading edge clear.
      for(let i=0;i<3;i++){
        const x=id==='ram'?36:42;
        brush(x-53,y-24+i*5,x+38,y-1+i*4,x-5,y+29,6-i*1.7,i===1?accent:'#4a2b2ab8');
      }
    }else{
      const start=id==='hook'?13:arc?20:low?8:-6;
      brush(start,arc?y+33:y+12,end*.65,y+bend,end,y,low?10:6,'#3923288f');
      brush(start+2,arc?y+30:y+10,end*.67,y+bend-2,end+2,y-1,low?7:4,accent);
      brush(start+14,arc?y+22:y+8,end*.72,y+bend*.76-4,end+4,y-2,1.9,'#fff4bd');
      if(low)brush(-31,-15,66,13,end,-21,5,'#fff0bf93');
    }
    c.restore();
  }
  function splash(f,a,t,col){
    const h=a.mark;if(!h||t<0||t>.19)return;
    const power=a.id10==='ram'||a.id10==='hook'?1.25:a.id10==='lead'?.74:1;
    const u=sat(t/.19),s=depth(f.y);
    const x=(proj(h.x,h.y)-proj(f.x,f.y))*a.dir/s;
    const y=(sightY(h.y)-sightY(f.y)-depth(h.y)*h.z)/s;
    c.save();c.translate(x,y);c.scale(power,power);c.globalAlpha*=1-u*u;
    c.rotate(a.id10==='sweep'?.17:a.id10==='hook'?-.67:-.24);
    if(!softMotion){
      for(let i=-2;i<=2;i++){
        c.save();c.rotate(i*.42+u*.09);
        const dist=(i===0?37:i<0?26:30)-abs(i)*3;
        const x0=dist*ease(u),x1=dist*(.48+u);
        brush(x0,0,(x0+x1)*.5,-3+i*.8,x1,0,(7-abs(i))*(1-u),i%2?col:'#492322d9');
        brush(x1+3,0,x1+5,-.5,x1+8,-2,3*(1-u),i%2?'#4a211d':'#ffe8a5');
        c.restore();
      }
    }
    if(u<.59)spark(0,0,(1-ease(u/.59))*(softMotion?8:14),'#fff5cc');
    c.restore();
  }
  function draw(f,poseInfo){
    if(!alive(f)||f.reacting||f.a&&!f.a.crew10)return false;
    const a=f.a,m=f.crew10,type=f.role10,heavy=type==='heavy',runner=type==='runner',pole=type==='pole';
    const fake=!a&&m?.post==='feint'&&m.ploy;
    const circle=m?.post==='circle',cut=m?.post==='cut';
    const age=m?.ploy?live-m.ploy.began:0;
    const t=a?a.t-a.wind:fake?age-fake.fold:0,id=a?.id10||fake?.id10;
    const q=a?(a.t-a.start10)/a.spec10.wind:fake?sat(age/fake.fold):0;
    const wind=a?!a.did:fake&&t<.19,contact=a&&a.did&&!a.aborted&&t<.17;
    const ready=a&&wind&&!a.read&&a.wind-a.t<=windWindow+1e-7;
    const change=id==='cross'?.053:id==='ram'?.105:.078;
    // Pull before extension: a dry brush and a withdrawing wrist, never
    // the ivory spark reserved for a readable live attack.
    const reach=fake?.59*ease((t+.139)/.135)*(1-ease((t-.012)/.164)):
      a&&!a.aborted?ease((t+change)/change)*(1-ease((t-.051)/.13)):0;
    const release=contact||wind&&reach>.075;
    const weight=wind?ease(q*2.8)*(1-ease((q-.61)/.32)):0;
    const recoil=a?.connected?Math.sin(Math.PI*sat(t/.17)):0;
    const row=pole?4:type==='leg'||runner?8:0;
    const scale=(row===0?.395:row===4?.403:.405)*(heavy?1.14:runner?.97:1);
    const phase=Math.sin(f.walk),peel=m?.post==='peel';
    const waiting=!a&&(m?.post==='ready'||m?.post==='plant');
    const settling=waiting&&m?.relay?ease((live-m.relay.start)/.29):0;
    const breathe=softMotion?0:Math.sin(live*3.1+f.id*2.7);
    let atlas='masks',frame=row,lean=.012*breathe,shift=0,offset=.8*breathe;
    if(!a&&f.walking){
      const sprint=runner||circle||m?.post==='flank'||m?.post==='help';
      frame=row+(phase>.26||sprint&&phase>-.43?1:0);
      if(phase<-.8&&sprint||peel&&phase<-.22)atlas='duel';
      offset=softMotion?0:-2.3*abs(phase);
      lean=peel?-.09:sprint?.073:.021;
    }
    if(waiting){
      if(settling>.47||!f.walking){atlas=heavy?'masks':'duel';frame=row;}
      lean=-.095*settling;shift=-3*settling;
    }
    if(circle){
      frame=row+1;atlas=phase>0?'duel':'masks';lean=.083;
    }else if(cut){
      frame=row;atlas='duel';lean=-.14+.2*ease((age-(m.ploy.pivot||0))/.23);
      shift=-5+6*ease((age-(m.ploy.pivot||0))/.24);
    }
    if(a||fake){
      offset=0;
      if(release){
        frame=row+2;
        const slope=id==='hook'?-.055:id==='sweep'?.14:runner?.19:id==='heel'?-.09:
          heavy?.215:id==='cross'?.13:.065;
        lean=slope*reach-.04*recoil;
        if(id==='sweep'){atlas='duel';frame=row;}
        shift=(heavy?10:runner?9:5)*reach-(heavy?4:2.5)*recoil;
        if(fake){
          lean+=.07*reach-.10*ease(t/.17);shift+=7*reach-3*ease(t/.17);
        }else if(!a.connected&&t>0)lean+=.06*Math.sin(Math.PI*sat(t/.17));
      }else if(wind){
        atlas=id==='cross'||id==='hook'&&q<.41||heavy&&q<.61||id==='heel'&&q>.34?'masks':'duel';
        lean=(heavy?-.081:runner?.17:id==='hook'?-.139:-.108)*weight;
        shift=(runner?6:heavy?-3:id==='hook'?-6:-2)*weight;
        if(id==='heel'&&q>.34){lean=-.07*weight;shift=7*weight;}
        if(runner&&q>.62){frame=9;lean=.125;shift=5;}
        offset=heavy&&q<.61?2*weight:-1;
      }else if(fake){
        atlas=t<.43?'duel':'masks';frame=row;
        lean=-.112*(1-ease((t-.21)/.36));shift=lean*38;
      }else{
        const relax=ease((t-.19)/.23);
        atlas='duel';lean=(a.aborted?.205:a.connected?.065:.165)*(1-relax);
        offset=a.aborted?1:0;
        shift=(a.connected?0:4)*(1-relax);
        if(id==='heel'&&t<.265){frame=8;atlas='masks';lean=-.048;shift=3;}
        else if(!a.aborted&&relax>.71)atlas='masks';
      }
    }
    const accent=roles[type].ink;
    c.save();c.scale(f.dir,1);c.lineCap='round';
    if(wind){
      const width=12+ease(q)*23;
      c.save();c.globalAlpha*=.24+.6*ease(q);
      brush(-width-8,1,-10,9,width,0,4,accent);
      brush(-width+5,3,9,-1,width+10,1,1.1,'#fff2be');c.restore();
    }
    if(settling>0){
      c.save();c.globalAlpha*=.54*settling;
      brush(-32,3,-20,6,12,0,4,'#422921');
      brush(-14,2,9,1,26,-3,2,'#efca83');c.restore();
    }
    if((circle||cut)&&!softMotion){
      const bend=cut?1:-1;
      c.save();c.scale(bend,1);c.globalAlpha*=.62;
      brush(-8,0,23,6,64,-9,4,'#41252891');
      brush(-4,-2,31,4,57,-8,2,accent);c.restore();
    }
    const dash=runner&&(wind&&q>.48||contact||circle);
    if(dash&&!softMotion)for(let i=0;i<3;i++)
      brush(-117+i*14,-50+i*9,-48,-58+i*8,12,-57+i*8,2,accent);
    c.save();
    // Pivot about the loaded foot instead of swinging the sole below ground.
    const anchor=lean>0?(atlas==='duel'?21:frame===row+2?31:13):atlas==='duel'?-34:frame===row+2?-38:-22;
    c.translate(shift,2+offset-anchor*Math.sin(lean));c.rotate(lean);
    c.scale(heavy?1.22:runner?.92:1,heavy?1.02:runner?.95:1);
    if(runner){
      const y=frame===9?-77:atlas==='duel'?-59:-83,x=frame===9?18:atlas==='duel'?16:0;
      const wave=softMotion?0:Math.sin(live*6+f.walk*.4)*4;
      brush(x,y,-40,y+11,-72-(dash?27:0),y-5+wave,10,'#671b29');
      brush(x,y,-38,y+10,-71-(dash?27:0),y-5+wave,6,'#de4c2f');
      brush(x,y,-35,y+8,-68-(dash?27:0),y-4+wave,1.4,'#ffd477');
    }
    const brace=braced(f);
    if(pole&&(wind||contact))stickPose(atlas,frame,scale,id,q,release,reach);
    else if(id==='heel'&&!a.aborted&&(wind&&q>.34||a.did&&t<.265))kickPose(atlas,frame,scale,release,reach);
    else if(release)upper(id,scale,reach);
    else{
      c.save();
      if(brace)mask([-60,-122,60,-122,60,-78,17,-70,13,-51,15,-41,60,-38,60,4,-60,4,-60,-36,-16,-40,-15,-52,-18,-70,-60,-78]);
      stamp(atlas,frame,scale,1,6);c.restore();
    }
    if(heavy){bigMan(frame,atlas,scale,brace);if(!brace)shoulder(frame,atlas);}
    c.restore();
    if(a?.blocked10&&a.t-a.clang10<.13)spark(19,-72,15,'#ffecaa');
    if(fake&&t>-.15&&t<.24){
      const h=pole?-65:heavy?-70:-69,tip=(pole?75:43)+16*reach;
      c.save();c.globalAlpha*=ease((t+.15)/.086)*(1-ease((t-.022)/.22));
      brush(15,h+12,tip+17,h+6,tip-1,h-7,4,'#392624b7');
      brush(24,h+11,tip+11,h+5,tip-4,h-5,2,accent);
      c.restore();
    }else if(release)trail(f,a,reach,t,accent);
    if(wind&&!fake){
      const x=release?18+reach*26:pole?34:heavy?15:id==='heel'?26:27;
      const y=release?-contactData[id][3]:id==='sweep'?-33:pole?-43:heavy?-66:
        id==='heel'?-46:runner&&frame===9?-59:runner?-30:atlas==='duel'?-23:-49;
      c.save();c.globalAlpha*=.45+.54*ease(q);
      brush(x-12,y+16,x+17,y+11,x+8,y-9,4,accent);
      if(ready)spark(x+5,y,softMotion?8:11,'#fff6cb');
      c.restore();
    }
    if(a?.mark)splash(f,a,t,accent);
    c.restore();return true;
  }
  return {step,draw,guard,imminent};
})();
