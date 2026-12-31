// A prop exists in exactly one place: ground, hands, flight or wreckage.
// Only the table also owns the old stall collision, while standing.
const furniture71=(()=>{
  const spec={
    chair:{name:'木椅',life:3,reach:98,r:23,h:33,wind:.14,damage:18,throw:26},
    bench:{name:'长凳',life:3,reach:118,r:36,h:18,wind:.16,damage:21,throw:29},
    table:{name:'面桌',life:2,reach:134,r:54,h:30,wind:.22,damage:26,throw:36},
    leg:{name:'断桌腿',life:4,reach:93,r:27,h:6,wind:.11,damage:14,throw:19}
  };
  const state=()=>streetStall.state;
  const item=(kind,x,y,angle=0)=>({kind,x,y,angle,life:spec[kind].life});
  const wear=o=>!o||o.life===spec[o.kind].life?0:o.life===1?2:1;
  // Use one physical record through blocks, theft, drops and throws.
  function spend(o,x,y,d){
    o.life--;
    if(o.life===1){
      cue23('chips',.34,1.23);
      stallArt71.impact('chip',x,y,d);
    }
    return o.life===0;
  }
  function reset(s){
    Object.assign(table71,{x:376,y:382});
    s.carry=null;s.thrown=[];s.tableAway=false;
    s.props=[item('table',table71.x,table71.y),item('chair',528,399),item('bench',723,417)];
  }
  function nearby(want){
    const s=state(),p=player;
    if(s.carry||grappleState.grip||p.z>0||p.stun>0)return;
    let nearest,dist=Infinity;
    for(const o of s.props){
      const dx=o.x-p.x,dy=abs(o.y-p.y);
      if(want&&want!==o||dy>36||abs(dx)>spec[o.kind].r+51||dx*p.dir< -spec[o.kind].r-6)continue;
      // When backed into a chair, reach for the seat just kicked out of
      // the opponent's hands. A turn still selects the chair at our heels.
      const score=abs(dx)+dy*1.6+(dx*p.dir< -2?36:0);
      if(score<dist){nearest=o;dist=score}
    }
    return nearest;
  }
  function begin(p,o,mode,wind,dur){
    p.a={kind:'grab',prop71:mode,o,dir:p.dir,t:0,wind,dur,rate:1,hit:new Set(),falls:new Set()};
    p.combo=0;
  }
  function take(p,want){
    const s=state(),o=nearby(want);
    if(!o)return false;
    s.props.splice(s.props.indexOf(o),1);
    const heavy=o.kind==='table';
    if(heavy)s.tableAway=true;
    s.carry=o;
    if((o.x-p.x)*p.dir< -4)p.dir*=-1;
    begin(p,o,'lift',heavy?.143:.1,heavy?.404:o.kind==='bench'?.34:.302);
  s.hold71={f:{kind:'paper'},fromX:p.x,age:1,beat:0,rest:0,travel:0,x:p.x,y:p.y};
    cue23('cloth',.33,heavy?.72:.94);
    return true;
  }
  function key(k){
    if(!state().carry)return false;
    if(k!=='KeyL'&&moves.length<2)moves.push({k,t:clock,dir:grappleState.vector(),prop71:true});
    down[k]=false;
    return true;
  }
  function act(p,m){
    const o=state().carry;
    if(!o||!['KeyJ','KeyK','Space'].includes(m.k))return true;
    if(p.a)return false;
    const def=spec[o.kind],throwing=m.k==='KeyK';
    p.dir=m.dir?.x||p.dir;
    down[m.k]=false;
    if(m.k==='Space'){const wind=o.kind==='table'?.188:.129;begin(p,o,'put',wind,wind+.14);return true}
    const wind=def.wind+(throwing?.035:0);
    begin(p,o,throwing?'throw':'smash',wind,wind+(throwing?.22:.24));
    cue23('cloth',.22,o.kind==='table'?.74:.95);
    return true;
  }
  function drop(p){
    const s=state(),o=s.carry;
    if(!o)return;
    s.carry=null;
    const reached=p.a?.prop71!=='lift'||p.a.sent;
    if(reached){
      o.x=clamp(p.x+38*p.dir,48,scene.width-48);o.y=p.y;o.angle=0;
    }
    s.props.push(o);
    if(o.kind==='table'){s.tableAway=false;Object.assign(table71,{x:o.x,y:o.y})}
    if(reached){streetStall.event('put',o);cue23('wood',.33,.89)}
  }
  function splinter(d){
    const s=state();
    s.props=s.props.filter(o=>o.kind!=='table');
    s.props.push(item('leg',clamp(table71.x-d*41,40,scene.width-40),Math.min(502,table71.y+13),-.23));
  }
  function smash(o,x,y,d){
    const s=state();
    o.x=clamp(x,30,scene.width-30);o.y=y;
    if(o.kind==='table'){
      s.tableAway=false;
      Object.assign(table71,{x:o.x,y:o.y});
      streetStall.collapse(o,d);
    }else{
      stallArt71.impact('shards',o.x,y,d);cue23('splinter',.49,1.13);
      streetStall.event('snap',o);
    }
  }
  function injury(p,from,car){
    const o=state().carry;
    if(!o)return false;
    if(!car&&o.kind==='bench'&&!p.a&&(from-p.x)*p.dir>0){
      p.guard=.28;cue23('wood',.54,.79);burst(p.x+38*p.dir,p.y-65,'#efc787',8,128);
      if(spend(o,p.x+40*p.dir,p.y,p.dir)){state().carry=null;smash(o,p.x+40*p.dir,p.y,p.dir)}
      return true;
    }
    drop(p);moves=[];return false;
  }
  function strike(a,x,y,z,air){
    const o=a.o,d=a.dir,m=spec[o.kind];
    let landed=false;
    for(const f of foes){
      if(f.dying||f.held||f.flight||f.embed||a.hit.has(f.id)||abs(f.y-y)>34)continue;
      const dx=(f.x-x)*d;
      if(air?(abs(dx)>m.r+18||abs(f.z+53-z)>m.h+43):(dx< -9||dx>m.reach||f.z>72))continue;
      a.hit.add(f.id);landed=true;
      hurtF(f,air?m.throw:m.damage,a,air?331:211,air?175:98,air||o.kind==='table',d);
      streetStall.event(air?'thrownHit':'swingHit',f,o.kind);
    }
    if(landed){
      cue23('wood',.56,.84);freeze=Math.max(freeze,o.kind==='table'?.105:.066);
      if(!softMotion)kickCam(d,o.kind==='table'?6:4,.13);
    }
    return landed;
  }
  function move(p,a,dt){
    a.t+=dt;
    const o=a.o,m=spec[o.kind],s=state();
    if(!a.swish10&&!a.sent&&(a.prop71==='throw'||a.prop71==='smash')&&a.t>=a.wind*.56){
      a.swish10=true;cue23('swing',.37,o.kind==='table'?.64:.93);
    }
    if(!a.sent&&a.t+1e-8>=a.wind){
      a.sent=true;
      if(a.prop71==='lift'){
        if(o.kind==='table'){stallArt71.impact('spill',o.x,o.y,p.dir);tone(1210,.12,'sine',.083,776,.06)}
        streetStall.event('lift',o);cue23('wood',.32,o.kind==='table'?.73:1.09);
      }else if(a.prop71==='put'){drop(p);dust(o.x,o.y,p.dir,'#dfb881',5)}
      else if(a.prop71==='throw'){
        // A single released object can clip two enemies but never hit either twice.
        s.carry=null;
        const body=furnish10.release(p,a);
        s.thrown.push(body);streetStall.event('throw',body);cue23('throw',.51,.85);
      }else{
        const hit=strike(a,p.x,p.y,0,false);
        const car=wreck71.melee(a,p.x,p.y,m.reach,o.kind==='table'?3:2);
        if((hit||car)&&spend(o,p.x+(m.reach-29)*a.dir,p.y,a.dir)){
          s.carry=null;smash(o,p.x+(m.reach-29)*a.dir,p.y,a.dir);
        }
      }
    }
    if(a.t>=a.dur){
      if(a.prop71==='smash')reward(a);
      p.a=null;
    }
  }
  function tick(dt){
    const s=state();
    if(s.carry){
      const g=s.hold71;

      const a=player.a?.prop71?player.a:null,aim=a?.dir||player.dir;
      const span=s.carry.kind==='table'?.233:s.carry.kind==='bench'?.2:.167;
      const duration=a?Math.min(span,a.wind*.83):span;
      const prior=g.face10??aim;
      g.face10=prior+clamp(aim-prior,-2*dt/duration,2*dt/duration);
      if(!player.a)stride23(g,player.x-g.x,player.y-g.y);
      g.walk10=clamp((g.walk10||0)+dt*(g.moving&&!player.a?14:-12),0,1);
      g.x=player.x;g.y=player.y;
    }
    for(let i=s.thrown.length-1;i>=0;i--){
      const b=s.thrown[i],a=b.a,m=spec[a.o.kind];
      if(b.fresh10)b.fresh10=false;
      else{
        b.x+=b.vx*dt;b.vz-=935*dt;b.z+=b.vz*dt;
        b.angle+=a.dir*dt*(a.o.kind==='table'?5:10);
      }
      const hit=strike(a,b.x,b.y,b.z,true);
      if(hit)b.vx*=.79;
      const car=wreck71.projectile(b,m.r);
      if(car||b.z<=m.h||b.x<25||b.x>scene.width-25||(hit&&a.o.kind==='table')){
        s.thrown.splice(i,1);reward(a);smash(a.o,b.x,b.y,a.dir);
      }
    }
  }
  function scenery(stack){
    const s=state(),reaching=s.carry&&player.a?.prop71==='lift'&&!player.a.sent;
    if(reaching&&s.carry.kind==='table')stack.push([s.carry.y-12,()=>stallArt71.table(false,wear(s.carry))]);
    for(const o of reaching?[...s.props,s.carry]:s.props){
      if(o.kind==='table')continue;
      stack.push([o.y-14,()=>{
        const x=proj(o.x,o.y),y=sightY(o.y),m=spec[o.kind];
        if(o.kind==='chair'||o.kind==='bench')laneArt.ground(c,o.kind,x,y,2*m.r,o.kind==='chair'?68:32);
        shadow(x+1,y-1,m.r+4,5,.57);
        stallArt71.prop(o.kind,x,y-m.h,o.angle,wear(o));
      }]);
    }
    for(const b of state().thrown)stack.push([b.y+3,()=>{
      const x=proj(b.x,b.y),y=sightY(b.y);
      shadow(x,y,spec[b.a.o.kind].r,6,.25);
      c.save();c.translate(x,y-b.z);c.scale(b.a.dir,1);stallArt71.prop(b.a.o.kind,0,0,b.angle*b.a.dir,wear(b.a.o));c.restore();
    }]);
  }
  // A challenger still grabs a stool by the existing scuffle artwork.
  const sockets={table:[32,21],bench:[14,11],chair:[6,27],leg:[18,1]};
  function grip(o,x,y,angle,paint){
    const [u,v]=sockets[o.kind],cs=Math.cos(angle),sn=Math.sin(angle);
    stallArt71.prop(o.kind,x+cs*u-sn*v,y+sn*u+cs*v,angle,wear(o));
    c.save();c.beginPath();c.ellipse(x-2,y,10,9,0,0,TAU);c.clip();paint();c.restore();
  }
  // The front lip and both palms share this one trajectory. World props are
// drawn at paper scale, while the actor is already scaled for street depth.
const furnish10=(()=>{
    const ink = '#251417', sepia = '#632d20', gold = '#ffe093';
  const mix = (a, b, t) => a + (b - a) * t;
  function ease(a, b, x) {
    const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
    return t * t * (3 - 2 * t);
  }
  function point([x, y], a, u, v) {
    return [x + u * Math.cos(a) - v * Math.sin(a), y + u * Math.sin(a) + v * Math.cos(a)];
  }
  function between(a, b, t) {
    return [mix(a[0], b[0], t), mix(a[1], b[1], t)];
  }

  function brush(c) {
    function shape([x,y,...parts], fill, stroke, width = 2.25) {
      c.beginPath();
      c.moveTo(x, y);
      for (const part of parts) {
        if (part.length === 2) c.lineTo(...part);
        else if (part.length === 4) c.quadraticCurveTo(...part);
        else c.bezierCurveTo(...part);
      }
      if (fill) { c.closePath(); c.fillStyle = fill; c.fill(); }
      if (stroke) { c.strokeStyle = stroke; c.lineWidth = width; c.stroke(); }
    }
    function cut(edge) {
      c.save();
      shape(edge);
      c.clip();
      c.drawImage(images.hero, 51,10,193,291, 51,10,193,291);
      c.restore();
    }
    function shade(x, y, u, v, ...colors) {
      const g = c.createLinearGradient(x, y, u, v);
      colors.forEach((col, i) => g.addColorStop(i / (colors.length - 1), col));
      return g;
    }
    function dot(x, y, a, b, col) {
      c.fillStyle = col;
      c.beginPath();
      c.ellipse(x, y, a, b, 0, 0, Math.PI * 2);
      c.fill();
    }
    function pivot(x,y,rot) {
      c.translate(x, y);
      c.rotate(rot);
      c.translate(-x, -y);
    }
    return {c, shape, cut, shade, dot, pivot};
  }


  // 支撑脚不移，提膝一式先换重心，再屈膝独立。
  function leg({c,cut,shape,shade,pivot}, side, hips, seat, extra, kneeLift, footX, footY) {
    const left=side<0;
    const up=left?0:kneeLift, ax=left?97:195;
    // The supporting sole stays planted. The other heel folds back under the thigh.
    const x=ax+footX, y=272-footY;
    const bend=side*(.053*seat+.077*extra)+.52*up;
    c.save(); c.translate(x-ax,y-272);
    c.save(); pivot(ax,272,.42*up);
    cut(left?[60,267,[141,267],[141,301],[60,301]]:[163,266,[241,266],[241,301],[163,301]]);
    c.restore();
    pivot(ax,272,bend);
    cut(left?[70,220,[140,220],[123,264],[105,276],[78,272]]:[151,220,[226,220],[218,273],[184,278]]);
    c.restore();
    const knee=point([x,y],bend,left?10:-8,-43);
    const joint=[hips[0]+side*10,hips[1]+26];
    const u=knee[0]-joint[0], v=knee[1]-joint[1], l=Math.hypot(u,v);
    c.save(); c.translate(...joint); c.rotate(Math.atan2(v,u)); c.scale(1,-side);
    shape([-9,-16,[1,-25,l*.5,-25,l-7,-24],[l+8,-25,l+15,-14,l+15,-6],
      [l+25,3,l+15,13],[l+11,23,l+2,22],[l-9,26,l-19,20],
      [l-28,22,l-30,18],[3,14,-10,10],[-17,8,-17,-8,-9,-16]],
      shade(0,-24,1,23,'#161321','#3a3341','#423949','#2a2534','#14131f'),ink,2.55);
    shape([l-30,16,[l-17,16,l-2,12,l+3,-2],[l+1,10,l-7,14],[l+8,11,l+13,3],
      [l+11,15,l,19,l-12,20]],'#191622');
    shape([l-12,-18,[l-3,-24,l+12,-14,l+9,-3],[l+3,-11,l-6,-14,l-11,-9]],'#61505285');
    shape([l-40,5,[l-15,9,l-9,-5],[l-16,9,l-29,11]],'#28222d');
    shape([l-16,-21,[l-1,-11,l+11,-19],[l+6,-12,l-4,-12],[l+2,-7,l+13,-10],
      [l+5,-3,l-10,-8,l-16,-21]],'#604f56a6');
    shape([l+8,-10,[l+12,4,l-3,7],[l+3,1,l-9,-3],[l+4,-1,l+8,-10]],'#342939a9');
    shape([l-39,10,[l-27,16,l-12,14],[l-24,20,l-34,17]],'#17151f');
    shape([l-17,15,[l-6,14,l-3,10]],null,'#524759',1.9);
    shape([l+2,-16,[l+5,-10,l+10,-8]],null,'#86716485',1.4);
    c.restore();
  }

  function lower(b,r) {
    const {c,cut,shape,shade,pivot}=b;
    const {hips,angle,seat,extra,loose,d}=r;
    c.save();
    c.translate(...hips); c.rotate(angle*.16); c.translate(-157,-159);
    shape([125,181,[132,155],[173,150],[185,181],[175,199],[141,198]],
      shade(157,164,157,202,'#1d1720','#3e3542','#191623'),ink);
    c.restore();
    for(const side of [1,-1]){
      leg(b,side,hips,seat,extra,0,...r.feet(side));
    }
    c.save();
    c.translate(...hips); c.rotate(angle*.22); c.translate(-157,-159);
    shape([124,161,[138,153],[173,148],[183,167],[177,182],[134,189]],'#661e1d',ink);
    shape([126,174,[151,159,173,168],[177,182],[148,198],[128,184]],'#27191e');
    c.save();
    pivot(171,163,-.31*seat-.14*extra+loose*.68);
    shape([157,155,[177,157],[201,197],[177,208],[166,182]],'#832525',ink);
    cut([163,166,[193,166],[207,196],[178,208],[171,193]]);
    c.restore();
    c.save();
    pivot(133,166,.32*seat+.17*extra+loose*.69);
    shape([122,162,[149,165],[136,216],[94,202],[110,186]],shade(111,172,129,212,'#40171a','#892422','#b03927','#4e1415'),ink);
    shape([96,201,[101,197],[131,208],[146,165],[150,164],[137,216]],'#d98e30',ink,1.4);
    shape([127,209,[134,211],[140,193]],null,'#ffe58d',1.6);
    shape([103,199,[111,191,115,178],[121,170],[133,167],[120,178,117,191]],'#481b1a');
    shape([110,193,[119,185,120,177],[127,174],[120,190,121,196]],'#99322a');
    shape([123,172,[139,170,147,163]],null,'#d4502c',2.4);
    shape([109,193,[113,184,116,182],[107,194,105,195]],'#ba5e33');
    shape([122,183,[127,181,131,175],[123,187,125,196]],'#671d1f');
    shape([127,201,[130,198],[131,194],[135,197],[134,200],[131,199],[132,204]],'#d4832d');
    c.restore();
    pivot(158,165,loose+.16*seat);
    cut([153,164,[164,163],[167,207],[166,215],[160,222],[150,218],[149,213],[151,205]]);
    c.restore();
  }

  function body({cut,shape,shade}, swallow) {
    shape([122,114,[132,98],[149,94],[174,108],[178,152],[172,166],[119,167]],
      shade(121,138,174,127,'#511319','#a93027','#4e181b'), ink);
    shape([131,100,[139,84],[156,78],[161,97],[166,105],[158,123],[144,115]],
      shade(137,97,160,91,'#aa5129','#ed9560','#ffcb8b'), ink);
    shape([140,83,[160,85],[158,94,160,99+swallow],[157,104],[151,96,146,95]],
      shade(150,88,153,103,'#60231b','#a94229','#ce6c40'));
    shape([155,98,[159+swallow,103,157,108]],null,'#ffc38b',1.6);
    cut([126,105,[129,88],[140,94],[144,101],[153,104],[161,96],[171,98],
         [186,108],[181,130],[179,150],[176,155],[176,167],[142,169],[132,168],
         [139,161,142,152,138,143],[132,140],[125,128]]);
    shape([121,143,[125,147,130,148],[123,141],[138,146],[142,153],[122,156]],'#431820');
    shape([126,147,[135,149,138,152]],null,'#af432b',1.5);
    shape([118,155,[131,153],[145,154],[143,168],[118,168]],
      shade(132,154,132,168,'#2b241a','#838b46','#293820','#69763c','#1b201c'), ink, 1.6);
    cut([139,155,[148,151],[164,152],[175,155],[176,167],[150,171],[136,168]]);
  }


  // 发带分两绺，起身时梢端迟滞，身子后弓时从后手上方掠过。
  function streamers({c,shape,shade}, knot, {loose,flare,extra,pitch}) {
    c.save(); c.translate(...knot);

    const arc=flare*34+extra*12;
    for(let i=0;i<2;i++){
      const x=-67+12*i-flare*(20-8*i)-extra*8;
      const y=24+25*i-arc*(1.04+.12*i)-loose*(33-13*i)+pitch*5;
      const a=-20-6*i, b=19+i*10-arc*.23+loose*(17-8*i);
      const u=x*.68+7*i, v=y-19-i*7+loose*9-8*flare;
      const g=shade(x,y,0,0,'#8b1f23','#cc422a','#982120','#551318');
      shape([3,-5,[a,b-9,u,v-6,x,y+3],[x+7,y+1],[x+12,y+4],
        [u+3,v+10,a,b+6,3,5]],g,'#651e21',1.8);
      shape([1,-4,[a,b-6,u,v-4,x+4,y-1],[u,v+3,a,b-2,0,0]],'#ef733c60');
      shape([2,4,[a,b+3,u+6,v+9,x+12,y+1]],null,'#65191dda',1.7);
    }
    c.restore();
  }

  function face({c,cut,shape,shade,dot}, blush, blink) {
    shape([111,65,[118,61,124,54],[122,62,116,64]],'#4a1b19');
    shape([122,54,[123,60,128,70],[126,63,129,54]],'#281620');
    shape([121,64,[126,81,123,83],[129,81,132,93],[135,88,137,94],[143,80],[130,67]],'#25181a');
    cut([88,10,[209,10],[209,96],[165,96],[155,95],[145,89],[141,83],[137,89],
         [127,86],[120,80],[118,66],[121,62],[123,57],[120,57],[114,63],[109,60],[88,54]]);
    eyelids({c,shape,shade},blink);
    if (blush > .01) {
      c.save(); c.globalAlpha *= blush;
      const g = c.createRadialGradient(158,80,0,158,80,10);
      g.addColorStop(0,'#d53724ce'); g.addColorStop(1,'#f4451800');
      dot(158,80,11,7,g);
      for (let i=0;i<3;i++) shape([155+i*3,79,[154+i*3,82]],null,'#b33727ae',1.15);
      dot(160,79,1.6,.88,'#ffdeaed4');
      c.restore();
    }
  }

  function sleeve({c,shape,shade}, from, to, rear) {
    const [x,y] = from, dx=to[0]-x, dy=to[1]-y, len=Math.hypot(dx,dy);
    c.save();
    c.translate(x,y);
    c.rotate(Math.atan2(-dx,dy));
    const l = len - 8;
    if (rear) c.scale(-.89,1);
    shape([-10,l+6,[-14,l],[-11,l-13],[10,l-13],[13,l+6],[9,l+16,0,l+17],[-12,l+17,-10,l+6]],
      shade(-10,l,13,l,'#7f3727','#f69a64','#d06e43','#5f251c'),ink);
    shape([-17,l,[-15,l-7,-17,l-10],[-14,l-15,-15,4,-14,-2],
      [-11,-20,12,-17,15,-4],[18,5,12,l-15,16,l-11],[14,l-8],[18,l+3],[1,l-5,-17,l]],
      shade(-16,0,15,1,'#651c1d','#a1342d','#b53929','#752021','#391417'), ink);
    shape([-12,1,[-9,-10,4,-14,12,-4],[3,-8,-1,-7,-12,1]],'#ea9253');
    shape([-7,-5,[-2,-7,2,-6]],null,gold,1.45);
    shape([-12,0,[-13,5,-11,9],[-11,3,-7,0]],'#de715650');
    shape([5,-5,[15,1,9,11],[10,2,5,-5]],'#63131d');
    shape([3,4,[5,8],[6,13]],null,'#d2463280',1.25);
    shape([-12,l-11,[-9,l-18,-1,l-14],[1,l-11],[-3,l-13,-12,l-11]],'#d75c37bb');
    shape([-13,l-4,[-5,l-10,5,l-8],[-5,l-11,-9,l-18],[-3,l-15,3,l-17,9,l-11],[7,l-21,12,l-26],[15,l-6]],'#44151bbc');
    shape([-16,l-8,[-5,l-12,10,l-11,16,l-5],[18,l+3],[1,l-4,-17,l+1]],
      shade(-16,0,17,0,'#763419','#e69930','#f9c657','#914120','#43170e'),ink,1.7);
    shape([-9,l-7,[1,l-9,9,l-6]],null,'#ffe79b',2);
    shape([-5,l-9,[-1,l-5],[4,l-9],[0,l-3]],'#ffdc64');
    c.restore();
  }

  function forearm({c,shape,shade}, elbow, wrist, rear) {
    const x=wrist[0]-elbow[0], y=wrist[1]-elbow[1], l=Math.hypot(x,y);
    c.save();
    c.translate(...elbow);
    // When the rear fist points towards the viewer, the wrap becomes a narrow cuff.
    // Fade the winding before its projected length reaches zero.
    if(rear)c.globalAlpha*=ease(2,11,l);
    c.rotate(Math.atan2(y,x));
    if (rear) c.scale(1,.91);
    shape([-5,0,[-7,-8,-3,-12,6,-12],[l*.6,-11,l-2,-8],[l+3,-7],[l+3,7],
      [l*.64,9,4,11],[-3,12,-6,9,-5,0]],shade(1,-12,1,12,'#aa8465','#fff7dd','#fffef1','#c6b39c','#746058'),ink,2.1);
    for(let i=0;i<4;i++){
      const t=i/4, a=t*l, h=10.9-t*3, k=i===2?5:-5;
      shape([a+3,-h,[a+k,0,a+1,h]],null,'#644b40',1.65);
      shape([a+4,-h+1,[a+2+k,-2,a+2,3]],null,'#fffef8',2.2);
      shape([a,5,[a+2,7,a+7,4],[a+2,h]],'#866b5f9e');
    }
    c.restore();
  }

  function eyelids({c,shape,shade},v){
    if(v<=0)return;
    c.save();
    c.globalAlpha*=ease(0,.32,v);
    const y=70+2.15*v,h=67.6+7.77*v,corner=71.5+1.14*v;
    const skin=shade(158,67,158,76,'#803522','#d97e51','#f9ab76');
    shape([155,69.8,[159.2,67,166.7,68.7,170.1,70.9],[170.1,corner],
      [167.1,h+4.3*v,159,h+4.2*v,155,y]],skin);
    const closed=ease(.53,.965,v);
    if(closed){
      c.save();c.globalAlpha*=closed;
      shape([155.9,72.2,[162.3,73.1,169.5,72.5],[168.8,75.9,164.7,77.3,162.3,77.1],
        [157.5,77.2,156,74.7,155.9,72.2]],shade(161,72,161,77.1,'#ec975f','#f5a86d','#f3a06b'));
      c.restore();
    }
    // The dark edge follows the top eyelid instead of fading a second eye in.
    shape([154.9,y-.8,[158.4,h-1.1,164.1,h-.48,170.15,corner],
      [167.3,h+.9,160.1,h+2.05,154.9,y-.8]],'#33191a');
    shape([172.8,72,[173.6,70.9,176.1,70.6,177.9,71.4],
      [177.3,72.3+3.1*v],[173.1,72.6+3.8*v]],shade(173,73,178,73,'#efa063','#7b3926','#3d201b'));
    shape([173.4,72.4+.7*v,[175.4,72.2+2.3*v,177.8,71.8+1.2*v]],null,'#321817',1.12);
    c.restore();
  }

  const sockets10={
    chair:[-8,-14,15,-.38],table:[-46,-16,52,-.13],
    bench:[-26,-11,31,-.26],leg:[-18,0,24,-.64]
  };
  const atlas=([x,y])=>[51+(x+42)*193/80,10+(y+118)*291/121];
  const blend=(a,b,q)=>a.map((x,i)=>mix(x,b[i],q));
  function path(p,a,o){
    const h=state().hold71,k=o.kind,d=a?.dir||p.dir,scale=depth(p.y);
    const [u,v,limit,ready]=sockets10[k],heavy=k==='table',seat=k==='chair';
    const phase=a?.prop71;
    const idle=!phase;
    const pace=.5+h.travel/76;
    const walk=(h.walk10||0)*(idle?1:1-ease(0,.085,a.t));
    const bob=Math.sin(pace*TAU*2)*1.4*walk;
    // x,y,turn about the leading hand, hip shift, sink, torso, follow-through
    const rest=[heavy?23:26,(heavy?-64:seat?-63:-60)+bob,ready,-2,heavy?5:2,.067,0];
    const base=[-8,-54,0,0,0,0,0];
    let pos=rest,edge=u,grasp=1,visible=true,supportMix;
    if(phase==='lift'||phase==='put'){
      const taking=phase==='lift',t=a.t;
      const ox=taking?o.x:clamp(p.x+38*d,48,scene.width-48);
      const oy=taking?o.y:p.y;
      const x=(proj(ox,oy)-proj(p.x,p.y))*d,y=oy-p.y-spec[k].h;
      const rim=clamp(27*scale-x,-limit,limit),turn=taking?o.angle*d:0;
      const goal=point([x,y],turn,rim,v);
      const px=goal[0]/scale,py=goal[1]/scale;
      const bend=clamp((py+63)/57,0,1),forward=clamp((px-19)/36,0,1);
      const low=[px,py,turn,2+4*forward,6+15*bend,.13+.6*bend+.31*forward,0];
      if(taking?t+1e-8<a.wind:t+1e-8>=a.wind){
        const q=taking?ease(0,a.wind,t):1-ease(a.wind,a.dur,t);
        pos=blend(base,low,q);visible=false;edge=rim;
        grasp=ease(.51,1,q);
      }else{
        // Start by rocking the loaded rim. Drive up from the knees and
        // catch the weight in the elbows before settling into carry.
        const q=clamp(taking?(t-a.wind)/(a.dur-a.wind):1-t/a.wind,0,1);
        const raise=ease(0,1,q),roll=Math.sin(Math.PI*raise);
        pos=blend(low,rest,raise);edge=mix(rim,u,raise);
        pos[0]+=(heavy?2:3)*roll;
        pos[1]-=(heavy?7:5)*roll;
        pos[2]+=roll*(heavy?.27:.18);
        if(heavy)pos[1]=Math.min(pos[1],py-Math.max(0,Math.sin(pos[2]))*(45-edge)/scale);
        pos[4]+=Math.sin(q*TAU)*(heavy?2.9:1.7);
        pos[6]=roll*.62;
      }
    }else if(!idle){
      const pitch=phase==='throw',r=a.t-a.wind;
      const back=[15,heavy?-72:-77,heavy?-.63:-1.04,-6,7,-.16,-.33];
      const drive=[pitch?47:k==='bench'?45:42,pitch?-68:heavy?-65:seat?-63:-54,
        pitch?(seat?-.69:-.23):seat?-.48:k==='leg'?.06:.113,8,5,.38,1];
      const pull=ease(0,.49*a.wind,a.t),fire=ease(.42*a.wind,a.wind,a.t);
      pos=blend(blend(rest,back,pull),drive,fire);
      if(r>=-1e-8){
        visible=!pitch&&!!state().carry;
        const settle=ease(.049,a.dur-a.wind,r);
        pos=blend(drive,visible?rest:base,settle);
        const follow=ease(0,.055,r)*(1-settle);
        pos[1]+=follow*(pitch?8:3);pos[5]+=.089*follow;
        grasp=visible?1:1-ease(0,.053,r)+ease(.107,.207,r);
        supportMix=visible?1:1-ease(0,.138,r);
      }
    }

    // The far hand steps along the lip, passing its weight to the other
    // hand at the waist. The middle silhouette is the same facing either way.
    const side=h.face10??d;
    const turning=(!phase||phase!=='lift'&&a.t<a.wind)&&abs(side-d)>.00001;
    const pivot=turning?Math.sin(abs(side)*Math.PI*.5):1;
    if(turning){
      const close=1-pivot;
      const at=point([pos[0],pos[1]],pos[2],-edge/scale,-v/scale);
      edge=mix(heavy?-11:-8,edge,pivot);
      pos[2]*=pivot;
      [pos[0],pos[1]]=point([at[0]*pivot,mix(heavy?-36:-40,at[1],pivot*pivot)],pos[2],edge/scale,v/scale);
      pos[3]*=pivot;
      pos[4]+=close*(heavy?6:3);
      pos[5]=mix(.018,pos[5],pivot);
      pos[6]-=close*.29;
    }
  const [x,y,angle,shift,sink,lean,effort]=pos;
    const hand=[x,y],center=point(hand,angle,-edge/scale,-v/scale);
    const spacing=clamp(limit-edge-3,0,heavy?clamp(47-x,13,22):10)/scale;
    const support=point(hand,angle,spacing,0);
    const free=[23,-60];
    return {hand,center,angle,edge,v,scale,support:between(free,support,supportMix??grasp),
      shift,sink,lean,effort,grasp,visible,pace,walk,side10:turning&&side?Math.sign(side):d};
  }
  function release(p,a){
    const r=path(p,{...a,t:a.wind},a.o);
    const dx=proj(p.x+1,p.y)-proj(p.x,p.y);
    return {x:p.x+a.dir*r.center[0]*r.scale/dx,y:p.y,z:-r.center[1]*r.scale,
      angle:r.angle*a.dir,vz:113,vx:a.dir*(a.o.kind==='table'?412:531),fresh10:true,a};
  }
  function bendArm(root,end,back){
    const x=end[0]-root[0],y=end[1]-root[1],len=Math.hypot(x,y)||.01;
    const amount=Math.sqrt(Math.max(0,46*46-len*len*.25));
    const elbow=[root[0]+x*.5-y/len*amount,root[1]+y*.5+x/len*amount];
    if(back){
      // Far elbow folds outside the jacket instead of passing through it.
      const out=clamp((y+25)/58,0,1);
      elbow[0]=mix(elbow[0],root[0]+31,out);
      elbow[1]=mix(elbow[1],root[1]+32,out);
    }
    return {elbow,wrist:between(end,elbow,.21)};
  }
  function palm(b,at,rot,open,far){
    const {c,shape,shade}=b;
    c.save();c.translate(...at);c.rotate(rot);if(far)c.scale(.9,.91);
    const skin=shade(0,-10,1,10,'#ffecb7','#ffb576','#c26236','#7e321f');
    shape([-11,-4,[-7,-11,1,-11,6,-8],[12,-7,13,0,10,6],[8,10,0,10,-6,7],
      [-12,6,-14,-1,-11,-4]],skin,ink,2);
    for(let i=0;i<4;i++){
      const x=-5+i*4.05,v=i===3?2:0,l=(7-v)*open;
      shape([x-2,-3,[x,-6,x+3,-3,x+3,0],[x+3+l*.7,7-v+l,x-2+l*.7,8-v+l],
        [x-3,6,x-3,4,x-2,-3]],shade(x,-4,x,8+l,'#ffe2a8','#ef9152','#b34f2f'),sepia,1.45);
    }
    shape([-9,2,[-12,-4,-6,-10,1,-9],[9,-8,6,-3,1,-3],[-4,-5,-4,1,-9,2]],skin,sepia,1.5);
    c.restore();
  }
  function paint(p,a,o,pose10=null,crate10=null){
    const k=o.kind,r=pose10||path(p,a,o),d=r.side10||a?.dir||p.dir;
    const hips=atlas([2+r.shift,-56+r.sink]);
    const root=(x,y)=>point(hips,r.lean,x-157,y-159);
    const t=clamp((r.hand[0]+6)/36,0,1);
    const shoulder=root(118+22*t,116-4*t),far=root(174,118);
    const fist=atlas(r.hand),other=atlas(r.support);
    const arm=bendArm(shoulder,fist,false),back=bendArm(far,other,true);
    const neck=root(147,89),pitch=r.lean*.53+.13*clamp((r.hand[1]+64)/46,0,1);
    const b=brush(c);
    const feet=side=>{
      if(!r.walk)return [0,0];
      const u=(r.pace+(side>0?.5:0))%1;
      const up=u>.5?Math.sin((u-.5)*TAU):0;
      return [((u<.5?.25-u:ease(.5,1,u)*.5-.25)*76/.415-43*side)*r.walk,up*20*r.walk];
    };
    const bodyPose={hips,angle:r.lean,seat:r.sink*.045,extra:0,d:0,feet,pitch,
      loose:.1*Math.sin(4*live)*(!softMotion)-.23*r.effort,flare:r.effort*.48};
    c.save();c.scale(d,1);c.lineJoin='round';c.lineCap='round';
    const actor=()=>{c.translate(-42,-118);c.scale(80/193,121/291);c.translate(-51,-10)};
    c.save();actor();
    sleeve(b,far,back.elbow,true);
    lower(b,bodyPose);
    c.save();c.translate(...hips);c.rotate(r.lean);c.translate(-157,-159);
    body(b,0);c.restore();
    streamers(b,point(neck,pitch,-23,-34),bodyPose);
    c.save();c.translate(...neck);c.rotate(pitch);c.translate(-147,-89);
    face(b,0,0);c.restore();
    forearm(b,back.elbow,back.wrist,true);
    palm(b,other,r.angle,1-r.grasp,true);
    c.restore();
    if(!softMotion&&a&&['smash','throw'].includes(a.prop71)&&a.t>a.wind*.61&&a.t<a.wind+.1){
      const q=ease(.61,1,a.t/a.wind),fade=1-ease(.01,.1,a.t-a.wind);
      c.save();c.globalAlpha*=q*fade;
      const reach=k==='table'?115:k==='bench'?101:81;
      ribbon(13,-51,reach,-1.59+q*1.59,1.23,6,.79,'#331b16bd');
      ribbon(13,-51,reach-2,-1.56+q*1.59,1.09,2.2,.79,'#ffdb91');c.restore();
    }
    if(crate10)crate10();else if(r.visible){
      c.save();c.translate(...r.center);c.scale(1/r.scale,1/r.scale);
      stallArt71.prop(k,0,0,r.angle,wear(o));c.restore();
    }
    if(r.visible&&k==='table'){
    c.save();actor();c.globalAlpha*=ease(.48,.94,r.grasp);
    forearm(b,back.elbow,back.wrist,true);palm(b,other,r.angle,1-r.grasp,true);
    c.restore();
  }
  c.save();actor();sleeve(b,shoulder,arm.elbow,false);forearm(b,arm.elbow,arm.wrist,false);
    palm(b,fist,r.angle,1-r.grasp,false);
    c.restore();c.restore();
  }
  return {path,release,paint};
})();
function pose(p){
  if(p!==player)return scuffle71.pose(p);
  const a=p.a?.prop71?p.a:null,o=state().carry||a?.o;
  if(!o||p.stun>0)return false;
  furnish10.paint(p,a,o);return true;
}

  return {reset,take,nearby,furnish10,key,act,move,tick,pose,injury,scenery,splinter,drop,grip,smash,spend,wear};
})();
