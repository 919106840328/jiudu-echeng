// A street fighter can reach for the same seat as Shen Yan. The reach
// reserves nothing. Both actors must still be close when a pickup resolves.
const scuffle71=(()=>{
  function mark(f,kind,o=f.weapon71){
    if(streetStall.state.aiEvents.length>=24)streetStall.state.aiEvents.shift();
    streetStall.state.aiEvents.push({kind,id:f.id,time:live,x:f.x,y:f.y,prop:o?.kind});
  }
  function change(f,kind,fields={}){
    f.tactic71={kind,t:0,...fields};
    return f.tactic71;
  }
  function interrupt(f){
    if(!f.tactic71&&!f.weapon71)return;
    const o=f.weapon71;
    if(o){
      o.x=clamp(f.x+37*f.dir,42,scene.width-42);o.y=f.y;o.angle=0;
      streetStall.state.props.push(o);mark(f,'drop');cue23('wood',.36,.94);
      f.weapon71=null;
    }
    f.tactic71=null;f.retry71=live+2.6;
  }
  function seat(f){
    let best,cost=Infinity;
    for(const o of streetStall.state.props){
      if(o.kind!=='bench'&&o.kind!=='chair')continue;
      const dx=abs(o.x-f.x),dy=abs(o.y-f.y);
      if(dx>220||dy>58)continue;
      const score=dx+dy*1.35+(o.kind==='chair'?142:0);
      if(score<cost){best=o;cost=score}
    }
    return best;
  }
  function move(f,x,y,speed,dt){
    const dx=x-f.x,dy=y-f.y,d=Math.hypot(dx,dy*1.21);
    if(d<1)return;
    const q=Math.min(1,speed*dt/d);
    f.x=clamp(f.x+dx*q,26,scene.width-26);
    f.y=clamp(f.y+dy*q,scene.min,502);
    f.walking=true;f.walk+=dt*speed*.105;
  }
  function retreat(f,v,dt){
    let a=f.tactic71;
    if(a?.kind!=='flee'){
      interrupt(f);f.a=null;f.vx=0;
      const side=f.x<v.x+44*v.d?-1:1;
      // The near lane has no room for an escape towards the bottom edge.
      const across=v.y+74>502?-1:v.y-74<scene.min?1:
        abs(f.y-v.y)<10?(f.kind==='stick'?-1:1):Math.sign(f.y-v.y);
      // Take the short way across the lane, peeling toward the nearer end.
      a=change(f,'flee',{x:clamp(f.x+side*52,28,scene.width-28),
        y:clamp(v.y+across*88,scene.min,498),side});
      mark(f,'flee');cue23('cloth',.22,1.27);
    }
    if(a.t<.12){f.dir=-a.side;return}
    if(!a.safe){
      f.dir=a.side;
      move(f,a.x,a.y,201,dt);
      if(!wreck71.risk(v,f,18)){a.safe=true;mark(f,'safe')}
    }else{
      f.dir=-a.side;
      if(wreck71.risk(v,f,8))a.safe=false;
    }
  }
  function swing(f,p){
    const o=f.weapon71,range=o.kind==='bench'?111:97;
    const dx=(p.x-f.x)*f.dir;
    const lands=dx>=-4&&dx<=range&&abs(p.y-f.y)<=27&&p.z<54;
    mark(f,lands?'swing':'miss');
    if(lands){
      hurtP(o.kind==='bench'?17:14,f.x,false,f.streetTier);
      cue23('wood',.6,.81);freeze=Math.max(freeze,.065);
      burst(p.x,p.y-52,'#f5cb89',7,94);
    }else{
      dust(f.x+f.dir*(range-12),f.y,f.dir,'#c39d77',5);
      cue23('wood',.26,.68);
    }
    // A missed swing hits the pavement. A fight cannot loop on one seat.
    if(furniture71.spend(o,f.x+f.dir*(range-26),f.y,f.dir)){
      furniture71.smash(o,f.x+f.dir*(range-26),f.y,f.dir);
      f.weapon71=null;
    }
    change(f,'recover');f.cd=.9;
  }
  function step(f,p,dt){
    if(f.spar||f.schoolDummy||f.boss)return false;
    if(f.dying||f.held||f.flight||f.embed||f.knock>0||f.stun>0||f.z>0||f.hp<=0){
      interrupt(f);return false;
    }
    const s=streetStall.state,fire=vehicle?.phase71==='burn';
    const flee=f.tactic71?.kind==='flee';
    if(fire&&(flee||wreck71.risk(vehicle,f,16))){
      tickRecoil21(f,dt);physics(f,dt);
      if(flee)f.tactic71.t+=dt;
      retreat(f,vehicle,dt);return true;
    }
    if(flee){interrupt(f);f.cd=Math.max(f.cd,.38)}
    if(f.kind!=='paper'||f.a||f.exit21||f.rank==='elite')return false;
    let a=f.tactic71;
    if(!a){
      if(live<2.25||fire||live<f.retry71||f.hp<f.max&&abs(p.x-f.x)<105)return false;
      const o=seat(f);
      if(!o)return false;
      a=change(f,'seek',{o,side:o.x<f.x?-1:1});
    }
    if(a.o&&!streetStall.state.props.includes(a.o)){interrupt(f);return false}
    tickRecoil21(f,dt);physics(f,dt);a.t+=dt;
    switch(a.kind){
      case 'seek':{
        f.dir=a.side;
        const x=a.o.x-a.side*34;
        move(f,x,a.o.y,139,dt);
        if(abs(f.x-x)<3&&abs(f.y-a.o.y)<3)change(f,'lift',{o:a.o});
        else if(a.t>2.1)interrupt(f);
        break;
      }
      case 'lift':
        if(a.t>=.29){
          if(abs(f.x-a.o.x)>46||abs(f.y-a.o.y)>18){interrupt(f);break}
          s.props.splice(s.props.indexOf(a.o),1);f.weapon71=a.o;
          mark(f,'take');cue23('wood',.37,1.04);change(f,'carry');
        }
        break;
      case 'carry':{
        f.dir=p.x<f.x?-1:1;
        if(a.t<.15)break;
        if(abs(p.x-f.x)<48&&abs(p.y-f.y)<=20&&a.t<.51){
          move(f,p.x-f.dir*55,p.y,99,dt);
        }else if(abs(p.x-f.x)<=86&&abs(p.y-f.y)<=20){
          change(f,'wind');mark(f,'wind');cue23('cloth',.5,.72);
        }else move(f,p.x-f.dir*Math.min(69,abs(p.x-f.x)),p.y,121,dt);
        break;
      }
      case 'wind':
        // Facing and row are locked throughout the tell and the strike.
        if(a.t>=.62)swing(f,p);
        else if(!a.swish&&a.t>.49){a.swish=true;cue23('swing',.54,.78)}
        break;
      case 'recover':
        if(a.t>=.61){
          if(f.weapon71)change(f,'carry');
          else interrupt(f);
        }
        break;
    }
    return true;
  }
  function pose(f){
    const a=f.tactic71;
    if(!a||f.stun>0||f.held||f.dying||f.flight)return false;
    const wind=a.kind==='wind',finish=a.kind==='recover',reach=a.kind==='lift';
    if(!f.weapon71&&!reach&&!(finish&&a.t<.26))return false;
    c.save();c.scale(f.dir,1);
    if(reach||a.kind==='carry'&&a.t<.065){
      const draw=()=>stamp('duel',0,99/249,1,7);
      draw();
      if(f.weapon71)furniture71.grip(f.weapon71,36,-21,-.19,draw);
    }else if(wind||finish&&a.t<.34){
      const q=wind?clamp(a.t/.62,0,1):1;
      const down=finish?1-easeA2((a.t-.115)/.22):easeA2((q-.8)/.2);
      const high=wind?easeA2(q/.47):0;
      if(wind){
        const r=f.weapon71.kind==='bench'?55:48;
        ellipse(r,0,r,13,'#c04d2545');ellipse(r,0,r*q,11*q,'#ffd67858');
      }
      // Plant both feet. Pivot just the forward sleeve from the punch cel.
      const draw=()=>stamp('masks',2,99/254,1,7);
      c.save();c.beginPath();c.rect(-67,-119,91,124);c.rect(24,-59,46,64);c.clip();draw();c.restore();
      c.save();c.translate(22,-68);c.rotate(-.83*high*(1-down)+.64*down);c.translate(-22,68);
      c.save();c.beginPath();c.rect(20,-76,45,16);c.clip();draw();c.restore();
      if(f.weapon71)furniture71.grip(f.weapon71,49,-69,-.39-.22*high,draw);
      c.restore();
      if(!softMotion&&(wind&&q>.84||finish&&a.t<.12))
        ribbon(17,-56,78,-1.23+down*1.54,1.21,4,.83,'#ffd49b');
    }else{
      const cycle=Math.sin(f.walk),run=f.walking&&cycle>-.67;
      const far=run&&cycle>.53;
      const draw=()=>stamp(far?'duel':'masks',run?1:0,99/(far?249:254),1,7);
      draw();
      if(f.weapon71)furniture71.grip(f.weapon71,far?35:run?39:23,far?-70:run?-60:-45,-.32,draw);
    }
    c.restore();return true;
  }
  return {step,interrupt,pose};
})();
