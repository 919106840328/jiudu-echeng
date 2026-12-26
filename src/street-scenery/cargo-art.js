// All carried poses, warnings and loose contents use the same fixed-step clock.
const streetCargoArt=(()=>{
  // Wet boards, hemp lashings, the warehouse's vermilion diamond and cap.
  const ink='#281f22',edge='#f3c585',red='#a33621';
  function board(x,y,w,h,fill){
    rect(x,y,w,h,ink);rect(x+1.5,y+1.5,w-3,h-3,fill);
    line(x+2,y+2,x+w-2,y+2,edge,1);
    line(x+4,y+h*.63,x+w*.66,y+h*.55,'#542f2490',1.2);
  }
  function rope(x,y,u,v){
    line(x,y,u,v,ink,5);line(x,y,u,v,'#c38b4c',3.3);line(x-1,y,u-1,v,edge,1);
  }
  function seal(type){
    c.save();c.rotate(-.05);poly([0,-15,15,0,0,15,-15,0],ink);
    poly([0,-14,14,0,0,14,-14,0],type==='junk'?'#204874':type==='food'?red:'#725138');
    streetHud.typeH(0,0,type==='food'?'食':type==='junk'?'杂':'石',14,'#ffe8b4','center');c.restore();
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
    if(!b.flight)shadow(0,0,53,9,.48);
    if(b.broken){
      const t=clamp((live-b.hitAt)/.63,0,1);
      if(t<1&&!softMotion){
        c.save();c.globalAlpha=1-t;
        ellipse(0,0,45+55*t,9+12*t,'#c0f1f0',false,2);c.restore();
      }
      c.translate(0,-b.splitZ*(1-easeA2(t*2.7)));
      board(-37,-6,72,8,'#945334');
      for(const d of [-1,1]){
        c.save();c.translate(d*(16+t*26)+b.dir*11*t,-22+21*t-37*4*t*(1-t));
        c.rotate(d*(.27+t*2.7));board(-25,-7,50,13,'#ae6940');c.restore();
      }
      c.translate(-6,-3-62*4*t*(1-t));c.scale(1,1-.6*t);c.rotate(-t*3.4);seal(b.type);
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
    poly([-43,-56,-28,-68,43,-68,43,-10,29,1,-43,1],ink);
    poly([30,-54,41,-64,41,-11,30,-2],'#6c4031');
    poly([-39,-56,-27,-66,40,-66,28,-56],'#deb17a');
    for(let i=0;i<4;i++){
      board(-42,-55+i*13,72,15,['#b86a3b','#99512b','#b87342','#98502b'][i]);
      line(30,-54+i*13,41,-64+i*13,ink,1.6);
    }
    for(const u of [-36,22]){
      board(u-4,-55,9,55,'#895130');
      for(const v of [-50,-6])ellipse(u,v,1.5,1.5,ink);
    }
    for(const x of [-26,13]){
      rope(x,-1,x,-55);rope(x,-55,x+13,-66);
    }
    rope(-41,-29,29,-29);rope(29,-29,42,-39);
    if(b.type==='food'){
      poly([-39,-49,21,-57,30,-40,-34,-31],'#882316');
      line(-37,-46,20,-54,'#ffb569',1.8);
      line(-33,-34,27,-42,'#e78a46',1.4);
      rect(-13,-55,14,54,red);
    }else if(b.type==='junk'){
      poly([-43,-56,-28,-68,43,-68,43,-39,28,-27,12,-42,0,-34,-17,-43,-43,-28],'#163453');
      poly([-42,-55,-28,-65,39,-65,27,-53,7,-46,-22,-48],'#4682a7');
      line(-40,-34,-18,-46,'#a6d9d9',2);line(13,-46,27,-32,'#a6d9d9',2);
      rope(-25,-55,-25,-29);rope(14,-55,14,-29);
    }
    c.save();c.translate(-6,-29);seal(b.type);c.restore();
  }

  // Frames are registered to the grappling hand in hold23. Grip the top
  // lashing in front of the chest, then clear the head only during the throw.
  const catchBox=[[0,57,0,0],[6,57,0,0],[8,56,4,-.055],[10,60,12,-.07],[12,66,17,0]];
  const shoulder=[[0,66,17,0],[3,61,23,-.07],[5,46,57,-.06],[7,32,89,.03],
    [9,5,106,.02],[10,0,107,0],[12,17,100,0]];
  const slam=[[0,66,17,0],[.28,56,24,-.1],[.63,31,76,-.07],[.83,27,83,0],[1,30,58,.04]];
  function pose(f){
    const b=f.cargo,a=b.action,hero=f===player;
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
  return {draw,pose,ground,layer};
})();
