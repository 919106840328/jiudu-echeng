// 回澜 · 三门试手。Only world-space events live here, never save data.
function makeTideArt() {
  const sat = n => clamp(n, 0, 1);
  const ease = n => 1 - (1 - sat(n)) ** 2;
  const counterOn = () => schoolArts.enabled(2, 0);
  const valid = f => f && f.hp > 0 && !f.gone && !f.dying && !f.held && !f.flight && !f.embed;
  const river = { wind: 16/60, recover: 40/60, reach: 465, lane: 48, height: 33, speed: 699,
    lift: 314, carry: .41, fall: .34 };
  let foot=null, stopRepeat=null, well=null, pushes=[], waves=[], splashes=[], riders=[];

  // Distance in the attack direction to the nearest solid face. World edges
  // and a travelling vehicle are tested again on every simulation step.
  function shore(x, y, d, pad = 0) {
    let n = d > 0 ? scene.width - 27 - x : x - 27;
    function obstacle(o, r, w) {
      if (!o || abs(y - o.y) > w) return;
      const ahead = (o.x - x) * d;
      if (ahead + r > 0) n = Math.min(n, ahead - r - pad);
    }
    if (vehicle && vehicle.t >= 0) obstacle(vehicle, vehicle.w / 2, vehicle.lane);
    for (const box of boxes) if (streetCargo.loose(box)) obstacle(box, 24, 19);
    if (streetStall.active && !streetStall.state.table && !streetStall.state.tableAway)
      obstacle(table71, table71.w, 27);
    return Math.max(n, 0);
  }
  function splash(x,y,d,{big=false,z=0,land=false,age=0}={}) {
    if(splashes.length>=16)splashes.shift();
    splashes.push({x,y,d,t:age,big,z,land});
  }
  function shove(f, d, distance, duration, mark=null) {
    if (!valid(f) || f.boss || distance <= 0) return;
    f.vx = 0;
    pushes = pushes.filter(v => v.f !== f);
    pushes.push({ f,d,distance,duration,mark,reaction:f.reacting,t:0,expected:f.x,spent:0 });
  }
  function shift(v,dt) {
    const {f,d,duration,distance,mark} = v;
    // A fresh hit, catch, death or launch owns the body immediately.
    if (!valid(f) || (f.reacting && f.reacting!==v.reaction) || f.stun <= 0 || f.vx !== 0 || abs(f.x-v.expected)>1.5 || (mark && f.z>8)) return false;
    v.t += dt;
    const planned = distance * ease(v.t/duration) - v.spent;
    let dx = Math.min(planned, shore(f.x,f.y,d,13));
    let g = null;
    if (mark) {
      for (const other of foes) {
        if (other===f || !valid(other) || other.z>12 || abs(f.y-other.y)>23) continue;
        const gap=(other.x-f.x)*d;
        if (gap>0 && gap<=dx+31) {
          dx = Math.max(0,gap-31);
          g = other;
        }
      }
    }
    f.x += dx*d;
    v.spent += dx;
    v.expected = f.x;
    if (mark && !mark.wet && (mark.x-f.x)*d<=7 && abs(f.y-mark.y)<24) {
      mark.wet = true;
      splash(f.x, f.y, d);
      schoolArtSound('water',.45);
    }
    if (g) {
      // This is separation only. No damage callback, no second awards.
      if (!g.boss && !g.a && g.knock<=0) {
        g.stun = Math.max(.105, g.stun);
        shove(g,d,Math.min(16,shore(g.x,g.y,d,12)),.09);
      }
      return false;
    }
    return v.t<duration && dx>=planned-.001;
  }

  function read(originalRead,p,a) {
    originalRead(p,a);
    const w=a.evasion;
    if (counterOn() && w && p.wind) {
      foot = { x:w.x0,y:w.y0,dir:a.dir,id:w.id,until:p.wind.until,t:0,wet:false };
      p.wind.tideFoot = foot;
      schoolArtSound('water',.32);
    }
  };
  function follow(originalFollow,p,k) {
    if (!counterOn()) return originalFollow(p,k);
    const mark=p.wind?.tideFoot;
    const f=mark && foes.find(g=>g.id===mark.id);
    if (!originalFollow(p,k)) return false;
    // Retain normal cancellations, qi, elite guard rules and the original
    // impact stop. "indirect" excludes BOTH counters from the relay trigger.
    const a=p.a;
    a.indirect=true;
    stopRepeat = {owner:p,code:k};
    if (k!=='KeyJ' || !valid(f) || f.z>8 || f.knock>0 ||
        (p.x-f.x)*mark.dir<=0 || (f.x-mark.x)*mark.dir<=0 ||
        abs(f.x-p.x)>91 || abs(f.y-p.y)>36) return true;
    Object.assign(a,{schoolArt:true,tideCounter:true,target:f,mark,reach:91,width:36,
      wind:3.3/60,dir:p.dir,fan:true});
    schoolArtSound('wind',.51);
    return true;
  };

  // Both auto-repeated punches and kicks can spend a stored return wave.
  // Guard just the counter button, never a new press or a queued follow-up.
  function action(baseAction,p,m) {
    if(counterOn() && stopRepeat?.owner===p && m.k===stopRepeat.code && !m.qi && p.tideUntil>live) {
      if (!m.dir) return true;
      stopRepeat=null;
    }
    return baseAction(p,m);
  };
  function key(code,isDown) {
    if (isDown && stopRepeat?.owner===player && code===stopRepeat.code) stopRepeat=null;
    return false;
  }
  function counter(p,a) {
    if (!a.sent && a.t>=a.wind) {
      a.sent=true;
      const f=a.target,mark=a.mark,d=a.dir;
      const span=(f.x-p.x)*d;
      if (valid(f) && f.z<=8 && f.knock<=0 && span>0 && span<=a.reach &&
          abs(f.y-p.y)<=a.width && span<=shore(p.x,p.y,d) && (mark.x-f.x)*d>=0) {
        a.hit.add(f.id);
        const hp=f.hp;
        hurtF(f, Math.round(a.base*(1+.06*tune(0))), a, 0,0,false,d);
        if (f.hp<hp) {
          freeze=Math.max(freeze,.078);
          schoolArtSound('heavy',.83);
          splash(f.x-d*8,f.y,d,{z:49});
          if (!f.boss && (!f.rank || f.rank!=='elite' || streetBattle.open(f))) {
            shove(f,d,Math.min(100,(mark.x-f.x)*d),10/60,mark);
          }
        }
      }
    }
    if (a.t>=a.dur) p.a=null;
  }

  function start(p,ultimate) {
    if (!ultimate) return;
    const a=p.a=schoolArtAction('wave',true);
    Object.assign(a,{river:true,indirect:true,wind:river.wind,dur:river.recover,
      fan:true,style:2,qi:true,ranged:false,normal:false});
    p.combo=0;
    schoolArtSound('charge',.81);
  }
  function step(p,a,dt) {
    if (a.tideCounter) return counter(p,a);
    if (!a.gather && a.t>=7/60) {
      a.gather=true;
      schoolArtSound('water',.48);
    }
    if (!a.sent && a.t>=a.wind) {
      a.sent=true;
      const w={a,from:p.x,y:p.y,d:a.dir,n:0,t:0,decay:0,spent:false};
      waves.push(w);
      advance(w,0);
      schoolArtSound('water',1.25);
      schoolArtSound('wind',.67);
      if (!softMotion) kickCam(a.dir,2.1,.105);
    }
    if(a.t>=a.dur) p.a=null;
  }
  function advance(w,dt) {
    const {a,d,y,from}=w;
    if (w.spent) return (w.decay+=dt)<river.fall;
    w.t+=dt;
    const last=w.n, stop=Math.min(river.reach,shore(from,y,d));
    w.n=Math.min(stop,14+river.speed*w.t);
    let sounded=false;
    for (const f of foes) {
      if (!valid(f) || f.z>river.height || abs(f.y-y)>river.lane || a.hit.has(f.id)) continue;
      const n=(f.x-from)*d;
      if (n<0 || n<last-15 || n>w.n || n>shore(from,f.y,d)) continue;
      a.hit.add(f.id);
      const hp=f.hp;
      // The ankle-height contact still misses a jump. A caught fighter
      // actually rises, travels and lands under the host's gravity.
      hurtF(f,58,a,0,f.boss?0:river.lift,!f.boss,d);
      if (hp<=f.hp) continue;
      shove(f,d,138,river.carry);
      if(valid(f)&&!f.boss&&f.vz>0){
        // Leave the fallen cel on the stones for eight frames after the
        // longer arc. Do not extend an elite's punish/guard window.
        if(f.rank!=='elite'&&f.knock>0){
          f.knock=Math.max(f.knock,.62);
          f.stun=Math.max(f.stun,.66);
        }
        if(f.reacting)f.reacting.life=.46;
        riders=riders.filter(r=>r.f!==f);
        riders.push({f,d,t:0,reaction:f.reacting});
      }
      splash(f.x,f.y,d,{big:true});
      if (!sounded) {
        sounded=true;
        const heavy=!w.hasHit;
        schoolArtSound(heavy?'heavy':'drop',heavy?.94:.75);
        freeze=Math.max(freeze,heavy?.073:.042);
        if (!softMotion) kickCam(d,heavy?4:2,.093);
        w.hasHit=true;w.pulse=live;
      }
    }
    if (w.n>=stop) {
      w.spent=true;
      splash(from+w.n*d,y,d,{big:true});
      schoolArtSound('water',stop<river.reach?.73:.45);
    }
    return true;
  }
  function tick(dt) {
    chargeBeat();
    if(foot && ((foot.t+=dt)>.98 || player.stun>0)) foot=null;
    if(stopRepeat && !(stopRepeat.owner.tideUntil>live) && !stopRepeat.owner.a?.counter) stopRepeat=null;
    splashes = splashes.filter(s => (s.t+=dt)<.34);
    // A landing has its own splash, never a second damage callback.
    // The carrier cannot keep pulling after a fresh hit or a grab.
    let landing=false;
    riders=riders.filter(r=>{
      const f=r.f;
      if(!valid(f)||f.stun<=0||f.vx!==0||(f.reacting&&f.reacting!==r.reaction))return false;
      if(f.z<=0&&f.vz<=0){
        // carryWater painted the contact frame at the end of physics.
        splash(f.x,f.y,r.d,{land:true,age:dt});
        landing=true;
        return false;
      }
      return (r.t+=dt)<.66;
    });
    if(landing)schoolArtSound('water',.34);
    waves = waves.filter(w => advance(w,dt));
    // shift() may insert the pursuing enemy as a separate non-damaging step.
    const batch=pushes;
    pushes=[];
    for (const v of batch) if (shift(v,dt)) pushes.push(v);
  }

  // The drawing hand and the ground share the same projection as fighter().
  // The back curl and the low front wash straddle the hit silhouettes.
  const indigo='#103c52', deep='#17616f', jadeInk='#378e91', foam='#fffae4', pale='#b9e8dc';
  const frame=(index,off=0)=>['motion',index,.412,off,1];
  function pose(p,a) {
    if (!a || p.stun>0) return;
    const t=a.t*60;
    if(a.approach){
      const travel=abs(a.toX-a.fromX), q=sat(a.t/a.wind);
      if(a.t<a.wind){
        if(travel>=50&&q<.34)return ['hero',7,.417,-1,1];
        if(travel>=50&&q<.64)return ['tech',8,.392,-4,1];
        return travel>=24 ? frame(5) : frame(13);
      }
      return a.t<a.wind+.115 ? ['hero',13,.417,0,1] : ['hero',4,.417,0,1];
    }
    if (a.tideCounter) {
      if (t<1.6) return frame(8,-1);
      if (a.t<a.wind) return frame(13);
      if (a.t<a.wind+.10) return frame(14,-1);
      return a.t<a.wind+.147?['hero',13,.417,0,1]:frame(12);
    }
    if (a.river) {
      if(t<3) return frame(12);
      if(t<5) return frame(13);
      if(t<10) return frame(15);
      if(t<14) return frame(13);
      if(t<16) return frame(14);
      if(t<26) return ['hero',13,.417,0,1];
      if(t<33) return frame(14);
      if(t<37) return frame(13);
      return frame(12);
    }
  }
  function locate(x,y,d=1) {
    c.save();
    c.translate(proj(x,y),sightY(y));
    const s=depth(y);
    c.scale(d*s,s);
  }
  function brush(color,alpha,x,y,...coords) {
    const prior=c.globalAlpha;
    c.globalAlpha*=alpha;
    c.fillStyle=color;
    c.beginPath(); c.moveTo(x,y);
    for(let i=0;i<coords.length;i+=6) c.bezierCurveTo(...coords.slice(i,i+6));
    c.closePath(); c.fill(); c.globalAlpha=prior;
  }
  function droplet(x,y,r,lean,col) {
    c.beginPath();c.ellipse(x,y,r,r*.44,lean,0,TAU);
    c.fillStyle=col;c.fill();
  }
  function poolMark(r,alpha) {
    c.save();
    c.globalAlpha*=sat(alpha);
    c.scale(r/46,r/46);
    brush(indigo,.46,-46,1,-45,-11,28,-15,47,-2,32,12,-32,12,-46,1);
    brush(pale,.91,-45,1,-31,10,9,10,40,4,27,11,-33,14,-45,1);
    brush(foam,1,16,-8,56,-8,61,3,33,7,56,-2,40,-5,16,-8);
    brush(jadeInk,.85,-42,-1,-39,-9,4,-9,22,-4,-1,-7,-24,-6,-42,-1);
    brush(foam,.92,-35,2,-26,1,-22,4,17,3,-2,6,-29,6,-35,2);
    c.restore();
  }
  // Three planes of pigment. Let the tall breaker roll BEHIND the
  // silhouettes. Only the low, damaging tongue passes in front of boots.
  const ink='#102a39', blue='#1e5068', turquoise='#479ea0', goldLeaf='#ffdc93';
  function wash(top,bottom,a,b,d){
    const g=c.createLinearGradient(0,top,0,bottom);
    g.addColorStop(0,a);g.addColorStop(.55,b);g.addColorStop(1,d);
    return g;
  }
  // Stroke taper. Each filament has a broad shoulder and two needle ends.
  function strand(col,alpha,w,x,y,ax,ay,bx,by,u,v){
    brush(col,alpha,x,y,ax,ay-w,bx,by-w,u,v,bx,by+w*.35,ax,ay+w*.45,x,y);
  }
  // Flecks leave the tipping lip in the local flow direction, then fall.
  // Stable phases keep the pattern still during hit stop, pause and redraw.
  function spindrift(t,x,y,count,scale,dx){
    if(softMotion)return;
    for(let i=0;i<count;i++){
      const q=(i*.618034+t*(1.44+.16*(i%6)))%1;
      const u=x+scale*(dx*q*(.49+i*17%19/20)-(i*31%29));
      const v=y+scale*((i*19%13)-4*q*(1-q)*(12+i*13%36)+20*q*q);
      const r=scale*(1.34+i%4*1.04)*(1-q*.68);
      droplet(u,v,r,dx<0?.85-q*1.6:q*2.7-1.6,i%7===0?ink:i%3?foam:pale);
    }
  }
  function breaker(t,roll){
    const bend=softMotion?0:Math.sin(t*13)*6, lip=roll*33+bend;
    const body=wash(-152,6,'#a5e2d3','#30878e','#0f3045');
    // Leave the hollow under the forward hook open to the street.
    brush(ink,.91,-235,4,-177,-7,-167,-71,-125,-120,
      -89,-165,-12,-173,-3,-76+lip,-31,-119+lip,-100,-48,-3,1,
      -91,16,-202,6,-235,4);
    brush(body,.98,-212,1,-166,-13,-166,-68,-118,-121,
      -79,-161,-18,-154,-8,-88+lip,-43,-121+lip,-99,-43,-10,-2,
      -74,9,-188,6,-212,1);
    // Ink ribs converge as they wrap around the underside of the crest.
    brush(blue,.87,-217,0,-117,-20,-119,-125,-66,-128,
      -126,-103,-84,-21,-29,-6,-93,-14,-178,6,-217,0);
    brush('#14384a',.91,-142,-4,-84,-24,-116,-116,-53,-126,
      -92,-99,-71,-40,-30,-24,-90,-40,-88,-3,-142,-4);
    strand(foam,.92,3.8,-242,-7,-123,-23,-152,-122,-63,-143);
    strand(ink,.86,5,-225,-4,-112,-28,-148,-105,-81,-134);
    strand(pale,.82,8,-183,0,-117,-17,-129,-93,-94,-115);
    strand(turquoise,.92,6,-164,4,-86,-20,-125,-110,-73,-118);
    strand(foam,.79,2.4,-142,-9,-98,-29,-105,-106,-73,-125);
    strand(turquoise,.94,5,-25,-7,-68,-25,-108,-88,-46,-115+lip*.4);
    strand(pale,.92,1.8,-32,-17,-74,-33,-96,-95,-36,-110+lip*.55);
    for(let i=0;i<(softMotion?5:13);i++){
      const q=(i*.381966+t*(softMotion?0:1.04))%1;
      const x=-208+164*q,y=-7-124*q*q;
      strand(i%3?pale:foam,.48+.4*q,1+i%3,x-19,y+6,x+10,y+3,x+18,y-5-23*q,x+29,y-6-27*q);
    }
    // Successive tongues of paper-white foam fold over a pale wash.
    brush(pale,.98,-219,-10,-171,-33,-151,-87,-140,-114,
      -139,-100,-132,-117,-138,-122,-125,-110,-130,-139,-110,-149,
      -118,-130,-106,-144,-99,-148,-68,-169,-2,-156,-5,-72+lip,
      -14,-93+lip,-26,-108+lip,-53,-91+lip*.7,
      -45,-104+lip*.4,-60,-96,-69,-79,-68,-101,-56,-123,-40,-121+lip*.5,
      -104,-157,-158,-21,-219,-10);
    brush(foam,1,-173,-54,-136,-105,-141,-131,-114,-139,
      -127,-118,-106,-137,-117,-150,-105,-136,-102,-160,-73,-159+bend,
      -87,-154,-81,-144,-65,-155+bend,-43,-166+bend,-10,-139,-6,-99+lip,
      -16,-132+lip,-42,-133,-53,-129,-62,-139,-68,-130,-82,-120,
      -72,-141,-93,-134,-105,-112,-100,-134,-130,-92,-133,-76,
      -136,-95,-153,-66,-173,-54);
    brush(foam,.98,-65,-138,-31,-159,-3,-121+lip,-6,-77+lip,
      -11,-103+lip,-24,-102+lip,-17,-81+lip,-30,-113+lip,-44,-95+lip,-40,-84+lip,
      -54,-106+lip,-60,-90+lip*.5,-62,-86+lip*.5,-67,-113+lip*.4,-30,-129+lip,-18,-100+lip,
      -22,-130+lip,-43,-139,-65,-138);
    strand(ink,.8,2,-105,-129,-91,-144,-74,-147,-64,-146);
    strand(blue,.89,2,-49,-132,-34,-135,-19,-122+lip,-16,-111+lip);
    strand(goldLeaf,.88,2.7,-118,-136,-85,-165+bend,-48,-163+bend,-24,-132);
    strand(foam,.95,3,-179,-45,-140,-84,-177,-125,-153,-127);
    strand(foam,.98,2.6,-112,-147,-107,-170,-68,-188,-54,-168+bend);
    strand(pale,.97,2.3,-52,-83+lip*.4,-43,-112+lip,-10,-74+lip,-35,-68+lip);
    // Jagged backwash and broken edging keep the foam from reading as a solid band.
    brush(foam,.99,-151,-86,-141,-106,-162,-144,-136,-153,
      -151,-135,-125,-127,-133,-157,-131,-143,-121,-156,-119,-168,
      -114,-142,-153,-119,-151,-86);
    brush(foam,.96,-119,-140,-116,-158,-97,-163,-98,-177+bend,
      -91,-165,-106,-156,-87,-167,-67,-178,-54,-174,-51,-168,
      -78,-178,-82,-150,-119,-140);
    brush(foam,1,-49,-146,-31,-162,-5,-138+bend,-9,-124+bend,
      -11,-138,-24,-138,-22,-129,-34,-144,-29,-147,-49,-146);
    strand(deep,.9,4,-128,-109,-114,-124,-120,-130,-106,-139);
    strand(turquoise,.89,5,-105,-126,-94,-154,-68,-147,-77,-153);
    strand(blue,.98,2.4,-61,-152,-41,-159,-27,-145,-21,-140);
    strand(goldLeaf,.85,2,-44,-145,-25,-151,-13,-127+lip,-14,-110+lip);
    strand(ink,.77,2,-139,-67,-117,-88,-138,-97,-115,-114);
    strand(foam,.96,2,-149,-81,-160,-103,-187,-108,-170,-126);
    strand(ink,.90,3,-197,-27,-170,-48,-156,-61,-164,-89);
    strand(foam,.99,5,-202,-20,-168,-57,-168,-74,-186,-86);
    strand(pale,.94,2,-216,-19,-174,-36,-186,-61,-177,-64);
    strand(foam,.96,2,-63,-122,-48,-127,-34,-99+lip,-54,-103+lip);
    for(let i=0;i<38;i++){
      const a=i*.377+1.91,r=43+i*37%24;
      const x=-63+Math.cos(a)*r,y=-94+Math.sin(a)*r;
      if(y<-110)droplet(x,y,1+i%3*.7,a+1.57,i%5===0?ink:i%3?turquoise:goldLeaf);
    }
    // Vary the breaking lip independently of the bulk of water below it.
    const tip=softMotion?0:Math.sin(22*t)*5;
    c.save();
    c.translate(-20,-119+lip*.65);
    c.rotate(tip*.024+roll*.26);
    brush(foam,.93,-21,-21,14,-20,26,10,14,39+tip,
      17,20,7,10,5,21,5,11,0,-13,-21,-21);
    strand(deep,.83,2.4,-7,-13,7,-4,19,3,16,19+tip);
    strand(pale,.91,2.9,10,8,17,27,6,37+tip,0,39+tip);
    droplet(8,41+tip,2.7,-1.15,foam);
    c.restore();
    spindrift(t,-104,-142+bend,21,1.04,-85);
    spindrift(t,-58,-151+bend,31,1.15,-61);
    spindrift(t,-2,-90+lip,17,.75,-19);
  }
  function whitecap(t,edge){
    const h=(softMotion?0:Math.sin(t*15)*6)+edge;
    brush(ink,.86,-218,3,-107,-5,-107,-24,-69,-46+h,
      -47,-59+h,-15,-57+h,-4,-20,-43,-45+h,-61,-6,0,-1,
      -65,16,-147,4,-218,3);
    brush(wash(-53,7,'#c7e9d9','#3a9297','#153e53'),.98,-184,3,
      -91,-4,-85,-77+h,-22,-42+h,-44,-42+h,-63,-11,-18,1,
      -62,9,-139,6,-184,3);
    brush(pale,.96,-186,1,-118,-6,-113,-27,-100,-35,
      -110,-16,-85,-53+h,-58,-54+h,-63,-51+h,-63,-46+h,-47,-54+h,
      -35,-59+h,-2,-36+h,-4,-13,-23,-39+h,-40,-19,-41,-13,
      -49,-22,-35,-41+h,-20,-33+h,-91,-63+h,-72,9,-186,1);
    brush(foam,1,-124,-15,-90,-34,-100,-55+h,-70,-55+h,
      -84,-40+h,-63,-61+h,-44,-57+h,-60,-46+h,-21,-63+h,-5,-24,
      -17,-38+h,-19,-29,-16,-18,-32,-41+h,-41,-21,-45,-16,
      -44,-38+h,-24,-42+h,-19,-35+h,-61,-66+h,-95,-21,-124,-15);
    strand(foam,.9,2.6,-155,5,-102,4,-82,-23,-66,-32+h);
    strand(turquoise,.95,4,-127,3,-79,5,-68,-41+h,-40,-39+h);
    strand(foam,.93,2.1,-110,7,-54,5,-57,-34,-33,-34+h);
    strand(foam,.96,2,-87,9,-61,-4,-49,12,-7,0);
    strand(pale,.93,3,-38,-25,-38,-10,-26,-4,-5,-5);
    brush(foam,1,-87,-39+h,-95,-54+h,-81,-63+h,-89,-68+h,
      -74,-67+h,-83,-49+h,-65,-63+h,-48,-75+h,-42,-62+h,-33,-60+h,
      -52,-63+h,-62,-63+h,-65,-50+h,-64,-68+h,-80,-49+h,-87,-39+h);
    strand(blue,.83,2,-92,-27,-75,-37+h,-78,-53+h,-58,-51+h);
    strand(turquoise,.91,4,-54,-43+h,-50,-53+h,-32,-53+h,-25,-42+h);
    strand(ink,.85,1.6,-112,-13,-86,-23,-85,-39+h,-75,-37+h);
    strand(foam,.95,2,-41,-42+h,-16,-56+h,-6,-37+h,-8,-27+h);
    spindrift(t,-51,-52+h,15,.8,-77);
  }
  function wake(t,fall,length){
    const shift=softMotion?0:t;
    // Reflected shreds of foam on the paving, separated by dark gutters.
    c.save();c.scale(Math.min(1,length/457),ease(length/138));
    brush(ink,.52,-457,0,-300,-22,-55,-51,0,2,-63,42,-334,19,-457,0);
    brush(deep,.74,-415,1,-313,-9,-167,-41,-8,-6,-93,22,-206,9,-415,1);
    for(let i=0;i<32;i++){
      const q=(i*.722+shift*(.74+.08*(i%4)))%1;
      const x=-5-328*q,y=6+(i*19.3%31)-10;
      const span=19+(i*25.4%84);
      strand(i%7===1?goldLeaf:i%3===0?turquoise:i%2?pale:ink,
        (1-q)*.91,1+i%3,x,y,x-span*.25,y+3,x-span*.69,y-2,x-span,y+1);
    }
    c.restore();
    const swell=1-.88*fall;
    if(length>107){
      c.save();c.translate(-107,-6);
      c.scale(Math.min(1.07,(length-107)/218),1.45*swell*ease((length-107)/178));
      whitecap(shift+.23,-7);
      c.restore();
    }
    if(length>259){
      c.save();c.translate(-259,-1);
      c.scale(Math.min(.81,(length-259)/218),.8*swell*ease((length-259)/166));
      whitecap(shift+.09,2);
      c.restore();
    }
  }
  // Pale river dragon. The upper jaw, antlers and eye stay locked to the
  // skull. The chin, beard, whiskers and crest lag behind the head's turn.
  const porcelain='#fff5d5', shadowJade='#205b64', bronze='#c1883b';
  function hair(col,w,x,y,...p){
    c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';
    c.beginPath();c.moveTo(x,y);
    for(let i=0;i<p.length;i+=6)c.bezierCurveTo(...p.slice(i,i+6));
    c.stroke();
  }
  function horn(x,y,r,scale){
    c.save();c.translate(x,y);c.rotate(r);c.scale(scale,scale);
    brush(ink,1,6,6,-6,-6,-21,-17,-43,-19,-39,-25,-51,-33,-53,-47,
      -48,-36,-41,-31,-35,-28,-42,-44,-32,-48,-36,-57,
      -30,-48,-41,-32,-22,-25,-17,-21,-12,-20,-9,-18,
      -13,-27,-13,-33,-9,-37,-11,-22,-4,-12,6,-9,16,-4,9,5,6,6);
    brush(bronze,1,5,3,-7,-9,-20,-18,-41,-21,-40,-27,-47,-30,-49,-39,
      -43,-29,-38,-27,-32,-26,-38,-41,-33,-43,-35,-52,
      -31,-45,-39,-30,-20,-23,-16,-20,-14,-19,-7,-17,
      -10,-22,-12,-30,-10,-34,-10,-21,-3,-12,5,-8,12,-5,9,0,5,3);
    strand(goldLeaf,1,3,-44,-29,-31,-20,-13,-24,8,-2);
    hair(porcelain,1.3,-34,-46,-37,-23,-30,-27,-15,-19);
    hair(goldLeaf,1.2,-11,-29,-11,-16,0,-12,5,-8);
    c.restore();
  }
  function dragonHead(t,open){
    const sway=softMotion?0:Math.sin(t*16)*9;
    horn(2,-17,.29,.88);
    // Flowing mane, using separated tips so the street shows through.
    brush(ink,1,11,-11,-33,-25,-64,-49,-110,-20,
      -92,-27,-69,-25,-64,-17,-110,-12,-115,15,-149,6,
      -134,19,-115,13,-104,17,-126,28,-108,49,-150,58+sway,
      -129,61,-103,57,-86,38,-80,66,-56,59,-62,91+sway,
      -42,71,-46,49,-18,46,-7,42,-7,27,11,-11);
    brush(jadeInk,.94,-15,-20,-87,-54,-67,7,-137,7,
      -101,19,-95,-7,-66,4,-83,9,-108,45,-135,54+sway,
      -82,47,-78,11,-52,20,-79,42,-52,49,-60,74+sway,
      -29,49,-63,34,4,24,16,5,1,-17,-15,-20);
    for(let i=0;i<5;i++){
      const y=-15+13*i, end=y+sway+i*5, x=-122+(i%3)*15;
      strand(i%2?pale:foam,.95,6,-6,y-2,-46,y-32,-73,end+25,x,end-3);
      strand(i%2?foam:blue,.98,2.4,-12,y,-45,y-23,-78,end+26,x-9,end+3);
      strand(goldLeaf,.91,1.4,-20,y-5,-59,y-38,-82,end+27,x-11,end-1);
    }
    // Far whisker curls up from the muzzle.
    hair(ink,3.8,46,5,96,-7,64,-51,35,-48,20,-47,22,-33,32,-40);
    hair(goldLeaf,1.9,46,5,96,-7,64,-51,35,-48,20,-47,22,-33,32,-40);
    c.save();c.translate(2,17);c.rotate(.06+open*.29);
    brush(ink,1,-22,-6,13,-16,34,7,56,-4,61,14,39,23,16,22,
      -11,22,-17,13,-22,-6);
    brush('#70382a',1,-7,-6,18,-6,36,13,51,2,41,20,5,19,-7,-6);
    brush('#d88452',1,-4,-3,9,-1,22,6,36,8,19,10,8,12,-4,-3);
    brush(porcelain,1,5,10,20,17,45,11,52,-9,51,-4,56,1,55,5,
      52,14,25,25,5,10);
    brush(pale,1,-14,9,11,3,33,23,54,9,46,20,29,18,19,25,
      13,29,19,41,7,44,13,31,-13,28,-14,9);
    strand(foam,1,4,48,13,12,23,22,38,-4,55+sway);
    strand(porcelain,1,3,-11,15,14,22,5,53,-29,64+sway);
    c.restore();
    // Hooked upper jaw, nose and fangs.
    brush(ink,1,-47,14,-37,-23,-5,-34,18,-15,28,-9,26,2,40,-2,
      49,-11,71,-5,62,13,60,20,52,16,47,19,
      39,24,27,9,10,18,1,28,-41,42,-47,14);
    brush(wash(-24,28,foam,pale,turquoise),1,-41,4,-32,-18,-4,-31,17,-12,
      24,-6,27,6,43,0,50,-7,66,-5,60,10,51,18,25,4,12,13,
      -2,25,-20,32,-34,15);
    brush(foam,1,-29,-9,-3,-28,13,-20,23,-6,19,-10,22,1,36,4,
      16,3,14,-8,7,-8,-11,-12,-16,0,-29,-9);
    brush(porcelain,1,18,5,27,6,38,7,46,0,41,9,62,-7,59,9,
      46,16,31,5,18,9);
    brush(ink,1,42,7,46,-1,56,-3,57,4,54,1,50,8,42,7);
    droplet(50,5,2.4,-.54,blue);
    brush(foam,1,10,19,22,7,51,19,59,12,57,21,56,26,50,31,
      51,16,43,19,39,24,36,17,33,20,29,22,24,15,19,15,10,19);
    hair(bronze,1.4,11,17,25,6,45,20,59,13);
    // Crown, ear and the dark socket make the eye legible at street scale.
    horn(-19,-11,-.16,1.15);
    brush(ink,1,-12,5,-48,6,-43,-17,-83,-7,-64,-29,-23,-20,-12,5);
    brush(pale,1,-16,1,-54,0,-38,-15,-77,-10,-58,-22,-22,-14,-16,1);
    strand(blue,.98,5,-70,-12,-50,-15,-41,-5,-24,-2);
    brush(ink,1,-26,-13,-8,-9,7,-15,17,3,8,1,5,14,-11,4,
      -17,-1,-15,-6,-26,-13);
    brush(goldLeaf,1,-11,-6,-2,-6,6,-3,10,1,5,10,-8,4,-11,-6);
    droplet(1,.4,4.6,1.16,ink);droplet(3,-1,1.85,.1,foam);
    brush(foam,1,19,-1,-4,-25,-23,-6,-36,-29,
      -13,-16,-6,-31,7,-22,2,-23,14,-17,19,-1);
    strand(bronze,1,3,-26,-18,-10,-13,8,-23,18,-3);
    strand(shadowJade,1,3,-32,7,-27,20,-3,14,8,7);
    strand(foam,1,6,7,10,-11,8,-34,32,-58,11);
    strand(foam,1,5,8,12,-35,31,-13,44,-58,61+sway);
    strand(pale,1,5,-16,24,-47,36,-63,21,-86,58+sway);
    hair(ink,4.1,47,8,8,36,-14,49,-68,34+sway,-95,28+sway,-103,60,-86,55);
    hair(goldLeaf,2.1,47,8,8,36,-14,49,-68,34+sway,-95,28+sway,-103,60,-86,55);
    hair(foam,1,47,7,11,34,-12,47,-60,35+sway);
  }

  // A cool wash pools behind the silhouette. Narrow reflected strokes
  // follow the original take-off point and comb out towards the current.
  function moonPool(t,run){
    const shift=softMotion?0:Math.sin(t*9);
    const x=-191+run*.12;
    c.save();
    c.translate(x,-118);
    c.scale(1.43,1);
    const g=c.createRadialGradient(0,0,15,0,0,146);
    g.addColorStop(0,'#072e40e3');g.addColorStop(.71,'#103b5099');g.addColorStop(1,'#19324700');
    c.fillStyle=g;c.fillRect(-149,-149,298,298);
    c.restore();
    c.save();
    c.translate(x,-128);
    const moon=wash(-60,67,foam,'#ffe7b0','#d3ac68');
    c.fillStyle=moon;c.beginPath();c.arc(0,0,58,0,TAU);c.fill();
    // Broken ink banks, a mast and two sails against the moon.
    brush(indigo,.34,-82,28,-52,16,-53,7,-44,8,-21,14,-10,28,21,29,
      1,43,-55,37,-82,28);
    brush(ink,.52,-92,33,-65,30,-60,11,-52,18,-42,27,-16,25,11,36,
      -32,39,-60,36,-92,33);
    strand(foam,.58,2,-141,21,-88,15,-74,26,-32,19);
    strand(porcelain,.84,3,-95+shift*5,25,-49,19,-49,32,28,26);
    c.save();
    c.translate(-25+shift*4,32);
    hair(ink,1,-1,1,-1,-9,-3,-23,-5,-36);
    brush(ink,1,-4,-34,-10,-20,-22,-9,-18,-2,-15,-4,-10,-5,-2,-5);
    brush(shadowJade,.94,-2,-26,5,-11,11,-7,14,-6,9,-4,4,-3,1,-4);
    brush(ink,1,-26,-1,-15,2,12,1,23,-2,18,6,-16,6,-26,-1);
    strand(foam,.79,1,-17,-10,-11,-10,-10,-13,-5,-11);
    strand(ink,.85,1.9,-4,-36,-12,-40,-10,-32,-17,-34);
    droplet(-8,7,9,0,shadowJade);
    c.restore();
    for(let i=0;i<8;i++){
      const y=36+i*3.8,h=1.6+i%4*1.1;
      const wind=shift*9+i*17%38;
      strand(i%3?indigo:porcelain,.84,h,-123+wind,y,-76,y+4,29,y-1,70+wind,y+4);
    }
    if(!softMotion){
      for(let j=0;j<20;j++){
        const dx=(j*31%71)-43;
        strand(j%3?pale:ink,.73,1.3,dx-28,59+j,dx,60+j,dx+18,59+j,dx+35,60+j);
      }
    }
    c.restore();
    c.save();
    c.translate(0,5);
    c.scale(1,.17);
    const wet=wash(-99,77,deep,ink,blue);
    c.globalAlpha*=.82;
    brush(wet,1,-313,-24,-252,-70,-81,-95,95,-28,
      152,50,-106,79,-303,19,-251,13,-241,4,-313,-24);
    c.restore();
    for(let i=0;i<11;i++){
      const y=-13+i*2.7,l=(14+i*23%54)*(1-.052*i),dx=(i*17%39)-19+shift*i;
      strand(i%3?goldLeaf:pale,.87,2.3,x-l+dx,y,x+dx,y+1,x+l+dx,y-1,x+1.6*l+dx,y);
    }
    strand(blue,.92,9,-329,-6,-228,-20,-93,22,32+run,1);
    strand(pale,.82,2.2,-318,-9,-246,-18,-49,19,32+run,2);
    strand(foam,.87,2.2,-295,12,-257,-2,-91,24,run,4);
  }

  // Three linked cubic arcs describe the spine, from the base of the
  // skull to the flooded stones. Offset along each normal for the scales,
  // ridge and pale underside. No independent time source during hit stop.
  function dragonBody(x,y,t,run){
    const sway=softMotion?0:Math.sin(t*13)*11;
    const bend=-159+run*.39+sway;
    const pts=[];
    let x0=x-21,y0=y+4;
    function segment(ax,ay,bx,by,h,k,n) {
      for(let j=pts.length?1:0;j<=n;j++){
        const u=j/n,v=1-u;
        const px=x0*v*v*v+3*ax*v*v*u+3*bx*v*u*u+h*u*u*u;
        const py=y0*v*v*v+3*ay*v*v*u+3*by*v*u*u+k*u*u*u;
        const dx=v*v*(ax-x0)+2*v*u*(bx-ax)+u*u*(h-bx);
        const dy=v*v*(ay-y0)+2*v*u*(by-ay)+u*u*(k-by);
        const radius=(25*(1-pts.length/49)**.68)/Math.max(.01,Math.hypot(dx,dy));
        pts.push({x:px,y:py,nx:-dy*radius,ny:dx*radius});
      }
      x0=h;y0=k;
    }
    segment(x-140,y-26,bend-87,y+42,bend,-91,20);
    segment(bend+76,-47,-94+run*.27,-3,-185+run*.22,-26,16);
    segment(-228+run*.22,-39,-224+run*.23,4,-286+run*.23,-1,12);
    function edge(i,r){
      const p=pts[i];
      return [p.x+p.nx*r,p.y+p.ny*r];
    }
    function band(lo,hi,color) {
      c.beginPath();
      c.moveTo(...edge(0,lo));
      for(let i=1;i<pts.length;i++)c.lineTo(...edge(i,lo));
      for(let i=pts.length-1;i>=0;i--)c.lineTo(...edge(i,hi));
      c.closePath();c.fillStyle=color;c.fill();
    }
    band(-1.1,1.08,ink);
    band(-.98,.97,blue);
    band(-.96,-.41,pale);
    band(-.82,-.56,porcelain);
    band(-.31,.86,jadeInk);
    band(.51,.89,pale);
    band(.8,.96,foam);
    band(.24,.33,turquoise);
    band(-.43,-.36,bronze);
    for(let i=4;i<40;i+=2){
      const offset=softMotion?0:Math.sin(t*11+i)*.3;
      const [x0,y0]=edge(i,.72),[tx,ty]=edge(i+4,1.66+offset);
      const [ax,ay]=edge(i+1,1.42),[bx,by]=edge(i+2,.88);
      const [cx,cy]=edge(i+2,1.34+offset);
      const [ex,ey]=edge(i+3,1.11);
      brush(ink,.99,x0,y0,ax,ay,cx,cy,tx,ty,ex,ey,bx,by,x0,y0);
      brush(i%4?jadeInk:blue,.98,x0,y0,ax,ay,cx,cy,tx,ty,
        cx,cy,bx,by,x0,y0);
      hair(i%4?porcelain:pale,1.55,x0,y0,ax,ay,cx,cy,tx,ty);
    }
    // Batch the fixed scale pattern into three strokes, including in
    // reduced motion. Only the flight and spray need to be quieted.
    for(const col of [shadowJade,deep,pale]){
      c.beginPath();c.strokeStyle=col;c.lineWidth=col===shadowJade ? .86 : 1;
      for(let i=6;i<40;i++){
        if(col===shadowJade){
          const h=edge(i+1,-.77);
          c.moveTo(...edge(i,-.96));
          c.bezierCurveTo(...h,...h,...edge(i,-.42));
          continue;
        }
        for(let j=0;j<3;j++){
          if(((i+j)%3?deep:pale)!==col)continue;
          const n=i+(j%2),lo=j*.33-.36, m=edge(n+1,lo+.17);
          c.moveTo(...edge(n,lo));
          c.bezierCurveTo(...m,...m,...edge(n,lo+.36));
        }
      }
      c.stroke();
    }
    // Ink and spindrift fly off the pointed tail.
    const tip=pts.at(-1),q=tip.x;
    strand(deep,.92,9,q-42,-8,q+41,9,q+65,-48,q+126,-11);
    strand(foam,1,3,q-34,-4,q+41,6,q+62,-44,q+112,-15);
    strand(pale,.91,2,q-23,5,q+46,10,q+87,-33,q+135,-8);
    spindrift(t,q+81,-23,18,.74,-96);
    return pts[6];
  }
  // The shoulder travels with the neck. The elbow leads and the hooked
  // fingertips close as the muzzle drops into the breaker.
  function talon(x,y,r,bend){
    c.save();c.translate(x,y);c.rotate(r+bend*.56);
    c.scale(1.46-.31*bend,.78);
    brush(ink,1,-7,-5,7,-10,21,-4,19,10,19,15,12,22,6,22,
      9,17,11,14,9,10,0,9,-7,4,-7,-5);
    brush(pale,1,-5,-4,4,-8,17,-4,18,8,7,5,4,8,-5,1);
    brush(foam,1,-2,-4,9,-7,15,0,16,5,9,1,6,4,-2,-4);
    brush(goldLeaf,1,11,6,17,5,21,10,9,21,14,14,9,12,11,6);
    c.restore();
  }
  function riverClaw(socket,dive,t){
    const lunge=softMotion ? .55 : ease((t-.18)/.21)*(1-dive);
    const open=softMotion ? .58 : sat(lunge*1.6)*(1-ease((t-.43)/.22));
    c.save();
    c.translate(socket.x,socket.y);
    c.globalAlpha*=1-ease((dive-.46)/.51);
    c.scale(.92,.83);
    c.rotate(.38-.41*lunge);
    brush(ink,1,1,-12,-30,-7,-45,17,-25,53,-40,69,-48,66,-62,61,
      -56,77,-28,83,-12,72,17,80,54,104,75,79,
      82,61,41,58,21,46,2,38,0,14,1,-12);
    brush(shadowJade,1,-1,-10,-38,3,-33,41,-21,52,-23,64,-45,72,-55,67,
      -36,84,-20,62,-4,71,22,79,46,96,65,84,38,58,0,51,2,14,
      0,18,1,3,-1,-10);
    brush(pale,1,-9,3,-32,7,-24,36,-9,50,-9,29,-1,18,-5,10,
      -8,12,-10,8,-9,3);
    strand(foam,1,7,-22,5,-12,2,-14,44,5,52);
    brush(turquoise,1,-28,63,-7,53,18,83,56,86,20,69,34,53,1,44,
      -3,52,-11,53,-28,63);
    brush(pale,1,-10,44,15,41,36,64,69,68,61,81,39,80,27,69,14,61,-4,60,-10,44);
    strand(foam,1,7,-6,46,31,53,7,67,61,68);
    strand(goldLeaf,1,2.4,-12,66,8,65,13,82,45,82);
    strand(foam,.93,3,-49,48,-31,53,-33,61,-13,46);
    strand(pale,.86,5,-84,57,-60,83,-32,41,-16,48);
    for(let i=0;i<5;i++){
      const n=6+i*7;
      hair(blue,1.3,n,53+i*4,n+6,53+i*4,n+2,61+i*4,n-4,63+i*4);
    }
    strand(foam,1,4,-43,59,-20,64,-26,24,-14,23);
    strand(blue,.98,2,-23,-2,-11,-7,-13,36,-4,45);
    strand(goldLeaf,1,3.8,-28,65,6,59,12,91,67,81);
    for(let i=0;i<5;i++){
      const n=-19+i*7;
      strand(blue,.98,2.4,-30+i,17+i*7,-18,6+i*7,-18,11+i*7,-9,10+i*7);
      strand(pale,.91,1.3,-29+i,18+i*7,-18,8+i*7,-18,12+i*7,-9,11+i*7);
      hair(ink,.98,n+12,55+i*5,n+15,60+i*5,n+20,62+i*5,n+20,57+i*5);
    }
    brush(ink,1,35,75,27,73,4,91,-23,80,-13,91,3,95,13,91,1,103,34,84,38,86);
    strand(foam,1,3.8,29,79,-8,92,-7,84,-20,82);
    strand(pale,.96,2.7,33,81,12,100,10,89,13,92);
    strand(foam,.93,2.6,-44,27,-26,22,-34,-10,16,-14);
    strand(turquoise,.95,6,-45,18,-30,18,-30,-11,11,-12);
    strand(foam,.98,2,-30,45,-39,18,-5,12,7,-14);
    c.translate(56,75);c.rotate(.06+.31*(1-open));
    talon(8,-5,-.78-.8*open,1-open);
    talon(17,-4,-.48-.22*open,1-open);
    talon(19,5,.05+.16*open,1-open);
    talon(6,10,.64+.48*open,1-open);
    brush(ink,1,-10,5,-6,-11,8,-18,22,-11,17,3,23,11,11,16,
      2,17,-8,9,-10,5);
    brush(pale,1,-11,4,-5,-9,9,-15,18,-9,9,-2,25,11,11,14,1,16,-7,5,-11,4);
    strand(foam,1,6,-14,1,-2,-2,4,-9,14,-7);
    strand(blue,.98,2,-7,2,1,6,7,-4,13,2);
    c.restore();
  }

  function riverDragon(x,y,d,u,w) {
    const length=w ? abs(proj(x+w.n*d,y)-proj(x,y))/depth(y) : 0;
    const t=u*river.wind+(w?.t||0), rise=ease((u-.04)/.96);
    const fade=sat((w?.decay||0)/.19);
    const dive=Math.max(sat((length-186)/148),fade);
    if(!rise||dive>=1)return;
    // Reserve room below the move strip on the upper shop lane, and
    // tuck the coil closer at the back wall. The foam keeps its own span.
    const px=proj(x,y), back=(d>0?px:960-px)/depth(y);
    const banner=sat((358-px)/96);
    const fit=clamp(Math.min((sightY(y)-105-84*banner)/(depth(y)*207),back/214),.67,1);
    const run=softMotion?0:length/fit;
    const q=softMotion?0:Math.sin(t*11);
    const tuck=Math.max(0,104-back/fit);
    const hx=-53-(softMotion?0:(1-rise)*52)+run*.81+tuck;
    const hy=-170-31*sat(run/103)+(softMotion?0:83*dive*dive)+5*q;
    locate(x,y,d);
    c.scale(fit,fit);
    c.globalAlpha*=sat(rise*1.45)*(1-dive**3);
    moonPool(t,run);
    const size=softMotion ? .93 : .54+.46*rise;
    c.scale(size,size);
    const shoulder=dragonBody(hx,hy,t,run);
    if(!softMotion&&dive>0){
      c.save();c.globalAlpha*=Math.sin(dive*Math.PI);
      strand(foam,1,3.8,hx-207,hy+1,hx-135,hy-81,hx-68,hy-22,hx+7,hy+19);
      strand(goldLeaf,1,2.1,hx-118,hy-32,hx-53,hy-45,hx-52,hy+36,hx+15,hy+29);
      spindrift(t,hx-2,hy+6,21,1,-124);
      c.restore();
    }
    c.save();
    c.translate(hx,hy);
    if(!softMotion)c.rotate(-.53*(1-rise)+.06*q+.87*dive);
    c.scale(.91,.91);
    dragonHead(t,softMotion ? .45 : .26+.74*sat(1-abs(t-.35)/.2));
    c.restore();
    riverClaw(shoulder,dive,t);
    c.restore();
  }

  // A stored return rests on the open hand. On the step the light goes
  // to the planted heel instead, leaving the forward palm unobstructed.
  function aura(nativeAura,f) {
    if(f!==player||f.stun>0)return nativeAura(f);
    if(f.a?.approach)return;
    if(!(f.tideUntil>live))return nativeAura(f);
    if(f.a||f.qiHold?.charge||f.z>0||adventureGrip.grip)return;
    const t=softMotion?0:live, w=1.5*Math.sin(7*t);
    c.save();
    c.scale(f.dir,1);
    c.translate(f.walking?37:30,-61+w);
    c.globalAlpha*=.35+.55*sat((f.tideUntil-live)/.7);
    c.rotate(.42*Math.sin(5*t));
    brush(deep,.83,-19,7,5,16,24,-8,8,-14,24,-13,28,21,-19,7);
    strand(foam,1,2.4,-20,7,7,20,24,-4,10,-16);
    strand(goldLeaf,.97,2,-3,15,12,16,28,1,14,-12);
    if(!softMotion)for(let i=0;i<5;i++){
      const u=(t*1.35+i*.2)%1;
      droplet(17+4*Math.sin(u*4),10-31*u,2.4*(1-u),-1.3,i%2?pale:foam);
    }
    c.restore();
  };

  function skim(p,a,front){
    const q=sat(a.t/a.wind), fade=sat((a.t-a.wind)/.19);
    const dir=a.dir, s=depth(p.y);
    // Follow the distance already covered, including a diagonal approach.
    const span=(proj(p.x,p.y)-proj(a.fromX,a.fromY))*dir/s;
    if(span<3||fade>=1)return;
    const size=ease(span/112), y=(a.fromY-p.y)/s;
    const heel=span+24;
    const skid=softMotion?0:Math.sin(q*7)*4;
    locate(p.x,p.y,dir);
    c.globalAlpha*=sat(q*5)*(1-fade*fade);
    if(!front){
      c.save();c.translate(-span,y);
      poolMark(22+25*size,.84*(1-q*.65));
      c.restore();
      brush(ink,.76,-heel,y,-span*.65,y-3,-36,-18,41,-3,
        78,21,-span*.65,y+7,-heel,y);
      strand(turquoise,.81,8,-heel,y,-span*.69,y-3+skid,-24,-10,49,1);
      strand(deep,.99,5,-heel-7,y+6,-span*.81,y-2,-38,3,44,0);
      strand(pale,.97,2.4,-heel,y-3,-span*.84,y+skid+9,-25,-7,34,-1);
      if(!softMotion)for(let i=0;i<18;i++){
        const k=(i*.618+a.t*4)%1;
        droplet(-span*k-11,y*k+7-(i*11%17),1.5+i%6,-.08*k,
          i%4===0?goldLeaf:i%3===0?foam:deep);
      }
      strand(foam,.99,3.8,-heel-4,y,-span*.78,y+7,-26,5,52,-2);
      strand(goldLeaf,1,2,-heel,y+6,-span*.44,y+7,2,14,54,4);
      c.translate(-21,0);
      c.scale(.44+.6*size,(.54+.53*size)*(1-.86*ease(fade)));
      const h=softMotion?26:22+18*Math.sin(Math.PI*q)+10*size;
      brush(blue,.98,34,2,-5,-11,-38,-h-9,-72,-h, -40,-h+6,-47,0,34,2);
      brush(pale,1,29,1,1,0,-49,-h-12,-79,-h, -48,-h+3,-40,-4,29,1);
      strand(foam,.99,3.6,26,0,-17,-3,-40,-h-19,-76,-h-4);
      strand(turquoise,.91,4,0,2,-24,0,-47,-h+2,-68,-h+9);
      brush(foam,1,-29,-17,-57,-36,-57,-h-9,-84,-h+6,
        -62,-h-1,-65,-h+11,-61,-h+9,-57,-h+7,-43,-18,-29,-17);
      strand(pale,.96,2,-14,0,-55,-13,-45,-h+5,-82,-h+11);
      strand(goldLeaf,.91,1.9,-41,-34,-63,-h-12,-86,-h-6,-90,-h+3);
      spindrift(a.t,-40,-h+12,19,.78,-51);
    }else{
      const toe=abs(a.toX-a.fromX)<50?30:q<.34?17:q<.64?36:32;
      c.translate(toe,0);
      c.scale(.5+.48*size,.28+.37*size);
      brush(deep,.97,-66,6,-5,9,-14,-21,23,-23,10,-22,27,15,-66,6);
      brush(pale,1,-57,8,-5,0,-8,-27,28,-22,17,-22,15,-11,11,-7,
        11,-12,8,-6,5,-4,0,4,-18,7,-57,8);
      strand(foam,1,2.7,-57,10,-7,7,15,-30,29,-26);
      spindrift(a.t,26,-15,11,.52,31);
    }
    c.restore();
  }

  // The host's ankle-height shock ring is a wake travelling along the
  // pavement. Leave the torso, feet and hit sparks above it visible.
  function backwash(e){
    const t=sat(e.t/e.life), u=ease(t);
    locate(e.x,e.y);
    c.globalAlpha*=1-t*t;
    c.scale(.41+u*.88,.58+u*.54);
    poolMark(67,.75);
    for(const dir of [-1,1]){
      c.save();c.scale(dir,1);
      const h=softMotion?12:12+15*Math.sin(t*Math.PI);
      strand(goldLeaf,1,2.5,-4,9,38,12,63,6,85,-1);
      brush(deep,.85,-10,7,27,7,42,-h,65,-h,48,-h,59,13,-10,7);
      strand(foam,1,3.8,5,6,31,9,41,-h,67,-h);
      strand(pale,.93,2.5,26,7,49,4,61,-h,76,-h+6);
      spindrift(e.t,54,-7,11,.55,32);
      c.restore();
    }
    c.restore();
  }

  // Keep the open centre behind the fighters and send the lip along the hit.
  function returningCurl(p,a) {
    const age=a.t-a.wind;
    if(age>=.23)return;
    const rise=ease(a.t/a.wind), recoil=ease(age/.23);
    const struck=a.connected||a.relay;
    const gap=struck&&a.tideCounter ? sat((a.target.x-p.x)*a.dir/115) : .48;
    const crest=softMotion ? .75 : .54+.37*rise+.15*recoil;
    locate(p.x,p.y,a.dir);
    c.globalAlpha*=rise*(1-sat(age/(struck ? .23 : .09))**2);
    c.translate(8+gap*63,-55);
    c.scale(crest,crest);
    c.rotate(softMotion?0:-.32+.41*rise+.58*recoil);
    brush(ink,.89,-73,56,8,90,82,52,80,-13,77,-68,12,-95,-35,-50,
      -5,-74,54,-34,44,-7,68,31,3,69,-73,56);
    brush(pale,.98,-92,56,-17,82,71,58,77,-12,77,-62,21,-91,-35,-49,
      -21,-55,18,-62,36,-44,27,-55,53,-42,54,-9,59,43,-17,70,-92,56);
    brush(deep,1,-37,65,57,63,98,-35,31,-62,
      68,-49,55,-25,59,-29,62,7,40,52,-37,65);
    brush(foam,1,69,-23,54,-63,4,-83,-35,-44,-13,-57,-16,-43,-12,-39,
      5,-58,11,-46,19,-42,20,-48,42,-61,69,-23);
    strand(foam,1,4.6,-95,54,-3,79,80,40,75,-21);
    strand(goldLeaf,.95,2.7,-38,74,45,73,112,-25,55,-64);
    strand(blue,.98,3.8,84,21,94,-37,53,-82,2,-73);
    brush(foam,1,71,29,79,-8,97,-15,89,-40,91,-24,83,-24,80,-24,
      82,-16,75,-18,75,-9,74,-5,77,13,71,29);
    strand(blue,.98,2.1,82,-23,76,-47,32,-71,-11,-57);
    strand(pale,.91,4,-36,70,42,90,54,51,59,43);
    strand(foam,1,2.9,37,48,57,38,77,-8,53,-31);
    if(struck&&!softMotion){
      for(let i=0;i<14;i++){
        const a=i*.182-1.6+recoil*.53, r=80+i*7%17;
        droplet(Math.cos(a)*r,Math.sin(a)*r,1.3+i%3,a-1.4,i%3?pale:goldLeaf);
      }
      spindrift(age,55,-58,14,.62,-68);
      spindrift(age,74,6,9,.55,36);
    }
    c.restore();
  }

  // Match the half-second charge threshold even when playback is slowed.
  // Read time only at simulation steps so pause and hit stop freeze the wash.
  function chargeBeat() {
    const h=player.qiHold;
    if(!h?.charge||h.kind!=='beam'){well=null;return}
    if(well?.hold===h)return;
    const full=h.since==null?h.t>=.3:performance.now()-h.since+1e-6>=500;
    if(full)well={hold:h,born:live};
  }
  function undertow(p){
    const h=p.qiHold;
    if(!h||p.a||!beamPose(p))return;
    const full=well?.hold===h, t=h.t;
    const pulse=full&&!softMotion?1-sat((live-well.born)/.28):0;
    const scale=softMotion ? .8 : .57+.38*ease(t/.33)+pulse*.15;
    locate(p.x,p.y,p.dir);
    c.globalAlpha*=sat(t*9);
    c.scale(scale,scale);
    poolMark(55+pulse*10,.68);
    const col=full?goldLeaf:pale;
    const y=softMotion?0:Math.sin(t*9)*7;
    brush(indigo,.91,47,3,-54,18,-106,-36,-57,-66+y,
      -74,-28,-48,-11,47,3);
    brush(turquoise,.92,34,4,-23,8,-101,-31,-53,-66+y,
      -82,-36,-34,-10,34,4);
    strand(foam,1,3.7,30,4,-27,4,-101,-30,-54,-65+y);
    strand(col,.98,2.4,-12,10,-78,0,-94,-54,-47,-70+y);
    if(full){
      strand(goldLeaf,.97,2.6,-63,-19,-86,-59,-49,-86+y,-35,-52);
      strand(pale,.96,2,54,1,27,13,-50,20,-77,-16);
      if(!softMotion){
        spindrift(t,-44,-37,11,.74,-25);
        if(pulse>0){
          c.globalAlpha*=pulse;
          strand(goldLeaf,1,2.5,-81,-54,-45,-56,-10,-55,7,-53);
          poolMark(87-41*pulse,.86);
        }
      }
    }
    c.restore();
  }

  // As the face dives into the foam, comb gold through the breaking water.
  function giltFoam(t,fall,length){
    const flow=sat((length-170)/105);
    if(!flow)return;
    c.save();c.globalAlpha*=flow*(1-fall);
    const lip=fall*33+(softMotion?0:Math.sin(t*13)*6);
    strand(bronze,.87,4,-201,1,-124,-32,-166,-109,-71,-144);
    strand(goldLeaf,1,2.8,-199,2,-127,-32,-169,-107,-73,-144);
    strand(goldLeaf,.93,2.2,-162,-8,-76,-46,-140,-116,-50,-129);
    hair(goldLeaf,1.9,-113,-120,-72,-185,-12,-145,-8,-90+lip);
    if(!softMotion)for(let i=0;i<22;i++){
      const u=(i*.618+t*1.76)%1;
      const x=-24-u*139-i*21%33;
      const y=-113-(i*11%42)-4*u*(1-u)*(i%6*7+6)+u*u*35;
      droplet(x,y,(1-u*.77)*(1.8+i%4),.84-u*1.5,i%3?goldLeaf:foam);
    }
    c.restore();
  }

  function waterline(w,front) {
    const end=proj(w.from+w.d*w.n,w.y),s=depth(w.y);
    const length=abs(end-proj(w.from,w.y))/s;
    if(length<1)return;
    const fall=sat(w.decay/river.fall),u=ease(length/248);
    const heave=softMotion?0:Math.sin(w.t*14)*.066;
    const pulse=softMotion||!w.hasHit?0:Math.max(0,1-(live-w.pulse)/.16);
    c.save();c.translate(end,sightY(w.y));c.scale(w.d*s,s);
    // Keep the foam inside the actual travelling span at every lane depth.
    c.beginPath();c.rect(-length,-282,length+1,333);c.clip();
    c.globalAlpha*=(1-fall*fall);
    if(!front){
      wake(w.t,fall,length);
      c.translate(0,-2);
      c.scale(Math.min(1.03,length/238),(.085+.93*u)*(1+heave+pulse*.11)*(1-.96*ease(fall)));
      breaker(w.t,fall);
      giltFoam(w.t,fall,length);
    }else{
      c.translate(0,8);
      c.scale(Math.min(1.08,length/218),(.19+.8*u)*(1-.83*fall*fall));
      whitecap(w.t,fall*14);
      c.translate(-72,6);
      c.scale(.62,.46);
      whitecap(w.t+.15,3);
    }
    c.restore();
  }
  function carryWater(r,front){
    const {f,t,d}=r;
    if(!valid(f))return;
    if(f.z<=0){
      if(front&&f.vz<=0&&f.stun>0&&!f.vx&&(!f.reacting||f.reacting===r.reaction))breakFall(f.x,f.y,d,0);
      return;
    }
    const q=sat(t/.49),height=f.z+5;
    const u=sat(f.z/23);
    locate(f.x,f.y,d);
    c.globalAlpha*=.52+.48*u;
    if(!front){
      // A rising sheet joins the travelling heel to the wet ground.
      brush(blue,.86,-95,1,-67,-6,-35,-height*.4,-18,-height-25,
        14,-height-12,32,-height+12,26,-2,14,9,-45,10,-95,1);
      strand(pale,.82,7,-131,2,-41,-2,-37,-height+16,-13,-height-22);
      strand(foam,.95,3,-97,5,-25,-7,-43,-height+25,-14,-height-21);
      strand(turquoise,.92,9,-49,7,-6,-4,45,-height-13,13,-height-31);
      strand(pale,.87,3.8,29,3,47,-21,36,-height-18,8,-height-40);
      spindrift(t,39,-height-17,8,.69,-12);
    }else{
      c.translate(0,-height);
      c.scale(1,.52+u*.48);
      const turn=softMotion?0:9*Math.sin(q*5);
      brush(deep,.72,-62,-6,-20,1,39,-5+turn,33,-29+turn,
        48,-4+turn,9,13,-62,-6);
      strand(pale,.99,5,-71,-7,-44,7,40,-3+turn,33,-24+turn);
      strand(foam,.98,2.4,-45,7,-23,10,57,-3+turn,30,-32+turn);
      strand(foam,.94,2,-68,-2,-48,-16,-27,1,13,-11+turn);
      if(!softMotion)spindrift(t,46,-7,7,.55,-66);
    }
    c.restore();
  }
  // Descending riders turn about the hip before their grounded cel takes
  // over. Do not retain the turn through a new hit, grab or launch.
  function rollDown(f,info){
    if(softMotion||f===player||f.vz>=0||f.z<=0||f.z>=32||
       f.stun<=0||f.vx!==0||!valid(f)||info[0]!=='duel'||info[1]%4!==2)return false;
    const r=riders.find(v=>v.f===f&&(!f.reacting||v.reaction===f.reacting));
    if(!r)return false;
    const lean=(1-f.z/32)**1.35;
    c.save();
    c.translate(0,-f.z-45+lean*26);
    c.rotate(r.d*lean*.97);
    c.translate(0,45);
    stamp(info[0],info[1],info[2],f.dir*info[4],7);
    c.restore();
    return true;
  }
  function breakFall(x,y,d,t){
    const q=sat(t/.34), u=ease(q);
    const spread=softMotion ? .93 : .67+.58*u;
    const rise=softMotion ? .6 : (.45+.73*Math.sin(Math.PI*sat((q+.02)*1.48)));
    locate(x,y,d);
    c.globalAlpha*=1-q*q;
    c.scale(spread,1);
    poolMark(79,.78);
    strand(foam,1,3.8,-90,-1,-50,20,59,12,91,-6);
    strand(goldLeaf,.91,2.2,-72,9,-30,18,42,11,80,3);
    for(const dir of [-1,1]){
      c.save();
      c.scale(dir,dir===1?rise:rise*.74);
      brush(ink,.98,17,6,54,4,50,-42,85,-50,63,-29,84,-1,17,6);
      brush(turquoise,.98,27,5,50,5,62,-55,94,-49,76,-47,80,-2,27,5);
      brush(pale,1,36,-1,64,-17,54,-58,101,-48,91,-48,80,-42,92,-38,
        78,-42,73,-25,77,-23,69,-30,59,-5,36,-1);
      brush(foam,1,48,-12,71,-43,61,-56,101,-48,84,-49,89,-40,81,-45,
        75,-47,71,-30,69,-33,65,-32,66,-21,48,-12);
      strand(foam,1,4,43,5,84,-4,69,-28,109,-30);
      strand(pale,.91,3,56,4,88,-2,80,-20,125,-14);
      strand(foam,1,2.3,25,-2,51,-11,53,-53,70,-58);
      if(!softMotion)for(let i=0;i<16;i++){
        const sx=49+u*(15+i*29%67)+i%7;
        const sy=-4*q*(1-q)*(27+i*13%42)-i%4*3;
        droplet(sx,sy,(1-q)*(2.1+i%4),q*2.7-1.42,i%4?foam:goldLeaf);
      }
      c.restore();
    }
    c.restore();
  }

  function spray(s) {
    if(s.land)return breakFall(s.x,s.y,s.d,s.t);
    const q=sat(s.t/.34),dx=ease(q);
    locate(s.x,s.y,s.d);
    c.translate(0,-s.z);
    c.globalAlpha*=1-q*q;
    if(s.big){
      poolMark(22+dx*41,.79);
      const h=softMotion?9:5+39*4*q*(1-q);
      for(const d of [-1,1]){
        c.save();c.scale(d,1);
        const x=17+45*dx;
        brush(turquoise,.81,4,0,x*.6,2,x*.83,-h,x,-h*.7,x*.75,-h*.96,x*.92,4,4,0);
        strand(foam,.99,4,11,-1,x*.57,-2,x*.83,-h*1.1,x+8,-h*.82);
        strand(pale,.91,2,16,-2,x,-7,x*.83,-h*.58,x+21,-h*.51);
        c.restore();
      }
    }
    for (let i=0;i<(softMotion?4:s.big?21:13);i++) {
      const flow= i%3===0 ? -1:1;
      const x=(6+dx*(10+i*13%43))*flow;
      const y=-4*q*(1-q)*(11+i*23%39)-3;
      droplet(x,y,(1-q)*(i%4+2),flow*(q*2-1),i%4===0?indigo:i%3===0?turquoise:i%2?foam:pale);
    }
    c.restore();
  }
  // A water pearl forms at the wrist and turns inside the flying crest.
  // Leave the tips open, like breaks in a loaded brush on rough paper.
  function pearl(turn,light) {
    c.save();
    c.rotate(turn);
    brush(wash(-37,39,blue,deep,ink),.96,-37,-11,
      -27,-42,9,-46,30,-25, 45,-10,40,19,21,32,
      -4,48,-34,32,-38,11, -32,18,-41,1,-37,-11);
    brush(turquoise,.92,-31,17,-52,-18,-9,-52,21,-28,
      -9,-41,-35,-16,-22,5, -25,-4,-27,11,-11,19, -20,19,-26,13,-31,6);
    brush(pale,.97,-31,-10,-20,-42,22,-42,33,-11,
      23,-22,20,-21,18,-18, 8,-27,-12,-30,-24,-8, -24,-16,-26,-16,-31,-10);
    brush(light,.93,-13,-35,12,-50,48,-18,36,7,
      37,-6,32,-10,29,-10, 25,-24,10,-37,-13,-35);
    brush(foam,1,-23,-24,-1,-45,31,-30,32,-8,
      28,-14,23,-14,24,-6, 18,-15,14,-13,15,-9,
      10,-23,-10,-27,-23,-13, -17,-24,-8,-25,-7,-26, -10,-29,-17,-27,-23,-24);
    brush(jadeInk,.94,-21,-4,-13,19,14,9,10,-9, 26,18,-13,35,-21,-4);
    brush(wash(-21,20,light,pale,turquoise),1,-16,-10,0,-34,31,-10,20,11, 24,-4,12,-12,6,-9,
      18,3,7,18,-5,15, -28,12,-27,-14,-8,-17);
    brush(wash(-11,11,foam,foam,light),1,-9,-13,4,-21,21,-5,11,8, 14,-2,7,-4,8,-1,
      3,16,-14,15,-17,1, -22,-9,-10,-17,-1,-13);
    brush(light,.88,-10,-6,-2,-17,11,-7,7,-2, 5,-7,-3,-9,-10,-6);
    brush(turquoise,1,26,-12,41,20,-2,46,-25,19,
      5,38,28,2,23,-4, 28,0,29,-1,26,-12);
    brush(pale,1,31,-7,40,16,13,39,-12,28, 8,30,17,14,17,11,
      17,17,26,10,26,4, 28,5,30,7,31,-7);
    brush(foam,.99,32,1,34,26,3,44,-20,26,
      -2,34,14,25,11,23, 18,25,30,13,32,1);
    strand(light,.96,2,-33,3,-29,26,-12,35,3,35);
    strand(ink,.98,2.4,-30,24,-21,39,5,50,24,32);
    strand(foam,1,1.8,-39,8,-43,-15,-24,-40,-7,-38);
    // A curled lip breaks the outline and leaves a little paper between the arcs.
    brush(ink,.98,36,13,39,22,29,30,18,37,29,32,28,37,23,41,
      33,38,35,29,34,26,38,27,42,18,36,13);
    brush(pale,.94,36,15,37,26,23,35,14,39,28,33,23,42,20,42,
      30,40,33,31,32,28,34,31,40,20,36,15);
    strand(blue,.89,2.1,-19,8,-11,28,15,15,13,5);
    strand(turquoise,.92,1.9,-25,19,-16,28,10,35,21,5);
    strand(foam,1,1.8,-19,17,-4,30,22,11,18,2);
    // Dry flecks ride the wash instead of flickering independently.
    strand(ink,.93,3.8,-43,3,-35,32,-21,43,9,38);
    strand(foam,.93,2.7,-40,-3,-29,41,20,42,30,17);
    strand(deep,.79,3.3,25,-25,19,-32,-4,-38,-20,-21);
    strand(blue,.88,2.4,-12,10,2,23,24,7,17,-10);
    strand(foam,.94,2.1,18,-7,7,-24,-10,-20,-18,-4);
    strand(light,1,2.4,24,20,31,17,36,2,33,-7);
    brush(foam,1,-35,22,-38,15,-44,7,-34,-13,
      -34,-4,-26,-5,-26,4, -28,1,-34,3,-31,10,
      -36,7,-36,12,-35,22);
    if(!softMotion){
      for(let i=0;i<38;i++){
        const a=i*2.39, r=i%4===0?42+i%5:18+i*19%21;
        droplet(Math.sin(a)*r,Math.cos(a)*r,1+i%3*.69,-a,
          i%6===0?ink:i%3?foam:turquoise);
      }
      strand(blue,.98,2.6,-40,-3,-37,-32,-2,-54,23,-35);
      strand(foam,.95,1.8,27,34,39,24,45,11,42,-5);
      droplet(-25,-33,3,-.67,foam);
      droplet(-26,-29,1.65,-.67,pale);
      droplet(27,-31,3.8,.66,ink);
      droplet(33,-26,2,.8,foam);
      droplet(-13,40,3.1,.24,light);
    }
    c.restore();
  }

  function slipstream(t,length,light) {
    // Stretch only behind the projectile, keeping its leading edge on target.
    const roll=softMotion?0:Math.sin(17*t), y=roll*10;
    strand(ink,.91,4,-132*length,-18+y,-64*length,-11+y,-32,-53,7,-41);
    strand(foam,.96,2,-108*length,-16+y,-59*length,-19+y,-34,-54,8,-40);
    strand(blue,.93,6,-115*length,34-y,-78*length,11-y,-47,53,8,36);
    strand(pale,.99,3,-125*length,38-y,-71*length,12-y,-44,49,7,37);
    c.save();
    c.scale(length,1);
    brush(ink,.76,-132,5+y,-87,9+y,-65,-46,-6,-37,
      -39,-35,-58,-3,-79,-2, -69,-7,-93,9+y,-132,5+y);
    brush(deep,.85,-117,4+y,-66,6+y,-77,-37,2,-36,
      -41,-31,-42,6,-85,8+y, -78,3+y,-98,9+y,-117,4+y);
    brush(turquoise,.7,-104,17,-77,14+y,-54,-20,-16,-21,
      -35,-18,-37,3,-60,1, -56,4,-68,12+y,-82,8+y,-78,9+y,-87,16,-104,17);
    strand(pale,.95,6,-118,6+y,-71,7+y,-65,-30,-14,-33);
    strand(foam,1,2.2,-132,1+y,-74,13+y,-63,-34,-9,-35);
    strand(foam,.93,2,-86,-8,-55,-20+y,-50,-46,-6,-38);
    strand(light,.96,2,-145,20+y,-73,11,-76,-8+y,-24,-16);
    brush(ink,.66,-114,21-y,-64,-13-y,-38,30,-15,34,
      -44,37,-50,0,-80,10, -70,2-y,-100,16-y,-114,21-y);
    brush(deep,.92,-105,27-y,-68,5-y,-46,17,1,32,
      -42,45,-45,14,-76,20, -73,16,-90,26-y,-105,27-y);
    strand(pale,.98,5,-102,20-y,-54,-1-y,-58,42,-4,31);
    strand(foam,1,2.1,-91,20-y,-54,5-y,-42,48,3,34);
    strand(ink,.96,2.6,-86,21-y,-55,19,-54,45,-2,40);
    strand(foam,1,1.8,-73,26-y,-55,21,-45,48,-10,42);
    if(!softMotion)for(let i=0;i<28;i++){
      const u=(t*3.1+i*.618)%1, side=i%2?1:-1;
      const x=-13-u*126, v=side*(49+7*Math.sin(i*12.7+u*5)-u*21-i*7%11)+y*u;
      droplet(x,v,(1-u*.68)*(1+i%5),-.24*side,i%4===0?ink:i%3?pale:foam);
    }
    c.restore();
  }
  function crest(baseCrest,sh) {
    if(sh.a.style!==2)return baseCrest(sh);
    const wave=sh.a.kind==='wave', back=wave&&sh.a.indirect, echo=!wave&&sh.a.indirect;
    const age=Math.max(0,(wave ? .65 : 1.65)-sh.t), ramp=ease(age/.12);
    const radius=back ? .85 : echo ? .78 : wave ? 1.12 : sh.a.twinWave ? 1.07 : 1;
    const size=radius*(.49+.51*ramp);
    const light=echo?pale:goldLeaf;
    c.save();
    if(!wave)c.translate(0,-10*(1-ramp));
    c.scale(size,size);
    // Let the struck pose show through the wash at point-blank range.
    let overlap=0;
    for(const f of foes)if(sh.hit.has(f.id)){
      const proximity=sat(1-abs(f.x-sh.x)/68)*sat(1-abs(f.y-sh.y)/68);
      overlap=Math.max(overlap,proximity);
    }
    c.globalAlpha*=1-.32*overlap;
    const tail=sh.a.twinWave&&!echo ? .47 : 1;
    // Keep the wake out of the caster's silhouette as the hands extend.
    slipstream(age,Math.min(tail,(14+age*sh.speed)/(139*size)),light);
    pearl(softMotion?0:(back?-1:1)*(live*6.8+(echo?2.3:0)),light);
    c.restore();
    if(!wave&&age<.115)releaseHands(sh);
  }

  // Charging L has no attack object, so it never reaches the action
  // pose selector. Keep the whole cast in the fighter's own depth pass.
  function beamPose(f) {
    if(f!==player||f.stun>0||f.hp<=0||f.toss>0||adventureGrip.grip)return false;
    return f.a ? f.a.kind==='beam'&&f.a.style===2&&!f.a.palm :
      f.qiHold?.charge&&f.qiHold.kind==='beam';
  }
  function gripPose(nativeGripPose,f,info) {
    if(rollDown(f,info))return true;
    if(nativeGripPose(f,info))return true;
    if(!beamPose(f))return false;
    c.save();
    c.translate(0,-f.z);c.scale(f.dir,1);
    cast(f,info);
    c.restore();
    return true;
  };

  // The host charge glow is centred on the chest. Render only the pearl
  // between the hands for this attack, without a second fixed light source.
  function style(nativeStyleAttack,f,a) {
    if(a.kind==='beam'&&beamPose(f))return true;
    return nativeStyleAttack(f,a);
  };

  function cut(points) {
    c.beginPath();c.moveTo(points[0],points[1]);
    for(let i=2;i<points.length;i+=2)c.lineTo(points[i],points[i+1]);
    c.closePath();c.clip();
  }
  function waist() {stamp('motion',13,.412,1,7)}
  function palms() {stamp('hero',13,.417,1,7)}
  // Girdle and shoes stay planted when the shoulders turn. While walking
  // give the lower half back to the normal directional walk cycle.
  function legs(info) {
    c.save();
    c.beginPath();c.rect(-80,-43,160,56);c.clip();
    if(info){
      c.translate(0,info[3]);
      stamp(info[0],info[1],info[2],info[4],7);
    }else waist();
    c.restore();
  }
  function cradle(p,info) {
    const holding=!p.a, t=holding?p.qiHold.t:p.a.t;
    const power=holding ? (well?.hold===p.qiHold?1:Math.min(.94,ease(t/.33))) : p.a.twinWave?1:.64;
    const wind=holding?0:sat(t/p.a.wind);
    const step=holding&&p.walking;
    if(holding&&t<.05&&!step){
      stamp('motion',12,.412,1,7);
      strand(pale,.82,2,-22,-48,-17,-57,-1,-64,15,-69);
      return;
    }
    const breath=softMotion?0:Math.sin(live*7);
    const pull=holding?1-ease((t-.05)/.15):Math.sin(wind*4.85);
    legs(step?info:null);
    c.translate(0,-45+(step?info[3]*.55:0)+breath*.8);
    c.rotate(.038*breath-(holding ? .11 : .18)*pull);
    c.translate(0,45);
    c.save();
    cut([-65,-128,65,-128,65,-41,12,-41,8,-40,-10,-39,-31,-36,-65,-36]);
    waist();
    c.restore();
    const size=.13+.18*power+.09*wind;
    // The intake follows the wrists. On release the two strokes snap level.
    if(!softMotion&&holding){
      const q=(t*1.6)%1, alpha=Math.sin(q*Math.PI)*power;
      strand(blue,.92*alpha,3,-56+17*q,-20-9*q,-45,-35,-16,-31,-10,-49);
      strand(foam,alpha,1.8,-53+17*q,-21-9*q,-43,-35,-16,-32,-10,-49);
      strand(pale,alpha,1.6,-53,-70+13*q,-47,-48,-36,-62,-30,-57);
    }else if(!softMotion&&wind>.22){
      const n=ease((wind-.22)/.42);
      strand(deep,n,4,19*n-19,-52,-2,-37,-20,-35,-35,-49);
      strand(foam,n,1.9,22*n-24,-51,0,-39,-17,-35,-35,-49);
    }
    seed(-22+wind**3*40,-52-3*wind,size,power);
    // The near hand cups the pearl. Keep its thumb and fingertips visible.
    c.save();
    cut([-31,-44,-26,-43,-20,-42,-18,-46,-20,-49,-18,-51,-9,-46,-9,-39,-31,-39]);
    waist();
    c.restore();
  }

  // Three frames of drive at 60 Hz. Both shots share the same rooted
  // stance. The delayed shot gets a short pulse while the elbows are open.
  function thrust(a) {
    const since=a.t-a.wind;
    const recover=a.twinWave ? .238 : .158;
    if(since>=recover+.048)return null;
    const reach=ease((a.t/a.wind-.55)/.45);
    const snap=a.twinWave?sat(1-abs(since-.19)/.054):0;
    const drive=sat(1-abs(since)/.084)+snap;
    const bend=Math.max(1-reach,sat((since-recover)/.048));
    const turn=(softMotion?0:.115*drive)-.078*bend;
    return {since,reach,drive,bend,turn};
  }
  function shoulders(turn) {
    c.translate(0,-46);c.rotate(turn);c.translate(0,46);
  }
  function forearms(bend) {
    c.save();
    // Open the elbows from below, pivoting the hand wraps at their cuffs.
    c.translate(4-18*bend,-66+3*bend);c.rotate(.48*bend);c.translate(-4,66);
    cut([1,-73,17,-71,21,-84,56,-84,56,-58,1,-58]);
    palms();
    c.restore();
  }
  function cast(p,info) {
    const a=p.a;
    if(!a||a.t<a.wind*.55)return cradle(p,info);
    const action=thrust(a);
    if(!action){
      stamp('hero',4,.417,1,7);
      return;
    }
    const {since,reach,drive,bend,turn}=action;
    legs(null);
    c.save();
    shoulders(turn);
    if(bend>.01){
      c.save();
      cut([-63,-130,66,-130,66,-84,18,-84,15,-72,5,-72,5,-58,54,-58,54,-41,-63,-41]);
      palms();
      c.restore();
      if(a.sent)forearms(bend);
    }else{
      c.beginPath();c.rect(-70,-130,140,89);c.clip();
      palms();
    }
    c.restore();
    if(!softMotion&&since<.084){
      const flow=1-sat(since/.084);
      strand(blue,.85*flow,5,-34,-43,-4,-38,11,-54,34,-56);
      strand(foam,flow,2.4,-28,-42,-9,-40,15,-53,43,-56);
      strand(pale,flow,1.3,-25,-47,-3,-42,0,-59,37,-61);
    }
    if(!a.sent){
      seed(1+31*reach,-52-9*reach,.34+.14*reach,a.twinWave?1:.64);
      c.save();shoulders(turn);forearms(bend);c.restore();
    }
    if(!softMotion&&drive>.12){
      c.globalAlpha*=drive;
      strand(blue,.92,3.8,-68,0,-51,0,-45,-6,-31,-2);
      strand(foam,1,1.7,-74,1,-57,0,-47,-4,-34,-2);
      strand(pale,.91,1.6,-55,-12,-46,-6,-44,-10,-39,-8);
    }
  }
  // Repaint just the hands in the shot's layer until the pearl clears them.
  // Never bring the arms in front of a fighter in a nearer lane.
  function releaseHands(sh) {
    const p=player;
    if(!p.a||!beamPose(p)||p.dir!==sh.d||p.y!==sh.y||
        !(sh.a===p.a||sh.a.indirect&&p.a.twinWave))return;
    const action=thrust(p.a);
    if(!action)return;
    const dx=(proj(p.x,p.y)-proj(sh.x,sh.y))*sh.d/depth(sh.y);
    c.save();
    c.translate(dx,52+sh.z-p.z);
    shoulders(action.turn);
    forearms(action.bend);
    c.restore();
  }
  function drawCharge(p) {
    const a=p.a;
    if(a?.kind!=='wave'||a.river||a.sent||a.palm||p.hp<=0||p.stun>0)return;
    const u=sat(a.t/a.wind);
    locate(p.x,p.y,a.dir);
    seed(12+20*u*u,-p.z-58+4*u,.365+.1*u,.64);
    c.restore();
  }
  function seed(x,y,size,power) {
    const light=power>.99?goldLeaf:pale;
    c.save();
    c.translate(x,y);
    c.scale(size,size);
    pearl(softMotion?0:live*6.8,light);
    if(!softMotion&&power>.36){
      c.rotate(-live*4.4);
      c.globalAlpha*=sat((power-.36)*1.6);
      strand(ink,.88,6,-52,17,-62,-21,-21,-57,18,-48);
      strand(light,1,4,-50,20,-55,-19,-22,-55,16,-47);
      strand(foam,1,3,44,-26,68,17,27,55,-4,52);
      droplet(39,36,6,-.87,pale);
      droplet(33,44,3.8,-.52,foam);
    }
    c.restore();
  }

  // Tint only the pearl, its stepping palm and that palm's splash. Reuse
  // the engine's depth, hit stop, feedback, lifetimes and damage unchanged.
  function contact(priorImpact,f,a,d,air) {
    const first=effects.length;
    priorImpact(f,a,d,air);
    if(a?.style!==2||a.schoolArt)return;
    const palm=a.approach||a.relay||a.kind==='wave'&&a.indirect&&!a.ranged&&player.a?.relay;
    if(!palm&&!((a.kind==='wave'||a.kind==='beam')&&shots.some(sh=>sh.a===a)))return;
    for(let i=first;i<effects.length;i++){
      const e=effects[i];
      if(e.type==='hit'||e.type==='ring'||e.type==='strike')e.pearlHit=true;
    }
  };
  function effect(priorDrawFx,e) {
    // Only the school shock ring uses the ankle anchor and this tint.
    if(e.type==='ring'&&e.z===13&&e.color==='#abe2ff')return backwash(e);
    if(!e.pearlHit)return priorDrawFx(e);
    if(e.type!=='hit')return;
    const t=sat(e.t/e.life), u=ease(t);
    locate(e.x,e.y,e.d);
    c.translate(0,-e.z);
    c.globalAlpha*=(1-t)**1.25;
    c.scale(1+u*.88,1+u*.56);
    brush(deep,.94,2,36,24,14,9,-14,-1,-39,
      23,-19,32,14,2,36);
    brush(foam,1,-8,-42,20,-21,27,17,1,39,
      11,23,17,1,7,7, 9,-1,4,-12,1,-9, 6,-16,1,-32,-8,-42);
    strand(goldLeaf,1,4,-14,8,7,-4,23,-4,53,-7);
    strand(foam,1,5,0,1,13,-4,18,-19,39,-22);
    strand(pale,.95,3,2,0,16,10,21,24,37,29);
    if(!softMotion){
      spindrift(t*.33,21,-13,15,.88,55);
      spindrift(t*.21,24,29,11,.59,48);
    }
    c.restore();
  }

  function paint(front) {
    if(front)drawCharge(player);
    else undertow(player);
    if (!front && foot && !foot.wet) {
      locate(foot.x,foot.y,foot.dir);
      const alpha=sat((.95-foot.t)/.26);
      poolMark(24+18*ease(foot.t/.49),alpha);
      // The leading strand follows the actual dodge, including a short
      // sidestep near a wall. It folds back as the returning palm connects.
      const len=(proj(player.x,player.y)-proj(foot.x,foot.y))*foot.dir/depth(foot.y);
      if(len>6&&foot.t<.44){
        c.globalAlpha*=sat((.44-foot.t)/.23);
        const y=player.y-foot.y;
        strand(deep,.9,11,-14,-2,len*.28,-11,len*.64,y+17,len,y);
        strand(foam,.95,3,-23,0,len*.23,-19,len*.66,y+24,len,y-5);
        strand(pale,.9,2,3,5,len*.27,18,len*.87,y-5,len+13,y);
        spindrift(foot.t,len,y-5,10,.64,-52);
      }
      c.restore();
    }
    for(const w of waves){
      if(!front)riverDragon(w.from,w.y,w.d,1,w);
      waterline(w,front);
    }
    for(const r of riders)carryWater(r,front);
    if(front)for(const s of splashes)spray(s);
  }

  // Pull the wash down to the stones, scoop it up through the waist,
  // then uncoil along the extended hands. Wrist anchors are in cel space.
  function gather(u,front){
    const dip=ease((u-.09)/.31),rise=ease((u-.52)/.36),turn=ease((u-.78)/.22);
    const x=-16+34*dip-34*rise+65*turn;
    const y=-57+51*dip-41*rise-24*turn;
    if(!front){
      poolMark(36+75*dip-32*rise,.45+.55*u);
      c.save();
      c.scale(-1,1);
      poolMark(116-84*u,.6);
      c.restore();
      const arc=75*rise+22*dip;
      c.globalAlpha*=ease(u*2);
      brush(blue,.89,41,2,-80,14,-129,-arc*.66,-61,-arc-5,
        -97,-arc*.48,-70,-8,41,2);
      strand(turquoise,.98,13,35,-1,-104,-5,-109,-arc*.85,-54,-arc);
      strand(foam,.99,4.4,19,3,-114,-7,-107,-arc,-50,-arc-2);
      strand(pale,.94,2,-38,-4,-112,-13,-135,-arc*.74,-77,-arc*1.1);
      strand(goldLeaf,.95,1.9,-51,-7,-93,-22,-76,-arc*.8,-61,-arc*.81);
      spindrift(u*.34,-57,-arc,17,.8,-43);
      return;
    }
    const lift=sat((u-.27)/.22);
    c.globalAlpha*=lift;
    strand(deep,.86,13,-75,0,-8,15,x+63,y+16,x,y);
    strand(foam,.98,4.6,-53,7,-24,8,x+59,y+14,x,y);
    strand(pale,.96,2,-19,8,-11,11,x+77,y+19,x+4,y-8);
    c.translate(x,y);
    c.scale(.41+.38*u,.43+.45*u);
    c.rotate(.57-rise*.86);
    brush(deep,.8,-43,3,-9,-5,17,-32,37,-12,16,-21,6,8,-43,3);
    strand(foam,1,6,-44,0,-12,-6,16,-29,33,-12);
    strand(goldLeaf,.88,2,-15,3,2,2,13,-21,42,-8);
    spindrift(u*.46,28,-5,12,.87,-37);
  }
  function draw(p,a,front) {
    if(a?.approach)skim(p,a,front);
    if(!front&&(a?.tideCounter||a?.approach))returningCurl(p,a);
    if (!a || (!a.tideCounter && !a.river)) return;
    if(a.river&&!front&&!a.sent)riverDragon(p.x,p.y,a.dir,sat(a.t/a.wind));
    locate(p.x,p.y,a.dir);
    const t=a.t, u=sat(t/a.wind);
    if(a.river){
      if(t<a.wind)gather(u,front);
      else if(!front&&t<a.wind+.28){
        const q=sat((t-a.wind)/.28);
        poolMark(78+q*30,1-q);
        c.globalAlpha*=1-ease(q);
        strand(foam,.95,4,-83,-85,-134,-16,-34,19,56,1);
        strand(turquoise,.9,14,-66,-96,-130,-21,-28,10,78,2);
      }
    }
    if(front && t>=a.wind && t<a.wind+.20) {
      const q=sat((t-a.wind)/.20);
      c.globalAlpha*=1-q;
      c.translate(49,-65);
      c.scale(1+q*.17,1);
      if(a.tideCounter){
        const n=a.connected?sat((a.target.x-p.x)*a.dir/125):.3;
        c.scale(.71+n*.66,1);
        brush(indigo,.88,-38,40,-22,9,-9,25,11,-8,15,12,-4,21,-38,40);
        brush(pale,.99,-31,34,-12,12,9,13,9,-22,18,4,5,21,-31,34);
        brush(foam,.95,-10,23,11,8,7,-3,7,-24,15,-8,11,8,-10,23);
        strand(turquoise,.89,9,-34,35,3,25,6,2,19+43*n,6);
        strand(foam,.97,2.4,-21,29,6,19,9,-5,23+43*n,5);
        spindrift(q*.29,34,8,12,.62,51);
      }else{
        strand(blue,.94,15,-12,-21,27,6,21,49,-29,68);
        strand(pale,.99,8,-17,-14,24,2,23,51,-26,68);
        strand(foam,.99,5,-11,-24,41,8,23,39,-18,65);
        strand(goldLeaf,.91,2,-26,-5,13,-18,33,13,28,21);
        spindrift(t,29,18,11,.76,63);
      }
    }
    c.restore();
  }
  return {start,step,draw,pose,tick,paint,key,read,follow,action,aura,crest,gripPose,style,contact,effect};
}
