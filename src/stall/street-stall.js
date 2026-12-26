// Own only the physical stall for this adventure. The normal scene owns
// its crowd, doors, traffic schedule, rewards, progression and save data.
const streetStall=(()=>{
  const board=board71,table=table71;
  const nearTable=(x,y)=>Math.abs(x-table.x)<=table.w+6&&Math.abs(y-table.y)<=35;
  const edgeX=x=>clamp(x,table.x-table.w,table.x+table.w);
  const nearBoard=x=>Math.abs(x-board.x)<=board.w;
  let s=null;
  function leave(){
    if(!s||zone!=='street')return;
    if(s.carry)furniture71.drop(player);
    for(const f of foes){
      scuffle71.interrupt(f);
      f.crash71=f.impact71=null;
    }
    for(const b of s.thrown)reward(b.a);
    s.thrown=[];s.contact=s.follow=null;
  }
  function enter(dest,reset){
    if(reset)s=null;
    if(dest!=='street'||s)return;
    s={board:0,table:false,events:[],aiEvents:[],carEvents:[],follow:null,contact:null};
    furniture71.reset(s);stallArt71.reset();
  }
  function event(kind,f,prop){
    if(s.events.length>=32)s.events.shift();
    s.events.push({kind,time:live,id:f?.id,x:f?.x,y:f?.y,z:f?.z,prop:prop||f?.a?.o?.kind||f?.kind});
    if(kind!=='cab'||f.dying||f.hp<=0)return;
    const d=-vehicle.d,gap=(f.x-player.x)*d;
    s.follow={f,until:live+.86,d};
    if(gap>0&&Math.abs(player.y-f.y)<31){
      f.vx=-d*Math.min(abs(f.vx),Math.max(0,gap-51)*6.6);
      s.contact={...s.follow};
    }
  }
  function tick(dt){
    if(s.follow&&(live>=s.follow.until||s.follow.f.dying))s.follow=null;
    stallArt71.tick(dt);
    furniture71.tick(dt);
    // Test the whole striking segment, including a hand already over the
    // near rim. A grab attempt, dodge or ranged wind-up cannot shake a bowl.
    const a=player.a;
    if(a?.base>0&&!a.ranged&&a.kind!=='grab'&&a.kind!=='wave'&&
       a.t>=a.wind&&a.t<a.wind+.109/(a.rate||1)&&player.z<33){
      rattle(a,a.reach,a.dir);
      if(a.leg||a.heavyA||a.rush||a.qi)wreck71.melee(a,player.x,player.y,a.reach,1);
    }
  }
  function rattle(a,reach,d){
    if(s.table||s.tableAway||a.rattle71||!reach||!d)return;
    const gap=(table.x-player.x)*d;
    if(gap<8-table.w||gap>reach+table.w||Math.abs(player.y-table.y)>35)return;
    const x=edgeX(player.x+d*Math.min(reach,Math.max(8,gap)));
    a.rattle71=true;s.tapAt=live;
    stallArt71.impact('tap',x,table.y,d);
    cue23('wood',.19,1.3);
    tone(1020,.085,'sine',.085,842);tone(1450,.11,'sine',.056,1124,.057);
  }
  function foeStep(f,p,dt){
    // Do not let a bench swing connect through an opaque bus.
    if(trafficLife.covered(f)||trafficLife.covered(p))scuffle71.interrupt(f);
    else if(scuffle71.step(f,p,dt))return;
    trafficLife.stepEnemy(f,p,dt);
    const v=s.contact;
    if(v?.f===f&&f.vx*v.d<0&&(f.x-p.x)*v.d<=51){
      f.x=p.x+51*v.d;f.vx=0;
    }
    if(f.crash71){
      if(s.table||s.tableAway||live>f.crash71.until||f.held||f.embed||f.flight||f.stun<=0)f.crash71=null;
      else if(nearTable(f.x,f.y)&&f.z<48&&f.vz<=90)collapse(f,f.crash71.d);
    }
  }
  function pitch(a,f){
    a.street71=true;a.attack.thrownId=f.id;
    if(!a.back)a.y=player.y;
    if(a.back){
      // Movement consumed by a throw must be released before it can enter a doorway.
      if(down.KeyW)streetLatch='W';
      if(s.board<2&&nearBoard(a.endX)&&player.y<=scene.min+108&&Math.abs(a.endY-board.y)<25){
        a.wall='后景';a.endY=board.y;a.stall71=true;
        a.endX=clamp(a.endX,board.x-51,board.x+51);
      }
    }else if(a.d<0&&down.KeyA)streetLatch='A';
    else if(a.d>0&&down.KeyD)streetLatch='D';
  }
  function faceGrab(p,m){
    // A direction rolled in after L is often the intended throw. Prefer
    // a valid new target, otherwise finish reaching for the original one.
    const f=m.front71;
    if(f&&!targetA()&&Math.abs(f.x-p.x)<=grappleState.reach+12&&Math.abs(f.y-p.y)<=33)
      p.dir=Math.sign(f.x-p.x)||p.dir;
  }
  function reach(p){
    if(targetA())return;
    const f=foes.find(f=>!f.dying&&!f.boss&&!f.held&&!f.flight&&!f.embed&&f.z<12&&
      f.knock<=0&&!(live<f.safeCatch)&&(f.x-p.x)*p.dir>0&&
      Math.abs(f.x-p.x)<=grappleState.reach+12&&Math.abs(f.y-p.y)<=33);
    if(!f)return;
    p.x+=p.dir*clamp(Math.abs(f.x-p.x)-grappleState.reach,0,3);
    p.y+=clamp(f.y-p.y,-1,1);
  }
  function tableContact(f,a){
    // The top sits 49–61 px above the feet. Stop the descending body on
    // contact, before the original endpoint, and use the normal throw hit.
    if(s.table||s.tableAway||a.wall||a.pop||a.q<.5||!nearTable(f.x,f.y)||f.z>43)return false;
    a.table71=true;
    return true;
  }
  function slam(f,d){
    if(!f.dying){
      f.vz=-82;f.vx*=.66;
      bruise21(f,null,d,true);
    }
    collapse(f,d);
  }
  function pin(f,a){
    if(!a.stall71||s.board===2)return;
    s.board=1;s.boardHit=f.x;f.crater.stall71=true;f.crater.wood=true;
    // The board is shorter than the masonry under the awning.
    f.z=f.crater.z=15;
    stallArt71.impact('board',f.x,f.y,a.d);
    event('pin',f);
  }
  function breakPin(f){
    if(!f.crater?.stall71||s.board!==1)return;
    s.board=2;s.boardHit=f.x;stallArt71.impact('break',f.x,f.y,f.crater.dir);
    event('break',f);
  }
  function collapse(f,dir){
    if(s.table||s.tableAway)return;
    s.table=true; f.crash71=null;
    furniture71.splinter(dir);
    const x=edgeX(f.x);
    stallArt71.impact('table',x,table.y,dir);
    event('table',f);
    cue23('wood',.77,.75);noiseLayer(.145,1360,.23);tone(115,.22,'triangle',.31,29);
    cue23('wood',.38,.59,.19);
    for(let j=0;j<3;j++)tone(1050+j*312,.108,'sine',.068,720+j*179,.13+j*.055);
    burst(x,table.y-49,'#ffc576',14,144);freeze=Math.max(freeze,6.9/60);
    if(!softMotion)kickCam(dir,6.4,.15);
  }
  function hit(f,a,force,up,kd,dir){
    scuffle71.interrupt(f);
    if(!a)return;
    f.impact71=a;
    if(s.follow?.f===f && live<=s.follow.until && a.thrownId==null && !a.indirect&&!f.held){
      s.follow=null;event('catch',f);tone(647,.17,'sine',.10,955);
      if(s.contact)s.contact.until=Math.max(s.contact.until,live+.34);
    }
    if(a.beat)rattle(a,68,dir);
    if(f.held||f.embed||a.wall||a.wallBreak||s.table||s.tableAway||a.thrownId===f.id)return;
    if(kd||force>=196||a.dropKick||a.airCatch||a.rush){
      f.crash71={d:dir,until:live+.68};
      if(nearTable(f.x,f.y)&&f.z<=54)collapse(f,dir);
    }
  }
  function pursue(p,a){
    const f=s.follow?.f;
    if(!f||p.z||!a.normal||a.leg||a.rush||a.approach||a.dir!==s.follow.d||f.dying||f.held||f.flight)return;
    const gap=(f.x-p.x)*a.dir;
    if(gap<0||gap>134||Math.abs(p.y-f.y)>31)return;
    a.landStep=clamp(gap-77,0,36);
    a.width=Math.max(a.width,31);
  }
  function spacing(p,beforeX){
    wreck71.approach(p,beforeX);
    cab71.brace(p,beforeX);
    const v=s.contact;
    if(!v)return;
    if(live>v.until||v.f.dying||v.f.held||p.z>1||p.stun>0||Math.abs(p.y-v.f.y)>29){
      s.contact=null;return;
    }
    if((p.x-beforeX)*v.d>0)p.x=v.d*Math.max(beforeX*v.d,Math.min(p.x*v.d,v.f.x*v.d-51));
  }
  function scenery(stack){
    wreck71.scenery(stack);
    furniture71.scenery(stack);
    if(!s.tableAway){
      const wear=furniture71.wear(s.props.find(o=>o.kind==='table'));
      stack.push([table.y-12,()=>stallArt71.table(s.table,wear)]);
    }
    stack.push([scene.min-1,()=>stallArt71.board(s.board,s.boardHit)]);
  }
  return {get active(){return !!s&&zone==='street'&&phase==='street'&&!dojo&&!schoolPracticing()},
    get state(){return s},enter,leave,event,tick,foeStep,spacing,scenery,
    hit,pitch,tableContact,slam,pursue,faceGrab,reach,pin,breakPin,collapse};
})();
