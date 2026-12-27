// Each actor owns one set of in-flight effects. The hall swaps actors every
// animation frame, so the suspended street never advances on the hall clock.
const schoolArtBook = [
  {name:'寸劲', base:'gate', skill:'隔山叩', super:'九渡崩山劲', gold:'#ffd092',
   keys:'L＋J　短肘接掌', hint:'把两人排成一线。肘先敲中，后掌把人送向身后的对手。身后还有人，劲力还能再传一次。',
   finish:'钉步沉肘后拍地。裂口只打同排着地的敌人，地火留下片刻。'},
  {name:'飞燕', base:'forge', skill:'燕停枝', super:'白鹤渡江', gold:'#adf4cf',
   keys:'L＋J → 松 L → 前＋J → 松前', hint:'追拳打中时松开前方，收膝停身。再按 J 追人，或按 S＋K 直劈脚下。',
   finish:'向前跃起，借两人的肩头越过包围。跳过第一人后按住 S，可提前落地。'},
  {name:'回澜', base:'dodge', skill:'借潮还掌', super:'大江东去', gold:'#aedffa',
   keys:'迎拳 L＋空格 → 松 L → J', hint:'来拳将至时闪到对手背后。衣带一亮就按 J，把人推回水纹。按 K 仍是挑月。',
   finish:'墨浪由近及远卷起低处的敌人。先把人引到身前，留神背后和跃起的对手。'}
];
function schoolArtAction(kind, ultimate) {
  return {kind, ultimate, schoolArt:true, t:0, dir:player.dir, wind:.18, dur:1, rate:1,
    qi:true, leg:false, normal:false, style:db.inner, rank:schoolRank(), hit:new Set(),
    falls:new Set(), base:1, reach:0, width:0};
}

const schoolArts = (() => {
  const states = new WeakMap(), create = [makeIronArt, makeSwallowArt, makeTideArt];
  // A move already paid for keeps its school until it recovers.
  const form = () => player?.a?.schoolArt ? player.a.style : schoolBattle.state.form;
  function current() {
    if (!player || !db) return;
    const i = form();
    let state = states.get(player);
    if (i < 0 || (schoolTrial && schoolTrial.art == null)) {
      if (state) states.delete(player);
      return;
    }
    if (!state || state.form !== i || state.scene !== scene) {
      state = {form:i, scene, art:create[i](), splash:[], focus:null};
      states.set(player, state);
    }
    return state;
  }
  function entry(i, part) {
    const b = schoolArtBook[i], id = part ? 'craneKick' : b.base;
    const slot = part ? 3 : i === 2 ? 5 : 2, j = moveKeys[slot].indexOf(id);
    const ready = schoolRank(i) >= 0 && known(slot, j);
    const selected = ready && db.inner === i && (id === 'dodge' || db.slots[slot] === j);
    const index = i * 2 + part;
    return {i, part, id, slot, j, index, ready, selected, active:selected && !db.originalArts[index],
      base:books[slot][2][j][0], name:part ? b.super : b.skill,
      keys:part ? 'L＋K　两格气' : b.keys, desc:part ? b.finish : b.hint};
  }
  function enabled(i, part) {
    return i >= 0 && i === schoolBattle.state.form && (!schoolTrial || schoolTrial.art != null)
      && entry(i, part).active;
  }
  function start(p, kind) {
    const i = schoolBattle.state.form, part = kind === 'craneKick' ? 1 : 0;
    if (i < 0 || (!part && (i === 2 || kind !== schoolArtBook[i].base)) || !enabled(i,part)) return false;
    const state = current();
    state.art.start(p, !!part);
    if (part) state.focus = {stamp:live, form:i};
    return true;
  }
  function settle(a) {
    if (a?.schoolArt && !schoolIsTrial() && !lake && player.hp > 0) reward(a);
  }
  function tick(dt) {
    const state = current();
    if (!state) return;
    state.art.tick(dt);
    if (state.splash.length) state.splash = state.splash.filter(m => live-m.t < .23);
    if (state.focus && live-state.focus.stamp >= .88) state.focus = null;
  }
  const ordinaryCombat = combat, ordinaryImpact = impact, ordinaryPose = pose;
  combat = function(p, a, dt) {
    if (!a.schoolArt) return ordinaryCombat(p, a, dt);
    a.t += dt;
    current().art.step(p, a, dt);
    if (p.a !== a) settle(a);
  };
  impact = function(f, a, d, air) {
    if (!a?.schoolArt) {
      const contact = current()?.art.contact;
      return contact ? contact(ordinaryImpact,f,a,d,air) : ordinaryImpact(f,a,d,air);
    }
    if (a.lastBeat == null || clock-a.lastBeat > .066) {
      a.lastBeat = clock;
      freeze = Math.max(freeze,a.ultimate ? .051 : .029);
      if (!softMotion) {
        shake = Math.max(shake,a.ultimate ? 3.4 : 2);
        kickCam(d,a.ultimate ? 3.2 : 1.9,.13);
      }
    }
    current().splash.push({x:f.x-d*9,y:f.y,z:f.z+58,d,t:live,seed:f.id%11});
  };
  pose = function(f) {
    return f === player && f.a ? current()?.art.pose(f,f.a) || ordinaryPose(f) : ordinaryPose(f);
  };
  // Only install one dispatcher per engine hook. Individual schools never
  // patch one another or keep references to a previous adventure.
  function dispatch(method, base) {
    return function(...args) {
      const fn = current()?.art[method];
      return fn ? fn(base,...args) : base(...args);
    };
  }
  schoolBattle.action = dispatch('action',schoolBattle.action);
  schoolBattle.aura = dispatch('aura',schoolBattle.aura);
  schoolBattle.crest = dispatch('crest',schoolBattle.crest);
  readWind = dispatch('read',readWind);
  windFollow = dispatch('follow',windFollow);
  styleAttack = dispatch('style',styleAttack);
  drawFx = dispatch('effect',drawFx);
  adventureGrip.pose = dispatch('gripPose',adventureGrip.pose);
  const move = adventureGrip.move, direction = adventureGrip.direction;
  adventureGrip.move = function(p,g,x,y,dt) {
    move(p,g,x,y,dt);
    const art = current()?.art;
    art?.move?.(p,g,x,y,dt);
    art?.recordFlight?.();
  };
  adventureGrip.direction = function(code,on) {
    if (mode === 'play') current()?.art.key?.(code,on);
    direction(code,on);
  };
  function layer(front) {
    const state = current();
    if (state) schoolArtInk.layer(state,front);
  }
  function flourish() {
    const state = current();
    if (state?.focus) schoolArtInk.flourish(state);
  }
  return {form, entry, enabled, start, tick, settle, layer, flourish,
    reset:() => states.delete(player), focused:() => !!states.get(player)?.focus};
})();
adventureGrip.arts = schoolArts;
