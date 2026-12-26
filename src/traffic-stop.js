// 江汉关一站。门的位置按 traffic 图集里朝左行驶的两扇门定位。
const trafficStop=(()=>{
  const curb=451,front=curb-100,rear=curb+27,braking=152,dwell=4.5;
  const phase=(n,a,b)=>clamp((n-a)/(b-a),0,1);
  function setup(first){
    return {phase:'approach',first,start:live,time:0,door:0,boarded:0,alighted:0,waiting:first,
      joined:false,aboard:new Set(),ground:new Set(),people:[]};
  }
  function drive(v,stop,dt){
    if(stop.phase==='approach'&&v.x<=curb+braking){
      stop.phase='brake';stop.distance=v.x-curb;
      noiseLayer(.32,1300,.055,0,'highpass');
    }
    if(stop.phase==='brake'){
      // Uniform deceleration, exactly zero at the same stop every trip.
      stop.time+=dt;
      const t=clamp(stop.time*v.v/(2*stop.distance),0,1);
      v.x=curb+stop.distance*(1-t)**2;v.speed=v.v*(1-t);
      if(t===1){
        stop.phase='doors';stop.time=0;stop.at=live;
        noiseLayer(.43,1650,.11,0,'highpass');
        tone(669,.19,'sine',.085,591);
      }
    }else if(stop.phase==='doors'){
      const t=stop.time+=dt;
      stop.door=easeA2(Math.min(phase(t,0,.4),1-phase(t,dwell-.48,dwell-.1)));
      if(t>=dwell-.68&&!stop.closing){
        stop.closing=true;
        tone(762,.135,'sine',.1);tone(762,.135,'sine',.1,762,.23);
        noiseLayer(.32,1050,.085,.18,'highpass');
      }
      if(t>=dwell){
        stop.phase='depart';stop.door=0;
        tone(68,.64,'triangle',.17,125);
      }
    }else{
      if(stop.phase==='depart')v.speed=Math.min(v.v,v.speed+dt*345);
      v.x-=v.speed*dt;
    }
  }

  // Waiting passengers walk in from the kerb. Only a fight right beside the
  // waiting paper soldier diverts him from the queue into the combat roster.
  function street(stop){
    const first=stop.first;
    function passenger(kind,x,y){
      if(foes.filter(f=>!f.dying).length>=Math.min(6,4+Math.floor(live/37)))return;
      const f=spawn(kind,x,y);
      f.cd=Math.max(f.cd,.78);
      f.dir=sign(player.x-x)||1;
      streetBattle.enlist(f);
      return f;
    }
    const t=stop.phase==='depart'?dwell:stop.phase==='doors'?stop.time:0;
    const list=stop.people=[];
    if(first&&stop.waiting&&t<1.38&&abs(player.x-301)<83&&abs(player.y-458)<40&&
       trafficPatrol.attacking(player)){
      if(passenger('paper',301,458))stop.waiting=false;
    }
    function board(kind,x,y,start){
      const q=phase(t,start,start+.94);
      if(q===1){
        if(!stop.aboard.has(kind)){
          stop.aboard.add(kind);stop.boarded++;
          if(kind==='paper')stop.waiting=false;
        }
        return;
      }
      const step=easeA2(phase(q,.52,1));
      list.push({kind,x:mix(x,front,easeA2(q)),y:mix(y,389,q*q),step,dir:1,walk:q>0||x<245});
    }
    board(0,356,438,.43);
    if(first&&stop.waiting)board('paper',301,458,1.42);
    const runner=Math.min(245,-85+Math.max(0,live-stop.start-3.86)*102);
    board(2,runner,475,2.54);
    function off(kind,start,dx,y,speed){
      if(t<start)return;
      const q=phase(t,start,start+.82);
      if(q===1&&!stop.ground.has(kind)){
        stop.ground.add(kind);stop.alighted++;
        if(kind==='stick'){
          const f=passenger('stick',rear+dx,y);
          if(f){stop.joined=true;f.fromBus=true}
        }
      }
      if(kind==='stick'&&q===1){
        if(stop.joined)return;
        speed=96;
      }
      const after=Math.max(0,live-stop.at-start-.82);
      const x=rear+dx*q*q+speed*after;
      if(x>scene.width+65||x< -65)return;
      list.push({kind,x,y:mix(389,y,q),step:1-easeA2(phase(q,0,.56)),dir:Math.sign(dx),walk:true});
    }
    off(1,.41,60,452,78);
    off(0,1.37,36,485,76);
    if(first)off('stick',2.4,65,435,0);
  }

  function solid(f,v){
    if(f.dying||f.held||f.flight||f.embed||f.z>=v.clear)return;
    const dx=f.x-v.x,dy=f.y-v.y,w=v.w/2+8,h=v.lane+3;
    if(abs(dx)>=w||abs(dy)>=h)return;
    const x=f.x,y=f.y;
    if(w-abs(dx)<h-abs(dy)){
      f.x=v.x+(Math.sign(dx)||1)*w;
      f.vx=0;
    }else f.y=v.y+(Math.sign(dy)||1)*h;
    if(f===player&&grappleState.grip){
      grappleState.grip.f.x+=f.x-x;grappleState.grip.f.y+=f.y-y;
    }
  }
  function detour(f,p,v,dt){
    if(f.a||f.held||f.flight||f.embed||f.dying||f.knock>0||f.stun>0||f.z>0)return false;
    if((p.y-v.y)*(f.y-v.y)>=0||abs(f.x-v.x)>v.w/2+17)return false;
    const d=f.x<v.x?-1:1;
    tickRecoil21(f,dt);physics(f,dt);
    f.x+=d*dt*(f.kind==='stick'?67:85);
    f.dir=d;f.walking=true;f.walk+=dt*9.6;
    return true;
  }
  function signpost(){
    c.save();c.translate(proj(230,440),sightY(440));
    shadow(0,0,19,4,.28);
    rect(-4,-128,8,128,'#1b302e');rect(-2,-128,2,127,'#b19b69');
    rect(-11,-7,22,7,'#233c36');rect(-8,-10,16,5,'#4e6252');
    rect(-35,-132,70,42,'#172a27');rect(-33,-130,66,38,'#efd794');
    rect(-31,-128,62,34,'#1c534c');
    c.fillStyle='#ffe6a4';c.textAlign='center';c.textBaseline='middle';
    c.font='bold 17px KaiTi,serif';c.fillText('江汉关',0,-116);
    line(-22,-104,22,-104,'#ceaf76',1);
    for(const x of [-21,0,21])ellipse(x,-104,2.6,2.6,'#ffe7a4');
    ellipse(0,-143,18,18,'#243b37');ellipse(0,-143,16,16,'#e5c584');
    rect(-9,-153,18,18,'#214741');rect(-7,-150,14,7,'#ffe9b7');
    for(const x of [-6,6]){
      ellipse(x,-139,1.5,1.5,'#ffe2a8');rect(x-1.6,-136,3,4,'#214741');
    }
    c.restore();
  }
  function doors(v,stop){
    if(stop.phase==='brake'||stop.phase==='doors'){
      ellipse(151,-27,13,11,'#eb4a2d4d');rect(149,-31,5,8,'#ff9348');
    }
    if(!stop.door)return;
    // Slide the original painted door leaves aside, showing lit steps and the cabin.
    for(const [x,w,sx,sw] of [[-103,24,1100,48],[28,29,830,59]]){
      const a=stop.door;
      c.save();c.translate(x,0);
      const glow=c.createLinearGradient(0,-24,0,54);
      glow.addColorStop(0,'#ffdc7abf');glow.addColorStop(1,'#ffbe5300');
      c.globalAlpha*=a;
      pathA2([-w/2,-19,w/2,-19,44,55,-44,55]);c.fillStyle=glow;c.fill();
      rect(-w/2-1,-90,w+2,74,'#131e21');
      const cabin=c.createLinearGradient(0,-89,0,-22);
      cabin.addColorStop(0,'#ffde9e');cabin.addColorStop(.24,'#855537');cabin.addColorStop(1,'#252328');
      rect(-w/2,-88,w,64,cabin);
      for(const row of [-26,-21,-16])line(-w/2,row,w/2,row,'#efbb68',2);
      for(const side of [-1,1])line(side*(w/2-3),-83,side*(w/2-3),-31,'#e4b372',1.5);
      c.beginPath();c.rect(-w/2,-89,w,72);c.clip();c.scale(-1,1);
      for(let i=0;i<2;i++)c.drawImage(images.traffic,sx+i*sw/2,294,sw/2,143,
        (i-1)*w/2+(i?1:-1)*a*(w/2-1),-89,w/2,72);
      c.restore();
    }
  }
  function person(h){
    const x=proj(h.x,h.y),y=sightY(h.y),step=h.step||0;
    if(x< -75||x>1035)return;
    const frame=h.walk?Math.floor(live*8)%4:1;
    c.save();c.translate(x,y);
    if(step>0){
      const span=mix(69,12,step);
      c.beginPath();c.rect(-span,-118,span*2,127);c.clip();
      c.globalAlpha*=clamp((1-step)*4,0,1);
    }
    if([player,...foes].some(f=>abs(f.x-h.x)<43&&abs(f.y-h.y)<66))c.globalAlpha*=.43;
    shadow(0,0,22,5,.25*(1-step));
    c.translate(0,-16*step-(h.walk&&frame%2?1:0));
    const scale=depth(h.y)*(1-.24*step);
    c.scale(scale,scale);
    if(typeof h.kind==='number'&&!rects.walkers){c.restore();return}
    if(typeof h.kind==='number'){
      const k=h.kind*4+frame,box=rects.walkers[k];
      stamp('walkers',k,92/(box[3]-box[1]),h.dir,6);
    }else{
      const paper=h.kind==='paper';
      stamp('masks',(paper?0:4)+(h.walk&&frame%2?1:0),paper?99/254:109/271,h.dir,7);
    }
    c.restore();
  }
  return {setup,drive,street,solid,detour,signpost,doors,person};
})();
