// All carried poses, warnings and loose contents use the same fixed-step clock.
const streetCargoArt=(()=>{
  // Read cargo from the material and binding at a glance, even mid-throw.
  const ink='#281f22',edge='#f3c585';
  function board(x,y,w,h,fill){
    rect(x,y,w,h,ink);rect(x+1.5,y+1.5,w-3,h-3,fill);
    line(x+2,y+2,x+w-2,y+2,edge,1);
    line(x+4,y+h*.63,x+w*.66,y+h*.55,'#542f2490',1.2);
  }
  // Use slices of this very lid and its sides for the impact. A woven
  // food carrier leaves wicker and red ties, not a pile of red signs.
  function piece(b,left,top,w,h,x,y,angle) {
    c.save();c.translate(x,y);c.rotate(angle);
    c.beginPath();c.rect(-w/2,-h/2,w,h);c.clip();
    laneArt.paint(c,b.type,-left-w/2,-top-h/2,92,67);
    c.restore();
  }
  function draw(b){
    c.save();c.translate(proj(b.x,b.y),sightY(b.y));
    const scale=depth(b.y);c.scale(scale,scale);
    // Two scraped tracks stay where the skids passed, even after a hit.
    const trail=b.flight?0:(proj(b.start,b.y)-proj(b.x,b.y))/scale;
    if(abs(trail)>4)for(const y of [-8,-1]){
      line(trail,y,0,y,'#14313673',3);
      line(trail,y-1,0,y-1,'#c7e9dc99',.95);
    }
    if(!b.flight){if(!b.broken)laneArt.ground(c,b.type,0,0,92,66,.26);shadow(0,0,50,8,.45)}
    if(b.broken){
      const t=clamp((live-b.hitAt)/.63,0,1);
      if(t<1&&!softMotion){
        c.save();c.globalAlpha=1-t;
        ellipse(0,0,45+55*t,9+12*t,'#c0f1f0',false,2);c.restore();
      }
      c.translate(0,-b.splitZ*(1-easeA2(t*2.7)));
      piece(b,13,54,66,11,0,-5,-.035);
      for(const d of [-1,1]){
        c.save();c.translate(d*(16+t*26)+b.dir*11*t,-22+21*t-37*4*t*(1-t));
        piece(b,d<0?8:35,d<0?21:39,48,13,0,0,d*(.27+t*2.7));c.restore();
      }
      piece(b,22,4,47,12,-6,-3-62*4*t*(1-t),-t*3.22);
      c.restore();return;
    }
    if(b.flight){
      const a=b.flight;
      const spin=a.free?(a.d?a.d*a.q*2.9:a.dy*a.q*.45):a.dy?a.age*.9*a.dx:a.age*6*a.dir;
      c.translate(0,-a.z-33);c.rotate(spin);c.translate(0,33);
    }
    if(!b.flight&&player.stand!==b&&[player,...foes].some(f=>f.y<b.y&&b.y-f.y<74&&abs(f.x-b.x)<78))c.globalAlpha=.48;
    const strain=b.pushing&&!softMotion?Math.sin(live*20):0;
    c.rotate(b.d*strain*.023);paint(b);c.restore();
  }
  function paint(b){
    laneArt.paint(c,b.type,-46,-65,92,67);
  }

  // Frames are registered to the grappling hand in hold23. Grip the top
  // lashing in front of the chest, then clear the head only during the throw.
  const catchBox=[[0,57,0,0],[6,57,0,0],[8,56,4,-.055],[10,60,12,-.07],[12,66,17,0]];
  const shoulder=[[0,66,17,0],[3,61,23,-.07],[5,46,57,-.06],[7,32,89,.03],
    [9,5,106,.02],[10,0,107,0],[12,17,100,0]];
  const slam=[[0,66,17,0],[.28,56,24,-.1],[.63,31,76,-.07],[.83,27,83,0],[1,30,58,.04]];

  function sideBox(f,b,a,end){
    const scale=depth(f.y),pace=.5+(b?.travel||0)/76,beat=(live-(b?.at??live))*60;
    const tilt=(b?.moving&&!softMotion)?Math.sin(pace*TAU)*.035:0;
    const lower=a?.started&&a.kind==='lower', swing=end||a?.started&&!lower;
    const q=end?1:a?.started?clamp((live-a.at)/a.wind,0,1):0;
    const phase=lower?1-q:clamp(beat/17,0,1),lift=easeA2((phase-.39)/.61);
    const hand=easeA2(phase/.4),cradle=lower?lift:1;
    const hit=end?.smash||a?.kind==='smash',d=end?.dir||f.dir;
    let x=64,y=-16,z=tilt,lean=.073,dip=4,move=-1,effort=.05,nx=-36,ny=-51,grasp=1;
    const angle=Math.sin(Math.PI*lift),fwd=(p,u,v)=>mix(p,u,easeA2(v));
    if(swing){
      const [bx,by,r,torso,seat,hip,wx,wy,flare]=curve21(hit?
        [[0,64,-16,0,.073,4,-1,-36,-51,0],[.23,60,-18,-.097,.14,10,-3,-35,-47,-.1],
         [.61,52,-55,-.17,-.14,1,-6,-33,-36,-.2],[.8,51,-69,-.01,-.04,0,-1,-31,-28,.27],
         [1,30,-58,0,.29,8,8,-15,-20,1]]:
        [[0,64,-16,0,.073,4,-1,-36,-51,0],[.22,58,-19,-.064,.16,10,-2,-35,-45,-.18],
         [.49,53,-56,.035,.04,3,-5,-32,-22,0],[.69,38,-86,-.075,-.21,0,-8,-23,-8,.32],
         [.81,13,-110,-.065,-.22,2,-7,-13,-2,.45],[1,17,-110,0,.135,8,2,-14,-2,1]],q);
      [x,y,z,lean,dip,move,nx,ny,effort]=[bx,by,r,torso,seat,hip,wx,wy,flare];
    }else if(phase<1){
      const start=lower?57:(proj(b.x,b.y)-proj(f.x,f.y))*d/scale;
      const base=lower?0:(b.y-f.y)/scale;
      x=mix(start,x,lift);y=mix(base,y,lift)-5*angle;
      z-=.109*angle;
      nx=mix(clamp(26-start,-37,20),-36,lift);
      ny=mix(-46,-51,lift);
      const stretch=hand*(1-lift);
      lean=.07*lift+(.29+clamp((base+7)/90,0,.28))*stretch;
      dip=4*lift+(12+clamp(base*.48,-7,14))*stretch;
      move=4*stretch-lift;grasp=hand;
    }
    const size=b?mix(depth(b.y)/scale,1,lift):1;
    const pin=(u,v)=>[x+(u*Math.cos(z)-v*Math.sin(z))*size,y+(v*Math.cos(z)+u*Math.sin(z))*size];
    const grip=pin(nx,ny),other=pin(Math.min(nx+18,29),ny-3);
    let arm=[mix(-9,grip[0],grasp),mix(-54,grip[1],grasp)],support=[mix(24,other[0],grasp),mix(-66,other[1],grasp)];
    if(end){
      const age=live-end.at,w=easeA2((age-.022)/.169);
      const drive=Math.sin(w*Math.PI);
      move=mix(move,0,w);dip=mix(dip,0,w)+drive*4;lean=mix(lean,0,w)+drive*.17;
      arm=[mix(arm[0],-9,w)+24*drive,mix(arm[1],-54,w)-drive*2];
      support=[mix(support[0],24,w)+22*drive,mix(support[1],-66,w)-drive*3];
      grasp=w;effort=1-w;
    }
    const state={hand:arm,support,shift:move,sink:dip,angle:z,lean,effort,grasp,visible:false,
      pace,walk:b?.moving&&!swing?1:0};
    const render=()=>{
      c.save();c.translate(x,y);c.rotate(z);c.scale(size*d,size);paint(b);c.restore();
    };
    const behind=b&&b.y<f.y-12&&lift<.6;
    if(behind){c.save();c.scale(d,1);render();c.restore()}
    furniture71.furnish10.paint(f,{dir:d},{kind:'box'},state,b&&!behind?render:null);
    return true;
  }
  function follow10(f){
    const e=f.afterBox10;
    if(!e||f!==player||live-e.at>.19||f.a||f.cargo||f.z>0||f.stun>0||adventureGrip.grip||f.dir!==e.dir)return false;
    return sideBox(f,null,null,e);
  }
  function pose(f){
    const b=f.cargo,a=b.action,hero=f===player;
  if(hero&&!b.faceY&&!(a?.started&&a.dy)&&(b.side??f.dir)*f.dir>.8)return sideBox(f,b,a);
    const acting=a?.started,lowering=acting&&a.kind==='lower';
    const q=acting?clamp((live-a.at)/a.wind,0,1):0;
    const span=hero?streetCargo.liftTime*60:22;
    const n=lowering?span*(1-q):clamp((live-b.at)*60,0,span);
    const bob=f.walking?Math.sin(f.walk)*1.8:0;
    const scale=depth(f.y),pull=easeA2((n-5)/(span-5));
    const fromX=lowering?57:(proj(b.x,b.y)-proj(f.x,f.y))*f.dir/scale;
    const fromH=lowering?0:(f.y-b.y)/scale;
    let x,h,tilt,grip;
    c.save();c.scale(f.dir,1);
    if(hero){
      const crossing=!b.faceY&&n>=span&&b.side*f.dir<.8&&(!a||!a.dy&&q<=.25);
      const aligned=acting&&a.dy===b.faceY&&(a.kind==='smash'||q<.5||b.faceY<0);
      if(crossing||(b.faceY&&(!acting||lowering||aligned))){
        streetCarry.box(b,paint,shoulder);c.restore();return true;
      }
      const side=(b.side??f.dir)*f.dir;
      [x,h,tilt]=curve21(catchBox,n);
      x+=(fromX-57)*(1-pull);h+=fromH*(1-pull);
      if(acting&&a.kind==='hurl'){
        turn22(f);
        const frame=q*action21.toss.release;
        [x,h,tilt]=curve21(shoulder,frame);
        if(a.dy>0){
          // Gather in front of the chest before the palms turn outward.
          x=mix(x,a.dx?16:0,easeA2((frame-4)/4));
        }else if(!a.dx)x*=1-easeA2((frame-7)/5);
      }else if(acting&&a.kind==='smash'){
        if(q<.25)paintHold23(0,0);
        else if(q<.48)link22(0);
        else if(q<.75)link22(2);
        else link22(5);
        [x,h,tilt]=curve21(slam,q);
      }else if(n<3)link22(0);
      else if(n<10)hero22(1,clamp(9+(fromX-57)*(1-pull)*.6,-5,20));
      else{
        const step=(b.travel||0)/18;
        const frame=b.moving?8+Math.floor(step)%4:0;
        const offset=b.moving?2.1*Math.sin(Math.PI*step):0;
        const k=hold23[frame];
        x+=((k[7]-k[4])*k[6]-41+offset)*pull;
        paintHold23(frame,offset);
        if(side>.8)grip={frame,offset};
      }
      if(acting&&a.kind==='hurl'&&a.dy===b.faceY&&b.faceY){
        x=a.dx?17:0;
      }else x*=side;
    }else{
      const row={paper:0,stick:1,shade:2}[f.kind],rise=easeA2((n-6)/14);
      const dip=Math.sin(n*Math.PI/22);
      c.save();c.rotate(.14*dip);
      stamp('masks',row*4+(q>.82?2:f.walking&&bob>0?1:0),actorHeight[f.kind]/[254,271,273][row],1,7);
      c.restore();
      x=mix(fromX,40,rise)+16*easeA2((q-.6)/.4);
      h=mix(fromH,22+q*19,rise)-bob;tilt=-.08*dip;
    }
    if(n<span)shadow(x,-fromH*(1-pull),45,7,.4*(1-pull));
    c.save();c.translate(x,-h);c.rotate(tilt);
    const size=mix(depth(b.y)/scale,hero?1:.86,pull);
    c.scale(size*f.dir,size);paint(b);c.scale(f.dir,1);
    if(!hero&&n>8){
      limbA2(-44,-8,-25,-5,5,'#4e3431','#c28c58');
      ellipse(-25,-6,5,4,'#e4b979');
      if(a)pool(10,-45,6+q*15,'#ffbb57');
    }
    c.restore();
    // Occlude the box with the actual wrapped wrist from the same drawing.
    if(grip){
      c.beginPath();c.rect(20,-91,42,37);c.clip();
      paintHold23(grip.frame,grip.offset);
    }
    c.restore();return true;
  }
  function ground(){
    // Cast the moving shadow under the fighters. Two short wet brush marks
    // show depth travel even when a high throw overlaps the thrower.
    for(const b of boxes){
      const a=b.flight;if(!a)continue;
      const x=proj(b.x,b.y),y=sightY(b.y),w=depth(b.y)*(53-a.z*.1);
      shadow(x,y,w,9,.48-a.z*.002);
      if(!softMotion&&a.dy){
        const dx=(proj(a.originX,a.originY)-x)*.36,dy=(a.originY-b.y)*.36;
        for(const d of [-1,1]){
          const u=x+d*w*.73;
          line(u+dx,y+dy,u,y,'#1b39389c',3);
          line(u+dx*.74,y+dy*.74,u,y,'#b3dfdbbb',1.3);
        }
      }
    }
    for(const f of foes){
      const a=f.cargo?.action;if(!a)continue;
      const q=clamp(1-(a.until-live)/a.wind,0,1),slam=a.kind==='smash';
      const w=slam?120:377,r=slam?39:28;
      c.save();c.translate(proj(f.x,f.y),sightY(f.y));c.scale(a.dir,1);
      poly([0,-r,w-18,-r,w,0,w-18,r,0,r],'#92281362');
      for(const d of [-1,1]){
        line(1,d*r,w-18,d*r,'#ee8350',1.5);
        line(w-18,d*r,w,0,'#ffd392',1.8);
      }
      line(0,0,q*w,0,q>.75?'#fff5b4':'#ffb562',2.1);
      c.restore();
    }
    for(const s of streetScenery.state.spills){
      const t=live-s.at,q=clamp(t/.39,0,1);
      c.save();c.translate(proj(s.x,s.y),sightY(s.y));c.globalAlpha=clamp((2.8-t)*4,0,1);
      ellipse(0,0,94,34,'#73452365');
      for(let i=0;i<11;i++){
        const d=i%2?1:-1;
        c.save();c.translate(d*q*(17+i*7),Math.sin(i*2.35)*24-39*4*q*(1-q)-s.z*(1-easeA2(q*1.6)));
        c.rotate(i+q*5*d);
        board(-10,-5,20,10,'#b66a36');
        for(const x of [-7,6]){rect(x,-7,4,14,ink);rect(x,-6,3,11,'#6895ab')}
        c.restore();
      }
      c.restore();
    }
  }
  function meal(o){
    const food=o.kind==='noodles',q=clamp((live-o.at)/.36,0,1);
    c.save();c.translate(proj(o.x,o.y),sightY(o.y));
    shadow(0,1,24,6,.45);
    c.translate((food?1:-1)*47*(1-q),-22-52*q*(1-q)*4-o.z*(1-easeA2(q))+(softMotion?0:2*Math.sin(live*6)));
    const color=food?'#ffbf57':'#7ef2e9';
    pool(0,0,36,color);ellipse(0,0,20,20,'#162629dd');ellipse(0,0,20,20,color,false,1.6);
    journalUI.dish(c,food?0:2,-22,-22,44,44);
    c.restore();
  }
  function layer(stack){
    for(const b of boxes)if(!b.carrier)stack.push([b.y+(b.flight?3:player.stand===b?-24:0),()=>draw(b)]);
    for(const o of streetScenery.state.supplies)if(!o.taken)stack.push([o.y+3,()=>meal(o)]);
  }
  return {draw,pose,ground,layer,follow10};
})();
